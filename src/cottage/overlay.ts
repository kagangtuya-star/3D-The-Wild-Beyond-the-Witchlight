import * as T from 'three'
import { cell } from './workshop'

// The three plans share a horizontal datum on map 2.4, not a vertical origin.
const slices = [
  {origin:43.5, height:15},
  {origin:25.5, height:16},
  {origin:10.5, height:10},
]

export function referenceOverlay(scene:T.Scene, parent:HTMLElement) {
  const group=document.createElement('details')
  group.innerHTML=`<summary>本地对图 · 2.4</summary>
    <input type="file" accept="image/png,image/jpeg,image/webp" aria-label="本地参考图">
    <label>不透明度<input type="range" min="0" max="1" step=".01" value=".42"></label>
    <label>东西偏移<input type="range" min="-1" max="1" step=".01" value="0"></label>
    <label>南北偏移<input type="range" min="-1" max="1" step=".01" value="0"></label>
    <div role="status"></div>`
  parent.append(group)
  const file=group.querySelector('input')!
  const [alpha,x,z]=group.querySelectorAll<HTMLInputElement>('[type=range]')
  const message=group.querySelector<HTMLElement>('[role=status]')!
  const ctx=document.createElement('canvas').getContext('2d')!
  ctx.canvas.width=1440
  ctx.canvas.height=960
  const map=new T.CanvasTexture(ctx.canvas)
  map.colorSpace=T.SRGBColorSpace
  const plane=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({map,transparent:true,depthTest:false,depthWrite:false,fog:false}))
  plane.renderOrder=100
  plane.name='local-plan'
  plane.visible=false
  scene.add(plane)
  let bitmap:ImageBitmap|undefined, previous=0, version=0
  file.onchange=async()=>{
    const input=file.files?.[0]
    if(!input) return
    const current=++version
    message.textContent=''
    try {
      const decoded=await createImageBitmap(input)
      if(current!==version) { decoded.close(); return }
      if(Math.abs(decoded.width/decoded.height-42/57)>.003){
        decoded.close()
        throw Error('请选择完整的 42 × 57 格地图')
      }
      bitmap?.close()
      bitmap=decoded
      previous=0
    } catch(err) {
      if(current!==version) return
      bitmap?.close()
      bitmap=undefined
      message.textContent=err instanceof Error && err.name==='Error'?err.message:'无法读取此图'
    }
  }
  return {
    update(floor:number,gm:boolean) {
      group.hidden=!gm
      plane.visible=!!bitmap && gm && group.open && floor>0 && alpha.valueAsNumber>0
      if(!plane.visible || !bitmap) return
      if(previous!==floor){
        const {origin,height}=slices[floor-1]
        const unit=bitmap.width/42
        ctx.clearRect(0,0,1440,960)
        ctx.drawImage(bitmap,10.5*unit,(origin-height/2)*unit,24*unit,height*unit,0,0,1440,960)
        map.needsUpdate=true
        plane.scale.set(24*cell,1,height*cell)
        previous=floor
      }
      plane.position.set(x.valueAsNumber*cell,(5+floor*2)*cell+.02,z.valueAsNumber*cell)
      plane.material.opacity=alpha.valueAsNumber
    },
    dispose(){ version++; bitmap?.close() },
  }
}
