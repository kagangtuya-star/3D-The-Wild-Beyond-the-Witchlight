import * as T from 'three'
import layers from 'lucide-static/icons/layers.svg?raw'
import house from 'lucide-static/icons/house.svg?raw'
import sliders from 'lucide-static/icons/sliders-horizontal.svg?raw'
import flame from 'lucide-static/icons/flame.svg?raw'
import { places } from './atlas'
import { grid, type Stage } from './scene'
import { Site, shot, v, type Point, type Shot } from './hither/craft'
import './cottage/style.css'

export class Model extends Site {
  levels:{name:string,y:number,view:Shot,entry:Shot,base:T.Group,high:T.Group,interior:T.Group,
    ground:((x:number,z:number)=>boolean)[],walls:((x:number,z:number)=>boolean)[]}[]=[]
  rooms:{code:string,level:number,center:Point,r:number}[]=[]
  through:{group:T.Group,level:number,also:number,interiorOnly?:boolean}[]=[]
  effect=this.layer()
  scenery=this.layer()
  active=0
  extent=60
  encounter=false
  columns=20
  gridY=.41
  defaultLevel=0
  effectName=''
  effectOn=false
  fog=.005
  heights:(n:number,x:number,z:number)=>number=(n,x,z)=>this.levels[n]?.y??this.height(x,z)
  level(name:string,y:number,view:Shot,entry:Shot){
    this.active=this.levels.push({name,y,view,entry,high:this.layer(),interior:this.layer(),base:this.layer(),ground:[],walls:[]})-1
  }
  get deck(){return this.levels[this.active]}
  mark(code:string,x:number,z:number,r:number){
    this.rooms.push({code,level:this.active,center:[x,this.deck.y+1,z],r})
  }
  inside(n:number,x:number,z:number){
    const l=this.levels[n]
    return l?l.ground.some(test=>test(x,z))&&!l.walls.some(test=>test(x,z)):this.allows(x,z)
  }
}

export function display(renderer:T.WebGLRenderer,id:string,w:Model,scene:T.Scene,
  lighting:(camera:T.Camera,cut:number,fog:number,storm:boolean)=>void,storm=false):Stage{
  const {zh,en}=places.find(p=>p.id===id)!
  w.flush()
  const lines=w.encounter?grid(w.columns,0,16):grid(Math.ceil(w.extent*2/1.524))
  scene.add(w.root,lines)
  const range=w.extent*6
  const panel=document.createElement('section')
  panel.id='cottage'
  panel.innerHTML=`<div class="cuts" ${!w.levels.length&&!w.effectName?'hidden':''}>
    <button title="完整外观">${layers}</button>${w.levels.map(l=>`<button>${l.name}</button>`).join('')}
    ${w.levels.length?`<button id="toggle-roof" title="隐藏屋顶">${house}</button>`:''}
    ${w.effectName?`<button id="effect" title="${w.effectName}">${flame}</button>`:''}</div>
    <button title="环境与展示">${sliders}</button><div class="settings" hidden>
    <label>雾量<input id="mist" type="range" min="0" max=".03" step=".0005" value="${w.fog}"></label>
    ${storm?'<label>雷暴<input id="storm" type="checkbox" checked></label>':''}
    <label>主持人模式<input id="gm" type="checkbox"></label>
    <label hidden>穿墙<input id="ghost" type="checkbox"></label>
    <label hidden>房间<select id="room"><option value="">全楼层</option>${w.rooms.map(({code},i)=>`<option value="${i}">${code}</option>`).join('')}</select></label></div>`
  const buttons=panel.querySelectorAll<HTMLButtonElement>('.cuts button:not([id])')
  const roof=panel.querySelector<HTMLButtonElement>('#toggle-roof')
  const effect=panel.querySelector<HTMLButtonElement>('#effect')
  const settings=panel.querySelector<HTMLElement>('.settings')!
  const input=(key:string)=>panel.querySelector<HTMLInputElement>('#'+key)!
  const room=panel.querySelector<HTMLSelectElement>('#room')!
  const markers=w.rooms.map(({code,center,level})=>{
    const tag=document.createElement('span')
    tag.textContent=code
    tag.hidden=true
    panel.append(tag)
    return {tag,pos:v(center),level}
  })
  let cut=0,hidden=false,focus=-1
  let rig:import('./camera').Rig|undefined
  w.effect.visible=w.effectOn
  function change(){
    const gm=input('gm').checked
    panel.querySelector<HTMLButtonElement>('[title="环境与展示"]')!.dataset.gm=String(gm)
    input('ghost').parentElement!.hidden=!gm
    room.parentElement!.hidden=!gm||!w.rooms.length
    if(!gm){
      input('ghost').checked=false
      room.value=''
    }
    buttons.forEach((b,i)=>b.ariaPressed=String(i===cut))
    if(roof) roof.ariaPressed=String(hidden||!!cut)
    if(effect) effect.ariaPressed=String(w.effect.visible)
    lines.position.y=w.encounter?w.gridY:(w.levels[cut-1]?.y??0)+.065
    renderer.shadowMap.needsUpdate=true
  }
  function floor(n:number,index=-1){
    if(!buttons[n]) return
    cut=n
    hidden=false
    focus=index
    room.value=index<0?'':String(index)
    change()
    let view=w.levels[n-1]?.view??w.home
    if(index>=0){
      const {center:[x,y,z],r}=w.rooms[index]
      view=shot([x+r*.19,y+r,z+r*.49],[x,y,z])
    }
    rig?.setHome(view,range)
    document.querySelectorAll<HTMLButtonElement>('nav button').forEach(b=>b.ariaPressed=String(b.title==='轨道观察'))
  }
  change()
  const level=()=>cut?cut-1:w.defaultLevel
  return {
    scene,grid:lines,title:zh,subtitle:en,home:w.home,range,floor:()=>cut,setFloor:floor,
    mount(controller){
      rig=controller
      document.body.append(panel)
      panel.querySelector<HTMLButtonElement>('[title="环境与展示"]')!.onclick=()=>settings.hidden=!settings.hidden
      panel.oninput=change
      room.onchange=()=>room.value===''?floor(cut):floor(w.rooms[+room.value].level+1,+room.value)
      buttons.forEach((b,i)=>b.onclick=()=>floor(i))
      if(roof) roof.onclick=()=>{if(cut) floor(0);else {hidden=!hidden;change()}}
      if(effect) effect.onclick=()=>{w.effect.visible=!w.effect.visible;change()}
      rig.surface={
        start:()=>{
          if(focus>=0){
            const [x,,z]=w.rooms[focus].center
            if(w.inside(level(),x,z)) return shot([x,1.65,z],[x,1.5,z-4])
          }
          return cut?w.levels[level()].entry:w.entry
        },
        allows:(x,z)=>input('ghost').checked||w.inside(level(),x,z),
        elevation:(x,z)=>w.heights(level(),x,z),
      }
    },
    update(t,camera,publicView){
      w.clock.value=t
      const {x,y,z}=camera.position
      const auto=!cut&&rig?.mode!=='walk'?w.levels.findIndex((l,i)=>y>l.y&&y<l.y+5&&w.inside(i,x,z)):-1
      const slice=cut||auto+1
      function show(o:T.Group,visible:boolean){
        if(o.visible!==visible) renderer.shadowMap.needsUpdate=true
        o.visible=visible
      }
      show(w.roof,!slice&&!hidden)
      show(w.scenery,!slice)
      w.levels.forEach((l,i)=>{
        show(l.base,!slice||i===slice-1)
        show(l.high,!slice||rig?.mode==='walk'&&i===slice-1)
        show(l.interior,slice?i===slice-1:(hidden||rig?.mode==='walk'))
      })
      for(const {group,level,also,interiorOnly} of w.through) show(group,interiorOnly?(slice===level||slice===also||hidden||rig?.mode==='walk'):(!slice||slice===level||slice===also))
      lighting(camera,slice,+input('mist').value,storm&&input('storm').checked)
      for(const move of w.moving) move(t,slice)
      camera.updateMatrixWorld()
      for(const m of markers){
        m.tag.hidden=publicView||!input('gm').checked||m.level!==cut-1||rig?.mode==='walk'
        if(m.tag.hidden) continue
        const q=m.pos.clone().project(camera)
        m.tag.hidden=Math.abs(q.z)>1||Math.abs(q.x)>.95||Math.abs(q.y)>.92
        m.tag.style.left=`${50+q.x*50}%`
        m.tag.style.top=`${50-q.y*50}%`
      }
    },
    dispose(){
      if(rig) rig.surface=undefined
      panel.remove()
    },
  }
}
