/**
 * AppLayout - Main SaaS sidebar + topbar shell
 */
import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Workflow, PlayCircle, BookOpen, CreditCard,
  Settings, LogOut, Menu, X, Zap, Sun, Moon, Shield, ChevronRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Badge } from './components';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/workflows', icon: Workflow, label: 'Workflows' },
  { to: '/executions', icon: PlayCircle, label: 'Executions' },
  { to: '/templates', icon: BookOpen, label: 'Templates' },
  { to: '/billing', icon: CreditCard, label: 'Billing' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export default function AppLayout() {
  const { user, logout, isAdmin } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const bg = isDark ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-900';
  const sidebarBg = isDark ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200';
  const topbarBg = isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-white/80 border-slate-200';
  const navActive = isDark
    ? 'bg-indigo-600/20 text-indigo-400 border-l-2 border-indigo-500'
    : 'bg-indigo-50 text-indigo-700 border-l-2 border-indigo-600';
  const navInactive = isDark
    ? 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100';

  const planColor = { free: 'default', pro: 'forge', enterprise: 'warning' };

  return (
    <div className={`flex h-screen overflow-hidden ${bg} transition-colors duration-300`}>
      {sidebarOpen && <div className="fixed inset-0 z-20 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-30 w-60 border-r flex flex-col transition-transform duration-300 lg:relative lg:translate-x-0 ${sidebarBg} ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-5 py-4 border-b border-inherit">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-600/30">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <span className="text-base font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">FlowForge</span>
          <button className="ml-auto lg:hidden" onClick={() => setSidebarOpen(false)}><X className="w-4 h-4" /></button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${isActive ? navActive : navInactive}`}>
              <Icon className="w-4 h-4 shrink-0" />
              {label}
              {label === 'Billing' && user?.plan !== 'free' && (
                <Badge color="indigo" size="xs" className="ml-auto">{user?.plan}</Badge>
              )}
            </NavLink>
          ))}

          {isAdmin && (
            <>
              <div className={`my-2 border-t ${isDark ? 'border-slate-800' : 'border-slate-200'}`} />
              <NavLink to="/admin" className={({ isActive }) => `flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${isActive ? navActive : 'text-amber-400 hover:bg-amber-500/10'}`}>
                <Shield className="w-4 h-4 shrink-0" />
                Admin Panel
              </NavLink>
            </>
          )}
        </nav>

        {/* Plan badge */}
        {user?.plan === 'free' && (
          <div className="px-3 mb-2">
            <button onClick={() => navigate('/billing')} className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg bg-indigo-600/10 border border-indigo-500/20 hover:bg-indigo-600/20 transition-colors group">
              <div>
                <p className="text-xs font-semibold text-indigo-400">Free Plan</p>
                <p className="text-xs text-slate-500">Upgrade for more</p>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-indigo-400 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        )}

        {/* User */}
        <div className="p-3 border-t border-inherit">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-sm font-semibold shrink-0">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.name}</p>
              <p className={`text-xs truncate capitalize ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{user?.plan || 'free'} plan</p>
            </div>
            <button onClick={logout} className={`p-1.5 rounded-md transition-colors ${isDark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`} title="Logout">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className={`flex items-center gap-4 px-4 lg:px-5 py-3 border-b backdrop-blur-sm sticky top-0 z-10 ${topbarBg}`}>
          <button className="lg:hidden p-2 rounded-lg" onClick={() => setSidebarOpen(true)}>
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1" />
          <button onClick={toggleTheme} className={`p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}>
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button onClick={() => navigate('/workflows')} className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors shadow-lg shadow-indigo-600/20">
            <Zap className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">New Workflow</span>
          </button>
        </header>
        <main className="flex-1 overflow-y-auto"><Outlet /></main>
      </div>
    </div>
  );
}
