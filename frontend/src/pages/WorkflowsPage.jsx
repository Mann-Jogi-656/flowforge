/**
 * Workflows Page - List, search, create, import workflows
 */

import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus, Search, Zap, Trash2, Copy, Play,
  Download, Upload, Edit2, Power, PowerOff
} from 'lucide-react';
import api from '../utils/api';
import { useTheme } from '../context/ThemeContext';
import {
  Card, Button, Badge, StatusBadge, EmptyState, PageHeader,
  Modal, Input, Textarea, Spinner
} from '../components/ui/components';
import toast from 'react-hot-toast';

const timeAgo = (date) => {
  if (!date) return 'Never';
  const s = Math.floor((Date.now() - new Date(date)) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return new Date(date).toLocaleDateString();
};

export default function WorkflowsPage() {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [showImport, setShowImport] = useState(false);

  const [createForm, setCreateForm] = useState({ name: '', description: '' });
  const [importText, setImportText] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchWorkflows = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/workflows', { params: { search, limit: 50 } });
      setWorkflows(res.data.workflows);
    } catch {
      toast.error('Failed to load workflows');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(fetchWorkflows, search ? 400 : 0);
    return () => clearTimeout(t);
  }, [fetchWorkflows, search]);

  const handleCreate = async () => {
    if (!createForm.name.trim()) return toast.error('Name is required');
    setSaving(true);
    try {
      const res = await api.post('/workflows', createForm);
      toast.success('Workflow created');
      setShowCreate(false);
      setCreateForm({ name: '', description: '' });
      navigate(`/workflows/${res.data.workflow._id}/edit`);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this workflow?')) return;
    try {
      await api.delete(`/workflows/${id}`);
      setWorkflows(w => w.filter(x => x._id !== id));
      toast.success('Workflow deleted');
    } catch { toast.error('Delete failed'); }
  };

  const handleDuplicate = async (id) => {
    try {
      const res = await api.post(`/workflows/${id}/duplicate`);
      setWorkflows(w => [res.data.workflow, ...w]);
      toast.success('Workflow duplicated');
    } catch { toast.error('Duplicate failed'); }
  };

  const handleToggleActive = async (wf) => {
    try {
      const res = await api.put(`/workflows/${wf._id}`, { isActive: !wf.isActive });
      setWorkflows(w => w.map(x => x._id === wf._id ? res.data.workflow : x));
      toast.success(res.data.workflow.isActive ? 'Workflow activated' : 'Workflow deactivated');
    } catch { toast.error('Update failed'); }
  };

  const handleExecute = async (id) => {
    try {
      const res = await api.post(`/workflows/${id}/execute`);
      toast.success('Execution started');
      navigate(`/executions/${res.data.execution._id}`);
    } catch { toast.error('Execution failed'); }
  };

  const handleExport = (wf) => {
    const data = {
      name: wf.name, description: wf.description,
      nodes: wf.nodes, edges: wf.edges, tags: wf.tags,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${wf.name.replace(/\s+/g, '_')}.json`; a.click();
    URL.revokeObjectURL(url);
    toast.success('Exported');
  };

  const handleImport = async () => {
    try {
      const data = JSON.parse(importText);
      const res = await api.post('/workflows/import', { data });
      setWorkflows(w => [res.data.workflow, ...w]);
      setShowImport(false);
      setImportText('');
      toast.success('Workflow imported');
    } catch (e) {
      toast.error('Invalid JSON or import failed');
    }
  };

  const hoverRow = isDark ? 'hover:bg-slate-700/30' : 'hover:bg-slate-50';

  return (
    <div className="p-6 max-w-7xl mx-auto animate-fade-in">
      <PageHeader
        title="Workflows"
        description="Build and manage your automation workflows"
        actions={
          <>
            <Button variant="outline" icon={Upload} onClick={() => setShowImport(true)}>Import</Button>
            <Button icon={Plus} onClick={() => setShowCreate(true)}>New Workflow</Button>
          </>
        }
      />

      {/* Search */}
      <div className="relative mb-6 max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        <input
          type="text"
          placeholder="Search workflows..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className={`w-full pl-9 pr-4 py-2 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500
            ${isDark ? 'bg-slate-800 border-slate-700 text-slate-100 placeholder-slate-600' : 'bg-white border-slate-200 text-slate-900 placeholder-slate-400'}`}
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : workflows.length === 0 ? (
        <EmptyState
          icon={Zap}
          title={search ? 'No workflows found' : 'No workflows yet'}
          description={search ? 'Try a different search term' : 'Create your first workflow to start automating tasks'}
          action={!search && <Button icon={Plus} onClick={() => setShowCreate(true)}>Create Workflow</Button>}
        />
      ) : (
        <Card padding={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className={`border-b ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
                  {['Name', 'Status', 'Nodes', 'Runs', 'Last Run', 'Actions'].map(h => (
                    <th key={h} className={`px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-inherit">
                {workflows.map(wf => (
                  <tr key={wf._id} className={`transition-colors ${hoverRow}`}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-indigo-600/15 flex items-center justify-center shrink-0">
                          <Zap className="w-3.5 h-3.5 text-indigo-400" />
                        </div>
                        <div>
                          <button
                            onClick={() => navigate(`/workflows/${wf._id}/edit`)}
                            className="font-medium hover:text-indigo-400 transition-colors text-left"
                          >
                            {wf.name}
                          </button>
                          {wf.description && (
                            <p className={`text-xs truncate max-w-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{wf.description}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={wf.isActive ? 'active' : 'inactive'} />
                    </td>
                    <td className={`px-5 py-4 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{wf.nodes?.length || 0}</td>
                    <td className={`px-5 py-4 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{wf.executionCount || 0}</td>
                    <td className={`px-5 py-4 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{timeAgo(wf.lastExecutedAt)}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1">
                        <button onClick={() => navigate(`/workflows/${wf._id}/edit`)} className="p-1.5 rounded hover:bg-indigo-600/20 text-indigo-400 transition-colors" title="Edit">
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleExecute(wf._id)} className="p-1.5 rounded hover:bg-emerald-600/20 text-emerald-400 transition-colors" title="Run">
                          <Play className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleToggleActive(wf)} className={`p-1.5 rounded transition-colors ${wf.isActive ? 'hover:bg-amber-600/20 text-amber-400' : 'hover:bg-slate-600/20 text-slate-400'}`} title={wf.isActive ? 'Deactivate' : 'Activate'}>
                          {wf.isActive ? <PowerOff className="w-3.5 h-3.5" /> : <Power className="w-3.5 h-3.5" />}
                        </button>
                        <button onClick={() => handleDuplicate(wf._id)} className="p-1.5 rounded hover:bg-slate-600/20 text-slate-400 transition-colors" title="Duplicate">
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleExport(wf)} className="p-1.5 rounded hover:bg-slate-600/20 text-slate-400 transition-colors" title="Export">
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleDelete(wf._id)} className="p-1.5 rounded hover:bg-red-600/20 text-red-400 transition-colors" title="Delete">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Create modal */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="New Workflow">
        <div className="space-y-4">
          <Input
            label="Workflow Name"
            placeholder="My Automation"
            value={createForm.name}
            onChange={e => setCreateForm(f => ({ ...f, name: e.target.value }))}
          />
          <Textarea
            label="Description (optional)"
            placeholder="What does this workflow do?"
            value={createForm.description}
            onChange={e => setCreateForm(f => ({ ...f, description: e.target.value }))}
            rows={3}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button onClick={handleCreate} loading={saving}>Create & Open Editor</Button>
          </div>
        </div>
      </Modal>

      {/* Import modal */}
      <Modal open={showImport} onClose={() => setShowImport(false)} title="Import Workflow">
        <div className="space-y-4">
          <Textarea
            label="Paste workflow JSON"
            placeholder={'{\n  "name": "My Workflow",\n  "nodes": [...],\n  "edges": [...]\n}'}
            value={importText}
            onChange={e => setImportText(e.target.value)}
            rows={10}
            className="font-mono text-xs"
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setShowImport(false)}>Cancel</Button>
            <Button onClick={handleImport} disabled={!importText.trim()}>Import</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
