/**
 * Workflow Routes – all protected
 */
const express = require('express');
const router  = express.Router();

const { authenticate } = require('../middleware/auth');
const {
  getWorkflows, createWorkflow, getWorkflow, updateWorkflow,
  deleteWorkflow, executeWorkflow, getExecutions, duplicateWorkflow, importWorkflow,
} = require('../controllers/workflowController');

router.use(authenticate);

router.get('/',                getWorkflows);
router.post('/',               createWorkflow);
router.post('/import',         importWorkflow);
router.get('/:id',             getWorkflow);
router.put('/:id',             updateWorkflow);
router.delete('/:id',          deleteWorkflow);
router.post('/:id/execute',    executeWorkflow);
router.post('/:id/duplicate',  duplicateWorkflow);
router.get('/:id/executions',  getExecutions);

module.exports = router;
