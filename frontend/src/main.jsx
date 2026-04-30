/**
 * main.jsx – Vite entry point
 * Mounts React app into #root
 */
import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const rootEl = document.getElementById('root')

if (!rootEl) {
  document.body.innerHTML = '<div style="color:red;padding:2rem">Fatal: #root element missing from index.html</div>'
  throw new Error('#root not found')
}

ReactDOM.createRoot(rootEl).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
