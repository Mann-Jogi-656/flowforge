/**
 * Scheduler Service – timer-based workflow triggers
 */
const cron     = require('node-cron');
const Workflow = require('../models/Workflow');
const logger   = require('../utils/logger');

const activeTasks = new Map();

const setupScheduler = async () => {
  logger.info('Setting up workflow scheduler...');
  try {
    await loadTimerWorkflows();
  } catch (err) {
    logger.error('Scheduler setup error: ' + err.message);
  }
};

const loadTimerWorkflows = async () => {
  const workflows = await Workflow.find({ isActive: true }).lean();
  let count = 0;

  for (const wf of workflows) {
    const timerNode = wf.nodes?.find((n) => n.type === 'timerTrigger');
    if (timerNode?.data?.cronExpression) {
      scheduleWorkflow(wf, timerNode.data.cronExpression);
      count++;
    }
  }

  if (count > 0) logger.info(`Scheduled ${count} timer workflow(s)`);
};

const scheduleWorkflow = (workflow, cronExpression) => {
  const key = String(workflow._id);

  // Destroy existing task
  if (activeTasks.has(key)) {
    activeTasks.get(key).destroy();
    activeTasks.delete(key);
  }

  if (!cron.validate(cronExpression)) {
    logger.warn(`Invalid cron expression for workflow ${workflow._id}: "${cronExpression}"`);
    return;
  }

  const task = cron.schedule(cronExpression, async () => {
    logger.info(`Timer trigger: executing workflow "${workflow.name}"`);
    try {
      const executionEngine = require('./executionEngine');
      const fresh = await Workflow.findById(workflow._id).lean();
      if (fresh?.isActive) {
        await executionEngine.run(fresh, 'timer', { triggeredAt: new Date().toISOString() }, fresh.owner);
      }
    } catch (err) {
      logger.error(`Timer execution failed [${workflow._id}]: ${err.message}`);
    }
  });

  activeTasks.set(key, task);
  logger.info(`Scheduled: "${workflow.name}" → cron "${cronExpression}"`);
};

const unscheduleWorkflow = (workflowId) => {
  const key = String(workflowId);
  if (activeTasks.has(key)) {
    activeTasks.get(key).destroy();
    activeTasks.delete(key);
    logger.info(`Unscheduled workflow: ${workflowId}`);
  }
};

module.exports = { setupScheduler, scheduleWorkflow, unscheduleWorkflow };
