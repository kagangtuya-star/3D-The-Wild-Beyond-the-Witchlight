import * as T from 'three'
import { random, type Point } from '../scene'

// Draw in map cells, convert once at the stage root. Y = 0 is the lake datum.
export const cell = 1.524
export const oak = 0x76432e, bark = 0x482934, brass = 0xdf9940, iron = 0x344052
export const milk = 0xffdc92, moss = 0x7fa441, sage = 0x408376
export const tau = Math.PI * 2
export const v = (p: Point) => new T.Vector3(...p)
export const world = (p: Point): Point => v(p).multiplyScalar(cell).toArray()

type Shape = 'box' | 'log' | 'stone' | 'round' | 'leaf' | 'ring' | 'disk'
type Finish = 'paint' | 'wood' | 'light' | 'grass'
type Part = {matrix: T.Matrix4; color: T.Color}

export class Workshop {
  rng = random(783)
  clock = { value: 0 }
  private groups = new Map<T.Object3D, Map<string, Part[]>>()
  private shapes = {
    box: new T.BoxGeometry(),
    log: new T.CylinderGeometry(0.84, 1, 1, 9),
    stone: new T.DodecahedronGeometry(1, 0),
    round: new T.SphereGeometry(1, 9, 6),
    leaf: new T.OctahedronGeometry(1),
    ring: new T.TorusGeometry(1, 0.075, 4, 16).rotateX(Math.PI / 2),
    disk: new T.CylinderGeometry(1, 1, 1, 14),
  }
  private materials = new Map<Finish, T.MeshLambertMaterial>()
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
    mat = new T.MeshLambertMaterial({ flatShading: true })
    mat.customProgramCacheKey = () => finish
    mat.onBeforeCompile = shader => {
      shader.uniforms.clock = this.clock
      shader.vertexShader = `uniform float clock; varying vec3 local;\n` + shader.vertexShader.replace(
        '#include <begin_vertex>', `#include <begin_vertex>
        local=position;
        ${finish === 'grass' ? `transformed.x += .17*(position.y+1.)*sin(clock*1.9+instanceMatrix[3].x*3.+instanceMatrix[3].z);` : ''}`)
      shader.fragmentShader = `varying vec3 local;\n` + shader.fragmentShader.replace(
        '#include <color_fragment>', `#include <color_fragment>
        ${finish === 'wood' ? `
          float p=local.x*4.+local.y*3.;
          float grain=(local.z+local.y*.39+local.x*.06)*85.+sin(p*4.+local.z*6.)*1.5+sin(p*2.)*2.;
          diffuseColor.rgb *= .96+.11*sin(grain)+.08*sin(grain*.39)+.04*cos(3.*grain);
          diffuseColor.rgb *= 1.-.17*smoothstep(.465,.5,min(abs(local.x)+abs(local.z),abs(local.y)+abs(local.z))-.5);
        ` : ''}`).replace('#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>\n${finish === 'light' ? 'totalEmissiveRadiance=diffuseColor.rgb*1.8;' : ''}`)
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
    batch.get(id)!.push({matrix: obj.matrix.clone(), color: new T.Color(color).multiplyScalar(0.83 + this.rng() * 0.29)})
  }
  box(pos: Point, size: Point, color = oak, yaw = 0, finish: Finish = 'wood') {
    this.piece('box', pos, size, color, [0,yaw,0], finish)
  }
  beam(a: Point, b: Point, width: number, color = bark, round = false, depth = width) {
    const dir = v(b).sub(v(a))
    this.piece(round ? 'log' : 'box', v(a).lerp(v(b), 0.5).toArray(), [width, dir.length(), depth], color,
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0), dir.normalize()), 'wood')
  }
  path(points: Point[], width: number, color: number, taper = 1) {
    for (let i = 1; i < points.length; i++) {
      this.beam(points[i-1], points[i], width, color, true)
      if (i > 1) this.piece('stone', points[i-1], [width,width,width], color)
      width *= taper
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
