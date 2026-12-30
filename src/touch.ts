import up from 'lucide-static/icons/chevron-up.svg?raw'
import down from 'lucide-static/icons/chevron-down.svg?raw'
import move from 'lucide-static/icons/move.svg?raw'
import type { Mode } from './camera'

export function touchPad(signal:AbortSignal){
  const panel=document.createElement('div')
  panel.id='touch'
  panel.innerHTML=`<div id="stick" aria-label="移动"><i>${move}</i></div>
    <div id="lift"><button title="上升">${up}</button><button title="下降">${down}</button></div>`
  document.body.append(panel)
  const stick=panel.querySelector<HTMLElement>('#stick')!
  const nub=stick.querySelector('i')!
  let drag=-1,lift=-1
  function center(){
    drag=-1
    pad.x=pad.z=0
    nub.style.transform=''
  }
  function stop(){center();lift=-1;pad.y=0}
  const pad={x:0,y:0,z:0,reset(mode:Mode){
    panel.dataset.mode=mode
    stop()
  }}
  stick.onpointerdown=e=>{
    if(drag!==-1) return
    drag=e.pointerId
    stick.setPointerCapture(drag)
    steer(e)
  }
  function steer(e:PointerEvent){
    if(e.pointerId!==drag) return
    const {left,top,width}=stick.getBoundingClientRect()
    const x=e.clientX-left-width/2,z=e.clientY-top-width/2,r=width*.32
    const d=Math.max(r,Math.hypot(x,z))
    pad.x=x/d;pad.z=z/d
    nub.style.transform=`translate(${pad.x*r}px,${pad.z*r}px)`
  }
  stick.onpointermove=steer
  panel.querySelectorAll('button').forEach((button,i)=>{
    button.onpointerdown=e=>{
      lift=e.pointerId
      button.setPointerCapture(lift)
      pad.y=i?-1:1
    }
  })
  panel.onlostpointercapture=e=>{
    if(e.pointerId===drag) center()
    if(e.pointerId===lift){lift=-1;pad.y=0}
  }
  for(const event of ['blur','resize','pagehide']) window.addEventListener(event,stop,{signal})
  signal.addEventListener('abort',()=>panel.remove())
  return pad
}
