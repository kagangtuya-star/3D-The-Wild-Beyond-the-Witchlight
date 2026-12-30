import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { touchPad } from './touch'
import type { Shot } from './scene'

export type Mode = 'orbit' | 'iso' | 'fly' | 'walk'
export interface WalkSurface {
  start(): Shot
  allows(x: number, z: number): boolean
  elevation?(x:number,z:number):number
}
export class Rig {
  private perspective = new T.PerspectiveCamera(44, 1, 0.06, 650)
  private orthographic = new T.OrthographicCamera(-1, 1, 1, -1, 0.06, 650)
  camera: T.PerspectiveCamera | T.OrthographicCamera = this.perspective
  controls: OrbitControls
  mode: Mode = 'orbit'
  keys = new Set<string>()
  surface?: WalkSurface
  framing = 1.03
  private footHeight = 1.65
  private height = 10
  private origin!: Shot
  private events = new AbortController()
  private pad = touchPad(this.events.signal)

  constructor(canvas: HTMLCanvasElement) {
    this.controls = new OrbitControls(this.camera, canvas)
    this.controls.enableDamping = true
    this.controls.maxPolarAngle = Math.PI * 0.495
    this.controls.maxDistance = 160
    this.controls.minDistance = 0.5
    const options = { signal: this.events.signal }
    window.addEventListener('keydown', e => {
      if (e.target instanceof HTMLSelectElement || (e.target instanceof HTMLInputElement && e.target.type !== 'checkbox')) return
      this.keys.add(e.code)
    }, options)
    window.addEventListener('keyup', e => this.keys.delete(e.code), options)
    window.addEventListener('blur', () => this.keys.clear(), options)
    let looking=-1,x=0,y=0
    canvas.addEventListener('pointerdown', e => {
      canvas.setPointerCapture(e.pointerId)
      if(this.controls.enabled || looking!==-1) return
      looking=e.pointerId;x=e.clientX;y=e.clientY
    }, options)
    canvas.addEventListener('lostpointercapture',e=>{if(looking===e.pointerId) looking=-1},options)
    canvas.addEventListener('pointermove', e => {
      if (this.controls.enabled || !e.buttons || looking!==e.pointerId) return
      const r = this.camera.rotation
      r.reorder('YXZ')
      r.y -= (e.clientX-x) * 0.004
      r.x = T.MathUtils.clamp(r.x - (e.clientY-y) * 0.004, -1.54, 1.54)
      x=e.clientX;y=e.clientY
    }, options)
  }

  resize(reframe=false) {
    const aspect = innerWidth / innerHeight
    if(reframe && this.origin && this.mode==='orbit'){
      const scale=(a:number)=>Math.max(1,this.framing/a)
      const target=this.controls.target
      this.camera.position.sub(target).multiplyScalar(scale(aspect)/scale(this.perspective.aspect)).add(target)
    }
    this.perspective.aspect = aspect
    // Widen portrait walks without moving the player backwards through walls.
    this.perspective.fov = this.mode==='walk' ? 44 + 18*T.MathUtils.clamp((1-aspect)*2,0,1) : 44
    this.perspective.updateProjectionMatrix()
    const h = this.height / Math.min(1, aspect)
    Object.assign(this.orthographic, { left: -h * aspect, right: h * aspect, top: h, bottom: -h })
    this.orthographic.updateProjectionMatrix()
  }

  setHome(shot: Shot, range = 160) {
    this.controls.maxDistance = range
    this.perspective.far = this.orthographic.far = Math.max(650,range*2)
    this.origin = shot
    this.view('orbit')
  }

  view(mode: Mode, shot = this.origin) {
    if (mode === 'walk' && this.surface) shot = this.surface.start()
    this.mode = mode
    this.pad.reset(mode)
    this.camera = mode === 'iso' ? this.orthographic : this.perspective
    this.controls.object = this.camera
    this.controls.enabled = mode === 'orbit' || mode === 'iso'
    const target = this.controls.target.fromArray(shot.target)
    const eye = this.camera.position.fromArray(shot.eye)
    const distance = eye.distanceTo(target)
    this.height = distance * 0.39
    if (mode === 'iso') {
      eye.setScalar(distance * 0.58).add(target)
      this.camera.zoom = 1
    } else if (mode === 'walk') {
      this.footHeight = this.surface ? eye.y : 1.65
      eye.y = this.footHeight
    } else if (shot === this.origin) {
      eye.sub(target).multiplyScalar(Math.max(1, this.framing * innerHeight / innerWidth)).add(target)
    }
    this.resize()
    this.camera.lookAt(target)
    if (this.controls.enabled) {
      this.controls.enableDamping = false
      this.controls.update()
      this.controls.enableDamping = true
    }
  }

  snapshot(){
    const target=this.controls.enabled ? this.controls.target :
      this.camera.getWorldDirection(new T.Vector3()).add(this.camera.position)
    return [this.mode,...this.camera.position.toArray().map(n=>n.toFixed(3)),...target.toArray().map(n=>n.toFixed(3)),this.camera.zoom.toFixed(3)].join(',')
  }

  restore(value:string){
    const [mode,...parts]=value.split(',')
    const coords=parts.map(Number)
    if(!['orbit','iso','fly','walk'].includes(mode)||coords.length!==7||coords.some(n=>!Number.isFinite(n)||Math.abs(n)>this.perspective.far-10)) return
    if(mode==='walk'&&!this.surface) return
    this.view(mode as Mode)
    this.camera.position.fromArray(coords)
    this.controls.target.fromArray(coords,3)
    if(mode==='walk') this.camera.position.y=this.footHeight+(this.surface?.elevation?.(coords[0],coords[2])??0)
    if(mode==='iso') this.camera.zoom=T.MathUtils.clamp(coords[6],.05,100)
    this.camera.lookAt(this.controls.target)
    this.camera.updateProjectionMatrix()
    if(this.controls.enabled) this.controls.update()
  }

  tick(dt: number) {
    if (this.controls.enabled) return this.controls.update()
    const key = (k: string) => Number(this.keys.has(`Key${k}`))
    const speed = dt * (this.keys.has('ShiftLeft') ? 14 : 4)
    const dx = (key('D') - key('A')+this.pad.x) * speed, dz = (key('S') - key('W')+this.pad.z) * speed
    if (this.mode === 'walk') {
      const p = this.camera.position
      p.y = this.footHeight+(this.surface?.elevation?.(p.x,p.z)??0)
      if (!dx && !dz) return
      const forward = this.camera.getWorldDirection(new T.Vector3()).setY(0).normalize()
      const steps = Math.ceil(Math.hypot(dx,dz) / .1)
      for (let i = 0; i < steps; i++) {
        const x = p.x - (forward.z * dx + forward.x * dz) / steps
        if (!this.surface || this.surface.allows(x,p.z)) p.x = x
        const z = p.z + (forward.x * dx - forward.z * dz) / steps
        if (!this.surface || this.surface.allows(p.x,z)) p.z = z
      }
      p.y = this.footHeight+(this.surface?.elevation?.(p.x,p.z)??0)
      return
    }
    this.camera.translateX(dx)
    this.camera.translateZ(dz)
    this.camera.position.y += (key('E') - key('Q')+this.pad.y) * speed
  }

  dispose() {
    this.events.abort()
    this.controls.dispose()
  }
}
