import * as T from 'three'
import { grid, type Point, type Shot, type Stage } from '../scene'
import { Workshop, cell, world } from './workshop'
import { house, trim } from './house'
import { roofs } from './roof'
import { furnish } from './interior'
import { atmosphere, marsh } from './marsh'
import { referenceOverlay } from './overlay'
import houseIcon from 'lucide-static/icons/house.svg?raw'
import sliders from 'lucide-static/icons/sliders-horizontal.svg?raw'
import layers from 'lucide-static/icons/layers.svg?raw'
import './style.css'

const shot=(eye:Point,target:Point):Shot=>({eye:world(eye),target:world(target)})
const views = {
  overview:shot([19,22,36],[0,9.5,0]),
  close:shot([-14,13,30],[-1,11.7,1]),
  shore:shot([7,1.15,15],[0,1,3]),
  first:shot([-.5,31,10],[-.5,7,.7]),
  second:shot([-.5,34,12],[-.5,9,0]),
  attic:shot([-1,26,7],[-1,11,0]),
  flood:shot([12,12.4,30],[0,10.7,0]),
  rear:shot([-17,23,-29],[-.5,11.7,0]),
  workshop:shot([-5.81,8.47,2.93],[-7.88,7.83,.6]),
  dining:shot([-4.15,10.35,3.21],[-6.88,9.86,1]),
  hoard:shot([.85,12.52,-1.6],[2.05,11.74,1.85]),
}
const walks=[
  shot([0,1.08,13],[0,2.7,0]),
  shot([-4.18,8.08,2.15],[.6,7.6,-.24]),
  shot([6.32,10.08,6.24],[3.65,9.64,4.23]),
  shot([-.37,12.08,.52],[-3.83,11.6,1.6]),
]
const markers: [number,number,number][] = [
  [1,-1.6,-2],[2,-7.6,-1.2],[3,6.5,-3.6],[4,6,0],[5,6.4,3],[6,0,6.55],
  [7,-4.23,-2.45],[8,-8,-4],[9,-6,-5.95],[10,-.47,-3.02],[11,5,-4.44],[12,3.5,-.5],
  [13,4.5,5.85],[14,10.5,4],[15,-1.5,2.55],[16,-7.3,.2],[17,-6.25,5.33],
  [18,-3.5,-2.6],[19,1.9,1.26],
]
export function create(renderer:T.WebGLRenderer):Stage {
  const scene=new T.Scene(),root=new T.Group()
  root.scale.setScalar(cell)
  scene.add(root)
  const w=new Workshop(root)
  const structure=house(w)
  const {floors,walls,roof,secret}=structure
  trim(w,structure)
  roofs(w,roof)
  furnish(w,floors)
  const cover=w.layer(floors[1])
  w.box([-6,9.55,-4.52],[1.07,.1,4.04],0x624238)
  w.box([-4.5,9.55,-6],[2,.1,1.05],0x624238)
  const {floating,base}=marsh(w)
  w.flush()
  const air=atmosphere(scene,renderer,w,base)
  const sun=new T.DirectionalLight(0xffddac,2.65)
  sun.position.set(-26,45,23)
  sun.castShadow=true
  sun.shadow.mapSize.set(2048,2048)
  sun.shadow.normalBias=.045
  sun.shadow.bias=-.00025
  Object.assign(sun.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:.2,far:112})
  sun.shadow.camera.updateProjectionMatrix()
  const skyLight=new T.HemisphereLight(0xfff2e4,0xb1a5cf,1.86)
  const rim=new T.DirectionalLight(0x91dcff,1.09)
  rim.position.set(16,13,-17)
  scene.fog=new T.FogExp2(0x89acbb,.0068)
  const lines=grid(31,7*cell)
  scene.add(sun,skyLight,rim,lines)
  const panel=document.createElement('section')
  panel.id='cottage'
  panel.innerHTML=`<div class="cuts"><button title="完整外观">${layers}</button><button>1F</button><button>2F</button><button>3F</button><button title="隐藏屋顶" id="toggle-roof">${houseIcon}</button></div>
    <button title="环境与展示">${sliders}</button>
    <div class="settings" hidden>
    <label>屋顶<select id="roof"><option>自动</option><option>隐藏</option><option>显示</option></select></label>
    <label>天光<select id="time"><option>黄昏</option><option>白昼</option></select></label>
    <label>潮位<input id="tide" type="range" min="-0.5" max="0.5" step=".01" value="0"></label>
    <label>雾量<input id="mist" type="range" min="0" max="0.018" step=".0002" value=".0068"></label>
    <label>主持人标记<input id="gm" type="checkbox"></label>
    <label hidden>穿墙<input id="ghost" type="checkbox"></label>
    </div>`
  const settings=panel.querySelector<HTMLElement>('.settings')!
  const overlay=referenceOverlay(scene,settings)
  const buttons=panel.querySelectorAll<HTMLButtonElement>('.cuts button:not(#toggle-roof)')
  const roofButton=panel.querySelector<HTMLButtonElement>('#toggle-roof')!
  const labels=markers.map(([id,x,z])=>{
    const tag=document.createElement('span')
    tag.textContent=`B${id}`
    tag.hidden=true
    panel.append(tag)
    const f=id<=6?1:id<=17?2:3
    return {tag,f,p:new T.Vector3(x,5.72+f*2,z).multiplyScalar(cell)}
  })
  const get=(id:string)=>panel.querySelector<HTMLInputElement>('#'+id)!
  const select=(id:string)=>panel.querySelector<HTMLSelectElement>('#'+id)!
  let cut=0
  let rigRef:import('../camera').Rig|undefined
  const presets=['overview','first','second','attic'] as const
  const shadow=()=>renderer.shadowMap.needsUpdate=true
  function setFloor(n:number) {
    cut=n
    buttons.forEach((b,i)=>b.ariaPressed=String(i===n))
    floors.forEach((f,i)=>{
      f.visible=!n || i<n
      walls[i].visible=n!==i+1
    })
    lines.position.y=(n?5+n*2:7)*cell+.095
    shadow()
  }
  function environment(){
    const day=select('time').selectedIndex===1
    air.dusk.value=day?0:1
    sun.color.set(day?0xfff3d5:0xffcb8a)
    sun.intensity=day?3:2.53
    skyLight.intensity=day?2.11:1.74
    skyLight.color.set(day?0xe4f7ff:0xffe0d7)
    const tide=Number(get('tide').value)
    air.water.position.y=tide*cell
    floating.position.y=tide
    secret.visible=get('gm').checked
    panel.querySelector<HTMLButtonElement>('[title="环境与展示"]')!.dataset.gm=String(secret.visible)
    cover.visible=!secret.visible
    get('ghost').parentElement!.hidden=!secret.visible
    if(!secret.visible) get('ghost').checked=false
    roofButton.ariaPressed=String(select('roof').selectedIndex===1)
    shadow()
  }
  environment()
  setFloor(0)
  return {
    scene,grid:lines,title:'巴弗洛娜的小屋',subtitle:"此境 · Bavlorna’s Cottage",home:views.overview,
    floor:()=>cut,
    setFloor(n){buttons[n]?.click()},
    mount(rig){
      document.body.append(panel)
      rigRef=rig
      rig.surface={
        start:()=>walks[cut],
        allows:(x,z)=>{
          if(get('ghost').checked) return true
          return cut ? structure.walkable(cut-1,x/cell,z/cell) : Math.hypot(x,z)<24*cell && Math.hypot(x,z)>1.3*cell
        },
      }
      panel.querySelector<HTMLButtonElement>('[title="环境与展示"]')!.onclick=()=> settings.hidden=!settings.hidden
      panel.oninput=environment
      function pose(name:keyof typeof views) {
        const walking=rig.mode==='walk'
        setFloor(Math.max(0,presets.findIndex(p=>p===name)))
        rig.setHome(views[name])
        if(walking && cut) rig.view('walk')
        document.querySelectorAll<HTMLButtonElement>('nav button').forEach(el=>el.ariaPressed=String(el.title===(rig.mode==='walk'?'地面漫游':'轨道观察')))
      }
      buttons.forEach((b,i)=>b.onclick=()=>pose(presets[i]))
      roofButton.onclick=()=>{
        if(cut) pose('overview')
        select('roof').selectedIndex=select('roof').selectedIndex===1?0:1
        environment()
      }
      if(new URLSearchParams(location.search).has('check')) Object.assign(window,{pose})
    },
    update(t,camera,publicView){
      w.clock.value=t
      const fog=scene.fog as T.FogExp2
      fog.density=Number(get('mist').value)*Math.min(1,54/Math.max(1,camera.position.length()))
      const mode=select('roof').selectedIndex
      const walking=rigRef?.mode==='walk'
      const visible=!cut && (mode===2 || (mode===0 && (Math.abs(camera.position.x)>15 || Math.abs(camera.position.z)>14 || camera.position.y>31)))
      walls.forEach((wall,i)=>{
        const show=cut!==i+1 || walking
        if(wall.visible!==show || structure.doors[i].visible===walking) shadow()
        floors[i].visible=!cut || i<cut || (walking && i===cut)
        wall.visible=show
        structure.doors[i].visible=!walking
        structure.ceilings[i].visible=visible || (walking && cut===i+1) || (!cut && camera.position.y<(i===2?15:11)*cell)
      })
      if(roof.visible!==visible){roof.visible=visible;shadow()}
      const gm=get('gm').checked && !publicView
      if(secret.visible!==gm) shadow()
      secret.visible=gm
      cover.visible=!gm
      camera.updateMatrixWorld()
      for(const {tag,f,p} of labels){
        tag.hidden=!gm||cut!==f||walking
        if(tag.hidden) continue
        const q=p.clone().project(camera)
        if(Math.abs(q.z)>1){tag.hidden=true;continue}
        tag.style.left=`${50+50*q.x}%`
        tag.style.top=`${50-50*q.y}%`
      }
      overlay.update(0,gm)
      air.reflect(camera,t)
      overlay.update(walking?0:cut,gm)
    },
    dispose(){
      panel.remove()
      if(rigRef) rigRef.surface=undefined
      overlay.dispose()
      air.dispose()
      Reflect.deleteProperty(window,'pose')
    },
  }
}
