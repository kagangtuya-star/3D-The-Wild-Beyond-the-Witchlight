import * as T from 'three'
import { random } from './scene'

export function estimate(scene:T.Scene){
  const arrays=new Set<ArrayBufferLike>()
  let bytes=0
  scene.traverse(o=>{
    if(o instanceof T.Mesh||o instanceof T.Points||o instanceof T.Line){
      const g:T.BufferGeometry=o.geometry
      for(const a of Object.values(g.attributes)) arrays.add(a.array.buffer)
      if(g.index) arrays.add(g.index.array.buffer)
      if(o instanceof T.InstancedMesh){
        arrays.add(o.instanceMatrix.array.buffer)
        if(o.instanceColor) arrays.add(o.instanceColor.array.buffer)
      }
    }
    if(o instanceof T.DirectionalLight&&o.shadow.map) bytes+=o.shadow.map.width*o.shadow.map.height*8
  })
  for(const a of arrays) bytes+=a.byteLength
  return (bytes/1048576).toFixed(1)
}

export function quality(scene:T.Scene,renderer:T.WebGLRenderer,index:number){
  // Keep the depth sampler bound even at low quality. Swap only its target.
  scene.traverse(o=>{
    if(!(o instanceof T.DirectionalLight)||!o.castShadow) return
    const s=o.shadow,size=Math.min([512,1024,2048,3072][index],renderer.capabilities.maxTextureSize)
    if(s.mapSize.x===size) return
    s.dispose()
    s.map=null
    s.mapSize.set(size,size)
  })
  renderer.shadowMap.needsUpdate=true
}

// Weather belongs to the loaded stage; its buffer is disposed with that scene.
function shower(){
  const a=[],rng=random(371)
  for(let i=0;i<3700;i++){
    const x=rng()*40-20,y=rng()*24-12,z=rng()*40-20
    a.push(x,y,z,x,y,z)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(a,3))
  const drops=new T.LineSegments(geo,new T.ShaderMaterial({
    uniforms:{clock:{value:0}},transparent:true,depthWrite:false,
    vertexShader:`uniform float clock;void main(){
      vec3 p=position;float u=mod(float(gl_VertexID),2.);
      p.y=mod(p.y-clock*11.,24.)-12.+u*.36;
      p.x+=.14*p.y;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader:`void main(){gl_FragColor=vec4(.71,.89,1.,.38);}`,
  }))
  drops.frustumCulled=false
  return drops
}
const periods=[
  [0xffffff,1,0xffffff],[0xffb999,.91,0xffbeae],[0xfff7dc,1.14,0xb5eaff],
  [0xffaf85,.83,0xeb9cc8],[0x91afff,.47,0x484a91],
]
export function climate(scene:T.Scene){
  const lights:(T.DirectionalLight|T.HemisphereLight)[]=[]
  const tint={value:new T.Color(1,1,1)}
  let rain:ReturnType<typeof shower>|undefined
  scene.traverse(o=>{
    if(o instanceof T.DirectionalLight||o instanceof T.HemisphereLight) lights.push(o)
    if(o instanceof T.Mesh&&o.geometry instanceof T.SphereGeometry&&o.material instanceof T.ShaderMaterial&&o.material.side===T.BackSide){
      const m=o.material
      m.uniforms.skyTint=tint
      m.fragmentShader='uniform vec3 skyTint;\n'+m.fragmentShader.replace(/}\s*$/,'gl_FragColor.rgb*=skyTint;}')
    }
  })
  return (t:number,camera:T.Camera,time:number,weather:number,render:()=>void)=>{
    const [hue,power,haze]=periods[time]
    const flash=weather===2?Math.exp(-((t%6.4-2.7)**2)*53):0
    if(weather&&!rain){rain=shower();scene.add(rain)}
    if(rain){
      rain.visible=!!weather
      rain.position.copy(camera.position)
      rain.material.uniforms.clock.value=t
    }
    tint.value.setHex(haze).lerp(new T.Color(0xffffff),time===4?.18:.54)
    if(weather) tint.value.multiplyScalar(.73+flash)
    if(!time&&!weather){render();return}
    const fog=scene.fog?.color,back=scene.background instanceof T.Color?scene.background:undefined
    const restore=[fog,back,...lights.map(l=>l.color)].map(c=>c?.clone())
    const intensity=lights.map(l=>l.intensity)
    const shade=new T.Color(hue)
    for(const l of lights){
      l.color.lerp(shade,.67)
      l.intensity*=power*(weather?.75+flash*1.9:1)
    }
    for(const c of [fog,back]) c?.multiply(tint.value)
    try{render()}finally{
      if(fog) fog.copy(restore[0]!)
      if(back) back.copy(restore[1]!)
      lights.forEach((l,i)=>{l.color.copy(restore[i+2]!);l.intensity=intensity[i]})
    }
  }
}

export function ruler(canvas:HTMLCanvasElement,button:HTMLButtonElement,camera:()=>T.Camera,height:()=>number){
  const mark=document.createElement('div')
  mark.id='distance';mark.hidden=true
  const text=document.createElement('strong')
  mark.append(text)
  document.body.append(mark)
  let a:T.Vector3|undefined,b:T.Vector3|undefined,down:T.Vector2|undefined
  let fixed=false
  const events=new AbortController(),opt={signal:events.signal}
  function clear(){
    a=b=undefined
    fixed=false;mark.hidden=true
    button.ariaPressed='false'
    canvas.style.cursor=''
  }
  button.onclick=()=>{
    if(button.ariaPressed==='true') clear()
    else{button.ariaPressed='true';canvas.style.cursor='crosshair'}
  }
  function point(e:PointerEvent){
    const ray=new T.Raycaster()
    ray.setFromCamera(new T.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),camera())
    return ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-height()),new T.Vector3())
  }
  canvas.addEventListener('pointerdown',e=>{down=new T.Vector2(e.clientX,e.clientY)},opt)
  canvas.addEventListener('pointerup',e=>{
    if(button.ariaPressed!=='true'||!down||down.distanceTo(new T.Vector2(e.clientX,e.clientY))>5) return
    const p=point(e)
    if(!p) return
    if(!a||fixed){a=p;b=p;fixed=false}
    else {b=p;fixed=true}
  },opt)
  canvas.addEventListener('pointermove',e=>{if(a&&!fixed&&!e.buttons) b=point(e)??a},opt)
  function draw(){
    if(!a||!b) return
    if(Math.abs(a.y-height())>1e-6){clear();return}
    const p=a.clone().project(camera()),q=b.clone().project(camera())
    mark.hidden=Math.abs(p.z)>1||Math.abs(q.z)>1
    const dx=(q.x-p.x)*innerWidth/2,dy=(p.y-q.y)*innerHeight/2,angle=Math.atan2(dy,dx)
    mark.style.left=`${(1+p.x)*50}%`;mark.style.top=`${(1-p.y)*50}%`
    mark.style.width=`${Math.hypot(dx,dy)}px`
    mark.style.transform=`rotate(${angle}rad)`
    text.style.transform=`translate(-50%,-50%) rotate(${-angle}rad) translateY(-22px)`
    const d=a.distanceTo(b)
    text.textContent=`${d.toFixed(2)} m · ${(d/.3048).toFixed(1)} ft`
  }
  return {clear,draw,dispose(){events.abort();mark.remove()}}
}
