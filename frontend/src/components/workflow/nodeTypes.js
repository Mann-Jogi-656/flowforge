/**
 * Node type definitions
 */

export const NODE_TYPES_CONFIG = {
  webhookTrigger: {
    label: 'Webhook Trigger', category: 'trigger',
    color: '#8b5cf6', bgColor: 'rgba(139,92,246,0.15)', borderColor: 'rgba(139,92,246,0.4)',
    icon: '⚡', description: 'Trigger via HTTP webhook',
    defaultData: {}, fields: [],
  },
  timerTrigger: {
    label: 'Timer Trigger', category: 'trigger',
    color: '#f59e0b', bgColor: 'rgba(245,158,11,0.15)', borderColor: 'rgba(245,158,11,0.4)',
    icon: '⏱', description: 'Run on a cron schedule',
    defaultData: { cronExpression: '0 * * * *' },
    fields: [
      { key: 'cronExpression', label: 'Cron Expression', type: 'text', placeholder: '0 * * * *' },
    ],
  },
  httpRequest: {
    label: 'HTTP Request', category: 'action',
    color: '#06b6d4', bgColor: 'rgba(6,182,212,0.15)', borderColor: 'rgba(6,182,212,0.4)',
    icon: '🌐', description: 'Call any REST API',
    defaultData: { method: 'GET', url: '', headers: '{}', body: '' },
    fields: [
      { key: 'url',     label: 'URL',              type: 'text',     placeholder: 'https://api.example.com/data' },
      { key: 'method',  label: 'Method',            type: 'select',   options: ['GET','POST','PUT','PATCH','DELETE'] },
      { key: 'headers', label: 'Headers (JSON)',     type: 'textarea', placeholder: '{"Authorization": "Bearer {{token}}"}' },
      { key: 'body',    label: 'Body (JSON)',         type: 'textarea', placeholder: '{"key": "{{value}}"}' },
    ],
  },
  emailSender: {
    label: 'Email Sender', category: 'action',
    color: '#10b981', bgColor: 'rgba(16,185,129,0.15)', borderColor: 'rgba(16,185,129,0.4)',
    icon: '📧', description: 'Send email via SMTP',
    defaultData: { to: '', subject: '', text: '', html: '' },
    fields: [
      { key: 'to',      label: 'To',           type: 'text',     placeholder: '{{body.email}}' },
      { key: 'subject', label: 'Subject',       type: 'text',     placeholder: 'Hello {{body.name}}' },
      { key: 'text',    label: 'Plain Text',    type: 'textarea', placeholder: 'Your message here' },
      { key: 'html',    label: 'HTML Body',     type: 'textarea', placeholder: '<h1>Hello {{body.name}}</h1>' },
    ],
  },
  dbSave: {
    label: 'Database Save', category: 'action',
    color: '#f97316', bgColor: 'rgba(249,115,22,0.15)', borderColor: 'rgba(249,115,22,0.4)',
    icon: '🗃', description: 'Save data to MongoDB',
    defaultData: { collection: '', data: '' },
    fields: [
      { key: 'collection', label: 'Collection Name',     type: 'text',     placeholder: 'my_collection' },
      { key: 'data',       label: 'Data (JSON, optional)',type: 'textarea', placeholder: '{"field": "{{value}}"}' },
    ],
  },
  condition: {
    label: 'Condition', category: 'logic',
    color: '#ec4899', bgColor: 'rgba(236,72,153,0.15)', borderColor: 'rgba(236,72,153,0.4)',
    icon: '❓', description: 'Branch on a condition',
    defaultData: { field: '', operator: 'equals', value: '' },
    fields: [
      { key: 'field',    label: 'Field',    type: 'text',   placeholder: 'body.status' },
      { key: 'operator', label: 'Operator', type: 'select', options: ['equals','notEquals','contains','greaterThan','lessThan','exists'] },
      { key: 'value',    label: 'Value',    type: 'text',   placeholder: 'expected' },
    ],
  },
  transform: {
    label: 'Transform', category: 'logic',
    color: '#84cc16', bgColor: 'rgba(132,204,22,0.15)', borderColor: 'rgba(132,204,22,0.4)',
    icon: '🔄', description: 'Reshape data with JS',
    defaultData: { transformCode: '' },
    fields: [
      { key: 'transformCode', label: 'JS Expression', type: 'textarea', placeholder: '({ ...data, timestamp: Date.now() })' },
    ],
  },
}

export const CATEGORIES = {
  trigger: { label: 'Triggers', color: 'text-purple-400' },
  action:  { label: 'Actions',  color: 'text-cyan-400'   },
  logic:   { label: 'Logic',    color: 'text-pink-400'   },
}

export const getNodeConfig = (type) =>
  NODE_TYPES_CONFIG[type] || {
    label: type, category: 'action',
    color: '#6366f1', bgColor: 'rgba(99,102,241,0.15)', borderColor: 'rgba(99,102,241,0.4)',
    icon: '⚙', description: '', defaultData: {}, fields: [],
  }
