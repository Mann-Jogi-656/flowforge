/**
 * Shared UI Components
 * Button, Card, Badge, StatusBadge, Spinner, Modal,
 * Input, Textarea, Select, EmptyState, PageHeader, StatCard
 */
import React from 'react'
import { X, CheckCircle2, XCircle, Clock, AlertCircle } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'

/* ── Button ──────────────────────────────────────── */
export const Button = ({
  children, variant = 'primary', size = 'md',
  loading = false, icon: Icon, className = '', ...props
}) => {
  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  }
  const variants = {
    primary:   'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-600/20 disabled:opacity-50',
    secondary: 'bg-slate-700 hover:bg-slate-600 text-slate-100 disabled:opacity-50',
    ghost:     'hover:bg-slate-700/50 text-slate-300 hover:text-slate-100',
    danger:    'bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-600/20',
    outline:   'border border-slate-600 hover:border-indigo-500 text-slate-300 hover:text-indigo-400',
    success:   'bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/20',
  }
  return (
    <button
      className={`inline-flex items-center gap-2 rounded-lg font-medium transition-all duration-150
        disabled:cursor-not-allowed ${sizes[size]} ${variants[variant]} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading
        ? <Spinner size="sm" />
        : Icon && <Icon className="w-4 h-4 shrink-0" />}
      {children}
    </button>
  )
}

/* ── Card ────────────────────────────────────────── */
export const Card = ({ children, className = '', padding = true }) => {
  const { isDark } = useTheme()
  return (
    <div className={`rounded-xl border shadow-sm
      ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}
      ${padding ? 'p-5' : ''}
      ${className}`}
    >
      {children}
    </div>
  )
}

/* ── Badge ───────────────────────────────────────── */
export const Badge = ({ children, color = 'default', size = 'sm', className = '' }) => {
  const colors = {
    default: 'bg-slate-700 text-slate-300',
    forge:   'bg-indigo-600/20 text-indigo-400',
    success: 'bg-emerald-600/20 text-emerald-400',
    warning: 'bg-amber-600/20 text-amber-400',
    danger:  'bg-red-600/20 text-red-400',
    info:    'bg-sky-600/20 text-sky-400',
  }
  const sizes = {
    xs: 'px-1.5 py-0.5 text-xs',
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
  }
  return (
    <span className={`inline-flex items-center gap-1 rounded-md font-medium
      ${colors[color] || colors.default} ${sizes[size]} ${className}`}>
      {children}
    </span>
  )
}

/* ── StatusBadge ─────────────────────────────────── */
export const StatusBadge = ({ status }) => {
  const cfg = {
    success:  { color: 'success', Icon: CheckCircle2, label: 'Success'  },
    error:    { color: 'danger',  Icon: XCircle,       label: 'Error'    },
    running:  { color: 'info',    Icon: Clock,          label: 'Running'  },
    cancelled:{ color: 'default', Icon: XCircle,        label: 'Cancelled'},
    active:   { color: 'success', Icon: CheckCircle2,  label: 'Active'   },
    inactive: { color: 'default', Icon: XCircle,        label: 'Inactive' },
  }[status] || { color: 'default', Icon: AlertCircle, label: status }

  return (
    <Badge color={cfg.color}>
      <cfg.Icon className="w-3 h-3" />
      {cfg.label}
    </Badge>
  )
}

/* ── Spinner ─────────────────────────────────────── */
export const Spinner = ({ size = 'md', className = '' }) => {
  const sizes = { sm: 'w-4 h-4 border-2', md: 'w-6 h-6 border-2', lg: 'w-10 h-10 border-[3px]' }
  return (
    <div className={`animate-spin rounded-full border-indigo-500 border-t-transparent
      ${sizes[size]} ${className}`} />
  )
}

/* ── Modal ───────────────────────────────────────── */
export const Modal = ({ open, onClose, title, children, size = 'md' }) => {
  const { isDark } = useTheme()
  if (!open) return null

  const sizes = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-2xl', xl: 'max-w-4xl' }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative w-full ${sizes[size]} rounded-2xl border shadow-2xl animate-scale-in
        ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'}`}>
        {/* Header */}
        <div className={`flex items-center justify-between px-6 py-4 border-b
          ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
          <h3 className="font-semibold text-lg">{title}</h3>
          <button
            onClick={onClose}
            className={`p-1.5 rounded-lg transition-colors
              ${isDark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  )
}

/* ── Input ───────────────────────────────────────── */
export const Input = ({ label, error, className = '', ...props }) => {
  const { isDark } = useTheme()
  return (
    <div className="space-y-1.5">
      {label && (
        <label className={`block text-sm font-medium
          ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
          {label}
        </label>
      )}
      <input
        className={`w-full px-3 py-2 rounded-lg border text-sm transition-colors
          focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500
          ${isDark
            ? 'bg-slate-900 border-slate-700 text-slate-100 placeholder-slate-500'
            : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400'}
          ${error ? 'border-red-500 focus:ring-red-500' : ''}
          ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
}

/* ── Textarea ────────────────────────────────────── */
export const Textarea = ({ label, error, className = '', ...props }) => {
  const { isDark } = useTheme()
  return (
    <div className="space-y-1.5">
      {label && (
        <label className={`block text-sm font-medium
          ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
          {label}
        </label>
      )}
      <textarea
        className={`w-full px-3 py-2 rounded-lg border text-sm transition-colors resize-none
          focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500
          ${isDark
            ? 'bg-slate-900 border-slate-700 text-slate-100 placeholder-slate-500'
            : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400'}
          ${error ? 'border-red-500' : ''}
          ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
}

/* ── Select ──────────────────────────────────────── */
export const Select = ({ label, error, children, className = '', ...props }) => {
  const { isDark } = useTheme()
  return (
    <div className="space-y-1.5">
      {label && (
        <label className={`block text-sm font-medium
          ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
          {label}
        </label>
      )}
      <select
        className={`w-full px-3 py-2 rounded-lg border text-sm transition-colors
          focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500
          ${isDark
            ? 'bg-slate-900 border-slate-700 text-slate-100'
            : 'bg-white border-slate-300 text-slate-900'}
          ${error ? 'border-red-500' : ''}
          ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
}

/* ── EmptyState ──────────────────────────────────── */
export const EmptyState = ({ icon: Icon, title, description, action }) => {
  const { isDark } = useTheme()
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4
        ${isDark ? 'bg-slate-700' : 'bg-slate-100'}`}>
        {Icon && <Icon className={`w-7 h-7 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />}
      </div>
      <h3 className={`text-base font-semibold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
        {title}
      </h3>
      {description && (
        <p className="text-sm text-slate-500 max-w-xs">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

/* ── PageHeader ──────────────────────────────────── */
export const PageHeader = ({ title, description, actions }) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
    <div>
      <h1 className="text-xl font-bold">{title}</h1>
      {description && <p className="text-sm text-slate-500 mt-0.5">{description}</p>}
    </div>
    {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
  </div>
)

/* ── StatCard ────────────────────────────────────── */
export const StatCard = ({ label, value, icon: Icon, color = 'forge', delta }) => {
  const { isDark } = useTheme()
  const colorMap = {
    forge:   'bg-indigo-600/20 text-indigo-400',
    success: 'bg-emerald-600/20 text-emerald-400',
    warning: 'bg-amber-600/20 text-amber-400',
    danger:  'bg-red-600/20 text-red-400',
    info:    'bg-sky-600/20 text-sky-400',
  }
  return (
    <Card>
      <div className="flex items-start justify-between">
        <div>
          <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{label}</p>
          <p className="text-2xl font-bold mt-1">{value}</p>
          {delta && <p className="text-xs text-emerald-400 mt-1">{delta}</p>}
        </div>
        {Icon && (
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center
            ${colorMap[color] || colorMap.forge}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </Card>
  )
}
