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
      for(let j=0;j<5;j++){
        const q=at(p[0],p[2],j*2.4,r*(1.25+.45*this.rng())*crown,p[1]+r*(this.rng()*1.1+.2))
        const tint=this.pick(gold?[0xbf6a2f,0xffb432,0xe69323,0x956042]:leaf)
        this.piece('stone',q,[r*2.42*crown,r*1.22*crown,r*2.18*crown],tint,[.17,a+j*.4,.12])
        for(let k=0;k<5;k++){
          const b=k*2.4+j*.7
          this.piece('leaf',at(q[0],q[2],b,r*1.82*crown,q[1]-.45*r),[r*.38*crown,r*.78*crown,r*.23*crown],tint,[.71,b,.43],'grass')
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
  const meadow=new T.Color(big?0x4b7444:0x668e42), mossTint=new T.Color(big?0x355c47:0x4b7f48)
  const goldPatch=new T.Color(big?0x808c3e:0x8fa844), dirt=new T.Color(0x9d7a4a), creekBed=new T.Color(0x706256)
  const ringGlow=new T.Color(0x5d894b)
  w.surface(48,96,(i,j)=>{
    const a=i*tau/96,d=r*(1-j/48),x=d*sin(a),z=d*cos(a)
    return [x,ground(x,z),z]
  },(x,_y,z)=>{
    const d=Math.hypot(x,z)
    const n=.5+.26*sin(x*.19+cos(z*.23))+.16*cos(z*.31-x*.17)+.08*sin((x+z)*.55)
    const c=mossTint.clone().lerp(meadow,T.MathUtils.clamp(n,0,1))
    c.lerp(goldPatch,T.MathUtils.clamp(sin(x*.11-z*.13)*.5+.25,0,.55))
    if(big){
      const streamBlend=Math.exp(-(((z-62+x*.34+sin(x*.26)*2.7)/6.2)**2))
      c.lerp(creekBed,T.MathUtils.clamp(streamBlend*.92,0,1))
      const marketBlend=T.MathUtils.smoothstep(x,4,10)*(1-T.MathUtils.smoothstep(x,22,28))*
        T.MathUtils.smoothstep(z,1,7)*(1-T.MathUtils.smoothstep(z,38,46))
      c.lerp(dirt,marketBlend*.85)
    }else if(id==='ring'){
      const inside=1-T.MathUtils.smoothstep(d,2.4,4.2)
      c.lerp(ringGlow,inside*.65)
    }else if(!lake){
      const clearing=1-T.MathUtils.smoothstep(d,2.8,7.2)
      c.lerp(goldPatch,clearing*.48)
    }
    return c
  })
  w.profile(4,96,(i,j)=>{
    const a=i*tau/96,d=r*(1-j*.012)
    return at(0,0,a,d,j===0?ground(d*sin(a),d*cos(a)):[0,-7.1,-7.4,-8.6,-8.9][j])
  },(_,j)=>[0x463039,brass,0x253036,0x172732][j])
  w.piece('disk',[0,-9,0],[.954*r,.24,.954*r],bark)
  w.group=w.trunks
  for(let i=0;i<(big?38:lake?40:20);i++){
    const a=i*2.399,d=lake?92+w.rng()*14:big?74+w.rng()*23:15+w.rng()*13
    const x=d*sin(a),z=d*cos(a)
    if(big?(x>20&&Math.abs(z)<69||Math.abs(x)<18):(z>0&&Math.abs(x)<d*.66)) continue
    const baseY=lake?Math.max(2.6,ground(x,z)):ground(x,z)
    w.tree(x,z,baseY-.35,(big||lake?22:12)+w.rng()*14,(big||lake?2:1)+w.rng()*.94)
  }
  w.group=w.root
  if(lake) return
  for(let i=0;i<(big?900:1100);i++){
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
        float core=pow(max(1.-u*u,0.),2.6);
        float wisp=.78+.14*sin(u*8.+clock*.19)+.08*sin(u*17.-clock*.13);
        float fade=smoothstep(0.,.28,v)*(1.-smoothstep(.48,1.,v));
        vec3 col=mix(vec3(1.,.91,.58),vec3(.88,.98,.76),v*.42);
        gl_FragColor=vec4(col,core*wisp*fade*.17);
      }`,
  })
  const plane=new T.PlaneGeometry(1,1)
  const rays=new T.Group()
  for(let j=0;j<12;j++){
    const ray=new T.Mesh(plane,shafts)
    ray.scale.set(6.5+w.rng()*8.5,large?48:30,1)
    ray.rotation.set(0,(w.rng()-.5)*.45,.42+(w.rng()-.5)*.14)
    ray.position.set((w.rng()-.5)*size*.88-6,large?16:10,(w.rng()-.56)*size*.95)
    rays.add(ray)
  }
  scene.add(rays)
  return rays
}
