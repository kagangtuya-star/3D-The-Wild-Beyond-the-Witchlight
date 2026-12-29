import * as T from 'three'
import orbit from 'lucide-static/icons/orbit.svg?raw'
import fly from 'lucide-static/icons/feather.svg?raw'
import walk from 'lucide-static/icons/footprints.svg?raw'
import iso from 'lucide-static/icons/box.svg?raw'
import focus from 'lucide-static/icons/focus.svg?raw'
import grid from 'lucide-static/icons/grid-3x3.svg?raw'
import photo from 'lucide-static/icons/camera.svg?raw'
import hide from 'lucide-static/icons/eye-off.svg?raw'
import crest from 'lucide-static/icons/compass.svg?raw'
import stats from 'lucide-static/icons/activity.svg?raw'
import { Rig, type Mode } from './camera'
import { Scenes } from './scene'
import './style.css'

const canvas = document.querySelector('canvas')!
const renderer = new T.WebGLRenderer({canvas, antialias: true})
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFShadowMap
renderer.shadowMap.autoUpdate = false
const rig = new Rig(canvas)
const stages = new Scenes()
const nav = document.querySelector('nav')!
const tools = document.querySelector('aside')!
const output = document.querySelector('output')!
document.querySelector('#crest')!.innerHTML = crest

function button(parent: HTMLElement, label: string, icon: string, action: () => void) {
  const el = document.createElement('button')
  el.innerHTML = icon
  el.ariaLabel = label
  el.title = label
  el.onclick = action
  parent.append(el)
  return el
}
const modes = { orbit, iso, fly, walk }
const labels = { orbit: '轨道观察', iso: '等距沙盘', fly: '自由飞行', walk: '地面漫游' }
function view(mode: Mode) {
  rig.view(mode)
  nav.querySelectorAll('button').forEach(el => el.ariaPressed = String(el.title === labels[mode]))
}
for (const mode of Object.keys(modes) as Mode[]) {
  button(nav, labels[mode], modes[mode], () => view(mode))
}
button(nav, '复位视角', focus, () => view('orbit'))
const gridButton = button(tools, '五尺网格', grid, () => {
  const g = stages.current!.grid
  g.visible = !g.visible
  gridButton.ariaPressed = String(g.visible)
})
button(tools, '导出画面', photo, () => {
  const stage = stages.current!
  stage.update(last / 1000, rig.camera, true)
  renderer.render(stage.scene, rig.camera)
  const a = document.createElement('a')
  a.href = canvas.toDataURL()
  a.download = `${stages.current!.title}.png`
  a.click()
})
button(tools, '渲染统计', stats, () => output.hidden = !output.hidden)
button(tools, '隐藏界面', hide, () => document.body.classList.add('clean'))
canvas.addEventListener('dblclick', () => document.body.classList.remove('clean'))
function keydown(e: KeyboardEvent) {
  if (e.repeat || e.ctrlKey || e.metaKey) return
  if (e.code === 'KeyH') document.body.classList.toggle('clean')
  if (e.code === 'Escape') document.body.classList.remove('clean')
  if (e.code === 'Home' || e.code === 'KeyF') view('orbit')
}
function resize() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75))
  renderer.setSize(innerWidth, innerHeight)
  rig.resize()
}
window.addEventListener('resize', resize)
window.addEventListener('keydown', keydown)
resize()

async function load() {
  const stage = await stages.load(async () => location.search.includes('stage=m0')
    ? (await import('./stage')).create() : (await import('./cottage')).create(renderer))
  if (!stage) return
  document.querySelector('h1')!.textContent = stage.title
  document.querySelector('small')!.textContent = stage.subtitle
  rig.setHome(stage.home)
  view('orbit')
  stage.mount?.(rig)
  gridButton.ariaPressed = 'false'
}
let last = 0, frames = 0, start = 0
function draw(ms: number) {
  const stage = stages.current!
  rig.tick(Math.min(0.1, (ms - last) / 1000))
  last = ms
  stage.update(ms / 1000, rig.camera, document.body.classList.contains('clean'))
  renderer.render(stage.scene, rig.camera)
  frames++
  if (ms - start > 750) {
    const {render, memory} = renderer.info
    output.textContent = `${Math.round(frames * 1000 / (ms - start))} FPS · ${render.calls} 次绘制 · ${render.triangles} 三角面 · ${memory.geometries} 几何 · ${memory.textures} 纹理`
    start = ms
    frames = 0
  }
}
load().then(() => {
  const params = new URLSearchParams(location.search)
  if (params.has('check')) Object.assign(window, {sandbox: {renderer, rig, stages, load, draw}})
  if (!params.has('check') || !params.has('step')) renderer.setAnimationLoop(draw)
})
if (import.meta.hot) import.meta.hot.dispose(() => {
  window.removeEventListener('resize', resize)
  window.removeEventListener('keydown', keydown)
  renderer.setAnimationLoop(null)
  stages.dispose()
  rig.dispose()
  renderer.dispose()
  nav.replaceChildren()
  tools.replaceChildren()
})
