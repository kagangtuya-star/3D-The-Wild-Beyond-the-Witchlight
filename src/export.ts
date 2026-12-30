import * as T from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'

// Snapshot visible meshes, never local plans, render targets, sky domes or UI.
export async function saveModel(source:T.Scene,title:string){
  const model=new T.Scene()
  const materials=new Map<T.Material,T.MeshStandardMaterial>()
  source.updateMatrixWorld(true)
  source.traverseVisible(node=>{
    if(!(node instanceof T.Mesh)||node.name==='local-plan'||Array.isArray(node.material)) return
    const mat=node.material
    const water=mat instanceof T.ShaderMaterial&&
      (node.name==='water'||node.geometry instanceof T.CircleGeometry)
    if(mat instanceof T.ShaderMaterial&&!water) return
    let finish=materials.get(mat)
    if(!finish){
      finish=new T.MeshStandardMaterial({
        color:water?0x369ba7:mat.color??0xffffff,side:mat.side,
        vertexColors:mat.vertexColors,roughness:water?.25:.84,
        transparent:mat.transparent,opacity:mat.opacity,
      })
      materials.set(mat,finish)
    }
    const copy=node.clone(false)
    copy.material=finish
    copy.matrix.copy(node.matrixWorld)
    copy.matrixAutoUpdate=false
    model.add(copy)
  })
  try{
    const bytes=await new GLTFExporter().parseAsync(model,{binary:true,onlyVisible:true})
    if(!(bytes instanceof ArrayBuffer)) throw Error('GLB 编码失败')
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([bytes],{type:'model/gltf-binary'}))
    link.download=title+'.glb'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),1500)
  }finally{
    for(const mat of materials.values()) mat.dispose()
    for(const o of model.children) if(o instanceof T.InstancedMesh) o.dispose()
    model.clear()
  }
}
