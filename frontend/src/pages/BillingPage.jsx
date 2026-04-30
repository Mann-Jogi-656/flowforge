/**
 * BillingPage - Plan management and usage tracking
 */

import React, { useState } from 'react';
import { CheckCircle2, Zap, Crown, Building2, BarChart3 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Card, PageHeader, Button, Badge } from '../components/ui/components';
import toast from 'react-hot-toast';
import api from '../utils/api';

const PLANS = [
  {
    id: 'free', name: 'Free', price: '$0', icon: Zap, color: 'text-slate-400', iconBg: 'bg-slate-500/10',
    features: ['3 Workflows', '100 Executions/month', 'Webhook triggers', 'Email nodes', 'Community support'],
    limits: { workflows: 3, executions: 100 },
  },
  {
    id: 'pro', name: 'Pro', price: '$29/mo', icon: Crown, color: 'text-indigo-400', iconBg: 'bg-indigo-500/10',
    features: ['50 Workflows', '10,000 Executions/month', 'All node types', 'Priority support', 'Templates library', 'API access'],
    limits: { workflows: 50, executions: 10000 },
    popular: true,
  },
  {
    id: 'enterprise', name: 'Enterprise', price: '$99/mo', icon: Building2, color: 'text-amber-400', iconBg: 'bg-amber-500/10',
    features: ['Unlimited Workflows', 'Unlimited Executions', 'Custom integrations', 'SLA guarantee', 'Dedicated support'],
    limits: { workflows: 999, executions: 999999 },
  },
];

const UsageBar = ({ label, used, max, color = 'bg-indigo-500' }) => {
  const pct = max > 0 ? Math.min((used / max) * 100, 100) : 0;
  const warning = pct > 80;
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-sm">
        <span className="text-slate-400">{label}</span>
        <span className={warning ? 'text-amber-400 font-semibold' : 'text-slate-300'}>
          {used.toLocaleString()} / {max >= 999999 ? '∞' : max.toLocaleString()}
        </span>
      </div>
      <div className="h-2 rounded-full bg-slate-700 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${warning ? 'bg-amber-500' : color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

export default function BillingPage() {
  const { user, updateUser } = useAuth();
  const { isDark } = useTheme();
  const [upgrading, setUpgrading] = useState(null);

  const currentPlan = PLANS.find(p => p.id === (user?.plan || 'free'));
  const limits = currentPlan?.limits || { workflows: 3, executions: 100 };

  const handleUpgrade = async (planId) => {
    if (planId === user?.plan) return;
    setUpgrading(planId);
    try {
      // In production, this would redirect to payment gateway
      await api.put('/auth/profile', { plan: planId });
      await updateUser({ plan: planId });
      toast.success(`Upgraded to ${planId.charAt(0).toUpperCase() + planId.slice(1)} plan!`);
    } catch {
      toast.error('Upgrade failed. Please try again.');
    } finally { setUpgrading(null); }
  };

  const bg = isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200';
  const divider = isDark ? 'border-slate-700' : 'border-slate-200';

  return (
    <div className="p-6 max-w-5xl mx-auto animate-fade-in">
      <PageHeader title="Billing & Plans" description="Manage your subscription and monitor usage" />

      {/* Current plan card */}
      <Card className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Current Plan</p>
            <div className="flex items-center gap-2 mt-1">
              <h2 className="text-2xl font-bold capitalize">{user?.plan || 'free'}</h2>
              <Badge color={user?.plan === 'pro' ? 'forge' : user?.plan === 'enterprise' ? 'warning' : 'default'}>
                {user?.plan === 'free' ? 'Free' : 'Active'}
              </Badge>
            </div>
          </div>
          {user?.plan === 'free' && (
            <Button icon={Crown} onClick={() => handleUpgrade('pro')} loading={upgrading === 'pro'}>
              Upgrade to Pro
            </Button>
          )}
          {user?.plan === 'pro' && (
            <Button variant="outline" onClick={() => handleUpgrade('enterprise')} loading={upgrading === 'enterprise'}>
              Upgrade to Enterprise
            </Button>
          )}
        </div>

        {/* Usage bars */}
        <div className={`pt-6 border-t ${divider} space-y-4`}>
          <h3 className="font-semibold text-sm flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-indigo-400" /> Usage This Month
          </h3>
          <UsageBar
            label="Workflows"
            used={user?.usage?.workflowCount || 0}
            max={limits.workflows}
          />
          <UsageBar
            label="Executions"
            used={user?.usage?.monthlyExecutions || 0}
            max={limits.executions}
            color="bg-emerald-500"
          />
        </div>
      </Card>

      {/* Plan comparison */}
      <h2 className="font-semibold text-lg mb-4">All Plans</h2>
      <div className="grid md:grid-cols-3 gap-5">
        {PLANS.map(plan => {
          const Icon = plan.icon;
          const isCurrent = user?.plan === plan.id;
          return (
            <div
              key={plan.id}
              className={`rounded-2xl border p-6 relative transition-all ${
                plan.popular
                  ? 'border-indigo-500 ring-1 ring-indigo-500/30'
                  : isDark ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-white'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                  POPULAR
                </div>
              )}

              <div className={`w-10 h-10 rounded-xl ${plan.iconBg} flex items-center justify-center mb-4`}>
                <Icon className={`w-5 h-5 ${plan.color}`} />
              </div>

              <h3 className="font-bold text-lg mb-1">{plan.name}</h3>
              <p className="text-2xl font-extrabold mb-5">{plan.price}</p>

              <ul className="space-y-2.5 mb-6">
                {plan.features.map(f => (
                  <li key={f} className="flex items-center gap-2 text-sm text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>

              {isCurrent ? (
                <div className={`text-center text-sm py-2.5 rounded-xl font-medium border ${isDark ? 'border-slate-600 text-slate-400' : 'border-slate-200 text-slate-400'}`}>
                  ✓ Current Plan
                </div>
              ) : (
                <Button
                  className="w-full justify-center"
                  variant={plan.popular ? 'primary' : 'outline'}
                  onClick={() => handleUpgrade(plan.id)}
                  loading={upgrading === plan.id}
                  disabled={user?.plan === 'enterprise' && plan.id !== 'enterprise'}
                >
                  {user?.plan === 'pro' && plan.id === 'free' ? 'Downgrade' : `Switch to ${plan.name}`}
                </Button>
              )}
            </div>
          );
        })}
      </div>

      <p className={`text-xs text-center mt-6 ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>
        Payment integration not connected. This is a demo billing UI. No charges will be made.
      </p>
    </div>
  );
}
