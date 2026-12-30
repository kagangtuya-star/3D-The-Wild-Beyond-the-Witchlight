import * as T from 'three'
import layers from 'lucide-static/icons/layers.svg?raw'
import home from 'lucide-static/icons/house.svg?raw'
import enter from 'lucide-static/icons/door-open.svg?raw'
import sliders from 'lucide-static/icons/sliders-horizontal.svg?raw'
import { places } from '../atlas'
import { grid, type Stage } from '../scene'
import { cell } from '../cottage/workshop'
import { house, trim } from '../cottage/house'
import { roofs } from '../cottage/roof'
import { furnish } from '../cottage/interior'
import { atmosphere, marsh } from '../cottage/marsh'
import { Site, Workshop, shot, v, hypot, sin, cos, tau } from './craft'
import { downfall, anchors } from './downfall'
import { inn } from './inn'
import { queensWay, tower, telemy, tollway } from './landmarks'
import { battlefield, well } from './encounters'
import '../cottage/style.css'

const builders:Record<string,(w:Site)=>void>={downfall,inn,'queens-way':queensWay,tower,telemy,tollway,battlefield,well}

export function create(renderer:T.WebGLRenderer,id:string,openCottage:()=>void,site=id):Stage{
  const town=id==='downfall',hotel=id==='inn',hill=id==='telemy'
  const {zh,en}=places.find(p=>p.id===id)!
  const scene=new T.Scene(),root=new T.Group(),local=new T.Group()
  local.scale.setScalar(cell)
  scene.add(root,local)
  const w=new Site(root),landscape=new Workshop(local)
  if(town){
    const model=house(landscape,anchors.map(p=>v(p).divideScalar(cell).toArray()))
    trim(landscape,model)
    roofs(landscape,model.roof)
    furnish(landscape,model.floors)
    model.secret.visible=false
    w.roof.add(model.roof)
    model.roof.scale.setScalar(cell)
  }
  const {floating,base,scale}=marsh(landscape,town)
  landscape.flush()
  const air=atmosphere(scene,renderer,landscape,base,scale)
  builders[id](w)
  if(site==='stump'){
    w.home=shot([2,33,16],[0,9.5,0])
    w.entry=shot([0,1.65,6],[0,1.6,0])
  }
  if(site.endsWith('-well')) w.home=shot([6,6,10],[0,1.3,0])
  w.group=root
  if(!town){
    w.profile(36,96,(i,j)=>{
      const a=i*tau/96,r=38*(1-j/36)
      return [r*sin(a),-.53+.24*sin(a*8+r*.74)*sin(.45*r)+.14*cos(r*1.49),r*cos(a)]
    },()=>w.pick([0x7b645a,0x927252,0x566658,0x886d59]))
  }
  w.flush()
  const range=town?480:200
  w.ground=()=>Math.max(-.53,tide)
  const sun=new T.DirectionalLight(0xffcf91,2.7),rim=new T.DirectionalLight(0xbce8ff,1.13)
  const ambient=new T.HemisphereLight(0xfff4e8,0xb1a3cd,1.89)
  sun.position.set(-27,54,26).multiplyScalar(scale)
  rim.position.set(14,17,-24)
  sun.castShadow=true
  sun.shadow.mapSize.set(2048,2048)
  sun.shadow.normalBias=.047*scale
  sun.shadow.bias=-.00028
  const span=34*scale
  Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:.2,far:135*scale})
  sun.shadow.camera.updateProjectionMatrix()
  const fog=new T.FogExp2(0x93b7c1,.007)
  scene.fog=fog
  const lines=grid(town?88:40)
  scene.add(sun,rim,ambient,lines)
  const panel=document.createElement('section')
  panel.id='cottage'
  panel.innerHTML=`${w.cuts.length?`<div class="cuts"><button title="完整外观">${layers}</button>
    ${w.cuts.map((_,i)=>`<button>${i+1}F</button>`).join('')}<button title="隐藏屋顶" id="toggle-roof">${home}</button>
    ${town?`<button title="进入巴弗洛娜的小屋" id="visit">${enter}</button>`:''}</div>`:''}
    <button title="环境与展示">${sliders}</button><div class="settings" hidden>
      <label>天光<select id="time"><option>黄昏</option><option>白昼</option></select></label>
      <label ${town?'hidden':''}>潮位<input id="tide" type="range" min="-.76" max=".764" step=".001" value="0"></label>
      ${id==='well'?'<label>喷涌<input id="gush" type="checkbox"></label>':''}
      <label>雾量<input id="mist" type="range" min="0" max=".031" step=".0002" value=".007"></label>
      <label>主持人标记<input id="gm" type="checkbox"></label>
      <label hidden>穿墙<input id="ghost" type="checkbox"></label></div>`
  const input=(key:string)=>panel.querySelector<HTMLInputElement>('#'+key)!
  if(id==='well'){
    input('gush').checked=site==='well'
    input('tide').value=site==='dry-well'?'-.76':site==='wet-well'?'.764':'0'
  }
  const buttons=panel.querySelectorAll<HTMLButtonElement>('.cuts button:not(#toggle-roof,#visit)')
  const roof=panel.querySelector<HTMLButtonElement>('#toggle-roof')
  const settings=panel.querySelector<HTMLElement>('.settings')!
  const markers=w.markers.map(([label,p])=>{
    const tag=document.createElement('span')
    tag.hidden=true
    tag.textContent=label
    panel.append(tag)
    return {tag,pos:v(p)}
  })
  let cut=0,hidden=false,tide=0
  let rigRef:import('../camera').Rig|undefined
  function change(){
    const day=input('time').value==='白昼'
    air.dusk.value=day?0:1
    sun.color.set(day?0xfff4d8:0xffcd8c)
    ambient.intensity=day?2.23:1.89
    tide=town?0:Number(input('tide').value)
    floating.position.y=tide/cell
    floating.visible=tide>-.36
    air.water.position.y=tide
    if(id==='well') w.root.getObjectByName('fountain')!.visible=input('gush').checked
    input('ghost').parentElement!.hidden=!input('gm').checked
    panel.querySelector<HTMLButtonElement>('[title="环境与展示"]')!.dataset.gm=String(input('gm').checked)
    if(!input('gm').checked) input('ghost').checked=false
    lines.position.y=(w.deckHeights[Math.max(0,cut-1)]??Math.max(.01,tide))+.094
    w.upper.forEach((g,i)=>g.visible=!cut||i+1<cut)
    buttons.forEach((b,i)=>b.ariaPressed=String(cut===i))
    if(roof) roof.ariaPressed=String(hidden||!!cut)
    renderer.shadowMap.needsUpdate=true
  }
  function floor(n:number){
    if(!buttons[n]) return
    cut=n
    hidden=false
    change()
    rigRef?.setHome(n?w.cuts[n-1]:w.home,range)
    document.querySelectorAll<HTMLButtonElement>('nav button').forEach(el=>el.ariaPressed=String(el.title==='轨道观察'))
  }
  change()
  const road=id==='queens-way'
  const inside=(x:number,z:number)=>hotel?Math.abs(x)<(cut>1?7.8:6.81)&&Math.abs(z)<(cut>1?5.78:4.81):
    town?hypot(x-31,z+15)<5.92:hill?hypot(x/3,(z+1)/4.57)<1||hypot(x,z+7.38)<1.87:false
  return {
    scene,grid:lines,title:zh,subtitle:en,range,home:w.home,floor:()=>cut,setFloor:floor,
    mount(rig){
      rigRef=rig
      rig.surface={
        start:()=>!cut?w.entry:town?shot([31,1.65,-10.7],[29,1.53,-15]):hill?shot([-.62,1.65,3.1],[.28,.66,-1.4]):shot([0,1.65,3.98],[0,1.4,-2]),
        allows:(x,z)=>{
          if(input('ghost').checked) return true
          if(road) return Math.abs(x)<30&&Math.abs(x)>4.18&&Math.abs(z)<2.84
          if(cut) return inside(x,z)&&w.allows(x,z)&&(!town||cut===1||hypot(x-31,z+15)>2.55)
          if(hotel&&Math.abs(x)<7.16&&Math.abs(z)<5.16&&!inside(x,z)&&!(Math.abs(x)<.83&&z>4)) return false
          return hypot(x,z)<33*scale&&w.allows(x,z)
        },
        elevation:(x,z)=>road?w.deckHeights[0]:(cut||hotel&&inside(x,z))?w.deckHeights[Math.max(0,cut-1)]:Math.max(tide,w.height(x,z)),
      }
      document.body.append(panel)
      panel.querySelector<HTMLButtonElement>('[title="环境与展示"]')!.onclick=()=>settings.hidden=!settings.hidden
      panel.oninput=change
      buttons.forEach((button,i)=>button.onclick=()=>floor(i))
      if(roof) roof.onclick=()=>{if(cut) floor(0);else {hidden=!hidden;change()}}
      if(town) input('visit').onclick=openCottage
    },
    update(t,camera,publicView){
      w.clock.value=landscape.clock.value=t
      for(const move of w.moving) move(t,tide)
      const {x,y,z}=camera.position
      fog.density=Number(input('mist').value)*Math.min(1,53/Math.max(1,camera.position.length()))
      const show=!cut&&!hidden&&!(inside(x,z)&&y<(town?10:hotel?13:8)&&rigRef?.mode!=='walk')
      if(w.roof.visible!==show){w.roof.visible=show;renderer.shadowMap.needsUpdate=true}
      camera.updateMatrixWorld()
      for(const {tag,pos} of markers){
        tag.hidden=publicView||!input('gm').checked||!!cut
        if(tag.hidden) continue
        const q=pos.clone().project(camera)
        tag.hidden=Math.abs(q.z)>1||Math.abs(q.x)>.94||Math.abs(q.y)>.92
        tag.style.left=`${50+q.x*50}%`
        tag.style.top=`${50-q.y*50}%`
      }
      air.reflect(camera,t)
    },
    dispose(){
      if(rigRef) rigRef.surface=undefined
      panel.remove()
      air.dispose()
    },
  }
}
