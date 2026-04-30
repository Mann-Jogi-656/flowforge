/**
 * AdminDashboard - Full SaaS Super Admin Panel
 * Routes: /admin/*
 */

import React, { useEffect, useState, useCallback } from 'react';
import { Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, CreditCard, BookOpen, Activity,
  LogOut, Zap, Shield, TrendingUp, CheckCircle2, XCircle,
  Trash2, Edit2, RefreshCw, UserCheck, Search, Plus, ArrowLeft
} from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Card, Button, Badge, StatCard, Spinner, Modal, Input, Select, EmptyState, Textarea } from '../components/ui/components';
import toast from 'react-hot-toast';

// ---- Sidebar ----
const AdminSidebar = ({ isDark }) => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const links = [
    { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
    { to: '/admin/users', icon: Users, label: 'Users' },
    { to: '/admin/subscriptions', icon: CreditCard, label: 'Subscriptions' },
    { to: '/admin/templates', icon: BookOpen, label: 'Templates' },
    { to: '/admin/logs', icon: Activity, label: 'System Logs' },
  ];

  const bg = isDark ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200';
  const active = 'bg-indigo-600/20 text-indigo-400 border-l-2 border-indigo-500';
  const inactive = isDark ? 'text-slate-400 hover:text-white hover:bg-slate-800' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100';

  return (
    <aside className={`w-56 flex flex-col border-r ${bg} shrink-0`}>
      <div className="flex items-center gap-2 px-4 py-4 border-b border-inherit">
        <div className="w-7 h-7 bg-indigo-600 rounded flex items-center justify-center">
          <Zap className="w-4 h-4 text-white" />
        </div>
        <div>
          <span className="text-sm font-bold">FlowForge</span>
          <div className="flex items-center gap-1">
            <Shield className="w-2.5 h-2.5 text-amber-400" />
            <span className="text-xs text-amber-400 font-medium">Admin</span>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-2 space-y-0.5">
        {links.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${isActive ? active : inactive}`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-inherit space-y-1">
        <button onClick={() => navigate('/dashboard')} className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${inactive}`}>
          <ArrowLeft className="w-4 h-4" /> Back to App
        </button>
        <button onClick={logout} className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors text-red-400 hover:bg-red-500/10`}>
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </div>
    </aside>
  );
};

// ---- Admin Overview ----
const AdminOverview = ({ isDark }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/stats').then(r => setStats(r.data.stats)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-16"><Spinner size="lg" /></div>;

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <h1 className="text-xl font-bold">Admin Dashboard</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Users" value={stats?.totalUsers ?? 0} icon={Users} color="indigo" />
        <StatCard label="Total Workflows" value={stats?.totalWorkflows ?? 0} icon={Zap} color="info" />
        <StatCard label="Total Executions" value={stats?.totalExecutions ?? 0} icon={Activity} color="success" />
        <StatCard
          label="Success Rate"
          value={stats?.totalExecutions ? `${Math.round(((stats.executionsByStatus?.success || 0) / stats.totalExecutions) * 100)}%` : '—'}
          icon={TrendingUp} color="success"
        />
      </div>

      {/* Recent executions */}
      {stats?.recentExecutions?.length > 0 && (
        <Card padding={false}>
          <div className={`px-5 py-3 border-b font-semibold text-sm ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>Recent Executions</div>
          <div className={`divide-y ${isDark ? 'divide-slate-700' : 'divide-slate-200'}`}>
            {stats.recentExecutions.slice(0, 8).map(ex => (
              <div key={ex._id} className="flex items-center gap-3 px-5 py-3 text-sm">
                <div className={`w-2 h-2 rounded-full shrink-0 ${ex.status === 'success' ? 'bg-emerald-400' : 'bg-red-400'}`} />
                <div className="flex-1 min-w-0">
                  <span className="truncate">{ex.workflowName || 'Workflow'}</span>
                  <span className={`ml-2 text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{ex.owner?.name}</span>
                </div>
                <Badge color={ex.status === 'success' ? 'success' : 'danger'}>{ex.status}</Badge>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};

// ---- Users Management ----
const AdminUsers = ({ isDark }) => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editUser, setEditUser] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const r = await api.get('/admin/users', { params: { search, limit: 100 } });
      setUsers(r.data.users);
    } finally { setLoading(false); }
  }, [search]);

  useEffect(() => { const t = setTimeout(fetch, search ? 400 : 0); return () => clearTimeout(t); }, [fetch, search]);

  const handleUpdate = async () => {
    setSaving(true);
    try {
      const r = await api.put(`/admin/users/${editUser._id}`, { role: editUser.role, isActive: editUser.isActive, plan: editUser.plan });
      setUsers(u => u.map(x => x._id === editUser._id ? r.data.user : x));
      setEditUser(null);
      toast.success('User updated');
    } catch { toast.error('Update failed'); } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user and all their data?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers(u => u.filter(x => x._id !== id));
      toast.success('User deleted');
    } catch { toast.error('Delete failed'); }
  };

  const handleImpersonate = async (user) => {
    try {
      // Store current token, set impersonation token
      const r = await api.post(`/admin/impersonate/${user._id}`);
      localStorage.setItem('ff_admin_token', localStorage.getItem('ff_token'));
      localStorage.setItem('ff_token', r.data.token);
      toast.success(`Now viewing as ${user.name}`);
      navigate('/dashboard');
      window.location.reload();
    } catch { toast.error('Impersonation failed'); }
  };

  const hRow = isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50';
  const border = isDark ? 'border-slate-700' : 'border-slate-200';

  return (
    <div className="p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold">Users ({users.length})</h1>
        <button onClick={fetch} className="p-2 text-slate-400 hover:text-white"><RefreshCw className="w-4 h-4" /></button>
      </div>

      <div className="relative max-w-sm mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users..."
          className={`w-full pl-9 pr-4 py-2 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${isDark ? 'bg-slate-800 border-slate-700 text-white placeholder-slate-500' : 'bg-white border-slate-200'}`} />
      </div>

      {loading ? <div className="flex justify-center py-12"><Spinner size="lg" /></div> : (
        <Card padding={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className={`border-b ${border}`}>
                {['User', 'Plan', 'Role', 'Workflows', 'Executions', 'Status', 'Actions'].map(h => (
                  <th key={h} className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{h}</th>
                ))}
              </tr></thead>
              <tbody className={`divide-y ${border}`}>
                {users.map(u => (
                  <tr key={u._id} className={`transition-colors ${hRow}`}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-indigo-600/20 flex items-center justify-center text-indigo-400 font-semibold text-xs shrink-0">
                          {u.name?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-sm">{u.name}</p>
                          <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge color={u.plan === 'pro' ? 'forge' : u.plan === 'enterprise' ? 'warning' : 'default'}>
                        {u.plan || 'free'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge color={u.role === 'admin' ? 'danger' : 'default'}>{u.role}</Badge>
                    </td>
                    <td className={`px-4 py-3 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{u.usage?.workflowCount || 0}</td>
                    <td className={`px-4 py-3 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{u.usage?.executionCount || 0}</td>
                    <td className="px-4 py-3">
                      <Badge color={u.isActive ? 'success' : 'danger'}>{u.isActive ? 'Active' : 'Inactive'}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => setEditUser({ ...u })} className="p-1.5 rounded hover:bg-indigo-500/20 text-indigo-400 transition-colors" title="Edit">
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleImpersonate(u)} className="p-1.5 rounded hover:bg-amber-500/20 text-amber-400 transition-colors" title="Login as user">
                          <UserCheck className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleDelete(u._id)} className="p-1.5 rounded hover:bg-red-500/20 text-red-400 transition-colors" title="Delete">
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

      {editUser && (
        <Modal open={!!editUser} onClose={() => setEditUser(null)} title={`Edit: ${editUser.name}`}>
          <div className="space-y-4">
            <Select label="Plan" value={editUser.plan || 'free'} onChange={e => setEditUser(u => ({ ...u, plan: e.target.value }))}>
              <option value="free">Free</option>
              <option value="pro">Pro</option>
              <option value="enterprise">Enterprise</option>
            </Select>
            <Select label="Role" value={editUser.role} onChange={e => setEditUser(u => ({ ...u, role: e.target.value }))}>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </Select>
            <Select label="Status" value={editUser.isActive ? 'active' : 'inactive'} onChange={e => setEditUser(u => ({ ...u, isActive: e.target.value === 'active' }))}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Select>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="ghost" onClick={() => setEditUser(null)}>Cancel</Button>
              <Button onClick={handleUpdate} loading={saving}>Save Changes</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ---- Subscriptions ----
const AdminSubscriptions = ({ isDark }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/users?limit=100').then(r => setUsers(r.data.users)).finally(() => setLoading(false));
  }, []);

  const planCounts = users.reduce((acc, u) => { acc[u.plan || 'free'] = (acc[u.plan || 'free'] || 0) + 1; return acc; }, {});
  const border = isDark ? 'border-slate-700' : 'border-slate-200';

  return (
    <div className="p-6 animate-fade-in">
      <h1 className="text-xl font-bold mb-6">Subscriptions</h1>
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { plan: 'free', label: 'Free', color: 'text-slate-400', bg: 'bg-slate-500/10' },
          { plan: 'pro', label: 'Pro', color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
          { plan: 'enterprise', label: 'Enterprise', color: 'text-amber-400', bg: 'bg-amber-500/10' },
        ].map(({ plan, label, color, bg }) => (
          <Card key={plan}>
            <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl ${bg} mb-3`}>
              <span className={`text-lg font-bold ${color}`}>{planCounts[plan] || 0}</span>
            </div>
            <p className="text-sm text-slate-400">{label} Users</p>
          </Card>
        ))}
      </div>

      {loading ? <div className="flex justify-center py-8"><Spinner /></div> : (
        <Card padding={false}>
          <div className={`px-5 py-3 border-b font-semibold text-sm ${border}`}>All Subscriptions</div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className={`border-b ${border}`}>
                {['User', 'Plan', 'Member Since', 'Executions Used'].map(h => (
                  <th key={h} className={`px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{h}</th>
                ))}
              </tr></thead>
              <tbody className={`divide-y ${border}`}>
                {users.map(u => (
                  <tr key={u._id} className={`${isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'} transition-colors`}>
                    <td className="px-5 py-3">
                      <p className="font-medium">{u.name}</p>
                      <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{u.email}</p>
                    </td>
                    <td className="px-5 py-3">
                      <Badge color={u.plan === 'pro' ? 'forge' : u.plan === 'enterprise' ? 'warning' : 'default'}>{u.plan || 'free'}</Badge>
                    </td>
                    <td className={`px-5 py-3 text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td className={`px-5 py-3 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{u.usage?.executionCount || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};

// ---- Template Management ----
const AdminTemplates = ({ isDark }) => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', category: 'custom', icon: '⚡', color: '#6366f1', tags: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/templates').then(r => setTemplates(r.data.templates)).finally(() => setLoading(false));
  }, []);

  const handleCreate = async () => {
    setSaving(true);
    try {
      const r = await api.post('/templates', { ...form, tags: form.tags.split(',').map(t => t.trim()).filter(Boolean), nodes: [], edges: [] });
      setTemplates(t => [r.data.template, ...t]);
      setShowCreate(false);
      setForm({ name: '', description: '', category: 'custom', icon: '⚡', color: '#6366f1', tags: '' });
      toast.success('Template created');
    } catch { toast.error('Create failed'); } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this template?')) return;
    try {
      await api.delete(`/templates/${id}`);
      setTemplates(t => t.filter(x => x._id !== id));
      toast.success('Template deleted');
    } catch { toast.error('Delete failed'); }
  };

  const border = isDark ? 'border-slate-700' : 'border-slate-200';

  return (
    <div className="p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold">Templates ({templates.length})</h1>
        <Button icon={Plus} onClick={() => setShowCreate(true)}>New Template</Button>
      </div>

      {loading ? <div className="flex justify-center py-8"><Spinner /></div> : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {templates.map(t => (
            <Card key={t._id} className="relative">
              <div className="flex items-start justify-between mb-3">
                <div className="text-2xl">{t.icon}</div>
                <div className="flex gap-1">
                  <button onClick={() => handleDelete(t._id)} className="p-1.5 rounded hover:bg-red-500/20 text-red-400 transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <h3 className="font-semibold text-sm mb-1">{t.name}</h3>
              <p className={`text-xs mb-3 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{t.description}</p>
              <div className="flex items-center justify-between text-xs">
                <Badge color="default">{t.category}</Badge>
                <span className={isDark ? 'text-slate-500' : 'text-slate-400'}>{t.usageCount} uses</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Create Template">
        <div className="space-y-4">
          <Input label="Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Template name" />
          <Textarea label="Description" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Icon (emoji)" value={form.icon} onChange={e => setForm(f => ({ ...f, icon: e.target.value }))} />
            <Input label="Color (hex)" value={form.color} onChange={e => setForm(f => ({ ...f, color: e.target.value }))} />
          </div>
          <Select label="Category" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
            {['lead', 'email', 'crm', 'ecommerce', 'notification', 'data', 'custom'].map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </Select>
          <Input label="Tags (comma separated)" value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} placeholder="email, webhook, crm" />
          <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Note: Add nodes/edges by editing via the workflow editor after creation.</p>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button onClick={handleCreate} loading={saving}>Create Template</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

// ---- System Logs ----
const AdminLogs = ({ isDark }) => {
  const [executions, setExecutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('error');

  useEffect(() => {
    api.get(`/executions?limit=50&status=${filter}`).then(r => setExecutions(r.data.executions)).finally(() => setLoading(false));
  }, [filter]);

  const border = isDark ? 'border-slate-700' : 'border-slate-200';

  return (
    <div className="p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold">System Logs</h1>
        <div className="flex gap-2">
          {['error', 'success', 'running'].map(s => (
            <button key={s} onClick={() => setFilter(s)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filter === s ? 'bg-indigo-600 text-white' : (isDark ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-500')}`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading ? <div className="flex justify-center py-8"><Spinner /></div> : executions.length === 0 ? (
        <EmptyState icon={Activity} title={`No ${filter} executions`} />
      ) : (
        <Card padding={false}>
          <div className={`divide-y ${border}`}>
            {executions.map(ex => (
              <div key={ex._id} className="flex items-center gap-3 px-5 py-3.5">
                {ex.status === 'success'
                  ? <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  : <XCircle className="w-4 h-4 text-red-400 shrink-0" />}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{ex.workflowName}</p>
                  {ex.error && <p className="text-xs text-red-400 truncate">{ex.error}</p>}
                  <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{new Date(ex.createdAt).toLocaleString()}</p>
                </div>
                <Badge color={ex.status === 'success' ? 'success' : 'danger'}>{ex.status}</Badge>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};

// ---- Main Admin Layout ----
export default function AdminDashboard() {
  const { isDark } = useTheme();
  const bg = isDark ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-900';

  return (
    <div className={`flex h-screen overflow-hidden ${bg}`}>
      <AdminSidebar isDark={isDark} />
      <main className="flex-1 overflow-y-auto">
        <Routes>
          <Route index element={<AdminOverview isDark={isDark} />} />
          <Route path="users" element={<AdminUsers isDark={isDark} />} />
          <Route path="subscriptions" element={<AdminSubscriptions isDark={isDark} />} />
          <Route path="templates" element={<AdminTemplates isDark={isDark} />} />
          <Route path="logs" element={<AdminLogs isDark={isDark} />} />
        </Routes>
      </main>
    </div>
  );
}
