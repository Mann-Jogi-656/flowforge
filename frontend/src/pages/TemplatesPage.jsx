/**
 * TemplatesPage - Browse and use pre-built workflow templates
 */

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, ArrowRight, Search, Tag } from 'lucide-react';
import api from '../utils/api';
import { useTheme } from '../context/ThemeContext';
import { Card, PageHeader, Button, Badge, Spinner, EmptyState } from '../components/ui/components';
import toast from 'react-hot-toast';

const CATEGORIES = [
  { id: 'all', label: 'All Templates' },
  { id: 'lead', label: '🎯 Lead Gen' },
  { id: 'email', label: '📧 Email' },
  { id: 'crm', label: '⏰ CRM' },
  { id: 'data', label: '🔄 Data Sync' },
  { id: 'notification', label: '🔔 Notifications' },
];

export default function TemplatesPage() {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [using, setUsing] = useState(null);

  useEffect(() => {
    const fetchTemplates = async () => {
      setLoading(true);
      try {
        const res = await api.get('/templates', { params: { category: category === 'all' ? '' : category } });
        setTemplates(res.data.templates);
      } catch { toast.error('Failed to load templates'); }
      finally { setLoading(false); }
    };
    fetchTemplates();
  }, [category]);

  const handleUse = async (id) => {
    setUsing(id);
    try {
      const res = await api.post(`/templates/${id}/use`);
      toast.success('Workflow created from template!');
      navigate(`/workflows/${res.data.workflow._id}/edit`);
    } catch (e) {
      toast.error(e.message || 'Failed to use template');
    } finally { setUsing(null); }
  };

  const filtered = templates.filter(t =>
    !search || t.name.toLowerCase().includes(search.toLowerCase()) || t.description.toLowerCase().includes(search.toLowerCase())
  );

  const bg = isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200';
  const tabActive = 'bg-indigo-600 text-white';
  const tabInactive = isDark ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-700' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100';

  return (
    <div className="p-6 max-w-7xl mx-auto animate-fade-in">
      <PageHeader
        title="Templates"
        description="Start with a pre-built workflow and customize it to your needs"
      />

      {/* Search + Category filter */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search templates..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className={`w-full pl-9 pr-4 py-2 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500
              ${isDark ? 'bg-slate-800 border-slate-700 text-slate-100 placeholder-slate-600' : 'bg-white border-slate-200 text-slate-900 placeholder-slate-400'}`}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${category === cat.id ? tabActive : tabInactive}`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={Zap} title="No templates found" description="Try a different search or category" />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map(t => (
            <div
              key={t._id}
              className={`rounded-2xl border ${bg} p-6 flex flex-col hover:border-indigo-500/50 transition-all group hover:-translate-y-0.5 shadow-sm`}
            >
              <div className="flex items-start justify-between mb-4">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                  style={{ background: (t.color || '#6366f1') + '20', border: `1px solid ${t.color || '#6366f1'}40` }}
                >
                  {t.icon || '⚡'}
                </div>
                <span className={`text-xs px-2 py-1 rounded-full capitalize ${isDark ? 'bg-slate-700 text-slate-400' : 'bg-slate-100 text-slate-500'}`}>
                  {t.category}
                </span>
              </div>

              <h3 className="font-semibold text-base mb-2 group-hover:text-indigo-400 transition-colors">{t.name}</h3>
              <p className={`text-sm mb-4 flex-1 leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{t.description}</p>

              {/* Node count */}
              <div className={`flex items-center gap-3 text-xs mb-4 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                <span>{t.nodes?.length || 0} nodes</span>
                <span>•</span>
                <span>{t.usageCount || 0} uses</span>
              </div>

              {/* Tags */}
              {t.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {t.tags.map(tag => (
                    <span key={tag} className={`text-xs px-2 py-0.5 rounded-full ${isDark ? 'bg-slate-700 text-slate-500' : 'bg-slate-100 text-slate-400'}`}>
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <Button
                onClick={() => handleUse(t._id)}
                loading={using === t._id}
                className="w-full justify-center"
                size="sm"
                icon={ArrowRight}
              >
                Use Template
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
