import * as T from 'three'
import { Site, at, bark, brass, cos, jade, moss, sin, tau, type Point } from '../hither/craft'

export const leaf=[0x97ba43,0x659933,0xa4bb54,0x588344,0x518751,0x226454]
const barkColors=[0x61383a,0x754635,0x4e3236,0x915338]

export class Grove extends Site{
  canopy=this.layer()
  trunks=this.layer()
  spells=this.layer()
  focus:Point[]=[]
  extent=32
  constructor(root:T.Group){
    super(root)
    this.group=root
  }
  tree(x:number,z:number,y:number,h:number,r:number,gold=false,crown=1){
    const c=this.pick(barkColors),phase=this.rng()*tau
    const pt=(a:number,t:number,d:number):Point=>at(x+r*sin(t*8+phase)*t,z+r*cos(t*7+phase)*t,a,d,y+h*t)
    this.profile(13,24,(i,j)=>{
      const t=j/13,a=i*tau/24+.68*t
      return pt(a,t,r*(1-.76*t+.59*(1-t)**16)*(1+.13*sin(i*2.33)))
    },i=>i%3===0?bark:c)
    this.solid(x,z,r)
    const parent=this.group
    for(let i=0;i<8;i++){
      const a=i*tau/8+phase,t=.49+.38*this.rng()
      const p=pt(a,t+.12,r*2.89*crown)
      this.path([pt(a,.19,0),pt(a+.21,.064,r*1.59*crown),pt(a-.13,.021,r*2.53*crown),pt(a,-.021,r*4.31*crown)],r*.61*crown,c,.61)
      this.path([pt(a,t-.14,0),pt(a+.36,t,r*1.32*crown),p,pt(a-.16,t+.21,r*3.61*crown)],r*.42*crown,c,.68)
      this.group=this.canopy
      for(let j=0;j<6;j++){
        const q=at(p[0],p[2],j*2.4,r*1.43*crown,p[1]+r*(this.rng()+.25))
        const tint=this.pick(gold?[0xbf6a2f,0xffb432,0xe69323,0x956042]:leaf)
        this.piece('stone',q,[r*2.24*crown,r*1.14*crown,r*2.01*crown],tint,[.17,a,.12])
        for(let k=0;k<7;k++){
          const b=k*2.4
          this.piece('leaf',at(q[0],q[2],b,r*1.76*crown,q[1]-.47*r),[r*.35*crown,r*.74*crown,r*.21*crown],tint,[.71,b,.43],'grass')
        }
      }
      this.group=parent
      if(i%3===0){
        const vine:Point[]=[]
        for(let j=0;j<11;j++){
          const b=a+j*.22
          const q=pt(b,.046+.034*j,r*(1.17-.039*j))
          vine.push(q)
          this.piece('leaf',q,[.24*r,.48*r,.13*r],this.pick(leaf),[.26,b,sin(j*2)],'grass')
        }
        this.path(vine,r*.074,0x477741)
      }
    }
  }
}

export function forest(w:Grove,id:string){
  const big=id==='loomlurch',lake=id==='pool'
  const r=w.extent=big?103:lake?111:32
  w.group=w.root
  const ground=(x:number,z:number)=>{
    const d=Math.hypot(x,z)
    if(lake) return Math.max(-6,Math.min(4,(d-81)*.48))
    if(big) return -1.68-4.7*Math.exp(-(((z-62+x*.34+sin(x*.26)*2.7)/7)**2))
    return -.14+Math.min(1,Math.max(0,(d-5)/8))*(1.4+.63*cos(x*.37)+.51*sin(z*.51)+.44*sin((x+z)*.4))
  }
  w.ground=ground
  const floor=[0x67823f,0x76943b,0x568344,0x74994b,0x638347]
  w.profile(64,136,(i,j)=>{
    const a=i*tau/136,d=r*(1-j/64),x=d*sin(a),z=d*cos(a)
    return [x,ground(x,z),z]
  },(i,j)=>{
    const a=i*tau/136,d=r*(1-j/64),x=d*sin(a),z=d*cos(a)
    if(big&&Math.abs(z-62+x*.34)<8) return w.pick([0x716354,0x938377,0x645450])
    if(big&&x>6&&x<25&&z>4&&z<43) return w.pick([0x9b7847,0xb28d50,0x996536])
    if(big) return w.pick([0x365748,0x576638,0x677037,0x476c46,0x517753])
    if(id==='ring'&&d<4.05) return w.pick([0x506338,0x6a7232,0x4c7346])
    if(!lake&&d<6.3) return w.pick([0x9b9148,0x7c9543,0x87a04c])
    return w.pick(floor)
  })
  w.profile(4,136,(i,j)=>{
    const a=i*tau/136,d=r*(1-j*.012)
    return at(0,0,a,d,j===0?ground(d*sin(a),d*cos(a)):[0,-7.1,-7.4,-8.6,-8.9][j])
  },(_,j)=>[0x463039,brass,0x253036,0x172732][j])
  w.piece('disk',[0,-9,0],[.954*r,.24,.954*r],bark)
  w.group=w.trunks
  for(let i=0;i<(big||lake?52:24);i++){
    const a=i*2.399,d=lake?85+w.rng()*19:big?74+w.rng()*23:15+w.rng()*13
    const x=d*sin(a),z=d*cos(a)
    if(big?(x>20&&Math.abs(z)<69||Math.abs(x)<18):(z>0&&Math.abs(x)<d*.66)) continue
    w.tree(x,z,ground(x,z)-.11,(big||lake?22:12)+w.rng()*14,(big||lake?2:1)+w.rng()*.94)
  }
  w.group=w.root
  if(lake) return
  for(let i=0;i<1400;i++){
    const a=i*2.399,d=(big?7:2.6)+w.rng()*r*.81
    const x=d*sin(a),z=d*cos(a),y=ground(x,z)
    if(big&&(Math.abs(x)<9||x>9&&x<22&&z>4&&z<35)) continue
    if(id==='ring'&&d<4.5||id==='nib'&&Math.abs(x)<3.4&&z>0) continue
    for(let j=0;j<4;j++){
      const q=at(x,z,j*.84,.4,y+.19)
      w.piece('leaf',q,[.09,.19+w.rng()*.39,.07],w.pick(leaf),[.28,j,.42],'grass')
    }
    if(i%3===0) w.piece('stone',[x,y+.09,z],[.44,.29,.36],w.pick([moss,jade,0x89706a]))
    if(i%8===0) w.mushroom(x,y,z,.38+w.rng()*(d>8?1.65:.41),w.pick([0xfc7545,0xea5550,0xf8bd36]))
    for(let k=0;k<3;k++) w.piece('leaf',[x+w.rng()-.46,y+.04,z+w.rng()-.48],[.09,.024,.19],
      w.pick([0xeab535,0xb66f27,0xce7625,0xffda63]),[.08,i+k,.09])
  }
}

export function light(scene:T.Scene,w:Grove){
  const size=w.extent,large=size>50
  const sun=new T.DirectionalLight(0xffdfa2,3.1)
  sun.position.set(-size*.94,size*1.63,size*.65)
  sun.castShadow=true
  sun.shadow.mapSize.set(2048,2048)
  sun.shadow.normalBias=.047
  sun.shadow.bias=-.00028
  Object.assign(sun.shadow.camera,{left:-size,right:size,top:size,bottom:-size,near:.2,far:size*4})
  sun.shadow.camera.updateProjectionMatrix()
  const sky=new T.HemisphereLight(0xfff7d8,0xac93c5,1.69)
  const rim=new T.DirectionalLight(0x65e6e5,1.29)
  rim.position.set(9,13,-22)
  const fog=new T.FogExp2(0x8cc0ad,.018)
  scene.fog=fog
  scene.background=new T.Color(0xa2cdb6)
  scene.add(sun,sky,rim)
  const motes:number[]=[]
  for(let i=0;i<1200;i++) motes.push((w.rng()-.5)*size*1.51,w.rng()**2*(large?23:11),(w.rng()-.5)*size*1.51)
  const dust=new T.BufferGeometry()
  dust.setAttribute('position',new T.Float32BufferAttribute(motes,3))
  const particles=new T.ShaderMaterial({
    uniforms:{clock:w.clock},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`uniform float clock;varying float glow;
      void main(){
        vec3 p=position+vec3(sin(clock*.7+position.z),cos(clock*.6+position.x),sin(position.y+clock*.44))*.62;
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(260./-mv.z,2.,34.);
        glow=.58+.42*sin(position.y*17.+clock*2.);
      }`,
    fragmentShader:`varying float glow;
      void main(){ float d=length(gl_PointCoord-.5);
      gl_FragColor=vec4(1.,.86,.29,glow*(exp(-d*9.)+1.-smoothstep(.04,.11,d))); }`,
  })
  scene.add(new T.Points(dust,particles))
  const rays=sunbeams(scene,w,size,large)
  return (camera:T.Camera,corrupt:boolean,cut:number,density:number)=>{
    const d=camera.position.length()
    fog.density=density*Math.min(1,(large?97:24)/Math.max(1,d))
    fog.color.set(corrupt?0x99618b:0x8cc0ad)
    const skyColor=scene.background as T.Color
    skyColor.copy(fog.color)
    sun.color.set(corrupt?0xea887e:0xffdf9c)
    sky.color.set(corrupt?0xe7c2ff:0xfff7d8)
    rim.color.set(corrupt?0xae76ff:0x65e6e5)
    rays.visible=!cut&&!corrupt
    w.spells.visible=corrupt
  }
}

export function sunbeams(scene:T.Scene,w:Pick<Grove,'rng'|'clock'>,size:number,large=false){
  const shafts=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
    uniforms:{clock:w.clock},
    vertexShader:`varying vec2 coord;
      void main(){ coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`varying vec2 coord;uniform float clock;
      void main(){
        float u=coord.x*2.-1.,v=coord.y;
        float s=pow(max(1.-abs(u),0.),2.)*(.72+.22*sin(u*18.+clock*.21)+.11*sin(u*49.));
        gl_FragColor=vec4(1.,.86,.46,s*.31*smoothstep(.0,.22,v)*(1.-smoothstep(.56,1.,v)));
      }`,
  })
  const plane=new T.PlaneGeometry(1,1)
  const rays=new T.Group()
  for(let j=0;j<16;j++){
    const ray=new T.Mesh(plane,shafts)
    ray.scale.set(3+w.rng()*6,large?44:27,1)
    ray.rotation.z=.51
    ray.position.set((w.rng()-.5)*size*.95-6,large?15:9,(w.rng()-.59)*size*1.11)
    rays.add(ray)
  }
  scene.add(rays)
  return rays
}
