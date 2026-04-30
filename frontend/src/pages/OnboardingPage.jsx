/**
 * OnboardingPage - Welcome guide for new users
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, ArrowRight, CheckCircle2, Workflow, Play, BookOpen } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';

const STEPS = [
  {
    id: 1, icon: '👋', title: `Welcome to FlowForge!`,
    desc: 'You\'re about to save hours every week with automated workflows. This quick guide will get you started in under 2 minutes.',
    action: 'Get Started',
  },
  {
    id: 2, icon: '⚡', title: 'Choose a template or build from scratch',
    desc: 'FlowForge comes with pre-built templates for the most common automation tasks. Pick one or start with a blank canvas.',
    action: 'Next',
  },
  {
    id: 3, icon: '🔗', title: 'Connect your first trigger',
    desc: 'Every workflow starts with a trigger — a webhook URL, a timer, or a manual run. Your webhook URL is auto-generated.',
    action: 'Next',
  },
  {
    id: 4, icon: '🚀', title: 'You\'re ready to automate!',
    desc: 'Go to the Workflows page to create your first automation, or pick a template to get started instantly.',
    action: 'Go to Dashboard',
  },
];

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const [step, setStep] = useState(0);
  const [finishing, setFinishing] = useState(false);

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  const handleNext = async () => {
    if (isLast) {
      setFinishing(true);
      try {
        await api.put('/auth/profile', { onboarded: true });
        await updateUser({ onboarded: true });
        navigate('/dashboard');
      } catch { navigate('/dashboard'); }
    } else {
      setStep(s => s + 1);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Logo */}
        <div className="flex items-center gap-2 justify-center mb-10">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <span className="text-lg font-bold text-white">FlowForge</span>
        </div>

        {/* Progress dots */}
        <div className="flex justify-center gap-2 mb-8">
          {STEPS.map((_, i) => (
            <div key={i} className={`h-1.5 rounded-full transition-all duration-300 ${i === step ? 'w-8 bg-indigo-500' : i < step ? 'w-4 bg-indigo-700' : 'w-4 bg-slate-700'}`} />
          ))}
        </div>

        {/* Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center animate-fade-in">
          <div className="text-5xl mb-5">{current.icon}</div>
          <h2 className="text-2xl font-bold text-white mb-3">{current.title}</h2>
          <p className="text-slate-400 leading-relaxed mb-8">{current.desc}</p>

          {/* Step 1 - feature highlights */}
          {step === 0 && (
            <div className="grid grid-cols-3 gap-3 mb-8">
              {[
                { icon: Workflow, label: 'Visual Builder' },
                { icon: Play, label: 'Auto Execute' },
                { icon: BookOpen, label: '5 Templates' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="bg-slate-800 rounded-xl p-3">
                  <Icon className="w-5 h-5 text-indigo-400 mx-auto mb-1.5" />
                  <p className="text-xs text-slate-300 font-medium">{label}</p>
                </div>
              ))}
            </div>
          )}

          {/* Step 3 - checklist */}
          {step === 2 && (
            <div className="text-left space-y-3 mb-8">
              {['Webhook URL auto-generated', 'Timer supports cron expressions', 'Manual trigger available anytime'].map(item => (
                <div key={item} className="flex items-center gap-2.5 text-sm text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  {item}
                </div>
              ))}
            </div>
          )}

          <button
            onClick={handleNext}
            disabled={finishing}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white py-3.5 rounded-xl font-semibold transition-all text-base"
          >
            {finishing ? 'Setting up...' : current.action}
            {!finishing && <ArrowRight className="w-4 h-4" />}
          </button>

          {!isLast && (
            <button onClick={() => { updateUser({ onboarded: true }); navigate('/dashboard'); }} className="mt-3 text-sm text-slate-500 hover:text-slate-300 transition-colors">
              Skip for now
            </button>
          )}
        </div>

        <p className="text-center text-slate-600 text-xs mt-6">Step {step + 1} of {STEPS.length}</p>
      </div>
    </div>
  );
}
