import * as T from 'three'

export type Point = [number, number, number]
export type Shot = { eye: Point; target: Point }
export interface Stage {
  title: string
  subtitle: string
  scene: T.Scene
  grid: T.GridHelper
  home: Shot
  focus?: (id:string) => Shot
  range?: number
  floor?: () => number
  setFloor?: (level:number) => void
  mount?(rig: import('./camera').Rig): void
  update(time: number, camera: T.Camera, publicView: boolean): void
  dispose?(): void
}

export function random(seed: number) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
}

export function grid(size: number, y = 0, rows = size) {
  const n=Math.max(size,rows)
  const lines = new T.GridHelper(n * 1.524, n, 0xffda93, 0xffefbe)
  if(rows!==size){
    const position=lines.geometry.getAttribute('position')
    for(let i=0;i<position.count;i++){
      position.setX(i,T.MathUtils.clamp(position.getX(i),-size*.762,size*.762))
      position.setZ(i,T.MathUtils.clamp(position.getZ(i),-rows*.762,rows*.762))
    }
  }
  lines.material.transparent = true
  lines.material.opacity = 0.42
  lines.material.depthWrite = false
  lines.visible = false
  lines.position.y = y + 0.015
  return lines
}

// Each stage owns its resources. Instances may share them within one stage only.
export function release(stage: Stage) {
  stage.dispose?.()
  const resources = new Set<{dispose(): void}>()
  function textures(value: unknown) {
    if (Array.isArray(value)) value.forEach(textures)
    if (value instanceof T.Texture) resources.add(value)
  }
  textures(stage.scene.background)
  textures(stage.scene.environment)
  stage.scene.traverse(node => {
    if (node instanceof T.InstancedMesh || node instanceof T.Light) resources.add(node)
    if (!(node instanceof T.Mesh || node instanceof T.Line || node instanceof T.Points || node instanceof T.Sprite)) return
    if (!(node instanceof T.Sprite)) resources.add(node.geometry)
    for (const mat of [node.material].flat()) {
      if (resources.has(mat)) continue
      resources.add(mat)
      Object.values(mat).forEach(textures)
      if (mat instanceof T.ShaderMaterial) Object.values(mat.uniforms).forEach(u => textures(u.value))
    }
  })
  resources.forEach(resource => resource.dispose())
  stage.scene.clear()
}

export class Scenes {
  current?: Stage
  private version = 0

  async load(factory: () => Promise<Stage>) {
    const version = ++this.version
    const next = await factory()
    if (version !== this.version) {
      release(next)
      return
    }
    if (this.current) release(this.current)
    this.current = next
    return next
  }

  dispose() {
    this.version++
    if (this.current) release(this.current)
    this.current = undefined
  }
}
