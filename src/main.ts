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
import options from 'lucide-static/icons/settings-2.svg?raw'
import film from 'lucide-static/icons/clapperboard.svg?raw'
import download from 'lucide-static/icons/download.svg?raw'
import measure from 'lucide-static/icons/ruler.svg?raw'
import more from 'lucide-static/icons/ellipsis.svg?raw'
import { climate, estimate, quality, ruler } from './presentation'
import { dreamPass } from './dream'
import { frame, reel } from './tour'
import { Rig, type Mode } from './camera'
import { Scenes } from './scene'
import { atlas, encounters, focusShot, forestSites, hitherSites, isRegion, places, yonSites } from './atlas'
import { veil } from './world/sky'
import './style.css'

const canvas = document.querySelector('canvas')!
const renderer = new T.WebGLRenderer({canvas, antialias: true})
renderer.toneMapping = T.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.08
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFShadowMap
renderer.shadowMap.autoUpdate = false
const rig = new Rig(canvas)
const stages = new Scenes()
const nav = document.querySelector('nav')!
const tools = document.querySelector('aside')!
const output = document.querySelector('output')!
const params = new URLSearchParams(location.search)
const basic=params.get('stage')==='m0'
const directory=basic?undefined:atlas(id=>void travel(id))
const mist=veil()
let current='',busy=false
let touring=false,stop=false
let lighting:ReturnType<typeof climate>
let lastView=''
let queued: string|undefined
function route(){
  const id=location.hash.slice(1).split('?')[0]
  return basic?'m0':places.find(p=>p.id===id||p.sheet===id)?.id??(params.get('stage')==='m1'?'bavlorna':'prismeer')
}
const fair=(id:string)=>places.some(p=>p.id===id&&p.chapter===1&&!p.encounter)
const world=(id:string)=>id==='prismeer'||isRegion(id)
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
  markView()
}
function markView(){
  nav.querySelectorAll('button').forEach(el => el.ariaPressed = String(el.title === labels[rig.mode]))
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
const distance=ruler(canvas,button(tools,'平面测距',measure,()=>{}),()=>rig.camera,()=>stages.current!.grid.position.y)
button(tools, '导出画面', photo, () => {
  render(last,true)
  const a = document.createElement('a')
  a.href = canvas.toDataURL()
  a.download = `${stages.current!.title}.png`
  a.click()
})
button(tools, '渲染统计', stats, () => output.hidden = !output.hidden)
button(tools, '隐藏界面', hide, () => {dismiss();document.body.classList.add('clean')})
const menu=document.createElement('section')
menu.id='studio'
menu.hidden=true
menu.innerHTML=`<label>画质<select id="quality"><option>低</option><option>中</option><option selected>高</option><option>极高</option></select></label>
  <label>光照<select id="period"><option>原景</option><option>日出</option><option>正午</option><option>黄昏</option><option>夜晚</option></select></label>
  <label>天气<select id="weather"><option>原景</option><option>降雨</option><option>雷阵雨</option></select></label>
  <label class="dream">梦核色调<input type="checkbox" role="switch" id="dream"></label>
  <div></div><p role="alert" hidden>导出失败</p>`
document.body.append(menu)
const dream=menu.querySelector<HTMLInputElement>('#dream')!
let filter:ReturnType<typeof dreamPass>|undefined
dream.onchange=()=>{
  filter?.dispose()
  filter=dream.checked?dreamPass(renderer):undefined
}
const [preset,period,weather]=menu.querySelectorAll('select')
const presets=menu.querySelector('div')!
const setup=button(tools,'场景工具',options,()=>toggleStudio(menu.hidden===true))
const expand=button(tools,'显示工具',more,()=>{
  toggleStudio(false)
  expand.ariaExpanded=String(expand.ariaExpanded!=='true')
})
expand.ariaExpanded='false'
if(matchMedia('(pointer:coarse)').matches) preset.selectedIndex=1
function toggleStudio(show:boolean){
  menu.hidden=!show
  setup.ariaExpanded=String(show)
}
preset.onchange=()=>{
  quality(stages.current!.scene,renderer,preset.selectedIndex)
  resize()
}
const play=button(presets,'电影导览',film,()=>void tour())
play.append('电影导览')
play.hidden=basic
const glb=button(presets,'导出 GLB',download,async()=>{
  const warning=menu.querySelector('p')!
  warning.hidden=true
  glb.disabled=true
  try{
    const {saveModel}=await import('./export')
    const stage=stages.current!
    stage.update(last/1000,rig.camera,true)
    await saveModel(stage.scene,stage.title)
    toggleStudio(false)
  }catch(e){warning.hidden=false;console.error(e)}
  finally{glb.disabled=false}
})
glb.append('导出 GLB')
const dbl=()=>{if(touring) stop=true;else document.body.classList.remove('clean')}
const dismiss=()=>{toggleStudio(false);expand.ariaExpanded='false';if(touring) stop=true}
function restoreTouch(e:PointerEvent){
  if(e.pointerType==='touch'&&!touring) document.body.classList.remove('clean')
}
function closeOtherPanels(e:PointerEvent){
  if(!(e.target instanceof Element)||!matchMedia('(any-pointer:coarse)').matches) return
  if(!e.target.closest('aside,#studio')){
    toggleStudio(false)
    expand.ariaExpanded='false'
  }
  if(!e.target.closest('.settings,#cottage>button')){
    const settings=document.querySelector<HTMLElement>('#cottage .settings:not([hidden])')
    if(settings) settings.hidden=true
  }
}
document.addEventListener('pointerdown',closeOtherPanels)
canvas.addEventListener('pointerup',restoreTouch)
canvas.addEventListener('dblclick',dbl)
canvas.addEventListener('pointerdown',dismiss)
function keydown(e: KeyboardEvent) {
  if (e.repeat || e.ctrlKey || e.metaKey) return
  if(e.code==='Escape'){directory?.close();dismiss();distance.clear()}
  if(e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || busy) return
  if (e.code === 'KeyH') document.body.classList.toggle('clean')
  if (e.code === 'Escape') document.body.classList.remove('clean')
  if (e.code === 'Home' && !basic) void travel('prismeer')
  if (e.code === 'KeyF'||(basic&&e.code==='Home')) view('orbit')
}
function resize() {
  renderer.setPixelRatio([.7,Math.min(1,devicePixelRatio),Math.min(devicePixelRatio,1.75),Math.min(devicePixelRatio*1.45,2.5)][preset.selectedIndex])
  renderer.setSize(innerWidth, innerHeight)
  rig.resize(!busy)
}
window.addEventListener('resize', resize)
window.addEventListener('keydown', keydown)
resize()

function saveView(){
  if(basic||busy||!current) return
  const hash=`#${current}?floor=${stages.current?.floor?.()??0}&view=${rig.snapshot()}`
  if(hash!==lastView){
    history.replaceState(null,'',hash)
    lastView=hash
  }
}
function arrive(id:string,restore:boolean){
  const stage=stages.current!
  current=id
  directory?.locate(id)
  const site=places.find(p=>p.id===id)
  document.querySelector('h1')!.textContent = site?.zh??stage.title
  document.querySelector('header small')!.textContent = site?.en??stage.subtitle
  rig.framing=id==='prismeer'?1.37:isRegion(id)?.94:encounters.has(id)?1.22:1.03
  rig.setHome(stage.focus?.(id)??stage.home,stage.range)
  if(id==='silver-key') stage.setFloor?.(1)
  if(restore){
    const query=new URLSearchParams(location.hash.split('?')[1])
    const floor=Number(query.get('floor'))
    if(query.has('floor')) stage.setFloor?.(floor)
    rig.restore(query.get('view')??'')
  }
  markView()
}
async function load(id=route(),restore=false) {
  const model=places.find(p=>p.id===id)?.scene??id
  const stage = await stages.load(async () => basic ? (await import('./stage')).create()
    : world(id)? (await import('./world')).create(id=>void travel(id),isRegion(id)?id:undefined)
    : encounters.has(id)? (await import('./encounters')).create(renderer,model,id)
    : hitherSites.has(model)? (await import('./hither')).create(renderer,model,()=>void travel('bavlorna'),id)
    : forestSites.has(model)? (await import('./thither')).create(renderer,model,id)
    : yonSites.has(model)? (await import('./yon')).create(renderer,model,id)
    : id==='palace'? (await import('./palace')).create(renderer)
    : fair(id)? (await import('./carnival')).create(renderer)
    : id==='bavlorna'? (await import('./cottage')).create(renderer) : Promise.reject(Error(`Unknown location: ${id}`)))
  if (!stage) return
  distance.clear()
  lighting=climate(stage.scene)
  quality(stage.scene,renderer,preset.selectedIndex)
  document.body.classList.toggle('world',world(id))
  stage.mount?.(rig)
  arrive(id,restore)
  gridButton.ariaPressed = 'false'
}
let cloud=0
const stepped=params.has('check') && params.has('step')
async function prepare(index:number){
  const {id,effect}=reel[index]
  await load(id)
  if(effect) document.querySelector<HTMLButtonElement>(`[title="${effect}"]`)!.click()
  rig.controls.enabled=false
}
function compose(index:number,t:number){
  cloud=frame(rig,index,t)
}
async function tour(){
  if(busy||basic) return
  saveView()
  touring=busy=true;stop=false
  directory?.close();toggleStudio(false)
  period.selectedIndex=weather.selectedIndex=0
  document.body.classList.add('clean','travelling')
  try{
    await animate(520,t=>cloud=t)
    for(let i=0;i<reel.length&&!stop;i++){
      await prepare(i)
      compose(i,0)
      await animate(5900,t=>compose(i,t),true)
    }
    if(!stop) await animate(650,t=>cloud=1-t)
  }finally{
    cloud=0
    touring=busy=false
    rig.controls.enabled=true
    document.body.classList.remove('clean','travelling')
    if(queued!==undefined){queued=undefined;void travel(route(),true)}
    else {history.pushState(null,'',`#${current}`);lastView='';saveView()}
  }
}
function animate(duration:number,frame:(t:number)=>void,linear=false){
  return new Promise<void>(resolve=>{
    const start=performance.now()
    function tick(ms:number){
      const t=T.MathUtils.clamp((ms-start)/duration,0,1)
      if(touring&&stop){resolve();return}
      frame(linear?t:t*t*(3-2*t))
      if(stepped) draw(ms)
      if(t<1) requestAnimationFrame(tick)
      else resolve()
    }
    requestAnimationFrame(tick)
  })
}
async function travel(id:string,restore=false){
  if(basic||!stages.current) return
  if(busy){queued=location.hash;if(touring) stop=true;return}
  if(!restore) saveView()
  busy=true
  toggleStudio(false)
  distance.clear()
  directory?.close()
  document.body.classList.add('travelling')
  const from=rig.camera.position.clone(),target=rig.controls.target.clone()
  const focus=new T.Vector3(...(world(current)&&id!=='prismeer'?focusShot(id).target:
    fair(current)&&fair(id)?stages.current.focus!(id).target:stages.current.home.target))
  const eye=from.clone().sub(target).normalize().multiplyScalar(world(id)?18:5).add(focus)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  rig.controls.enabled=false
  try{
    await animate(reduced?1:710,t=>{
      cloud=Math.min(1,t*1.18)
      rig.camera.position.lerpVectors(from,eye,t)
      rig.camera.lookAt(rig.controls.target.lerpVectors(target,focus,t))
    })
    if((world(current)&&current===id&&!restore)||(fair(current)&&fair(id))) arrive(id,restore)
    else await load(id,restore)
    const landing=rig.camera.position.clone()
    const origin=landing.clone().lerp(rig.controls.target,world(id)?.28:-.25)
    await animate(reduced?1:650,t=>{
      cloud=1-t
      rig.camera.position.lerpVectors(origin,landing,t)
    })
    if(!restore&&!queued) history.pushState(null,'',`#${id}`)
    lastView=''
  }finally{
    cloud=0
    busy=false
    rig.controls.enabled=rig.mode==='iso'||rig.mode==='orbit'
    document.body.classList.remove('travelling')
    if(queued!==undefined){queued=undefined;void travel(route(),true)}
    else saveView()
  }
}
const back=()=>void travel(route(),true)
window.addEventListener('popstate',back)
let last = 0, frames = 0, start = 0
let lastSync=0
function render(ms:number,clean:boolean){
  const stage=stages.current!
  stage.update(ms/1000,rig.camera,clean)
  lighting(ms/1000,rig.camera,period.selectedIndex,weather.selectedIndex,()=>renderer.render(stage.scene,rig.camera))
  filter?.draw()
}
function draw(ms: number) {
  const stage = stages.current!
  if(!busy) rig.tick(Math.min(0.1, (ms - last) / 1000))
  last = ms
  render(ms,document.body.classList.contains('clean'))
  distance.draw()
  if(cloud>0||touring) mist.draw(renderer,cloud,touring?ms/1000:0)
  if(ms-lastSync>350){saveView();lastSync=ms}
  frames++
  if (ms - start > 750) {
    const {render, memory} = renderer.info
    if(!output.hidden) output.textContent = `${Math.round(frames * 1000 / (ms - start))} FPS · ${render.calls} 次绘制 · ${render.triangles} 三角面 · ${memory.geometries} 几何 · ${memory.textures} 纹理 · 几何与阴影约 ${estimate(stage.scene)} MiB`
    start = ms
    frames = 0
  }
}
load(route(),true).then(() => {
  if (params.has('check')) Object.assign(window, {sandbox: {renderer, rig, stages, load, draw, travel, saveView,
    filmFrame(ms:number,fog:number,gm=false){
      render(ms,!gm)
      distance.draw()
      if(fog>0) mist.draw(renderer,fog,ms/1000)
    },
    reel,prepare,compose(index:number,t:number){touring=busy=true;compose(index,t)}}})
  if (!stepped) renderer.setAnimationLoop(draw)
})
if (import.meta.hot) import.meta.hot.dispose(() => {
  window.removeEventListener('resize', resize)
  window.removeEventListener('keydown', keydown)
  window.removeEventListener('popstate',back)
  directory?.dispose()
  menu.remove()
  distance.dispose()
  document.removeEventListener('pointerdown',closeOtherPanels)
  canvas.removeEventListener('dblclick',dbl)
  canvas.removeEventListener('pointerdown',dismiss)
  canvas.removeEventListener('pointerup',restoreTouch)
  mist.dispose()
  filter?.dispose()
  renderer.setAnimationLoop(null)
  stages.dispose()
  rig.dispose()
  renderer.dispose()
  nav.replaceChildren()
  tools.replaceChildren()
})
