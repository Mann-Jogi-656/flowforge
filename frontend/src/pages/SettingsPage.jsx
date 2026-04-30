/**
 * SettingsPage - User profile and preferences
 */

import React, { useState } from 'react';
import { User, Lock, Palette, Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../utils/api';
import { Card, PageHeader, Button, Input } from '../components/ui/components';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const { user, updateUser } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState('profile');
  const [saving, setSaving] = useState(false);

  const [profileForm, setProfileForm] = useState({ name: user?.name || '', email: user?.email || '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwErrors, setPwErrors] = useState({});

  const handleProfileSave = async () => {
    setSaving(true);
    try {
      await updateUser({ name: profileForm.name });
      toast.success('Profile updated');
    } catch (e) {
      toast.error(e.message || 'Update failed');
    } finally { setSaving(false); }
  };

  const handlePasswordSave = async () => {
    const errors = {};
    if (!pwForm.currentPassword) errors.currentPassword = 'Required';
    if (!pwForm.newPassword || pwForm.newPassword.length < 6) errors.newPassword = 'Min 6 chars';
    if (pwForm.newPassword !== pwForm.confirm) errors.confirm = 'Passwords do not match';
    setPwErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSaving(true);
    try {
      await api.put('/auth/change-password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      toast.success('Password changed');
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (e) {
      toast.error(e.message || 'Password change failed');
    } finally { setSaving(false); }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'security', label: 'Security', icon: Lock },
    { id: 'appearance', label: 'Appearance', icon: Palette },
  ];

  const borderColor = isDark ? 'border-slate-700' : 'border-slate-200';

  return (
    <div className="p-6 max-w-3xl mx-auto animate-fade-in">
      <PageHeader title="Settings" description="Manage your account and preferences" />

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

      {activeTab === 'profile' && (
        <Card className="animate-fade-in">
          <h2 className="font-semibold mb-5">Profile Information</h2>
          <div className="space-y-4">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-full bg-indigo-600/20 flex items-center justify-center text-indigo-400 text-2xl font-bold">
                {user?.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <p className="font-semibold">{user?.name}</p>
                <p className={`text-sm ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{user?.role}</p>
              </div>
            </div>
            <Input
              label="Full Name"
              value={profileForm.name}
              onChange={e => setProfileForm(f => ({ ...f, name: e.target.value }))}
            />
            <Input
              label="Email"
              value={profileForm.email}
              disabled
              className="opacity-60 cursor-not-allowed"
            />
            <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Email cannot be changed.</p>
            <div className="flex justify-end pt-2">
              <Button onClick={handleProfileSave} loading={saving}>Save Profile</Button>
            </div>
          </div>
        </Card>
      )}

      {activeTab === 'security' && (
        <Card className="animate-fade-in">
          <h2 className="font-semibold mb-5">Change Password</h2>
          <div className="space-y-4">
            <Input
              label="Current Password"
              type="password"
              value={pwForm.currentPassword}
              onChange={e => setPwForm(f => ({ ...f, currentPassword: e.target.value }))}
              error={pwErrors.currentPassword}
            />
            <Input
              label="New Password"
              type="password"
              value={pwForm.newPassword}
              onChange={e => setPwForm(f => ({ ...f, newPassword: e.target.value }))}
              error={pwErrors.newPassword}
            />
            <Input
              label="Confirm New Password"
              type="password"
              value={pwForm.confirm}
              onChange={e => setPwForm(f => ({ ...f, confirm: e.target.value }))}
              error={pwErrors.confirm}
            />
            <div className="flex justify-end pt-2">
              <Button onClick={handlePasswordSave} loading={saving}>Change Password</Button>
            </div>
          </div>
        </Card>
      )}

      {activeTab === 'appearance' && (
        <Card className="animate-fade-in">
          <h2 className="font-semibold mb-5">Appearance</h2>
          <div className="space-y-4">
            <div>
              <p className={`text-sm font-medium mb-3 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Theme</p>
              <div className="flex gap-3">
                {['dark', 'light'].map(t => (
                  <button
                    key={t}
                    onClick={() => { if ((t === 'dark') !== isDark) toggleTheme(); }}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border text-sm font-medium transition-all ${
                      (t === 'dark') === isDark
                        ? 'border-indigo-500 bg-indigo-600/10 text-indigo-400'
                        : `${isDark ? 'border-slate-700 text-slate-400 hover:border-slate-600' : 'border-slate-200 text-slate-500 hover:border-slate-300'}`
                    }`}
                  >
                    {t === 'dark' ? '🌙 Dark' : '☀️ Light'}
                  </button>
                ))}
              </div>
            </div>

            <div className={`p-4 rounded-lg border ${isDark ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-slate-50'}`}>
              <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Your theme preference is saved locally and will be remembered across sessions.
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
