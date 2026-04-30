/**
 * ExecutionsPage - View all execution history
 */

import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlayCircle, CheckCircle2, XCircle, Clock, Filter } from 'lucide-react';
import api from '../utils/api';
import { useTheme } from '../context/ThemeContext';
import { Card, PageHeader, StatusBadge, Spinner, EmptyState, Button, Badge } from '../components/ui/components';

const timeAgo = (date) => {
  if (!date) return '—';
  const s = Math.floor((Date.now() - new Date(date)) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return new Date(date).toLocaleDateString();
};

const fmtDuration = (ms) => {
  if (!ms) return '—';
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
};

export default function ExecutionsPage() {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [executions, setExecutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 20;

  const fetchExecutions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/executions', {
        params: { page, limit, ...(statusFilter ? { status: statusFilter } : {}) },
      });
      setExecutions(res.data.executions);
      setTotal(res.data.pagination?.total || 0);
    } catch {
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => { fetchExecutions(); }, [fetchExecutions]);

  const statusOptions = [
    { value: '', label: 'All' },
    { value: 'success', label: 'Success' },
    { value: 'error', label: 'Error' },
    { value: 'running', label: 'Running' },
  ];

  const hoverRow = isDark ? 'hover:bg-slate-700/30' : 'hover:bg-slate-50';
  const borderColor = isDark ? 'border-slate-700' : 'border-slate-200';

  return (
    <div className="p-6 max-w-7xl mx-auto animate-fade-in">
      <PageHeader
        title="Executions"
        description="View your workflow execution history and logs"
        actions={
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <div className="flex rounded-lg border overflow-hidden text-sm" style={{ borderColor: isDark ? '#334155' : '#e2e8f0' }}>
              {statusOptions.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => { setStatusFilter(opt.value); setPage(1); }}
                  className={`px-3 py-1.5 transition-colors font-medium ${
                    statusFilter === opt.value
                      ? 'bg-indigo-600 text-white'
                      : isDark ? 'bg-slate-800 text-slate-400 hover:text-slate-200' : 'bg-white text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        }
      />

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : executions.length === 0 ? (
        <EmptyState
          icon={PlayCircle}
          title="No executions yet"
          description="Run a workflow to see execution logs here"
          action={<Button onClick={() => navigate('/workflows')}>Go to Workflows</Button>}
        />
      ) : (
        <>
          <Card padding={false}>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className={`border-b ${borderColor}`}>
                    {['Workflow', 'Status', 'Trigger', 'Duration', 'Nodes Run', 'Started'].map(h => (
                      <th key={h} className={`px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className={`divide-y ${borderColor}`}>
                  {executions.map(ex => (
                    <tr
                      key={ex._id}
                      onClick={() => navigate(`/executions/${ex._id}`)}
                      className={`cursor-pointer transition-colors ${hoverRow}`}
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full shrink-0 ${
                            ex.status === 'success' ? 'bg-emerald-400' :
                            ex.status === 'error' ? 'bg-red-400' :
                            ex.status === 'running' ? 'bg-sky-400 animate-pulse' : 'bg-slate-500'
                          }`} />
                          <span className="font-medium truncate max-w-xs">{ex.workflowName || ex.workflow?.name || 'Unknown'}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5"><StatusBadge status={ex.status} /></td>
                      <td className="px-5 py-3.5">
                        <Badge color="default">{ex.trigger || 'manual'}</Badge>
                      </td>
                      <td className={`px-5 py-3.5 font-mono text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        {fmtDuration(ex.duration)}
                      </td>
                      <td className={`px-5 py-3.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        {ex.logs?.length || 0}
                      </td>
                      <td className={`px-5 py-3.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        {timeAgo(ex.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Pagination */}
          {total > limit && (
            <div className="flex items-center justify-between mt-4 text-sm">
              <span className={isDark ? 'text-slate-500' : 'text-slate-400'}>
                Showing {((page - 1) * limit) + 1}–{Math.min(page * limit, total)} of {total}
              </span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setPage(p => p - 1)} disabled={page === 1}>Prev</Button>
                <Button variant="outline" size="sm" onClick={() => setPage(p => p + 1)} disabled={page * limit >= total}>Next</Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
