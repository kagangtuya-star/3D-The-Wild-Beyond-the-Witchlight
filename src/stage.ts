import * as T from 'three'
import { grid, random, type Stage } from './scene'

export function create(): Stage {
  const scene = new T.Scene()
  scene.background = new T.Color(0x17394c)
  scene.fog = new T.FogExp2(0x286478, 0.009)
  const sky = new T.Mesh(new T.SphereGeometry(230, 32, 16), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false,
    vertexShader: `varying vec3 dir;
      void main(){dir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 dir;
      void main(){
        vec3 d=normalize(dir);
        float folds=sin(8.*d.x+3.*d.z+sin(13.*d.y))*.06+sin(26.*d.x+12.*d.z)*.014;
        float k=smoothstep(-.96,.15,d.y+folds);
        vec3 c=mix(vec3(.026,.08,.15),vec3(.11,.34,.39),k);
        gl_FragColor=vec4(mix(c,vec3(.35,.2,.39),smoothstep(-.3,.6,d.y+folds)),1.);
      }`,
  }))
  scene.add(sky)
  const key = new T.DirectionalLight(0xffefbd, 3.2)
  key.position.set(4, 8, 3)
  const glow = new T.PointLight(0x6cffe9, 38)
  glow.position.y = 2
  const lines = grid(12, 0.025)
  scene.add(lines, key, glow, new T.HemisphereLight(0xffeaff, 0x9668b1, 1.6))
  const gold = new T.MeshStandardMaterial({ color: 0xffb95e, metalness: 0.35, roughness: 0.35 })
  const enamel = new T.MeshStandardMaterial({ color: 0x134153, roughness: 0.3 })
  const gem = new T.MeshStandardMaterial({ color: 0x38dfbc, flatShading: true, emissive: 0x085552 })
  const base = new T.Mesh(new T.LatheGeometry([
    [0, -1.3], [2.9, -0.95], [4.6, -0.55], [4.85, -0.18], [4.72, 0], [0, 0],
  ].map(([x,y]) => new T.Vector2(x,y)), 96), enamel)
  scene.add(base)
  function ring(r: number, t: number, y: number, parent: T.Object3D = scene) {
    const band = new T.Mesh(new T.TorusGeometry(r, t, 8, 96), gold)
    band.position.y = y
    band.rotation.x = Math.PI / 2
    parent.add(band)
    return band
  }
  for (const r of [1, 1.15, 3.6, 4.5, 4.72]) ring(r, 0.035, 0)
  ring(4.82, 0.08, -0.3)
  const ticks = new T.InstancedMesh(new T.BoxGeometry(), gold, 120)
  const item = new T.Object3D()
  for (let i = 0; i < 120; i++) {
    const a = i * Math.PI / 60
    item.position.set(Math.sin(a) * 4.13, 0.02, Math.cos(a) * 4.13)
    item.rotation.y = a
    item.scale.set(i % 5 ? 0.018 : 0.052, 0.03, i % 5 ? 0.24 : 0.63)
    item.updateMatrix()
    ticks.setMatrixAt(i, item.matrix)
  }
  scene.add(ticks)
  const petals = new T.InstancedMesh(new T.OctahedronGeometry(), gold, 16)
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8
    item.rotation.y = a
    item.position.set(Math.sin(a) * 2.28, 0.025, Math.cos(a) * 2.28)
    item.scale.set(i % 2 ? 0.09 : 0.36, 0.06, i % 2 ? 0.72 : 1.18)
    item.updateMatrix()
    petals.setMatrixAt(i, item.matrix)
    petals.setColorAt(i, new T.Color(i % 2 ? 0xffd8a7 : 0x92ffe7))
  }
  scene.add(petals)
  const armillary = new T.Group()
  armillary.position.y = 2.6
  scene.add(armillary)
  for (let i = 0; i < 3; i++) {
    const orbit = ring(1.85 + i * 0.22, 0.043, 0, armillary)
    orbit.rotation.set(i * 0.93, 0.55 + i * 0.42, 0)
    const stone = new T.Mesh(new T.IcosahedronGeometry(0.15, 0), gem)
    stone.position.x = 1.85 + i * 0.22
    orbit.add(stone)
  }
  const crystal = new T.Mesh(new T.OctahedronGeometry(), gem)
  crystal.scale.set(0.94, 1.6, 0.94)
  armillary.add(crystal)
  const rng = random(31)
  const dust = new T.Points(new T.BufferGeometry().setAttribute('position',
    new T.Float32BufferAttribute(Array.from({length: 3600}, () => (rng() - 0.5) * 46), 3)),
    new T.PointsMaterial({ color: 0xffe7a4, size: 0.045 }))
  scene.add(dust)
  return {
    scene, grid: lines, title: '巫光星仪', subtitle: 'WitchlightAstra',
    home: {eye: [7.8, 8.4, 11.8], target: [0, 1.12, 0]},
    update(t) {
      armillary.rotation.y = t * 0.32
      crystal.position.y = Math.sin(t * 1.8) * 0.16
      dust.rotation.y = t * 0.017
    },
  }
}
