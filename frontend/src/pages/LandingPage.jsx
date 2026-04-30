/**
 * LandingPage - Public marketing page for FlowForge SaaS
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Zap, ArrowRight, CheckCircle2, Play, Globe, Mail, Database,
  Clock, Shield, BarChart3, Users, Star, ChevronDown, Menu, X
} from 'lucide-react';

const NAV_LINKS = ['Features', 'Pricing', 'Templates', 'Docs'];

const FEATURES = [
  { icon: Zap, title: 'Visual Workflow Builder', desc: 'Drag-and-drop editor to build automations without code. Connect nodes visually in minutes.', color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
  { icon: Globe, title: 'Webhook Triggers', desc: 'Receive real-time data from any app. Generate unique URLs instantly and start automating.', color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
  { icon: Mail, title: 'Email Automation', desc: 'Send personalized emails automatically based on triggers, conditions, and user actions.', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  { icon: Database, title: 'Data Management', desc: 'Save, transform, and query data across your workflows. Built-in MongoDB integration.', color: 'text-orange-400', bg: 'bg-orange-500/10' },
  { icon: Clock, title: 'Scheduled Tasks', desc: 'Run workflows on any schedule using cron expressions. Daily, hourly, or custom timings.', color: 'text-amber-400', bg: 'bg-amber-500/10' },
  { icon: BarChart3, title: 'Execution Analytics', desc: 'Track every run with detailed logs, step-by-step results, and performance metrics.', color: 'text-pink-400', bg: 'bg-pink-500/10' },
];

const PLANS = [
  {
    name: 'Free', price: '$0', period: '/month', color: 'border-slate-700',
    features: ['3 Workflows', '100 Executions/month', 'Webhook triggers', 'Email nodes', 'Community support'],
    cta: 'Get Started Free', ctaStyle: 'border border-slate-600 hover:border-indigo-500 text-slate-200 hover:text-indigo-400',
    popular: false,
  },
  {
    name: 'Pro', price: '$29', period: '/month', color: 'border-indigo-500',
    features: ['50 Workflows', '10,000 Executions/month', 'All node types', 'Priority execution', 'Email support', 'API access', 'Templates library'],
    cta: 'Start Pro Trial', ctaStyle: 'bg-indigo-600 hover:bg-indigo-700 text-white',
    popular: true,
  },
  {
    name: 'Enterprise', price: '$99', period: '/month', color: 'border-slate-700',
    features: ['Unlimited Workflows', 'Unlimited Executions', 'Custom integrations', 'SLA guarantee', 'Dedicated support', 'Custom nodes', 'SSO / SAML'],
    cta: 'Contact Sales', ctaStyle: 'border border-slate-600 hover:border-indigo-500 text-slate-200 hover:text-indigo-400',
    popular: false,
  },
];

const TESTIMONIALS = [
  { name: 'Sarah K.', role: 'Marketing Director', text: 'FlowForge saved our team 20 hours/week. The webhook to email automation is flawless.', rating: 5 },
  { name: 'Raj P.', role: 'SaaS Founder', text: 'Replaced 3 different tools with FlowForge. Incredible value and the UI is beautiful.', rating: 5 },
  { name: 'Emma L.', role: 'Operations Manager', text: 'Setup took 10 minutes. Our lead capture workflow has run 5,000 times without a single error.', rating: 5 },
];

export default function LandingPage() {
  const [mobileMenu, setMobileMenu] = useState(false);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-slate-800/60 backdrop-blur-md bg-slate-950/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-600/30">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">FlowForge</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map(l => (
              <a key={l} href={`#${l.toLowerCase()}`} className="text-sm text-slate-400 hover:text-slate-100 transition-colors">{l}</a>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-3">
            <Link to="/login" className="text-sm text-slate-400 hover:text-slate-100 px-3 py-1.5 transition-colors">Sign in</Link>
            <Link to="/register" className="text-sm bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-lg shadow-indigo-600/20">
              Get Started Free
            </Link>
          </div>

          <button className="md:hidden p-2" onClick={() => setMobileMenu(m => !m)}>
            {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenu && (
          <div className="md:hidden border-t border-slate-800 bg-slate-950 px-4 py-4 space-y-3">
            {NAV_LINKS.map(l => (
              <a key={l} href={`#${l.toLowerCase()}`} onClick={() => setMobileMenu(false)} className="block text-slate-300 py-2">{l}</a>
            ))}
            <Link to="/login" className="block text-slate-300 py-2">Sign in</Link>
            <Link to="/register" className="block bg-indigo-600 text-white text-center py-2.5 rounded-lg font-medium">Get Started Free</Link>
          </div>
        )}
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-4 relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-indigo-600/10 blur-[100px] rounded-full pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center relative">
          <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-medium px-3 py-1.5 rounded-full mb-6">
            <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-pulse" />
            Now with Templates Library — 5 ready-to-use automations
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-tight mb-6">
            Automate your
            <span className="block bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              business workflows
            </span>
          </h1>

          <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Build powerful automations without code. Connect webhooks, emails, APIs and databases with a visual drag-and-drop editor. Save hours every week.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register" className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all shadow-2xl shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:-translate-y-0.5">
              Start for Free <ArrowRight className="w-5 h-5" />
            </Link>
            <a href="#features" className="flex items-center gap-2 border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all">
              <Play className="w-5 h-5" /> See how it works
            </a>
          </div>

          <p className="text-slate-500 text-sm mt-6">No credit card required • Free forever plan • Setup in 5 minutes</p>
        </div>

        {/* Hero UI mockup */}
        <div className="max-w-5xl mx-auto mt-16 relative">
          <div className="rounded-2xl border border-slate-700/50 bg-slate-900 shadow-2xl overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-800 bg-slate-900/80">
              <div className="w-3 h-3 rounded-full bg-red-500/60" />
              <div className="w-3 h-3 rounded-full bg-amber-500/60" />
              <div className="w-3 h-3 rounded-full bg-emerald-500/60" />
              <span className="ml-3 text-xs text-slate-500 font-mono">flowforge.app/workflows/lead-capture/edit</span>
            </div>
            <div className="p-6 bg-slate-950 min-h-48 flex items-center justify-center">
              {/* Fake workflow nodes */}
              <div className="flex items-center gap-4 flex-wrap justify-center">
                {[
                  { label: 'Webhook Trigger', icon: '⚡', color: '#8b5cf6' },
                  { label: 'Send Email', icon: '📧', color: '#10b981' },
                  { label: 'Save to DB', icon: '🗃', color: '#f97316' },
                ].map((node, i) => (
                  <React.Fragment key={node.label}>
                    <div className="rounded-xl border p-3 min-w-36 shadow-lg" style={{ borderColor: node.color + '60', background: node.color + '15' }}>
                      <div className="flex items-center gap-2 mb-1">
                        <span>{node.icon}</span>
                        <span className="text-xs font-semibold text-white">{node.label}</span>
                      </div>
                      <div className="w-full h-1 rounded" style={{ background: node.color + '40' }} />
                    </div>
                    {i < 2 && <div className="flex items-center gap-1 text-indigo-500"><div className="w-8 h-px bg-indigo-500" /><ArrowRight className="w-3 h-3" /></div>}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
          {/* Glow under mockup */}
          <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-3/4 h-16 bg-indigo-600/20 blur-2xl rounded-full" />
        </div>
      </section>

      {/* Social proof */}
      <section className="py-12 border-y border-slate-800 bg-slate-900/30">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <p className="text-slate-500 text-sm mb-8">Trusted by teams at fast-growing companies</p>
          <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-16 opacity-40">
            {['Acme Corp', 'TechFlow', 'DataSync', 'AutoPilot', 'LaunchPad'].map(c => (
              <span key={c} className="text-slate-400 font-semibold text-lg tracking-wide">{c}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Everything you need to automate</h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">Powerful tools that work together seamlessly. Build complex workflows with simple building blocks.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(({ icon: Icon, title, desc, color, bg }) => (
              <div key={title} className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 hover:border-slate-700 transition-all hover:-translate-y-1">
                <div className={`w-12 h-12 rounded-xl ${bg} flex items-center justify-center mb-4`}>
                  <Icon className={`w-6 h-6 ${color}`} />
                </div>
                <h3 className="font-semibold text-lg mb-2">{title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Templates */}
      <section id="templates" className="py-24 px-4 bg-slate-900/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Start with a template</h2>
            <p className="text-slate-400 text-lg">Ready-to-use workflows for the most common automation needs</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { name: 'Lead Capture', icon: '🎯', desc: 'Capture leads via webhook, save to DB, send welcome email', tags: ['webhook', 'email'] },
              { name: 'Email Auto Reply', icon: '📧', desc: 'Auto-respond to incoming requests with personalized emails', tags: ['email', 'automation'] },
              { name: 'Follow-up Reminders', icon: '⏰', desc: 'Schedule daily follow-ups and log them automatically', tags: ['timer', 'crm'] },
              { name: 'API Data Sync', icon: '🔄', desc: 'Fetch external API data hourly and sync to database', tags: ['api', 'sync'] },
              { name: 'Webhook Notification', icon: '🔔', desc: 'Receive events and send smart email alerts', tags: ['webhook', 'notification'] },
              { name: 'Custom Workflow', icon: '⚡', desc: 'Start from scratch and build exactly what you need', tags: ['custom'] },
            ].map(t => (
              <div key={t.name} className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 hover:border-indigo-500/40 transition-all group cursor-pointer">
                <div className="text-3xl mb-3">{t.icon}</div>
                <h3 className="font-semibold mb-2 group-hover:text-indigo-400 transition-colors">{t.name}</h3>
                <p className="text-slate-400 text-sm mb-4">{t.desc}</p>
                <div className="flex gap-2 flex-wrap">
                  {t.tags.map(tag => (
                    <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">{tag}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link to="/register" className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-medium transition-colors">
              Browse All Templates <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Simple, transparent pricing</h2>
            <p className="text-slate-400 text-lg">Start free. Scale as you grow. No hidden fees.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 items-start">
            {PLANS.map(plan => (
              <div key={plan.name} className={`relative rounded-2xl border ${plan.color} bg-slate-900/50 p-8 ${plan.popular ? 'ring-1 ring-indigo-500 scale-105' : ''}`}>
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-xs font-bold px-4 py-1.5 rounded-full">
                    MOST POPULAR
                  </div>
                )}
                <h3 className="text-xl font-bold mb-1">{plan.name}</h3>
                <div className="flex items-end gap-1 mb-6">
                  <span className="text-4xl font-extrabold">{plan.price}</span>
                  <span className="text-slate-400 mb-1">{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-center gap-2.5 text-sm text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link to="/register" className={`block text-center py-3 rounded-xl font-semibold transition-all ${plan.ctaStyle}`}>
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-4 bg-slate-900/30">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16">What our customers say</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map(t => (
              <div key={t.name} className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
                <div className="flex gap-0.5 mb-4">
                  {[...Array(t.rating)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />)}
                </div>
                <p className="text-slate-300 text-sm leading-relaxed mb-5">"{t.text}"</p>
                <div>
                  <p className="font-semibold text-sm">{t.name}</p>
                  <p className="text-slate-500 text-xs">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <div className="rounded-3xl bg-gradient-to-br from-indigo-900/60 to-purple-900/60 border border-indigo-700/30 p-12">
            <h2 className="text-4xl font-bold mb-4">Ready to automate?</h2>
            <p className="text-slate-400 text-lg mb-8">Join thousands of teams saving time with FlowForge. Free to start, no credit card required.</p>
            <Link to="/register" className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all shadow-2xl shadow-indigo-600/30">
              Start Automating Today <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-12 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-indigo-600 rounded flex items-center justify-center">
              <Zap className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-bold text-slate-400">FlowForge</span>
          </div>
          <p className="text-slate-500 text-sm">© 2024 FlowForge. All rights reserved.</p>
          <div className="flex gap-6">
            {['Privacy', 'Terms', 'Docs', 'Status'].map(l => (
              <a key={l} href="#" className="text-sm text-slate-500 hover:text-slate-300 transition-colors">{l}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
