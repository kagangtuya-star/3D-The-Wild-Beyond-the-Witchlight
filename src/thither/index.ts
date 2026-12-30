import * as T from 'three'
import layers from 'lucide-static/icons/layers.svg?raw'
import house from 'lucide-static/icons/house.svg?raw'
import sliders from 'lucide-static/icons/sliders-horizontal.svg?raw'
import flame from 'lucide-static/icons/flame.svg?raw'
import sprout from 'lucide-static/icons/sprout.svg?raw'
import { places } from '../atlas'
import { grid, type Stage } from '../scene'
import { hypot, shot, v } from '../hither/craft'
import { Grove, forest, light } from './forest'
import { loom } from './loomlurch'
import { cave, grandfather, littleOak, pool, ring } from './glades'
import '../cottage/style.css'

const builders:Record<string,(w:Grove)=>void>={loomlurch:loom,nib:cave,oak:littleOak,grandfather,pool,ring}

export function create(renderer:T.WebGLRenderer,id:string,site=id):Stage{
  const {zh,en}=places.find(p=>p.id===id)!
  const scene=new T.Scene(),root=new T.Group(),w=new Grove(root)
  scene.add(root)
  const large=id==='loomlurch',lake=id==='pool',oak=id==='oak'
  forest(w,id)
  builders[id](w)
  w.flush()
  const illuminate=light(scene,w)
  const lines=grid(large?118:lake?112:28)
  scene.add(lines)
  const range=w.extent>50?540:165
  const panel=document.createElement('section')
  panel.id='cottage'
  panel.innerHTML=`<div class="cuts"><button title="完整外观">${layers}</button>
    ${w.cuts.map((_,i)=>`<button>${i+1}F</button>`).join('')}
    <button title="隐藏树冠与屋顶" id="toggle-roof">${house}</button>
    ${id==='ring'||lake?`<button title="${lake?'点燃铁碗':'腐化状态'}" id="effect">${lake?flame:sprout}</button>`:''}</div>
    <button title="环境与展示">${sliders}</button><div class="settings" hidden>
    <label>雾量<input id="mist" type="range" min="0" max=".05" step=".001" value="${w.extent>50?.004:.017}"></label>
    <label>主持人模式<input id="gm" type="checkbox"></label>
    <label hidden>穿墙<input id="ghost" type="checkbox"></label>
    <label hidden>房间<select id="room"><option value="">全楼层</option>${w.markers.map(([code],i)=>`<option value="${i}">${code}</option>`).join('')}</select></label></div>`
  const buttons=panel.querySelectorAll<HTMLButtonElement>('.cuts button:not(#toggle-roof,#effect)')
  const roof=panel.querySelector<HTMLButtonElement>('#toggle-roof')!
  const effect=panel.querySelector<HTMLButtonElement>('#effect')
  const settings=panel.querySelector<HTMLElement>('.settings')!
  const input=(key:string)=>panel.querySelector<HTMLInputElement>('#'+key)!
  const room=panel.querySelector<HTMLSelectElement>('#room')!
  const markers=w.markers.map(([code,p],i)=>{
    const tag=document.createElement('span')
    tag.textContent=code
    tag.hidden=true
    panel.append(tag)
    return {tag,pos:v(p),floor:w.focus[i][1]>5?2:1}
  })
  let cut=0,hidden=false,on=site==='blighted'
  let rigRef:import('../camera').Rig|undefined
  const shadow=()=>renderer.shadowMap.needsUpdate=true
  function change(){
    const gm=input('gm').checked
    panel.querySelector<HTMLButtonElement>('[title="环境与展示"]')!.dataset.gm=String(gm)
    input('ghost').parentElement!.hidden=!gm
    room.parentElement!.hidden=!gm||!large
    if(!gm){
      input('ghost').checked=false
      room.value=''
    }
    buttons.forEach((b,i)=>b.ariaPressed=String(cut===i))
    roof.ariaPressed=String(hidden||!!cut)
    if(effect) effect.ariaPressed=String(on)
    lines.position.y=(cut?w.deckHeights[cut-1]:large?-1.52:lake?0:-.14)+.054
    w.upper[0].visible=cut!==1
    shadow()
  }
  function floor(n:number,index=-1){
    if(!buttons[n]) return
    cut=n
    hidden=false
    room.value=index<0?'':String(index)
    change()
    let view=n?w.cuts[n-1]:w.home
    if(index>=0){
      const [x,y,z]=w.focus[index],r=[0,3,4].includes(index)?35:20
      view=shot([x+r*.2,y+r,z+r*.41],[x,y,z])
    }
    rigRef?.setHome(view,range)
    document.querySelectorAll<HTMLButtonElement>('nav button').forEach(b=>b.ariaPressed=String(b.title==='轨道观察'))
  }
  change()
  const inRoom=(x:number,z:number)=>{
    if(oak) return Math.abs(x)<3.77&&Math.abs(z)<2.82
    if(id==='nib') return hypot(x,z+1)<4.03
    if(cut===2) return [0,-28.5,-59.7].some((d,k)=>hypot(x,z-d)<5.63||
      (k<2?x<0&&x> -11&&Math.abs(z-d)<6.6:x>0&&x<7.41&&Math.abs(z-d)<3.1))
    return (Math.abs(x)<(z< -34?4.36:5.64)&&z> -64.8&&z<49)||
      hypot(x+8.77,z-3.62)<5.12||hypot(x+12,z+28.5)<5.22||x> -7.2&&x<0&&Math.abs(z+28.5)<.95
  }
  return {
    scene,grid:lines,title:zh,subtitle:en,home:w.home,range,floor:()=>cut,setFloor:floor,
    mount(rig){
      rigRef=rig
      document.body.append(panel)
      panel.querySelector<HTMLButtonElement>('[title="环境与展示"]')!.onclick=()=>settings.hidden=!settings.hidden
      panel.oninput=change
      room.onchange=()=>room.value===''?floor(cut):floor(markers[+room.value].floor,+room.value)
      buttons.forEach((b,i)=>b.onclick=()=>floor(i))
      roof.onclick=()=>{if(cut) floor(0);else {hidden=!hidden;change()}}
      if(effect) effect.onclick=()=>{on=!on;change()}
      rig.surface={
        start:()=>!cut?w.entry:large?cut===1?shot([0,1.65,32],[0,1.36,16]):shot([0,1.65,-28],[-6,1.51,-28]):shot([0,1.65,2],[0,1.1,-1]),
        allows:(x,z)=>input('ghost').checked||(cut?inRoom(x,z):hypot(x,z)<w.extent*.93&&w.allows(x,z)),
        elevation:(x,z)=>cut?w.deckHeights[cut-1]:large&&inRoom(x,z)?0:w.height(x,z),
      }
    },
    update(t,camera,publicView){
      w.clock.value=t
      const {x,y,z}=camera.position
      const show=!cut&&!hidden&&!(w.cuts.length&&inRoom(x,z)&&y<10&&rigRef?.mode!=='walk')
      if(show!==w.roof.visible) shadow()
      w.roof.visible=show
      w.canopy.visible=!cut&&!hidden
      illuminate(camera,id==='ring'&&on,cut,+input('mist').value)
      if(lake) w.spells.visible=on
      for(const move of w.moving) move(t,0)
      camera.updateMatrixWorld()
      for(const m of markers){
        m.tag.hidden=publicView||!input('gm').checked||m.floor!==cut||rigRef?.mode==='walk'
        if(m.tag.hidden) continue
        const q=m.pos.clone().project(camera)
        m.tag.hidden=Math.abs(q.z)>1||Math.abs(q.x)>.94||Math.abs(q.y)>.9
        m.tag.style.left=`${50+q.x*50}%`
        m.tag.style.top=`${50-q.y*50}%`
      }
    },
    dispose(){
      if(rigRef) rigRef.surface=undefined
      panel.remove()
    },
  }
}
