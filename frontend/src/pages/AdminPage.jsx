/**
 * AdminPage - User management, global stats, file uploads
 */

import React, { useEffect, useState, useRef } from 'react';
import { Shield, Users, Workflow, PlayCircle, Upload, Trash2, Image, RefreshCw } from 'lucide-react';
import api from '../utils/api';
import { useTheme } from '../context/ThemeContext';
import {
  Card, PageHeader, Button, Badge, StatCard, Spinner,
  Modal, Select, EmptyState
} from '../components/ui/components';
import toast from 'react-hot-toast';

export default function AdminPage() {
  const { isDark } = useTheme();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [uploads, setUploads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editUser, setEditUser] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef();

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'overview') {
        const res = await api.get('/admin/stats');
        setStats(res.data.stats);
      } else if (activeTab === 'users') {
        const res = await api.get('/admin/users?limit=50');
        setUsers(res.data.users);
      } else if (activeTab === 'uploads') {
        const res = await api.get('/admin/uploads');
        setUploads(res.data.files);
      }
    } catch { toast.error('Failed to load data'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [activeTab]);

  const handleUpdateUser = async (id, updates) => {
    try {
      const res = await api.put(`/admin/users/${id}`, updates);
      setUsers(u => u.map(x => x._id === id ? res.data.user : x));
      setEditUser(null);
      toast.success('User updated');
    } catch { toast.error('Update failed'); }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Delete this user and all their data?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers(u => u.filter(x => x._id !== id));
      toast.success('User deleted');
    } catch { toast.error('Delete failed'); }
  };

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await api.post('/admin/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } });
      setUploads(u => [res.data.file, ...u]);
      toast.success('File uploaded');
    } catch { toast.error('Upload failed'); }
    finally { setUploading(false); e.target.value = ''; }
  };

  const handleDeleteUpload = async (filename) => {
    if (!window.confirm('Delete this file?')) return;
    try {
      await api.delete(`/admin/uploads/${filename}`);
      setUploads(u => u.filter(x => x.filename !== filename));
      toast.success('File deleted');
    } catch { toast.error('Delete failed'); }
  };

  const fmtSize = (bytes) => {
    if (bytes < 1024) return `${bytes}B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)}KB`;
    return `${(bytes / 1048576).toFixed(1)}MB`;
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Shield },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'uploads', label: 'Uploads', icon: Upload },
  ];

  const hoverRow = isDark ? 'hover:bg-slate-700/30' : 'hover:bg-slate-50';
  const borderColor = isDark ? 'border-slate-700' : 'border-slate-200';

  return (
    <div className="p-6 max-w-7xl mx-auto animate-fade-in">
      <PageHeader
        title="Admin Panel"
        description="Manage users, view stats, and control the platform"
        actions={<Button variant="ghost" icon={RefreshCw} onClick={fetchData}>Refresh</Button>}
      />

      {/* Tabs */}
      <div className={`flex border-b mb-6 ${borderColor}`}>
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
              activeTab === id
                ? 'border-indigo-500 text-indigo-400'
                : `border-transparent ${isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-700'}`
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : (
        <>
          {/* Overview */}
          {activeTab === 'overview' && stats && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard label="Total Users" value={stats.totalUsers} icon={Users} color="indigo" />
                <StatCard label="Total Workflows" value={stats.totalWorkflows} icon={Workflow} color="info" />
                <StatCard label="Total Executions" value={stats.totalExecutions} icon={PlayCircle} color="success" />
                <StatCard
                  label="Success Rate"
                  value={stats.totalExecutions
                    ? `${Math.round((stats.executionsByStatus?.success || 0) / stats.totalExecutions * 100)}%`
                    : '—'}
                  icon={Shield}
                  color="success"
                />
              </div>

              {/* Recent executions */}
              {stats.recentExecutions?.length > 0 && (
                <Card padding={false}>
                  <div className={`px-5 py-3 border-b font-semibold text-sm ${borderColor}`}>Recent Activity</div>
                  <div className={`divide-y ${borderColor}`}>
                    {stats.recentExecutions.map(ex => (
                      <div key={ex._id} className="flex items-center gap-3 px-5 py-3">
                        <div className={`w-2 h-2 rounded-full ${ex.status === 'success' ? 'bg-emerald-400' : ex.status === 'error' ? 'bg-red-400' : 'bg-sky-400'}`} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm truncate">{ex.workflowName || ex.workflow?.name}</p>
                          <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{ex.owner?.name} ({ex.owner?.email})</p>
                        </div>
                        <Badge color={ex.status === 'success' ? 'success' : ex.status === 'error' ? 'danger' : 'info'}>{ex.status}</Badge>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>
          )}

          {/* Users */}
          {activeTab === 'users' && (
            <div className="animate-fade-in">
              {users.length === 0 ? (
                <EmptyState icon={Users} title="No users found" />
              ) : (
                <Card padding={false}>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className={`border-b ${borderColor}`}>
                          {['User', 'Role', 'Status', 'Last Login', 'Actions'].map(h => (
                            <th key={h} className={`px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className={`divide-y ${borderColor}`}>
                        {users.map(u => (
                          <tr key={u._id} className={`transition-colors ${hoverRow}`}>
                            <td className="px-5 py-3.5">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-indigo-600/20 flex items-center justify-center text-indigo-400 font-semibold text-sm">
                                  {u.name?.[0]?.toUpperCase()}
                                </div>
                                <div>
                                  <p className="font-medium">{u.name}</p>
                                  <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{u.email}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-5 py-3.5">
                              <Badge color={u.role === 'admin' ? 'forge' : 'default'}>{u.role}</Badge>
                            </td>
                            <td className="px-5 py-3.5">
                              <Badge color={u.isActive ? 'success' : 'danger'}>{u.isActive ? 'Active' : 'Inactive'}</Badge>
                            </td>
                            <td className={`px-5 py-3.5 text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                              {u.lastLogin ? new Date(u.lastLogin).toLocaleDateString() : 'Never'}
                            </td>
                            <td className="px-5 py-3.5">
                              <div className="flex gap-1">
                                <Button size="sm" variant="ghost" onClick={() => setEditUser(u)}>Edit</Button>
                                <Button size="sm" variant="danger" onClick={() => handleDeleteUser(u._id)}>
                                  <Trash2 className="w-3.5 h-3.5" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              )}
            </div>
          )}

          {/* Uploads */}
          {activeTab === 'uploads' && (
            <div className="animate-fade-in space-y-4">
              <div className="flex items-center gap-3">
                <input ref={fileRef} type="file" accept="image/*,video/*,.pdf,.svg" className="hidden" onChange={handleUpload} />
                <Button icon={Upload} onClick={() => fileRef.current?.click()} loading={uploading}>
                  Upload File
                </Button>
                <span className={`text-sm ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                  Images, videos, PDFs (max 10MB)
                </span>
              </div>

              {uploads.length === 0 ? (
                <EmptyState icon={Image} title="No uploads yet" description="Upload images and files to use in your workflows" />
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {uploads.map(f => (
                    <Card key={f.filename} padding={false} className="overflow-hidden group">
                      <div className={`aspect-video flex items-center justify-center ${isDark ? 'bg-slate-700' : 'bg-slate-100'}`}>
                        {/\.(jpg|jpeg|png|gif|webp|svg)$/i.test(f.filename) ? (
                          <img src={f.url} alt={f.filename} className="w-full h-full object-cover" />
                        ) : (
                          <div className="text-3xl">{/\.pdf$/i.test(f.filename) ? '📄' : '🎬'}</div>
                        )}
                      </div>
                      <div className={`p-3 border-t ${borderColor}`}>
                        <p className="text-xs font-medium truncate">{f.filename}</p>
                        <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{fmtSize(f.size)}</p>
                        <div className="flex gap-1.5 mt-2">
                          <button
                            onClick={() => { navigator.clipboard.writeText(f.url); toast.success('URL copied'); }}
                            className="flex-1 text-xs py-1 rounded border border-indigo-500/40 text-indigo-400 hover:bg-indigo-600/10 transition-colors"
                          >
                            Copy URL
                          </button>
                          <button
                            onClick={() => handleDeleteUpload(f.filename)}
                            className="p-1 rounded border border-red-500/40 text-red-400 hover:bg-red-600/10 transition-colors"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Edit user modal */}
      {editUser && (
        <Modal open={!!editUser} onClose={() => setEditUser(null)} title={`Edit: ${editUser.name}`}>
          <div className="space-y-4">
            <Select
              label="Role"
              value={editUser.role}
              onChange={e => setEditUser(u => ({ ...u, role: e.target.value }))}
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </Select>
            <Select
              label="Status"
              value={editUser.isActive ? 'active' : 'inactive'}
              onChange={e => setEditUser(u => ({ ...u, isActive: e.target.value === 'active' }))}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Select>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="ghost" onClick={() => setEditUser(null)}>Cancel</Button>
              <Button onClick={() => handleUpdateUser(editUser._id, { role: editUser.role, isActive: editUser.isActive })}>
                Save Changes
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
