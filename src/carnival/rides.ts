import * as T from 'three'
import { Workshop, bark, brass, milk, tau, v } from '../cottage/workshop'
import { Fabric, blue, bulb, canopy, gold, grape, jade, paints, polar, rose, star } from './fabric'
import { pond, river } from './park'

const {sin,cos}=Math
const ivory=0xfff3d2
function carousel(w:Workshop,f:Fabric){
  const x=47,z=-79
  canopy(w,f,x,z,10.3,6.5,7.5,[rose,milk,jade,milk],32)
  for(let j=0;j<3;j++){
    w.piece('disk',[x,5.67+j*.27,z],[10-j*.05,.28,10-j*.05],j===1?grape:brass)
    for(let i=0;i<48;i++) bulb(w,polar(x,z,tau*i/48,10.03,5.56+j*.29),.115)
  }
  for(let i=0;i<16;i++){
    const a=tau*i/16
    w.piece('leaf',polar(x,z,a,9.75,4.95),[.2,.42,.12],gold,[0,a,0])
    if(i%4===0) star(w,...polar(x,z,a,10.42,6.28),.36)
  }
  // Carousel ticket podium & entrance urns
  w.box([x, .68, z+11.2],[1.4,1.36,1.1],grape,0,'paint')
  w.box([x, 1.4, z+11.2],[1.56,.12,1.24],brass,0,'paint')
  bulb(w,[x+.52,1.65,z+11.2],.16)
  for(const s of [-1,1]){
    w.piece('log',[x+s*2.8,.48,z+10.8],[.46,.92,.46],brass)
    w.piece('stone',[x+s*2.8,1.06,z+10.8],[.62,.42,.62],0x48915a)
    for(let k=0;k<4;k++) w.piece('round',polar(x+s*2.8,z+10.8,k*1.57,.28,1.26),[.15,.14,.15],k%2?rose:gold)
  }
  const g=w.layer()
  g.position.set(x,0,z)
  w.piece('disk',[0,.28,0],[9.75,.54,9.75],bark)
  w.piece('disk',[0,.59,0],[9.6,.14,9.6],0xdd8a47)
  w.piece('disk',[0,3,0],[1.95,5.1,1.95],rose)
  for(let i=0;i<16;i++){
    const a=i*tau/16
    w.piece('leaf',polar(0,0,a,1.99,3),[.43,2.23,.19],i%2?gold:jade,[0,a,0])
    bulb(w,polar(0,0,a,2.17,3),.23)
    w.piece('leaf',polar(0,0,a,4.95,.69),[.76,.039,4.39],i%2?rose:milk,[0,a,0])
    w.box(polar(0,0,a,9.57,.35),[2.55,.32,.12],gold,a)
  }
  for(let j=0;j<8;j++){
    const a=tau*j/8,c=[rose,jade,grape,blue][j>>1]
    const at=(x:number,y:number,z=0)=>polar(x*cos(a),-x*sin(a),a,7+z,y)
    const coat=j%2?ivory:0x96cfe7
    w.beam(at(0,.56),at(0,5.6),.079,brass,true)
    w.piece('round',at(0,2),[1.15,.55,.45],coat,[0,a,.08])
    w.piece('round',at(.82,2.55),[.4,.8,.34],coat,[0,a,-.38])
    w.piece('round',at(1.22,3.04),[.58,.34,.32],coat,[0,a,-.34])
    w.piece('leaf',at(1.49,3.63),[.115,.71,.115],gold,[0,a,-.58])
    for(const side of [-1,1]){
      w.piece('round',at(1.24,3.12,.3*side),[.072,.08,.064],bark)
      w.piece('leaf',at(.94,3.4,.22*side),[.115,.275,.127],coat,[0,a,.26])
      for(const end of [-1,1]){
        const foot=end*.88+.18*side,leg=end*.79
        w.path([at(leg,2,.24*side),at(foot+.19,1.57,.26*side),at(foot,1.09+.21*side,.31*side)],.136,coat,.8)
        w.piece('disk',at(foot,1.04+.21*side,.31*side),[.15,.21,.15],brass)
      }
      w.box(at(-.14,2,.47*side),[.72,.31,.062],gold,a)
    }
    w.piece('round',at(-.13,2.38),[.63,.22,.51],c,[0,a,0])
    for(let k=0;k<6;k++){
      w.piece('leaf',at(.72-k*.07,3.22-k*.159),[.42,.147,.25],c,[0,a,.53])
      w.piece('leaf',at(-1.04-.1*k,2.13-k*.14),[.35,.14,.19],c,[0,a,.71])
    }
  }
  w.group=w.root
  return g
}

function teapot(w:Workshop){
  const x=-11,z=38
  w.piece('disk',[x,.22,z],[5.24,.44,5.24],bark)
  for(let j=-9;j<=9;j++) w.box([x+j*.53,.49,z],[.51,.13,2*Math.sqrt(26-j*j*.281)],0xb56d4b)
  w.piece('round',[x,2.02,z],[1.92,1.61,1.88],ivory)
  w.piece('ring',[x-1.93,2.24,z],[.9,2,.98],blue,[Math.PI/2,0,0])
  w.path([[x+1.25,1.68,z],[x+2.32,2.19,z],[x+2.67,3.21,z],[x+3.15,3.59,z]],.47,ivory,.79,'paint')
  w.piece('disk',[x+3.14,3.6,z],[.35,.14,.35],gold,[0,0,-.78])
  w.piece('round',[x,3.45,z],[1.23,.32,1.23],blue)
  for(const [y,r] of [[.86,1.38],[2.5,1.84],[3.35,1.24]]) w.piece('ring',[x,y,z],[r,.77,r],brass)
  for(let j=0;j<16;j++){
    const a=j*tau/16
    w.piece('leaf',polar(x,z,a,1.89,2),[.29,.56,.09],j%2?jade:blue,[0,a,0])
  }
  bulb(w,[x,3.88,z],.29)
  // Arched teapot doorway with glowing porthole & welcome step
  w.box([x,1.32,z+1.82],[1.14,1.56,.26],blue,0,'paint')
  w.piece('ring',[x,1.42,z+1.96],[.62,1.15,.96],gold,[1.57,0,0])
  w.piece('disk',[x,1.65,z+1.97],[.26,.06,.26],0xfff0a6,[1.57,0,0],'light')
  w.piece('ring',[x,1.65,z+1.98],[.28,.6,.28],brass,[1.57,0,0])
  w.box([x,.58,z+2.24],[1.42,.18,.52],brass,0,'paint')
  bulb(w,[x+.32,1.34,z+1.99],.085)
  // Teapot deck posts, fairy lanterns & whimsical tea-party tables
  for(let i=0;i<10;i++){
    const a=i*tau/10+.25
    if(Math.abs(sin(a))<.28&&cos(a)>0) continue
    const p=polar(x,z,a,4.82,.52)
    w.beam(p,[p[0],2.65,p[2]],.072,brass,true,'paint')
    bulb(w,[p[0],2.82,p[2]],.17,i%2?milk:0xffc366)
  }
  for(const [dx,dz,tc] of [[-3.1,2.2,rose],[3.2,2.1,jade],[-2.9,-2.5,grape]]){
    const tx=x+dx,tz=z+dz
    w.piece('disk',[tx,1.38,tz],[.78,.1,.78],ivory)
    w.piece('ring',[tx,1.39,tz],[.79,.6,.79],tc)
    w.piece('log',[tx,.92,tz],[.14,.86,.14],brass)
    w.piece('round',[tx,1.58,tz],[.21,.17,.21],tc)
    for(let k=0;k<3;k++){
      const sa=k*tau/3+dx
      const sp=polar(tx,tz,sa,1.08,.76)
      w.piece('disk',sp,[.29,.12,.29],k%2?milk:tc)
      w.piece('log',[sp[0],.6,sp[2]],[.12,.28,.12],bark)
      w.piece('round',polar(tx,tz,sa,.42,1.52),[.12,.1,.12],milk)
    }
  }
  const bubbles=new T.InstancedMesh(new T.SphereGeometry(1,24,14),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying vec3 n;void main(){
      n=normalize(normalMatrix*normal);
      gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
    }`,
    fragmentShader:`varying vec3 n;void main(){
      float s=pow(1.-abs(n.z),1.4);
      vec3 c=.76+.24*cos(5.*n.y+vec3(1.,3.,5.)+s*5.);
      float gl=1.-smoothstep(.065,.21,length(n.xy-vec2(-.32,.46)));
      gl_FragColor=vec4(c+gl,.13+s+gl);
    }`,
  }),25)
  bubbles.frustumCulled=false
  w.root.add(bubbles)
  const m=new T.Matrix4()
  return (t:number)=>{
    for(let i=0;i<25;i++){
      const u=(t*.057+i/25)%1,s=.2+u*(.7+.65*cos(i))
      bubbles.setMatrixAt(i,m.makeScale(s,s,s).setPosition(x+3.3+u*(5+4*sin(i+t)),3.8+u*13,z+u*6*cos(i+t*.52)))
    }
    bubbles.instanceMatrix.needsUpdate=true
  }
}

function boats(w:Workshop){
  const update=w.fleet(7,()=>{
    w.piece('round',[0,.14,-1.92],[.94,.46,2.13],grape)
    w.piece('ring',[0,.48,-1.92],[.86,1.31,2.12],gold)
    for(let j=0;j<3;j++) w.box([0,.53,-1-j*.88],[1.36,.14,.56],rose,0,'paint')
    w.piece('round',[0,.43,1.31],[.79,.59,1.38],ivory)
    for(let j=0;j<7;j++) for(const s of [-1,1])
      w.piece('leaf',[s*.59,.61+j*.05,1.77-j*.21],[.32,.36,.78],ivory,[.65,s*.21,.13])
    w.path([[0,.5,2],[0,1.23,2.12],[0,1.99,1.84],[0,2.5,2.03],[0,2.58,2.43]],.27,ivory,.89,'paint')
    w.piece('round',[0,2.5,2.45],[.25,.27,.41],ivory)
    w.piece('ring',[0,2.79,2.42],[.17,.75,.17],gold)
    w.piece('leaf',[0,2.88,2.48],[.08,.18,.08],gold)
    w.piece('leaf',[0,2.37,2.91],[.19,.13,.39],0xff8531,[.26,0,0])
    for(const s of [-1,1]){
      w.piece('round',[s*.21,2.58,2.54],[.058,.067,.069],bark)
      for(let j=0;j<10;j++) bulb(w,[s*.8,.56,-j*.3-.56],.09,j%2?rose:milk)
    }
  })
  const mats=Array.from({length:7},()=>new T.Matrix4())
  const dummy=new T.Object3D(),look=new T.Vector3()
  return (t:number)=>{
    for(let i=0;i<7;i++){
      const u=i===6?.24:(.31+i/6+t*.0023)%1
      const dir=river.getTangentAt(u)
      const offset=i===6?-1.32:1.19*Math.exp(-(((u-.24)*68)**2))
      dummy.position.copy(river.getPointAt(u)).addScaledVector(v([dir.z,0,-dir.x]),offset)
      dummy.position.y=-.25+.07*sin(2*t+i)
      look.copy(dummy.position).add(dir)
      dummy.lookAt(look)
      dummy.updateMatrix()
      mats[i].copy(dummy.matrix)
    }
    update(mats)
  }
}

function dragonflies(w:Workshop){
  pond(w,103,-88,17,18)
  for(let i=0;i<25;i++){
    const p=polar(103,-88,i*2.4,Math.sqrt(i)*3.22,.12)
    w.piece('disk',p,[2.11,.13,1.97],w.pick([jade,0x71b953]))
    if(i%2) for(let j=0;j<8;j++)
      w.piece('leaf',polar(p[0],p[2],j*tau/8,.38,.46),[.21,.59,.22],0xff95ce,[.85,j*tau/8,0])
  }
  const update=w.fleet(8,i=>{
    const color=paints[i%6]
    w.piece('round',[0,0,0],[.46,.42,1.22],color)
    for(let j=0;j<9;j++) w.piece('round',[0,0,-1-j*.27],[.23-j*.014,.2-j*.012,.35],j%2?gold:color)
    for(const s of [-1,1]){
      bulb(w,[.24*s,.15,1.11],.21,0xaafff4)
      for(const k of [-1,1]){
        w.piece('leaf',[1.4*s,.26,.52*k],[1.85,.065,.54],0x9cebe9,[0,-k*s*.39,.13*s])
        w.beam([0,.22,0],[s*3,.49,k*1.18],.04,brass,false,.04,'paint')
      }
    }
    w.box([0,.4,-.24],[.72,.21,.63],bark)
  })
  const mats=Array.from({length:8},()=>new T.Matrix4())
  const dummy=new T.Object3D()
  return (t:number)=>{
    for(let i=0;i<8;i++){
      const a=t*.24+tau*i/8
      dummy.position.set(103+sin(a)*13,6.096+sin(3*a)*1.13,-88+sin(2*a)*7)
      dummy.rotation.set(.09*cos(a),Math.atan2(13*cos(a),14*cos(2*a)),.19*sin(a),'YXZ')
      dummy.updateMatrix()
      mats[i].copy(dummy.matrix)
    }
    update(mats)
  }
}

export function rides(w:Workshop,f:Fabric){
  const wheel=w.layer()
  wheel.position.set(-31,4.8,66)
  for(let i=0;i<8;i++){
    const a=i*tau/8,gx=cos(a)*3.6,gy=sin(a)*3.6,c=paints[i%6]
    w.beam([0,0,0],[gx,gy,0],.069,brass,true,'paint')
    bulb(w,[gx,gy,.18],.18)
    // Miniature fairy lantern-gondola basket
    w.piece('disk',[gx,gy-.18,0],[.46,.36,.46],c)
    w.piece('ring',[gx,gy,0],[.47,.9,.47],brass)
    w.piece('leaf',[gx,gy+.36,0],[.48,.34,.48],i%2?milk:gold)
    bulb(w,[gx,gy+.06,0],.12,0xfff2a8)
  }
  w.piece('ring',[0,0,0],[3.6,1.6,3.6],brass,[Math.PI/2,0,0])
  star(w,0,0,.33,.83)
  w.group=w.root
  for(const s of [-1,1]) w.beam([-31+s*2.33,0,65],[-31,4.8,66],.21,bark,true)
  const disk=carousel(w,f),bubble=teapot(w),float=boats(w),fly=dragonflies(w)
  const dock=river.getPointAt(.245)
  const inward=v([0,1,0]).cross(river.getTangentAt(.245)).negate()
  for(let j=0;j<14;j++){
    const p=dock.clone().addScaledVector(inward,2.3+j*.51)
    w.box([p.x,.18,p.z],[4,.33,.5],bark,Math.atan2(inward.x,inward.z))
  }
  return (t:number)=>{
    disk.rotation.y=t*.17
    wheel.rotation.z=t*.125
    bubble(t);float(t);fly(t)
  }
}
