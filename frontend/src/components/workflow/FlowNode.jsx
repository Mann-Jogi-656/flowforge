/**
 * FlowNode – custom ReactFlow node component
 */
import React, { memo } from 'react'
import { Handle, Position } from 'reactflow'
import { getNodeConfig } from './nodeTypes'

const FlowNode = memo(({ data, selected }) => {
  const config    = getNodeConfig(data?.type || 'httpRequest')
  const isTrigger = config.category === 'trigger'

  return (
    <div
      style={{
        background:   config.bgColor,
        border:       `1.5px solid ${selected ? config.color : config.borderColor}`,
        boxShadow:    selected
          ? `0 0 0 2px ${config.color}50, 0 8px 24px ${config.color}25`
          : '0 4px 12px rgba(0,0,0,0.3)',
        borderRadius: 12,
        minWidth:     180,
        overflow:     'hidden',
        cursor:       'default',
      }}
    >
      {/* Input handle (hidden for triggers) */}
      {!isTrigger && (
        <Handle
          type="target"
          position={Position.Top}
          style={{ background: '#1e293b', borderColor: config.color, width: 12, height: 12 }}
        />
      )}

      {/* Header */}
      <div
        style={{ borderBottom: `1px solid ${config.borderColor}` }}
        className="flex items-center gap-2 px-3 py-2"
      >
        <span className="text-base leading-none select-none">{config.icon}</span>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-white truncate">{data?.label || config.label}</p>
          <p className="text-xs text-white/50 capitalize">{config.category}</p>
        </div>
        {isTrigger && (
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
        )}
      </div>

      {/* Body – preview of key config */}
      <div className="px-3 py-2 min-h-[32px]">
        {data?.type === 'webhookTrigger' && (
          <p className="text-xs text-slate-400 font-mono">POST /webhook/…</p>
        )}
        {data?.type === 'timerTrigger' && (
          <p className="text-xs font-mono" style={{ color: config.color }}>
            {data.cronExpression || '0 * * * *'}
          </p>
        )}
        {data?.type === 'httpRequest' && (
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold" style={{ color: config.color }}>
              {data.method || 'GET'}
            </span>
            <span className="text-xs text-slate-400 truncate">{data.url || 'No URL'}</span>
          </div>
        )}
        {data?.type === 'emailSender' && (
          <p className="text-xs text-slate-400 truncate">To: {data.to || 'Not set'}</p>
        )}
        {data?.type === 'dbSave' && (
          <p className="text-xs text-slate-400 truncate">Col: {data.collection || 'Not set'}</p>
        )}
        {data?.type === 'condition' && (
          <p className="text-xs text-slate-400 truncate">
            {data.field || 'field'} {data.operator || '=='} {data.value || '…'}
          </p>
        )}
        {data?.type === 'transform' && (
          <p className="text-xs text-slate-400 font-mono truncate">
            {data.transformCode ? data.transformCode.slice(0, 28) + '…' : 'No code'}
          </p>
        )}
      </div>

      {/* Output handle */}
      <Handle
        type="source"
        position={Position.Bottom}
        style={{ background: '#1e293b', borderColor: config.color, width: 12, height: 12 }}
      />
    </div>
  )
})

FlowNode.displayName = 'FlowNode'
export default FlowNode
