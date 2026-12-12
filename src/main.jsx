import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import './i18n/config.js'
import App from './App.jsx'

// A tab left open across a deploy asks for files that no longer exist: reload it (at most once a minute).
window.addEventListener('vite:preloadError', (event) => {
  const last = Number(window.sessionStorage.getItem('bookimmo_reload') || 0)
  if (Date.now() - last < 60000) return
  window.sessionStorage.setItem('bookimmo_reload', String(Date.now()))
  event.preventDefault()
  window.location.reload()
})

const root = document.getElementById('root')
const app = (
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
)

// Use hydrateRoot when the shell was server-prerendered (avoids FOUC)
if (root.hasChildNodes()) {
  ReactDOM.hydrateRoot(root, app)
} else {
  ReactDOM.createRoot(root).render(app)
}
