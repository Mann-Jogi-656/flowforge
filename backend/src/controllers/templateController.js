/**
 * Template Controller
 */
const Template = require('../models/Template');
const Workflow = require('../models/Workflow');
const { asyncHandler } = require('../middleware/errorHandler');

// Seed default templates on first run
const seedTemplates = async () => {
  const count = await Template.countDocuments();
  if (count > 0) return;

  const templates = [
    {
      name: 'Lead Capture Automation',
      description: 'Automatically capture leads from webhook and send welcome email',
      category: 'lead', icon: '🎯', color: '#6366f1',
      tags: ['lead', 'email', 'webhook'],
      nodes: [
        { id: 'n1', type: 'webhookTrigger', label: 'Lead Webhook', position: { x: 100, y: 100 }, data: { type: 'webhookTrigger', label: 'Lead Webhook' } },
        { id: 'n2', type: 'emailSender', label: 'Welcome Email', position: { x: 400, y: 100 }, data: { type: 'emailSender', label: 'Welcome Email', to: '{{body.email}}', subject: 'Welcome {{body.name}}!', text: 'Hi {{body.name}}, thanks for signing up!' } },
        { id: 'n3', type: 'dbSave', label: 'Save Lead', position: { x: 700, y: 100 }, data: { type: 'dbSave', label: 'Save Lead', collection: 'leads' } },
      ],
      edges: [
        { id: 'e1', source: 'n1', target: 'n2' },
        { id: 'e2', source: 'n2', target: 'n3' },
      ],
    },
    {
      name: 'Email Auto Reply System',
      description: 'Trigger HTTP request and send automated email reply',
      category: 'email', icon: '📧', color: '#10b981',
      tags: ['email', 'auto-reply'],
      nodes: [
        { id: 'n1', type: 'webhookTrigger', label: 'Email Trigger', position: { x: 100, y: 100 }, data: { type: 'webhookTrigger', label: 'Email Trigger' } },
        { id: 'n2', type: 'httpRequest', label: 'Fetch Template', position: { x: 400, y: 100 }, data: { type: 'httpRequest', label: 'Fetch Template', method: 'GET', url: 'https://jsonplaceholder.typicode.com/posts/1' } },
        { id: 'n3', type: 'emailSender', label: 'Send Reply', position: { x: 700, y: 100 }, data: { type: 'emailSender', label: 'Send Reply', to: '{{body.email}}', subject: 'Re: Your inquiry', text: 'Thank you for contacting us. We will get back to you shortly.' } },
      ],
      edges: [
        { id: 'e1', source: 'n1', target: 'n2' },
        { id: 'e2', source: 'n2', target: 'n3' },
      ],
    },
    {
      name: 'Follow-up Reminder System',
      description: 'Schedule automatic follow-up reminders via timer',
      category: 'crm', icon: '⏰', color: '#f59e0b',
      tags: ['reminder', 'crm', 'timer'],
      nodes: [
        { id: 'n1', type: 'timerTrigger', label: 'Daily Trigger', position: { x: 100, y: 100 }, data: { type: 'timerTrigger', label: 'Daily Trigger', cronExpression: '0 9 * * *' } },
        { id: 'n2', type: 'httpRequest', label: 'Get Contacts', position: { x: 400, y: 100 }, data: { type: 'httpRequest', label: 'Get Contacts', method: 'GET', url: 'https://jsonplaceholder.typicode.com/users' } },
        { id: 'n3', type: 'dbSave', label: 'Log Reminder', position: { x: 700, y: 100 }, data: { type: 'dbSave', label: 'Log Reminder', collection: 'reminders' } },
      ],
      edges: [
        { id: 'e1', source: 'n1', target: 'n2' },
        { id: 'e2', source: 'n2', target: 'n3' },
      ],
    },
    {
      name: 'API Data Sync',
      description: 'Fetch data from external API and save to database',
      category: 'data', icon: '🔄', color: '#06b6d4',
      tags: ['api', 'sync', 'data'],
      nodes: [
        { id: 'n1', type: 'timerTrigger', label: 'Hourly Sync', position: { x: 100, y: 100 }, data: { type: 'timerTrigger', label: 'Hourly Sync', cronExpression: '0 * * * *' } },
        { id: 'n2', type: 'httpRequest', label: 'Fetch API', position: { x: 400, y: 100 }, data: { type: 'httpRequest', label: 'Fetch API', method: 'GET', url: 'https://jsonplaceholder.typicode.com/posts' } },
        { id: 'n3', type: 'transform', label: 'Transform', position: { x: 700, y: 100 }, data: { type: 'transform', label: 'Transform Data', transformCode: '({ count: data.body?.length, synced: true, at: new Date().toISOString() })' } },
        { id: 'n4', type: 'dbSave', label: 'Save Data', position: { x: 1000, y: 100 }, data: { type: 'dbSave', label: 'Save Data', collection: 'synced_data' } },
      ],
      edges: [
        { id: 'e1', source: 'n1', target: 'n2' },
        { id: 'e2', source: 'n2', target: 'n3' },
        { id: 'e3', source: 'n3', target: 'n4' },
      ],
    },
    {
      name: 'Webhook to Notification',
      description: 'Receive webhook data and send email notification',
      category: 'notification', icon: '🔔', color: '#ec4899',
      tags: ['webhook', 'notification'],
      nodes: [
        { id: 'n1', type: 'webhookTrigger', label: 'Receive Event', position: { x: 100, y: 100 }, data: { type: 'webhookTrigger', label: 'Receive Event' } },
        { id: 'n2', type: 'condition', label: 'Check Type', position: { x: 400, y: 100 }, data: { type: 'condition', label: 'Check Type', field: 'body.type', operator: 'equals', value: 'alert' } },
        { id: 'n3', type: 'emailSender', label: 'Alert Email', position: { x: 700, y: 100 }, data: { type: 'emailSender', label: 'Alert Email', to: 'admin@example.com', subject: 'Alert: {{body.type}}', text: 'Alert received: {{body.message}}' } },
      ],
      edges: [
        { id: 'e1', source: 'n1', target: 'n2' },
        { id: 'e2', source: 'n2', target: 'n3' },
      ],
    },
  ];

  await Template.insertMany(templates);
  console.log('✅ Default templates seeded');
};

const getTemplates = asyncHandler(async (req, res) => {
  const { category } = req.query;
  const query = { isPublished: true };
  if (category && category !== 'all') query.category = category;
  const templates = await Template.find(query).sort({ usageCount: -1 });
  res.json({ success: true, templates });
});

const getTemplate = asyncHandler(async (req, res) => {
  const t = await Template.findById(req.params.id);
  if (!t) return res.status(404).json({ success: false, message: 'Template not found' });
  res.json({ success: true, template: t });
});

const useTemplate = asyncHandler(async (req, res) => {
  const t = await Template.findById(req.params.id);
  if (!t) return res.status(404).json({ success: false, message: 'Template not found' });

  const workflow = await Workflow.create({
    name: `${t.name} (from template)`,
    description: t.description,
    nodes: t.nodes,
    edges: t.edges,
    tags: t.tags,
    owner: req.user._id,
  });

  await Template.findByIdAndUpdate(t._id, { $inc: { usageCount: 1 } });
  res.status(201).json({ success: true, workflow });
});

// Admin: create template
const createTemplate = asyncHandler(async (req, res) => {
  const t = await Template.create({ ...req.body, createdBy: req.user._id });
  res.status(201).json({ success: true, template: t });
});

const updateTemplate = asyncHandler(async (req, res) => {
  const t = await Template.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!t) return res.status(404).json({ success: false, message: 'Template not found' });
  res.json({ success: true, template: t });
});

const deleteTemplate = asyncHandler(async (req, res) => {
  await Template.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Template deleted' });
});

module.exports = { getTemplates, getTemplate, useTemplate, createTemplate, updateTemplate, deleteTemplate, seedTemplates };
