import * as T from 'three'
import { grid, type Stage } from '../scene'
import { Workshop } from '../cottage/workshop'
import { terrain } from './terrain'
import { landmarks, points } from './landmarks'
import { sky } from './sky'
import { places } from '../atlas'

export function create(go:(id:string)=>void):Stage{
  const scene=new T.Scene(),root=new T.Group(),w=new Workshop(root)
  scene.add(root)
  terrain(w)
  const lightning=landmarks(w)
  w.flush()
  sky(scene,w.clock)
  const sun=new T.DirectionalLight(0xffddb4,2.74)
  sun.position.set(-28,43,19)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-31,right:31,top:29,bottom:-29,near:.2,far:110})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(2048,2048)
  sun.shadow.normalBias=.032
  sun.shadow.bias=-.0003
  const rim=new T.DirectionalLight(0xa9caff,1.28)
  rim.position.set(15,12,-16)
  scene.add(sun,rim,new T.HemisphereLight(0xfff4ed,0xc4b0d7,1.52))
  const haze=new T.FogExp2(0xc2c8ec,.0063)
  scene.fog=haze
  const panel=document.createElement('section')
  panel.id='pins'
  const pins=['bavlorna','palace','yon','thither','hither','carnival'].map(id=>{
    const pin=document.createElement('button')
    const {zh,en}=places.find(p=>p.id===id)!
    pin.textContent=zh
    pin.title=en
    pin.dataset.place=id
    pin.onclick=()=>go(id)
    panel.append(pin)
    const p=new T.Vector3(...points[id])
    if(id==='palace') p.y=11.7
    if(id==='yon'||id==='thither') p.y=6.5
    if(id==='carnival') p.y=4.2
    if(id==='bavlorna') p.y=3.68
    return {id,p,pin}
  })
  return {
    title:'棱境',subtitle:'Prismeer',scene,grid:grid(1),home:{eye:[0,40,38],target:[0,1,3.2]},
    mount(){ document.body.append(panel) },
    update(t,camera){
      w.clock.value=t
      haze.density=.0058*Math.min(1,54/Math.max(1,camera.position.length()))
      lightning.visible=(t%5.4)<.16 || Math.abs(t%5.4-.27)<.033
      camera.updateMatrixWorld()
      const occupied:number[][]=[]
      for(const {pin,p,id} of pins){
        const q=p.clone().project(camera)
        const spread=innerWidth<=680?(id==='carnival'?-18:id==='hither'?15:0):0
        const x=(q.x+1)*innerWidth*.5+spread, y=(1-q.y)*innerHeight*.5
        const half=innerWidth<=680?pin.textContent!.length*6+11:pin.textContent!.length*7+16
        const offset=[0,-13,13,-26,26].find(dy=>y+dy>52 && y+dy<innerHeight-66
          && !(x>innerWidth-200&&y+dy<86) && !(x>innerWidth-104&&y+dy<212&&innerWidth<=680)
          && !occupied.some(([a,b,r])=>Math.abs(x-a)<r+half&&Math.abs(y+dy-b)<42))
        pin.hidden=Math.abs(q.z)>1||x<half||x>innerWidth-half||offset===undefined
        if(pin.hidden || offset===undefined) continue
        occupied.push([x,y+offset,half])
        pin.style.left=`${x}px`
        pin.style.top=`${y+offset}px`
      }
    },
    dispose(){panel.remove()},
  }
}
