import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import './styles/index.css'
import App from './App.jsx'

const root = document.getElementById('root')
const app = <StrictMode><App /></StrictMode>

// the build prerenders the page into #root (scripts/prerender.mjs); the dev server starts it empty
if (root.firstElementChild) hydrateRoot(root, app)
else flushSync(() => createRoot(root).render(app))
