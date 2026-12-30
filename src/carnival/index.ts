import * as T from 'three'
import moon from 'lucide-static/icons/moon.svg?raw'
import roof from 'lucide-static/icons/layers.svg?raw'
import { grid, type Shot, type Stage } from '../scene'
import { Workshop } from '../cottage/workshop'
import { bigTop, Fabric, halos } from './fabric'
import { bridge, park } from './park'
import { rides } from './rides'
import { finishVenues, venues } from './venues'
import type { Rig } from '../camera'

const home:Shot={eye:[20,273,271],target:[-5,0,17]}
const shots:Record<string,Shot>={
  ticket:{eye:[51,10,19],target:[37,5.1,1]},
  'big-top':{eye:[-15,16,13],target:[-48,11,-31]},
  teapot:{eye:[-7,4.7,49],target:[-10,3,38]},
  calliope:{eye:[-2,6.4,6],target:[3,4.35,-5]},
  carousel:{eye:[57,13,-55],target:[47,6.6,-79]},
  dragonfly:{eye:[85,12,-64],target:[103,3,-88]},
  orchard:{eye:[42,17,-102],target:[52,1,-124]},
  swans:{eye:[4,3.4,-113],target:[1.2,1,-121.65]},
  illusions:{eye:[-77,12,53],target:[-91,6,24]},
  'lost-property':{eye:[26,5.2,-2],target:[24,2,-12]},
  'mystery-mine':{eye:[14,16,145],target:[-6,3,120]},
  pixies:{eye:[-30,9,82],target:[-39,5,62]},
  silversong:{eye:[-12,7,-86],target:[-21,3,-104]},
  stalls:{eye:[35,7,-18],target:[36,2.6,-32]},
  snails:{eye:[-56,6.3,89],target:[-72,2,77]},
  staff:{eye:[-68,30,-35],target:[-76,0,-56]},
}

// The overview may be outside the river or behind scenery at eye level.
const entries:Record<string,Shot>={
  ticket:{eye:[37,1.65,19],target:[37,4,0]},
  teapot:{eye:[-6,1.65,55],target:[-11,2.65,38]},
  calliope:{eye:[-4,1.65,10],target:[3,4,-4]},
  swans:{eye:[7,1.65,-109],target:[1.4,1,-121.65]},
  illusions:{eye:[-91,1.65,55],target:[-91,4,36]},
  'lost-property':{eye:[29,1.65,1],target:[24,2,-12]},
  'mystery-mine':{eye:[-23,1.65,137],target:[-23,4.6,120]},
  silversong:{eye:[-20,1.65,-80],target:[-21,3,-103]},
  snails:{eye:[-64,1.65,94],target:[-69,1.6,77]},
  staff:{eye:[-76,1.65,-50],target:[-76,1.28,-56]},
}

function twilight(w:Workshop,night:{value:number}){
  const sky=new T.Mesh(new T.SphereGeometry(950,40,22),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:{night},
    vertexShader:`varying vec3 p;void main(){
      p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 p;uniform float night;
    void main(){
      vec3 d=normalize(p);
      float cloud=sin(d.x*12.+d.z*7.+sin(13.*d.y))+sin(27.*d.y+d.x*7.);
      vec3 pink=mix(vec3(1.,.63,.52),vec3(.39,.31,.63),night);
      vec3 c=mix(pink,vec3(.184,.149,.42)-night*.095,smoothstep(-.05,.49,d.y+.033*cloud));
      c=mix(c,vec3(.185,.14,.354),smoothstep(.01,.61,-d.y+.055*cloud));
      vec2 q=d.xz/(.25+abs(d.y))*155.;
      float seed=fract(sin(dot(floor(q),vec2(41.31,64.13)))*7594.28);
      c+=vec3(.86,.84,.55)*step(.975,seed)*(1.-smoothstep(.01,.145,length(fract(q)-.5)));
      gl_FragColor=vec4(c,1.);
    }`,
  }))
  w.root.add(sky)
  const pos=[]
  for(let j=0;j<3100;j++) pos.push(w.rng()*220-110,1+w.rng()**2*44,w.rng()*240-120)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  w.root.add(new T.Points(geo,new T.ShaderMaterial({
    uniforms:{clock:w.clock},blending:T.AdditiveBlending,transparent:true,depthWrite:false,
    vertexShader:`uniform float clock;varying float s;
    void main(){
      s=.51+.49*sin(position.z*5.2+clock*2.4);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position+vec3(s,s*1.7,0.),1.);
      gl_PointSize=clamp(420./max(1.,gl_Position.w),2.,13.);
    }`,
    fragmentShader:`varying float s;void main(){
      vec2 p=abs(gl_PointCoord-.5);
      gl_FragColor=vec4(1.,.87,.49,s*(1.-smoothstep(.03,.49,length(p)+min(p.x,p.y)*2.)));
    }`,
  })))
  return sky
}

export function create(renderer:T.WebGLRenderer):Stage{
  const scene=new T.Scene(),root=new T.Group(),w=new Workshop(root)
  scene.add(root)
  const f=new Fabric(),night={value:0}
  const contains=park(w,f,night)
  const tent=w.layer(),hall=w.layer(),stars:T.Group[]=[]
  bigTop(w,tent,stars)
  venues(w,f,hall)
  const move=rides(w,f)
  const fire=finishVenues(w)
  f.sew(root)
  w.flush()
  halos(root,night)
  const sky=twilight(w,night)
  const sun=new T.DirectionalLight(0xffbd89,2.11)
  sun.position.set(-169,199,107)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-183,right:183,top:174,bottom:-174,near:5,far:550})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(2048,2048)
  sun.shadow.bias=-.00056
  sun.shadow.normalBias=.073
  const hemi=new T.HemisphereLight(0xfce4ff,0xeca2be,1.58)
  const rim=new T.DirectionalLight(0x87bdff,1.48)
  rim.position.set(22,14,-30)
  scene.add(hemi,sun,rim)
  const haze=new T.FogExp2(0xc18bb7,.003)
  scene.fog=haze
  const lines=grid(198,.25)
  scene.add(lines)
  const panel=document.createElement('section')
  panel.id='carnival'
  panel.innerHTML=`<button title="隐去篷顶" aria-pressed="false">${roof}</button>
    <button title="夜景" aria-pressed="false">${moon}</button>`
  const [cut,time]=panel.querySelectorAll('button')
  cut.onclick=()=>cut.ariaPressed=String(cut.ariaPressed!=='true')
  time.onclick=()=>{
    night.value=1-night.value
    time.ariaPressed=String(!!night.value)
    sun.intensity=night.value?.62:2.11
    hemi.intensity=night.value?1.04:1.58
    hemi.color.setHex(night.value?0xa69bef:0xfce4ff)
    haze.color.setHex(night.value?0x5b5095:0xc18bb7)
  }
  let rig:Rig|undefined,site=''
  return {
    scene,grid:lines,title:'巫光嘉年华',subtitle:'Witchlight Carnival',home,range:1200,
    focus(id){site=id;return shots[id]??home},
    mount(r){
      document.body.append(panel)
      rig=r
      r.surface={
        start(){
          const shot=shots[site]
          if(!shot) return {eye:[23,1.65,5],target:[-46,9,-25]}
          return entries[site]??{eye:[shot.eye[0],1.65,shot.eye[2]],target:shot.target}
        },
        allows:(x,z)=>bridge(x,z)>.5?Math.abs(z-5)<2:contains(x,z),
        elevation:bridge,
      }
    },
    update(t,camera){
      sky.position.copy(camera.position)
      w.clock.value=t
      move(t)
      fire(t)
      for(const s of stars) s.rotation.y=t*.61
      const {x,y,z}=camera.position
      haze.density=.0033*Math.min(1,85/Math.max(1,y))
      const visible=cut.ariaPressed!=='true'
      const showTent=visible&&(y>24||Math.hypot(x+48,z+31)>19)
      const showHall=visible&&(y>17||Math.abs(x+91)>8.4||Math.abs(z-21)>15.2)
      if(tent.visible!==showTent||hall.visible!==showHall) renderer.shadowMap.needsUpdate=true
      tent.visible=showTent
      hall.visible=showHall
    },
    dispose(){
      panel.remove()
      if(rig) rig.surface=undefined
    },
  }
}
