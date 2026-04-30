/**
 * Dashboard Page - Overview stats and recent activity
 */

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Workflow, PlayCircle, CheckCircle2, XCircle, Clock, Plus, ArrowRight, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../utils/api';
import { Card, StatCard, Button, Badge, StatusBadge, Spinner, PageHeader } from '../components/ui/components';

const timeAgo = (date) => {
  const s = Math.floor((Date.now() - new Date(date)) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
};

export default function DashboardPage() {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [executions, setExecutions] = useState([]);
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [exRes, wfRes] = await Promise.all([
          api.get('/executions?limit=6'),
          api.get('/workflows?limit=5'),
        ]);
        setExecutions(exRes.data.executions);
        setWorkflows(wfRes.data.workflows);

        // Build local stats
        const stats = {
          totalWorkflows: wfRes.data.pagination?.total || 0,
          totalExecutions: exRes.data.pagination?.total || 0,
          successCount: exRes.data.executions.filter(e => e.status === 'success').length,
          errorCount: exRes.data.executions.filter(e => e.status === 'error').length,
        };
        setData(stats);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Spinner size="lg" />
    </div>
  );

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{greeting}, {user?.name?.split(' ')[0]} 👋</h1>
          <p className={`text-sm mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Here's what's happening with your workflows
          </p>
        </div>
        <Button icon={Plus} onClick={() => navigate('/workflows')}>
          New Workflow
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Workflows" value={data?.totalWorkflows ?? 0} icon={Workflow} color="indigo" />
        <StatCard label="Total Executions" value={data?.totalExecutions ?? 0} icon={PlayCircle} color="info" />
        <StatCard label="Successful" value={data?.successCount ?? 0} icon={CheckCircle2} color="success" />
        <StatCard label="Errors" value={data?.errorCount ?? 0} icon={XCircle} color="danger" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Executions */}
        <Card padding={false}>
          <div className={`flex items-center justify-between px-5 py-4 border-b ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
            <h2 className="font-semibold">Recent Executions</h2>
            <button onClick={() => navigate('/executions')} className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="divide-y divide-inherit">
            {executions.length === 0 ? (
              <p className={`text-sm px-5 py-8 text-center ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>No executions yet</p>
            ) : executions.map(ex => (
              <div
                key={ex._id}
                onClick={() => navigate(`/executions/${ex._id}`)}
                className={`flex items-center gap-3 px-5 py-3.5 cursor-pointer transition-colors ${isDark ? 'hover:bg-slate-700/50' : 'hover:bg-slate-50'}`}
              >
                <div className={`w-2 h-2 rounded-full shrink-0 ${ex.status === 'success' ? 'bg-emerald-400' : ex.status === 'error' ? 'bg-red-400' : 'bg-sky-400'}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{ex.workflowName || ex.workflow?.name || 'Workflow'}</p>
                  <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                    {ex.trigger} • {timeAgo(ex.createdAt)}
                  </p>
                </div>
                <StatusBadge status={ex.status} />
              </div>
            ))}
          </div>
        </Card>

        {/* Recent Workflows */}
        <Card padding={false}>
          <div className={`flex items-center justify-between px-5 py-4 border-b ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
            <h2 className="font-semibold">My Workflows</h2>
            <button onClick={() => navigate('/workflows')} className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="divide-y divide-inherit">
            {workflows.length === 0 ? (
              <div className="px-5 py-8 text-center">
                <p className={`text-sm mb-3 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>No workflows yet</p>
                <Button size="sm" icon={Plus} onClick={() => navigate('/workflows')}>Create your first</Button>
              </div>
            ) : workflows.map(wf => (
              <div
                key={wf._id}
                onClick={() => navigate(`/workflows/${wf._id}/edit`)}
                className={`flex items-center gap-3 px-5 py-3.5 cursor-pointer transition-colors ${isDark ? 'hover:bg-slate-700/50' : 'hover:bg-slate-50'}`}
              >
                <div className="w-8 h-8 rounded-lg bg-indigo-600/20 flex items-center justify-center shrink-0">
                  <Zap className="w-4 h-4 text-indigo-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{wf.name}</p>
                  <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                    {wf.nodes?.length || 0} nodes • {wf.executionCount || 0} runs
                  </p>
                </div>
                <Badge color={wf.isActive ? 'success' : 'default'}>
                  {wf.isActive ? 'Active' : 'Draft'}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Quick start banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 border border-indigo-700/50 p-6">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-64 h-64 bg-indigo-400 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-64 h-64 bg-indigo-600 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
        </div>
        <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-white">Ready to automate?</h3>
            <p className="text-indigo-300 text-sm mt-1">Build your first workflow with webhooks, HTTP requests, and more.</p>
          </div>
          <Button onClick={() => navigate('/workflows')} size="lg" className="bg-white text-indigo-800 hover:bg-indigo-50 shadow-none shrink-0">
            Get Started <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
