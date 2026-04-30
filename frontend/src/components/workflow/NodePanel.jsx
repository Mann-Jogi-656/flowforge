/**
 * NodePanel – draggable node palette + properties editor
 */
import React from 'react'
import { X } from 'lucide-react'
import { NODE_TYPES_CONFIG, CATEGORIES, getNodeConfig } from './nodeTypes'
import { useTheme } from '../../context/ThemeContext'
import { Input, Textarea, Select } from '../ui/components'

/* ── Palette item (draggable) ──────────────────────────────── */
export const NodePaletteItem = ({ type, config }) => {
  const onDragStart = (e) => {
    e.dataTransfer.setData('application/reactflow-type', type)
    e.dataTransfer.effectAllowed = 'move'
  }

  return (
    <div
      draggable
      onDragStart={onDragStart}
      className="node-palette-item flex items-center gap-2.5 px-3 py-2.5 rounded-xl border
        cursor-grab active:cursor-grabbing transition-all duration-150
        hover:scale-[1.02] hover:shadow-lg select-none"
      style={{ background: config.bgColor, borderColor: config.borderColor }}
    >
      <span className="text-lg leading-none">{config.icon}</span>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-white truncate">{config.label}</p>
        <p className="text-xs text-slate-400 truncate">{config.description}</p>
      </div>
    </div>
  )
}

/* ── Left palette sidebar ──────────────────────────────────── */
export const NodePalette = ({ isDark }) => {
  const grouped = Object.entries(CATEGORIES).map(([catKey, catCfg]) => ({
    catKey,
    catCfg,
    nodes: Object.entries(NODE_TYPES_CONFIG).filter(([, v]) => v.category === catKey),
  }))

  const bg     = isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
  const border = isDark ? 'border-slate-800' : 'border-slate-200'

  return (
    <aside className={`w-56 flex flex-col border-r overflow-y-auto shrink-0 ${bg}`}>
      <div className={`px-4 py-3 border-b text-sm font-semibold ${border}`}>
        Node Library
      </div>
      <div className="p-3 space-y-5 flex-1">
        {grouped.map(({ catKey, catCfg, nodes }) => (
          <div key={catKey}>
            <p className={`text-xs font-bold uppercase tracking-wider mb-2 ${catCfg.color}`}>
              {catCfg.label}
            </p>
            <div className="space-y-1.5">
              {nodes.map(([type, config]) => (
                <NodePaletteItem key={type} type={type} config={config} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className={`px-4 py-3 border-t text-xs ${border} ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>
        Drag nodes onto the canvas ↗
      </div>
    </aside>
  )
}

/* ── Right properties panel ────────────────────────────────── */
export const NodePropertiesPanel = ({ node, onChange, onClose }) => {
  const { isDark } = useTheme()
  if (!node) return null

  const config = getNodeConfig(node.data?.type)

  const handleDataChange = (key, value) => {
    onChange({ ...node, data: { ...node.data, [key]: value } })
  }
  const handleLabelChange = (value) => {
    onChange({ ...node, data: { ...node.data, label: value } })
  }

  const bg     = isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
  const border = isDark ? 'border-slate-800' : 'border-slate-200'
  const muted  = isDark ? 'text-slate-500' : 'text-slate-400'

  return (
    <aside className={`w-72 flex flex-col border-l overflow-y-auto shrink-0 ${bg}`}>
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3 border-b"
        style={{ borderColor: config.borderColor, background: config.bgColor }}
      >
        <div className="flex items-center gap-2">
          <span className="text-lg">{config.icon}</span>
          <div>
            <p className="text-sm font-semibold text-white">{config.label}</p>
            <p className="text-xs text-white/50 capitalize">{config.category}</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-white/10 text-white/70 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Fields */}
      <div className="p-4 space-y-4 flex-1">
        {/* Label */}
        <Input
          label="Node Label"
          value={node.data?.label || ''}
          onChange={(e) => handleLabelChange(e.target.value)}
          placeholder={config.label}
        />

        {/* Config fields */}
        {config.fields.map((field) => (
          <div key={field.key}>
            {field.type === 'text' && (
              <Input
                label={field.label}
                value={node.data?.[field.key] || ''}
                onChange={(e) => handleDataChange(field.key, e.target.value)}
                placeholder={field.placeholder}
              />
            )}
            {field.type === 'textarea' && (
              <Textarea
                label={field.label}
                value={node.data?.[field.key] || ''}
                onChange={(e) => handleDataChange(field.key, e.target.value)}
                placeholder={field.placeholder}
                rows={4}
                className="font-mono text-xs"
              />
            )}
            {field.type === 'select' && (
              <Select
                label={field.label}
                value={node.data?.[field.key] || field.options[0]}
                onChange={(e) => handleDataChange(field.key, e.target.value)}
              >
                {field.options.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </Select>
            )}
          </div>
        ))}

        {/* Webhook info box */}
        {node.data?.type === 'webhookTrigger' && (
          <div className={`p-3 rounded-lg border text-xs ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
            <p className="font-semibold text-indigo-400 mb-1">📡 Webhook URL</p>
            <p className={`font-mono break-all ${muted}`}>
              POST {import.meta.env.VITE_WS_URL || 'http://localhost:5000'}/api/webhook/
              <span className="text-amber-400">[token]</span>
            </p>
            <p className={`mt-1.5 ${muted}`}>
              Token generates automatically when you save with a Webhook node.
            </p>
          </div>
        )}

        {/* Template variable hint */}
        <div className={`p-3 rounded-lg border text-xs ${isDark ? 'bg-slate-800 border-slate-700 text-slate-500' : 'bg-slate-50 border-slate-200 text-slate-400'}`}>
          <p className="font-semibold mb-1">💡 Template Variables</p>
          <p>Use <code className="text-indigo-400 font-mono">{'{{field.name}}'}</code> to reference output from previous nodes.</p>
        </div>
      </div>
    </aside>
  )
}
