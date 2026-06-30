import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Package styles first, then the template's index.css overrides (cascade order),
// then the harness chrome — exactly the order the shipped template uses.
import '@atom63/resume/styles'
import '@template/index.css'
import './starter.css'
import { App } from './app'

const root = document.getElementById('root')
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
