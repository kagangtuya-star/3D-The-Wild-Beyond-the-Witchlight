import * as T from 'three'
import { random, type Point } from '../scene'

// Draw in map cells, convert once at the stage root. Y = 0 is the lake datum.
export const cell = 1.524
export const oak = 0x76432e, bark = 0x482934, brass = 0xdf9940, iron = 0x344052
export const milk = 0xffdc92, moss = 0x7fa441, sage = 0x408376
export const tau = Math.PI * 2
export const v = (p: Point) => new T.Vector3(...p)
export const world = (p: Point): Point => v(p).multiplyScalar(cell).toArray()

type Shape = 'box' | 'log' | 'stone' | 'round' | 'leaf' | 'ring' | 'disk' | `sector-${string}`
type Finish = 'paint' | 'wood' | 'light' | 'grass'
type Part = {matrix: T.Matrix4; color: T.Color}

export class Workshop {
  rng = random(783)
  clock = { value: 0 }
  private groups = new Map<T.Object3D, Map<string, Part[]>>()
  private shapes: Record<Shape,T.BufferGeometry> = {
    box: new T.BoxGeometry(),
    log: new T.CylinderGeometry(0.84, 1, 1, 8),
    stone: new T.DodecahedronGeometry(1, 0),
    round: new T.SphereGeometry(1, 8, 5),
    leaf: new T.OctahedronGeometry(1),
    ring: new T.TorusGeometry(1, 0.075, 4, 12).rotateX(Math.PI / 2),
    disk: new T.CylinderGeometry(1, 1, 1, 12),
  }
  private materials = new Map<Finish, T.MeshStandardMaterial>()
  private dummy = new T.Object3D()
  group: T.Group
  constructor(public root: T.Group) {
    this.group = root
  }
  layer(parent: T.Group = this.root) {
    const g = new T.Group()
    parent.add(g)
    this.group = g
    return g
  }
  pick(colors: number[]) { return colors[Math.floor(this.rng() * colors.length)] }
  material(finish: Finish) {
    let mat = this.materials.get(finish)
    if (mat) return mat
    const roughness = finish === 'wood' ? 0.84 : finish === 'grass' ? 0.86 : finish === 'light' ? 0.35 : 0.72
    const metalness = finish === 'paint' ? 0.08 : finish === 'wood' ? 0.04 : 0.0
    mat = new T.MeshStandardMaterial({ flatShading: true, roughness, metalness })
    mat.customProgramCacheKey = () => finish
    mat.onBeforeCompile = shader => {
      shader.uniforms.clock = this.clock
      shader.vertexShader = `uniform float clock; varying vec3 local; varying vec3 worldPos;\n` + shader.vertexShader.replace(
        '#include <begin_vertex>', `#include <begin_vertex>
        local=position;
        ${finish === 'grass' ? `transformed.x += .17*(position.y+1.)*sin(clock*1.9+instanceMatrix[3].x*3.+instanceMatrix[3].z);` : ''}`).replace(
        '#include <worldpos_vertex>', `#include <worldpos_vertex>
        vec4 wp = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          wp = instanceMatrix * wp;
        #endif
        worldPos = (modelMatrix * wp).xyz;`)
      shader.fragmentShader = `varying vec3 local; varying vec3 worldPos;\n` + shader.fragmentShader.replace(
        '#include <color_fragment>', `#include <color_fragment>
        float brush = sin(worldPos.x*2.7 + sin(worldPos.z*1.9 + worldPos.y*2.3)) * cos(worldPos.z*2.5 - worldPos.y*1.7);
        ${finish === 'wood' ? `
          float p=local.x*4.+local.y*3.;
          float grain=(local.z+local.y*.39+local.x*.06)*85.+sin(p*4.+local.z*6.)*1.5+sin(p*2.)*2.;
          diffuseColor.rgb *= .95+.10*sin(grain)+.07*sin(grain*.39)+.03*cos(3.*grain)+.035*brush;
          diffuseColor.rgb *= 1.-.18*smoothstep(.465,.5,min(abs(local.x)+abs(local.z),abs(local.y)+abs(local.z))-.5);
        ` : finish === 'grass' ? `
          diffuseColor.rgb *= mix(.84, 1.14, clamp(local.y*.5+.55, 0., 1.));
          diffuseColor.rgb *= .97 + .05*brush;
        ` : finish === 'paint' ? `
          float fine = sin(worldPos.x*11.3 + worldPos.y*9.7) * cos(worldPos.z*10.9 - worldPos.y*7.1);
          diffuseColor.rgb *= .965 + .045*brush + .025*fine;
        ` : ''}`).replace('#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
          ${finish === 'light'
            ? 'totalEmissiveRadiance = diffuseColor.rgb * 1.95;'
            : `float rimDot = 1.0 - max(dot(normalize(vViewPosition), normal), 0.0);
               totalEmissiveRadiance += diffuseColor.rgb * pow(rimDot, 3.2) * ${finish === 'grass' ? '0.16' : '0.11'};`}`)
    }
    this.materials.set(finish, mat)
    return mat
  }
  piece(shape: Shape, pos: Point, size: Point, color: number, rotation: Point | T.Quaternion = [0,0,0], finish: Finish = 'paint') {
    const obj = this.dummy
    obj.position.set(...pos)
    obj.scale.set(...size)
    if (rotation instanceof T.Quaternion) obj.quaternion.copy(rotation)
    else obj.rotation.set(...rotation, 'YXZ')
    obj.updateMatrix()
    if (!this.groups.has(this.group)) this.groups.set(this.group, new Map())
    const batch = this.groups.get(this.group)!
    const id = `${shape}:${finish}`
    if (!batch.has(id)) batch.set(id, [])
    batch.get(id)!.push({matrix: obj.matrix.clone(), color: new T.Color(color).multiplyScalar(0.89 + this.rng() * 0.21)})
  }
  box(pos: Point, size: Point, color = oak, yaw = 0, finish: Finish = 'wood') {
    this.piece('box', pos, size, color, [0,yaw,0], finish)
  }
  // Taper both edges to radial seams. Rectangular planks overlap on the inside of a bend.
  sector(pos: Point, radius: number, height: number, depth: number, count: number, color: number, yaw: number, finish: Finish = 'wood') {
    const taper = depth / radius
    const key = `sector-${taper}` as const
    if (!this.shapes[key]) {
      const geometry = new T.BoxGeometry()
      const p = geometry.attributes.position
      for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (1 + p.getZ(i) * taper))
      geometry.computeVertexNormals()
      this.shapes[key] = geometry
    }
    this.piece(key, pos, [2 * radius * Math.tan(Math.PI / count),height,depth], color, [0,yaw,0], finish)
  }
  beam(a: Point, b: Point, width: number, color = bark, round = false, depth: number | Finish = width, finish: Finish = 'wood') {
    const dir = v(b).sub(v(a))
    const d = typeof depth === 'number' ? depth : width
    const mat = typeof depth === 'string' ? depth : finish
    this.piece(round ? 'log' : 'box', v(a).lerp(v(b), 0.5).toArray(), [width, dir.length(), d], color,
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0), dir.normalize()), mat)
  }
  path(points: Point[], width: number, color: number, taper = 1, finish: Finish = 'wood') {
    for (let i = 1; i < points.length; i++) {
      this.beam(points[i-1], points[i], width, color, true, width, finish)
      if (i > 1) this.piece('stone', points[i-1], [width,width,width], color, [0,0,0], finish === 'wood' ? 'paint' : finish)
      width *= taper
    }
  }
  // Batch multiple animated actors into shared InstancedMeshes to avoid per-actor draw calls.
  fleet(count: number, build: (index: number) => void, parent: T.Group = this.root) {
    const container = new T.Group()
    parent.add(container)
    const saved = this.group
    const buckets = new Map<string, {entity: number; local: T.Matrix4; color: T.Color}[]>()
    for (let i = 0; i < count; i++) {
      const temp = new T.Group()
      this.group = temp
      build(i)
      const batch = this.groups.get(temp)
      if (batch) {
        for (const [key, parts] of batch) {
          let list = buckets.get(key)
          if (!list) { list = []; buckets.set(key, list) }
          for (const p of parts) list.push({entity: i, local: p.matrix, color: p.color})
        }
        this.groups.delete(temp)
      }
    }
    this.group = saved
    const entries: {mesh: T.InstancedMesh; items: {entity: number; local: T.Matrix4}[]}[] = []
    for (const [key, items] of buckets) {
      const [shape, finish] = key.split(':') as [Shape, Finish]
      const mesh = new T.InstancedMesh(this.shapes[shape], this.material(finish), items.length)
      items.forEach((item, idx) => {
        mesh.setMatrixAt(idx, item.local)
        mesh.setColorAt(idx, item.color)
      })
      mesh.receiveShadow = true
      mesh.castShadow = finish !== 'light' && finish !== 'grass'
      mesh.frustumCulled = false
      container.add(mesh)
      entries.push({mesh, items})
    }
    const composed = new T.Matrix4()
    return (transforms: T.Matrix4[]) => {
      for (const {mesh, items} of entries) {
        for (let idx = 0; idx < items.length; idx++) {
          composed.multiplyMatrices(transforms[items[idx].entity], items[idx].local)
          mesh.setMatrixAt(idx, composed)
        }
        mesh.instanceMatrix.needsUpdate = true
      }
    }
  }
  flush() {
    for (const [group, batch] of this.groups) {
      for (const [key, parts] of batch) {
        const [shape, finish] = key.split(':') as [Shape, Finish]
        const mesh = new T.InstancedMesh(this.shapes[shape], this.material(finish), parts.length)
        parts.forEach((part,i) => {
          mesh.setMatrixAt(i,part.matrix)
          mesh.setColorAt(i,part.color)
        })
        mesh.receiveShadow = true
        mesh.castShadow = finish !== 'light' && finish !== 'grass'
        group.add(mesh)
      }
    }
    this.groups.clear()
  }
}
