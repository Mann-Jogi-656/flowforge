/**
 * WorkflowEditorPage – drag-and-drop ReactFlow workflow editor
 */
import React, { useState, useCallback, useRef, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import ReactFlow, {
  ReactFlowProvider,
  addEdge,
  useNodesState,
  useEdgesState,
  Controls,
  MiniMap,
  Background,
  BackgroundVariant,
  Panel,
} from 'reactflow'
import 'reactflow/dist/style.css'
import { v4 as uuidv4 } from 'uuid'
import {
  Save, Play, ArrowLeft, Zap, Settings2,
  Power, PowerOff, Download, CheckCircle2
} from 'lucide-react'
import toast from 'react-hot-toast'

import api from '../utils/api'
import { useTheme } from '../context/ThemeContext'
import FlowNode from '../components/workflow/FlowNode'
import { NodePalette, NodePropertiesPanel } from '../components/workflow/NodePanel'
import { getNodeConfig } from '../components/workflow/nodeTypes'
import { Button, Spinner, Modal, Input, Textarea } from '../components/ui/components'

// Register custom node type
const nodeTypes = { flowNode: FlowNode }

// Convert our DB node → ReactFlow node
const toRFNode = (node) => ({
  id:       node.id,
  type:     'flowNode',
  position: node.position || { x: 0, y: 0 },
  data:     { ...node.data, type: node.type, label: node.label },
})

// Convert ReactFlow node → our DB node
const fromRFNode = (rfNode) => ({
  id:       rfNode.id,
  type:     rfNode.data.type,
  label:    rfNode.data.label,
  position: rfNode.position,
  data:     { ...rfNode.data },
})

/* ── Inner editor (needs ReactFlowProvider as parent) ── */
function WorkflowEditorInner() {
  const { id }       = useParams()
  const navigate     = useNavigate()
  const { isDark }   = useTheme()
  const wrapperRef   = useRef(null)
  const [rfInstance, setRfInstance] = useState(null)

  const [workflow, setWorkflow]     = useState(null)
  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const [edges, setEdges, onEdgesChange] = useEdgesState([])
  const [selectedNode, setSelectedNode]  = useState(null)
  const [wfForm, setWfForm]             = useState({ name: '', description: '', isActive: false })

  const [loading,    setLoading]   = useState(true)
  const [saving,     setSaving]    = useState(false)
  const [executing,  setExecuting] = useState(false)
  const [dirty,      setDirty]     = useState(false)
  const [showSettings, setShowSettings] = useState(false)

  // ── Load workflow ───────────────────────────────────
  useEffect(() => {
    setLoading(true)
    api.get(`/workflows/${id}`)
      .then((res) => {
        const wf = res.data.workflow
        setWorkflow(wf)
        setWfForm({ name: wf.name, description: wf.description || '', isActive: wf.isActive })
        setNodes((wf.nodes || []).map(toRFNode))
        setEdges((wf.edges || []).map((e) => ({ ...e, animated: true })))
      })
      .catch(() => { toast.error('Workflow not found'); navigate('/workflows') })
      .finally(() => setLoading(false))
  }, [id])   // eslint-disable-line react-hooks/exhaustive-deps

  // ── Connection handler ──────────────────────────────
  const onConnect = useCallback((params) => {
    setEdges((eds) => addEdge({ ...params, id: uuidv4(), animated: true }, eds))
    setDirty(true)
  }, [setEdges])

  // ── Drag-and-drop from palette ──────────────────────
  const onDragOver = useCallback((e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }, [])

  const onDrop = useCallback((e) => {
    e.preventDefault()
    const type = e.dataTransfer.getData('application/reactflow-type')
    if (!type || !wrapperRef.current || !rfInstance) return

    const bounds   = wrapperRef.current.getBoundingClientRect()
    const position = rfInstance.project({
      x: e.clientX - bounds.left,
      y: e.clientY - bounds.top,
    })

    const config  = getNodeConfig(type)
    const newNode = {
      id:   uuidv4(),
      type: 'flowNode',
      position,
      data: { type, label: config.label, ...config.defaultData },
    }
    setNodes((nds) => [...nds, newNode])
    setDirty(true)
  }, [rfInstance, setNodes])

  // ── Node selection ──────────────────────────────────
  const onNodeClick = useCallback((_e, node) => setSelectedNode(node), [])
  const onPaneClick  = useCallback(() => setSelectedNode(null), [])

  // ── Property panel update ───────────────────────────
  const handleNodeChange = useCallback((updated) => {
    setNodes((nds) => nds.map((n) => n.id === updated.id ? { ...n, data: updated.data } : n))
    setSelectedNode(updated)
    setDirty(true)
  }, [setNodes])

  // ── Save ────────────────────────────────────────────
  const handleSave = async () => {
    if (!wfForm.name.trim()) return toast.error('Workflow name is required')
    setSaving(true)
    try {
      const payload = {
        ...wfForm,
        nodes: nodes.map(fromRFNode),
        edges: edges.map((e) => ({
          id:           e.id,
          source:       e.source,
          target:       e.target,
          sourceHandle: e.sourceHandle || null,
          targetHandle: e.targetHandle || null,
        })),
      }
      const res = await api.put(`/workflows/${id}`, payload)
      setWorkflow(res.data.workflow)
      setDirty(false)
      toast.success('Workflow saved!')
    } catch (e) {
      toast.error(e.message || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  // ── Execute ─────────────────────────────────────────
  const handleExecute = async () => {
    setExecuting(true)
    try {
      const res = await api.post(`/workflows/${id}/execute`)
      toast.success('Execution started!')
      navigate(`/executions/${res.data.execution._id}`)
    } catch (e) {
      toast.error(e.message || 'Execution failed')
    } finally {
      setExecuting(false)
    }
  }

  // ── Toggle active ───────────────────────────────────
  const handleToggleActive = async () => {
    try {
      const res = await api.put(`/workflows/${id}`, { isActive: !wfForm.isActive })
      const wf  = res.data.workflow
      setWfForm((f) => ({ ...f, isActive: wf.isActive }))
      setWorkflow(wf)
      toast.success(wf.isActive ? 'Workflow activated' : 'Workflow deactivated')
    } catch {
      toast.error('Failed to update status')
    }
  }

  // ── Export JSON ─────────────────────────────────────
  const handleExport = () => {
    const data = {
      name:        wfForm.name,
      description: wfForm.description,
      nodes:       nodes.map(fromRFNode),
      edges,
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url  = URL.createObjectURL(blob)
    Object.assign(document.createElement('a'), {
      href:     url,
      download: `${wfForm.name.replace(/\s+/g, '_')}.json`,
    }).click()
    URL.revokeObjectURL(url)
    toast.success('Exported!')
  }

  const bgColor  = isDark ? '#0f172a' : '#f8fafc'
  const dotColor = isDark ? '#1e293b' : '#e2e8f0'
  const bar      = isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'

  if (loading) return (
    <div className="h-full flex items-center justify-center">
      <Spinner size="lg" />
    </div>
  )

  return (
    <div className={`h-full flex flex-col ${isDark ? 'bg-slate-900' : 'bg-slate-50'}`}>
      {/* ── Top bar ── */}
      <div className={`flex items-center gap-2 px-3 py-2 border-b shrink-0 ${bar}`}>
        <button
          onClick={() => navigate('/workflows')}
          className={`p-1.5 rounded-lg ${isDark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        {/* Workflow name + dirty indicator */}
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="w-6 h-6 bg-indigo-600 rounded flex items-center justify-center shrink-0">
            <Zap className="w-3.5 h-3.5 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-semibold truncate">{wfForm.name}</h1>
            {dirty && (
              <span className="text-xs text-amber-400">Unsaved changes</span>
            )}
          </div>
        </div>

        {/* Webhook URL copy */}
        {workflow?.webhookToken && (
          <button
            onClick={() => {
              const url = `${import.meta.env.VITE_WS_URL || 'http://localhost:5000'}/api/webhook/${workflow.webhookToken}`
              navigator.clipboard.writeText(url).then(() => toast.success('Webhook URL copied!'))
            }}
            className={`hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs border transition-colors
              ${isDark ? 'border-slate-700 text-slate-400 hover:border-indigo-500 hover:text-indigo-400'
                       : 'border-slate-200 text-slate-500 hover:border-indigo-400 hover:text-indigo-600'}`}
          >
            ⚡ Copy Webhook URL
          </button>
        )}

        {/* Active toggle */}
        <button
          onClick={handleToggleActive}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs border transition-colors ${
            wfForm.isActive
              ? 'border-emerald-500/50 text-emerald-400 bg-emerald-500/10'
              : isDark ? 'border-slate-700 text-slate-400 hover:border-slate-600'
                       : 'border-slate-200 text-slate-500 hover:border-slate-300'
          }`}
        >
          {wfForm.isActive
            ? <><Power className="w-3 h-3" /> Active</>
            : <><PowerOff className="w-3 h-3" /> Inactive</>}
        </button>

        <button
          onClick={() => setShowSettings(true)}
          className={`p-1.5 rounded-lg transition-colors ${isDark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}
        >
          <Settings2 className="w-4 h-4" />
        </button>

        <button
          onClick={handleExport}
          className={`p-1.5 rounded-lg transition-colors ${isDark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}
          title="Export JSON"
        >
          <Download className="w-4 h-4" />
        </button>

        <Button
          variant="ghost"
          size="sm"
          icon={dirty ? Save : CheckCircle2}
          onClick={handleSave}
          loading={saving}
          className={dirty ? 'text-amber-400 hover:text-amber-300' : 'text-emerald-400'}
        >
          {dirty ? 'Save' : 'Saved'}
        </Button>

        <Button size="sm" icon={Play} onClick={handleExecute} loading={executing} variant="success">
          Run
        </Button>
      </div>

      {/* ── Editor body ── */}
      <div className="flex flex-1 min-h-0">
        {/* Node palette */}
        <NodePalette isDark={isDark} />

        {/* Canvas */}
        <div className="flex-1 relative" ref={wrapperRef}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={(c) => { onNodesChange(c); setDirty(true) }}
            onEdgesChange={(c) => { onEdgesChange(c); setDirty(true) }}
            onConnect={onConnect}
            onInit={setRfInstance}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            nodeTypes={nodeTypes}
            fitView
            fitViewOptions={{ padding: 0.25 }}
            deleteKeyCode="Delete"
            style={{ background: bgColor }}
            defaultEdgeOptions={{ animated: true }}
          >
            <Background color={dotColor} variant={BackgroundVariant.Dots} gap={20} size={1} />
            <Controls showInteractive={false} />
            <MiniMap
              nodeColor={(n) => getNodeConfig(n.data?.type).color}
              maskColor={isDark ? 'rgba(15,23,42,0.7)' : 'rgba(248,250,252,0.7)'}
            />

            {nodes.length === 0 && (
              <Panel position="top-center">
                <div className={`mt-20 text-center pointer-events-none ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>
                  <Zap className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <p className="text-sm font-medium opacity-60">
                    Drag nodes from the left panel to get started
                  </p>
                </div>
              </Panel>
            )}
          </ReactFlow>
        </div>

        {/* Properties panel */}
        {selectedNode && (
          <NodePropertiesPanel
            node={selectedNode}
            onChange={handleNodeChange}
            onClose={() => setSelectedNode(null)}
          />
        )}
      </div>

      {/* ── Settings modal ── */}
      <Modal open={showSettings} onClose={() => setShowSettings(false)} title="Workflow Settings">
        <div className="space-y-4">
          <Input
            label="Workflow Name"
            value={wfForm.name}
            onChange={(e) => { setWfForm((f) => ({ ...f, name: e.target.value })); setDirty(true) }}
          />
          <Textarea
            label="Description"
            value={wfForm.description}
            onChange={(e) => { setWfForm((f) => ({ ...f, description: e.target.value })); setDirty(true) }}
            rows={3}
          />
          {workflow?.webhookToken && (
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1.5">Webhook URL</label>
              <div className="p-3 rounded-lg border border-slate-700 bg-slate-900 font-mono text-xs text-slate-400 break-all">
                {`${import.meta.env.VITE_WS_URL || 'http://localhost:5000'}/api/webhook/${workflow.webhookToken}`}
              </div>
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setShowSettings(false)}>Cancel</Button>
            <Button onClick={() => { handleSave(); setShowSettings(false) }} loading={saving}>
              Save Settings
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

/* ── Wrapped with ReactFlowProvider ──────────────── */
export default function WorkflowEditorPage() {
  return (
    <ReactFlowProvider>
      <WorkflowEditorInner />
    </ReactFlowProvider>
  )
}
