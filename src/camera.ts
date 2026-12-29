import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import type { Shot } from './scene'

export type Mode = 'orbit' | 'iso' | 'fly' | 'walk'
export class Rig {
  private perspective = new T.PerspectiveCamera(44, 1, 0.06, 650)
  private orthographic = new T.OrthographicCamera(-1, 1, 1, -1, 0.06, 650)
  camera: T.PerspectiveCamera | T.OrthographicCamera = this.perspective
  controls: OrbitControls
  mode: Mode = 'orbit'
  keys = new Set<string>()
  private height = 10
  private origin!: Shot
  private events = new AbortController()

  constructor(canvas: HTMLCanvasElement) {
    this.controls = new OrbitControls(this.camera, canvas)
    this.controls.enableDamping = true
    this.controls.maxPolarAngle = Math.PI * 0.495
    this.controls.maxDistance = 160
    this.controls.minDistance = 0.5
    const options = { signal: this.events.signal }
    window.addEventListener('keydown', e => this.keys.add(e.code), options)
    window.addEventListener('keyup', e => this.keys.delete(e.code), options)
    window.addEventListener('blur', () => this.keys.clear(), options)
    canvas.addEventListener('pointerdown', e => canvas.setPointerCapture(e.pointerId), options)
    canvas.addEventListener('pointermove', e => {
      if (this.controls.enabled || !e.buttons) return
      const r = this.camera.rotation
      r.reorder('YXZ')
      r.y -= e.movementX * 0.004
      r.x = T.MathUtils.clamp(r.x - e.movementY * 0.004, -1.54, 1.54)
    }, options)
  }

  resize() {
    const aspect = innerWidth / innerHeight
    this.perspective.aspect = aspect
    this.perspective.updateProjectionMatrix()
    const h = this.height / Math.min(1, aspect)
    Object.assign(this.orthographic, { left: -h * aspect, right: h * aspect, top: h, bottom: -h })
    this.orthographic.updateProjectionMatrix()
  }

  setHome(shot: Shot) {
    this.origin = shot
    this.view('orbit')
  }

  view(mode: Mode, shot = this.origin) {
    this.mode = mode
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
      eye.y = 1.65
    } else if (shot === this.origin) {
      eye.sub(target).multiplyScalar(Math.max(1, 1.03 * innerHeight / innerWidth)).add(target)
    }
    this.resize()
    this.camera.lookAt(target)
    if (this.controls.enabled) {
      this.controls.enableDamping = false
      this.controls.update()
      this.controls.enableDamping = true
    }
  }

  tick(dt: number) {
    if (this.controls.enabled) return this.controls.update()
    const key = (k: string) => Number(this.keys.has(`Key${k}`))
    const speed = dt * (this.keys.has('ShiftLeft') ? 14 : 4)
    this.camera.translateX((key('D') - key('A')) * speed)
    this.camera.translateZ((key('S') - key('W')) * speed)
    this.camera.position.y += (key('E') - key('Q')) * speed
    if (this.mode === 'walk') this.camera.position.y = 1.65
  }

  dispose() {
    this.events.abort()
    this.controls.dispose()
  }
}
