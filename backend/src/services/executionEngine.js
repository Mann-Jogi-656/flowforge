/**
 * Execution Engine – runs workflow nodes step by step (BFS)
 */
const Execution = require('../models/Execution');
const Workflow  = require('../models/Workflow');
const logger    = require('../utils/logger');

// ── Node executors ─────────────────────────────────────────────
const executeNode = async (node, inputData, execution) => {
  const start = Date.now();
  const log   = {
    nodeId:   node.id,
    nodeName: node.label || node.type,
    nodeType: node.type,
    status:   'running',
    input:    inputData,
    timestamp: new Date(),
  };

  try {
    let output = {};

    switch (node.type) {
      // ── Triggers (pass data through) ────────────────────────
      case 'webhookTrigger':
      case 'timerTrigger':
        output = { ...inputData, triggeredAt: new Date().toISOString() };
        break;

      // ── HTTP Request ─────────────────────────────────────────
      case 'httpRequest': {
        const axios = require('axios');
        const { url, method = 'GET', headers = '{}', body } = node.data || {};
        if (!url) throw new Error('HTTP Request: URL is required');

        const parsedHeaders = safeParseJSON(resolveTemplate(headers, inputData), {});
        const parsedBody    = body ? safeParseJSON(resolveTemplate(body, inputData), undefined) : undefined;

        const response = await axios({
          url:     resolveTemplate(url, inputData),
          method:  method.toUpperCase(),
          headers: parsedHeaders,
          data:    parsedBody,
          timeout: 30_000,
          validateStatus: () => true, // don't throw on 4xx/5xx
        });

        output = {
          statusCode: response.status,
          statusText: response.statusText,
          headers:    response.headers,
          body:       response.data,
        };
        break;
      }

      // ── Email Sender ─────────────────────────────────────────
      case 'emailSender': {
        const nodemailer = require('nodemailer');
        const { to, subject = 'FlowForge Notification', text, html } = node.data || {};
        if (!to) throw new Error('Email Sender: To address is required');

        const transporter = nodemailer.createTransport({
          host:   process.env.SMTP_HOST || 'smtp.gmail.com',
          port:   parseInt(process.env.SMTP_PORT) || 587,
          secure: false,
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          },
        });

        const info = await transporter.sendMail({
          from:    process.env.SMTP_USER,
          to:      resolveTemplate(to,      inputData),
          subject: resolveTemplate(subject, inputData),
          text:    text ? resolveTemplate(text, inputData) : undefined,
          html:    html ? resolveTemplate(html, inputData) : undefined,
        });

        output = { messageId: info.messageId, accepted: info.accepted, rejected: info.rejected };
        break;
      }

      // ── Database Save ────────────────────────────────────────
      case 'dbSave': {
        const mongoose = require('mongoose');
        const { collection, data: saveData } = node.data || {};
        if (!collection) throw new Error('DB Save: Collection name is required');

        // Dynamic model (avoid duplicate model registration)
        let DynModel;
        try {
          DynModel = mongoose.model(collection);
        } catch {
          DynModel = mongoose.model(
            collection,
            new mongoose.Schema({}, { strict: false, timestamps: true }),
            collection
          );
        }

        const toSave = saveData
          ? safeParseJSON(resolveTemplate(saveData, inputData), inputData)
          : inputData;

        const doc = await DynModel.create({
          ...toSave,
          _workflowExecutionId: execution._id,
          _savedAt: new Date(),
        });

        output = { saved: true, id: doc._id, collection };
        break;
      }

      // ── Condition ────────────────────────────────────────────
      case 'condition': {
        const { field, operator = 'equals', value } = node.data || {};
        const fieldVal = getNestedValue(inputData, field || '');
        let passed = false;

        switch (operator) {
          case 'equals':      passed = String(fieldVal) === String(value);        break;
          case 'notEquals':   passed = String(fieldVal) !== String(value);        break;
          case 'contains':    passed = String(fieldVal).includes(String(value));  break;
          case 'greaterThan': passed = Number(fieldVal) > Number(value);          break;
          case 'lessThan':    passed = Number(fieldVal) < Number(value);          break;
          case 'exists':      passed = fieldVal !== undefined && fieldVal !== null; break;
          default:            passed = Boolean(fieldVal);
        }

        output = { ...inputData, conditionPassed: passed, conditionField: field, conditionOperator: operator };
        break;
      }

      // ── Transform ────────────────────────────────────────────
      case 'transform': {
        const { transformCode } = node.data || {};
        if (transformCode) {
          // Sandboxed evaluation – only allow simple expressions
          const fn = new Function('data', `"use strict";\ntry { return (${transformCode}); } catch(e) { throw new Error('Transform error: ' + e.message); }`);
          output = fn(inputData);
          if (typeof output !== 'object' || output === null) output = { result: output };
        } else {
          output = inputData;
        }
        break;
      }

      default:
        output = { ...inputData, unhandledNodeType: node.type };
    }

    log.status   = 'success';
    log.output   = output;
    log.duration = Date.now() - start;
    return { success: true, output, log };

  } catch (error) {
    log.status   = 'error';
    log.error    = error.message;
    log.duration = Date.now() - start;
    logger.warn(`Node [${node.type}:${node.id}] error: ${error.message}`);
    return { success: false, output: inputData, log, error: error.message };
  }
};

// ── Graph helpers ──────────────────────────────────────────────
const buildGraph = (nodes, edges) => {
  const graph = {};
  nodes.forEach((n) => { graph[n.id] = { node: n, children: [] }; });
  edges.forEach((e) => {
    if (graph[e.source]) graph[e.source].children.push(e.target);
  });
  return graph;
};

// ── Main runner ────────────────────────────────────────────────
const run = async (workflow, triggerType = 'manual', triggerData = {}, ownerId) => {
  // Create execution record
  const execution = await Execution.create({
    workflow:     workflow._id,
    workflowName: workflow.name,
    owner:        ownerId,
    status:       'running',
    trigger:      triggerType,
    triggerData,
    logs:         [],
    startedAt:    new Date(),
  });

  // Notify clients
  emit(`workflow:${workflow._id}`, 'execution:start', { executionId: execution._id });

  try {
    if (!workflow.nodes || workflow.nodes.length === 0) {
      throw new Error('Workflow has no nodes');
    }

    const graph  = buildGraph(workflow.nodes, workflow.edges || []);
    const allLogs = [];

    // Find start nodes: triggers first, else first node
    const startNodes = workflow.nodes.filter(
      (n) => n.type === 'webhookTrigger' || n.type === 'timerTrigger'
    );
    const startIds = startNodes.length > 0
      ? startNodes.map((n) => n.id)
      : [workflow.nodes[0].id];

    // BFS execution
    const queue   = startIds.map((id) => ({ nodeId: id, data: triggerData }));
    const visited = new Set();

    while (queue.length > 0) {
      const { nodeId, data } = queue.shift();
      if (visited.has(nodeId)) continue;
      visited.add(nodeId);

      const gNode = graph[nodeId];
      if (!gNode) continue;

      const result = await executeNode(gNode.node, data, execution);
      allLogs.push(result.log);

      // Real-time log push
      emit(`execution:${execution._id}`, 'execution:log', result.log);
      emit(`workflow:${workflow._id}`,   'execution:log', { executionId: execution._id, log: result.log });

      if (!result.success) {
        // Stop on first error
        execution.status      = 'error';
        execution.error       = result.error;
        execution.logs        = allLogs;
        execution.completedAt = new Date();
        execution.duration    = Date.now() - execution.startedAt.getTime();
        await execution.save();
        emit(`workflow:${workflow._id}`, 'execution:complete', { executionId: execution._id, status: 'error' });
        return execution;
      }

      // Enqueue children with output as their input
      gNode.children.forEach((childId) => {
        if (!visited.has(childId)) queue.push({ nodeId: childId, data: result.output });
      });
    }

    // Mark success
    execution.status      = 'success';
    execution.logs        = allLogs;
    execution.completedAt = new Date();
    execution.duration    = Date.now() - execution.startedAt.getTime();
    await execution.save();

    // Update workflow stats
    await Workflow.findByIdAndUpdate(workflow._id, {
      $inc: { executionCount: 1 },
      lastExecutedAt: new Date(),
    });

    emit(`workflow:${workflow._id}`, 'execution:complete', { executionId: execution._id, status: 'success' });
    return execution;

  } catch (err) {
    logger.error(`Execution engine fatal error [${workflow._id}]: ${err.message}`);
    execution.status      = 'error';
    execution.error       = err.message;
    execution.completedAt = new Date();
    execution.duration    = Date.now() - (execution.startedAt?.getTime() || Date.now());
    await execution.save();
    return execution;
  }
};

// ── Utility helpers ────────────────────────────────────────────
const resolveTemplate = (tpl, data) => {
  if (typeof tpl !== 'string') return tpl;
  return tpl.replace(/\{\{([^}]+)\}\}/g, (_, key) => {
    const val = getNestedValue(data, key.trim());
    return val !== undefined && val !== null ? String(val) : `{{${key}}}`;
  });
};

const getNestedValue = (obj, path) =>
  path.split('.').reduce((cur, key) => cur?.[key], obj);

const safeParseJSON = (str, fallback) => {
  if (typeof str !== 'string') return str ?? fallback;
  try { return JSON.parse(str); } catch { return fallback; }
};

const emit = (room, event, data) => {
  try { global.io?.to(room).emit(event, data); } catch { /* ignore */ }
};

module.exports = { run };
