/**
 * ExecutionDetailPage - View a single execution with step-by-step logs
 */

import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, XCircle, Clock, ChevronDown, ChevronRight } from 'lucide-react';
import { io } from 'socket.io-client';
import api from '../utils/api';
import { useTheme } from '../context/ThemeContext';
import { Card, PageHeader, StatusBadge, Spinner, Button, Badge } from '../components/ui/components';

const fmtDuration = (ms) => {
  if (!ms) return '—';
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
};

const LogEntry = ({ log, isDark }) => {
  const [expanded, setExpanded] = useState(false);
  const hasData = log.input || log.output || log.error;
  const statusIcon = {
    success: <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />,
    error: <XCircle className="w-4 h-4 text-red-400 shrink-0" />,
    running: <Clock className="w-4 h-4 text-sky-400 animate-spin shrink-0" />,
    skipped: <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />,
  }[log.status] || null;

  return (
    <div className={`border rounded-xl overflow-hidden transition-all ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
      {/* Header */}
      <div
        className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors ${
          isDark
            ? log.status === 'success' ? 'bg-emerald-900/20' : log.status === 'error' ? 'bg-red-900/20' : 'bg-slate-800'
            : log.status === 'success' ? 'bg-emerald-50' : log.status === 'error' ? 'bg-red-50' : 'bg-white'
        }`}
        onClick={() => hasData && setExpanded(e => !e)}
      >
        {statusIcon}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm">{log.nodeName}</span>
            <Badge color="default" size="xs">{log.nodeType}</Badge>
          </div>
          {log.error && <p className="text-xs text-red-400 mt-0.5 truncate">{log.error}</p>}
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span className={`text-xs font-mono ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{fmtDuration(log.duration)}</span>
          {hasData && (
            expanded ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />
          )}
        </div>
      </div>

      {/* Expanded details */}
      {expanded && hasData && (
        <div className={`border-t divide-y text-xs font-mono ${isDark ? 'border-slate-700 divide-slate-700' : 'border-slate-200 divide-slate-200'}`}>
          {log.input && (
            <div className="px-4 py-3">
              <p className={`mb-1.5 font-sans font-semibold uppercase text-xs tracking-wider ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Input</p>
              <pre className={`whitespace-pre-wrap break-all max-h-40 overflow-y-auto ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                {JSON.stringify(log.input, null, 2)}
              </pre>
            </div>
          )}
          {log.output && (
            <div className="px-4 py-3">
              <p className={`mb-1.5 font-sans font-semibold uppercase text-xs tracking-wider ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Output</p>
              <pre className={`whitespace-pre-wrap break-all max-h-40 overflow-y-auto ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                {JSON.stringify(log.output, null, 2)}
              </pre>
            </div>
          )}
          {log.error && (
            <div className="px-4 py-3">
              <p className="mb-1.5 font-sans font-semibold uppercase text-xs tracking-wider text-red-400">Error</p>
              <pre className="text-red-400 whitespace-pre-wrap">{log.error}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default function ExecutionDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [execution, setExecution] = useState(null);
  const [loading, setLoading] = useState(true);
  const [liveLogs, setLiveLogs] = useState([]);
  const socketRef = useRef(null);

  useEffect(() => {
    api.get(`/executions/${id}`)
      .then(res => { setExecution(res.data.execution); })
      .catch(() => navigate('/executions'))
      .finally(() => setLoading(false));

    // Connect socket for live updates if execution is running
    const wsUrl = import.meta.env.VITE_WS_URL || 'http://localhost:5000';
    socketRef.current = io(wsUrl);
    socketRef.current.emit('join:execution', id);
    socketRef.current.on('execution:log', (log) => {
      setLiveLogs(prev => [...prev, log]);
    });
    socketRef.current.on('execution:complete', () => {
      // Reload to get final state
      api.get(`/executions/${id}`).then(res => setExecution(res.data.execution));
    });

    return () => socketRef.current?.disconnect();
  }, [id]);

  if (loading) return (
    <div className="flex items-center justify-center h-64"><Spinner size="lg" /></div>
  );

  if (!execution) return null;

  const logs = execution.logs?.length > 0 ? execution.logs : liveLogs;
  const isRunning = execution.status === 'running';

  return (
    <div className="p-6 max-w-4xl mx-auto animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => navigate('/executions')}
          className={`p-1.5 rounded-lg ${isDark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h1 className="text-xl font-bold">Execution Details</h1>
      </div>

      {/* Summary card */}
      <Card className="mb-6">
        <div className="flex flex-wrap gap-6">
          <div>
            <p className={`text-xs font-medium uppercase tracking-wider mb-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Workflow</p>
            <p className="font-semibold">{execution.workflowName || execution.workflow?.name || '—'}</p>
          </div>
          <div>
            <p className={`text-xs font-medium uppercase tracking-wider mb-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Status</p>
            <StatusBadge status={execution.status} />
          </div>
          <div>
            <p className={`text-xs font-medium uppercase tracking-wider mb-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Trigger</p>
            <Badge color="default">{execution.trigger}</Badge>
          </div>
          <div>
            <p className={`text-xs font-medium uppercase tracking-wider mb-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Duration</p>
            <p className="font-mono text-sm">{fmtDuration(execution.duration)}</p>
          </div>
          <div>
            <p className={`text-xs font-medium uppercase tracking-wider mb-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Started</p>
            <p className="text-sm">{new Date(execution.startedAt).toLocaleString()}</p>
          </div>
          <div>
            <p className={`text-xs font-medium uppercase tracking-wider mb-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Nodes</p>
            <p className="text-sm">{logs.length} executed</p>
          </div>
        </div>

        {execution.error && (
          <div className="mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30">
            <p className="text-red-400 text-sm font-mono">{execution.error}</p>
          </div>
        )}
      </Card>

      {/* Trigger data */}
      {execution.triggerData && Object.keys(execution.triggerData).length > 0 && (
        <Card className="mb-6">
          <h3 className="font-semibold text-sm mb-3">Trigger Data</h3>
          <pre className={`text-xs font-mono whitespace-pre-wrap break-all max-h-40 overflow-y-auto ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            {JSON.stringify(execution.triggerData, null, 2)}
          </pre>
        </Card>
      )}

      {/* Execution steps */}
      <div className="space-y-2">
        <h2 className="font-semibold mb-3 flex items-center gap-2">
          Execution Steps
          {isRunning && <Spinner size="sm" />}
        </h2>
        {logs.length === 0 ? (
          <p className={`text-sm text-center py-8 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
            {isRunning ? 'Waiting for logs...' : 'No logs recorded'}
          </p>
        ) : (
          logs.map((log, i) => (
            <LogEntry key={`${log.nodeId}-${i}`} log={log} isDark={isDark} />
          ))
        )}
      </div>
    </div>
  );
}
