// After `vite build` (client, into ../out) and `vite build --ssr` (into .ssr), write the rendered page into
// out/index.html, so the site reads, indexes and paints before any script runs. React then hydrates it.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const web = path.resolve(here, '..')
const out = path.resolve(web, '../out/index.html')
const ssr = path.resolve(web, '.ssr/entry-server.js')

const { render } = await import(pathToFileURL(ssr).href)
const html = render()
let page = fs.readFileSync(out, 'utf8')
if (!page.includes('<div id="root"></div>')) throw new Error('prerender: no empty #root in out/index.html')
page = page.replace('<div id="root"></div>', `<div id="root">${html}</div>`)
// the page renders without script now: the note for script-less visitors is no longer needed
page = page.replace(/<noscript>[\s\S]*?<\/noscript>\n?/, '')
fs.writeFileSync(out, page)
fs.rmSync(path.resolve(web, '.ssr'), { recursive: true, force: true })
console.log(`prerender: wrote ${(html.length / 1024).toFixed(1)} KB of markup into out/index.html`)
