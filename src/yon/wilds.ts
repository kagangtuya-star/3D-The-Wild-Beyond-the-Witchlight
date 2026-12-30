import * as T from 'three'
import { at, bark, brass, cos, hypot, milk, oak, shot, sin, tau, wood, type Point } from '../hither/craft'
import { Mason } from '../masonry'
import { cloud } from '../world/sky'
import { gold, ice, needle, night, peak, red } from './ridge'

function flames(w:Mason,x:number,y:number,z:number,s:number){
  const parent=w.group,fire=w.layer(parent)
  fire.position.set(x,y,z)
  for(let i=0;i<16;i++){
    const a=i*2.4,b=s*(.5+w.rng())
    w.piece('leaf',at(0,0,a,s*.46,b*.55),[s*.38,b,s*.38],i%2?0xff5422:gold,[.19,a,.26],'light')
  }
  w.moving.push(t=>fire.scale.y=.94+.13*sin(t*7+z)+.14*sin(t*5+x))
  w.group=parent
}
function plateau(w:Mason,r:number){
  const slateA=new T.Color(0x5a5075),slateB=new T.Color(0x74698e),cliff=new T.Color(0x3e375c)
  w.surface(18,72,(i,j)=>{
    const a=i*tau/72
    const rad=(j<3?[.46,.91,1][j]:(18-j)/15)*r*(1+.055*sin(9*a))
    const y=j<3?[-28,-11,-1][j]:.06*sin(a*5+j*.7)
    return at(0,0,a,rad,y)
  },(x,y,z,_i,j)=>{
    if(j<3) return cliff.clone().lerp(slateA,j/3)
    const n=.5+.28*sin(x*.42+cos(z*.38))+.22*cos(z*.51-x*.31)
    return slateA.clone().lerp(slateB,T.MathUtils.clamp(n,0,1))
  })
  for(let i=0;i<460;i++){
    const a=i*2.4,d=r*(.54+.44*w.rng()),x=d*sin(a),z=d*cos(a)
    const h=.18+w.rng()*.74
    w.piece('stone',[x,0,z],[h,h*.76,h],w.pick(w.colors))
    for(let j=0;j<4;j++) w.piece('leaf',at(x,z,j,.41,.25),[.091,.57*w.rng()+.2,.11],w.pick([0xaa6996,0x6678ab,0x3996a6]),[.41,j,.42],'grass')
  }
}
export function henge(w:Mason){
  w.extent=23;w.fog=.014
  w.home=shot([17,15,18],[0,1.9,0])
  w.entry=shot([1,1.65,4.4],[0,.7,0])
  plateau(w,17)
  const stones=[0x89779b,0xffeed5,0x688dab,0xb27881,0x534e72,0x665879,0x231b3d,0xebd4fc]
  for(let i=0;i<8;i++){
    const a=i*tau/8,x=7*sin(a+.36),z=7*cos(a+.36),lean=sin(i*3.4)*.67
    w.profile(6,9,(k,j)=>{
      const u=k*tau/9,r=[1.18,1.28,1.1,1.07,1,.82,0][j]*(1+.17*cos(4*u+i))
      return at(x+lean*j*.19,z,u,r,[-.2,.48,2.14,4.81,5.54,6.096,6.096][j])
    },()=>stones[i])
    w.solid(x,z,1.25)
    for(let j=0;j<4;j++) w.piece('leaf',at(x+lean*.46,z,a+.36,-1.14,1.7+j*.59),[.17,.26,.12],ice,[0,a,0],'light')
    for(let k=0;k<5;k++) w.piece('stone',at(x,z,k*1.25,1.07,.18),[.73,.76,.55],w.pick(w.colors))
    const p=at(0,0,a,28,-25)
    peak(w,p[0],p[2],-28,6,32,.14,0)
    flames(w,p[0],4,p[2],1.26)
  }
  for(let i=0;i<64;i++){
    const x=(i%8-3.5)*.19,z=(Math.floor(i/8)-3.5)*.19
    w.box([x,.21,z],[.19,.38,.19],(i+Math.floor(i/8))%2?night:milk)
    if(i%5===1){
      w.piece('log',[x,.51,z],[.072,.23,.072],i%2?red:gold)
      w.piece('round',[x,.66,z],[.077,.077,.077],i%2?red:milk)
    }
  }
  for(let i=0;i<13;i++) w.piece('stone',at(-2,0,i*.49,.78,.23),[.31,.27,.35],night)
  flames(w,-2,.19,0,.46)
  for(let i=0;i<3;i++){
    w.piece('log',[1.33+i*.34,.26,-1],[.14,.43,.14],oak)
    for(const y of [.09,.43]) w.piece('ring',[1.33+i*.34,y,-1],[.15,.39,.15],brass)
  }
  w.allows=(x,z)=>hypot(x,z)<14&&!stones.some((_,i)=>hypot(x-7*sin(i*tau/8+.36),z-7*cos(i*tau/8+.36))<1.31)
}
export function beacons(w:Mason){
  w.extent=103;w.fog=.0025
  w.home=shot([119,125,148],[0,20,0])
  w.entry=shot([12,1.65,62],[0,23,-43])
  w.effectName='点燃八座烽火台'
  w.allows=(x,z)=>hypot(x,z)>60&&hypot(x,z)<70&&!Array.from({length:8},(_,i)=>i*tau/8)
    .some(a=>hypot(x-64*sin(a),z-64*cos(a))<5)
  const rimA=new T.Color(0x534c72),rimB=new T.Color(0x756c91),abyss=new T.Color(0x342f54)
  w.surface(5,112,(i,j)=>{
    const a=i*tau/112,d=[74,87,82,71,61,57][j]
    return at(0,0,a,d+sin(a*19)*1.07,[-38,-7,2,1,.03,-3][j])
  },(x,_y,z,_i,j)=>{
    if(j<2) return abyss.clone().lerp(rimA,j*.7)
    const n=.5+.3*sin(x*.12+cos(z*.11))+.2*cos(z*.17-x*.09)
    return rimA.clone().lerp(rimB,T.MathUtils.clamp(n,0,1))
  })
  for(let i=0;i<8;i++){
    const a=i*tau/8,x=64*sin(a),z=64*cos(a)
    peak(w,x,z,-2,5.25,62.96,.64,0)
    w.spiral(x,z,5.38,0,60.96,3.1)
    for(let k=0;k<9;k++){
      const y=60.96*k/8
      w.piece('disk',[x,y,z],[5.13-k*.13,.63,5.13-k*.13],night)
      w.piece('ring',[x,y+.26,z],[5.08-k*.13,1,5.08-k*.13],brass)
    }
    w.piece('disk',[x,60.76,z],[6,.4,6],w.colors[2])
    for(let k=0;k<12;k++) w.piece('leaf',at(x,z,k*tau/12,5.27,60.4),[.67,1.85,.64],brass)
    w.piece('log',[x,61.61,z],[1.22,1.22,1.22],night,[Math.PI,0,0])
    w.piece('ring',[x,62.21,z],[1.22,1.64,1.22],brass)
    w.group=w.effect
    flames(w,x,62.24,z,2.18)
    w.group=w.root
    w.solid(x,z,5)
  }
  for(let i=0;i<90;i++){
    const a=i*2.4,d=70+w.rng()*13
    peak(w,d*sin(a),d*cos(a),-8,4+w.rng()*4,9+11*w.rng(),.12)
  }
  for(let j=-4;j<=4;j++) w.box([8+j*.23,.19,53],[.23,.14+Math.abs(j)*.18,4.91-j*j*.16],w.pick(wood))
  w.lamp([8,.35,55])
  const fire={value:0}
  w.moving.push(()=>fire.value=Number(w.effect.visible))
  w.root.add(new T.Mesh(new T.CircleGeometry(63,96).rotateX(-Math.PI/2),new T.ShaderMaterial({
    uniforms:{clock:w.clock,fire},vertexShader:`varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float clock,fire;varying vec2 p;${cloud}
      void main(){float d=length(p),a=atan(p.y,p.x);
      float n=silk(p*vec2(.09,.15)+vec2(clock*.06,-clock*.09));
      float m=silk(p*vec2(.22,.28)-n*1.2+vec2(-clock*.08,clock*.05));
      float wave=sin(d*.38-clock*.85+n*5.)*.5+.5;
      vec3 c=mix(vec3(.048,.085,.22),vec3(.19,.52,.66),.22+.42*n+.18*m+.12*wave);
      float f=abs(sin(4.*a+(n-.5)*.08));float r=smoothstep(16.,60.,d);
      c+=fire*vec3(1.,.44,.16)*exp(-f*7.5)*r*(1.35+.55*m);
      float tree=sin(a*79.)+sin(a*123.)+sin(a*217.);
      c=mix(c,vec3(.06,.34,.32)+m*.04,fire*.72*smoothstep(39.,52.,d+tree*2.+n*2.));
      float shore=smoothstep(57.5,62.,d+n*2.2);
      c+=vec3(.62,.76,.92)*shore*.34+vec3(.32,.52,.66)*smoothstep(.68,.92,n*.5+m*.5)*.28;
      gl_FragColor=vec4(c,1.);}`,
  })))
}
export function mine(w:Mason){
  w.extent=48;w.fog=.007
  w.home=shot([15,23,53],[0,-4,0])
  w.entry=shot([-14,1.65,0],[18,2,0])
  w.ground=(x,z)=>Math.abs(x)<15.24&&Math.abs(z)>.84?-60.96:0
  for(const s of [-1,1]){
    peak(w,s*26,0,-61,13,60.78,.92,0)
    for(let j=0;j<54;j++){
      const a=j*2.4,d=5+w.rng()*5.8
      const x=s*(26+sin(a)*d),z=cos(a)*d
      if(Math.abs(z)<2.6||s>0&&x<26&&z>0) continue
      w.piece('stone',[x,.09,z],[1.63,.46+w.rng(),1.19],w.pick(w.colors))
      if(j%3===1) w.piece('leaf',[x,1.18,z],[.37,1.58,.38],0xad6bcc,[.31,a,.39],'light')
    }
    for(let j=0;j<9;j++) peak(w,s*(20+j*1.41),-6.8,-43,3.3,49+w.rng()*5,.51,-.29)
    for(let i=0;i<21;i++){
      const a=i*2.4,d=7+w.rng()*4,x=s*(26+d*sin(a)),z=d*cos(a)
      if(z>4||Math.abs(z)<3&&Math.abs(x)<26) continue
      peak(w,x,z,-54,2+w.rng()*4,58+w.rng()*9,.07,.07)
    }
    for(let i=0;i<90;i++){
      const z=(w.rng()-.5)*19,y=-w.rng()*59-1,x=s*(15+w.rng()*2)
      w.piece('leaf',[x,y,z],[.45,.97+w.rng()*2.2,.52],w.pick([0xa661e9,0x652deb,0x9c28ba]),[.18,i,s*.81],'light')
    }
  }
  for(let i=0;i<90;i++) w.box([-15.07+i*30.48/90,-.11,0],[.321,.22,1.524],w.pick(wood))
  for(const s of [-1,1]) for(let i=0;i<16;i++){
    const x=-15.24+i*1.905,z=.75*s
    for(const y of [-1.81,-.23,.92]) w.beam([x,y,z],[x+1.905,y,z],.13,bark)
    w.beam([x,-1.81,z],[x,.99,z],.13,oak)
    w.beam([x,-1.81,z],[x+1.905,-.23,z],.13,brass)
    w.beam([x+1.905,-1.81,z],[x,-.23,z],.12,oak)
    if(i%4===0) w.lamp([x,1,z],1.24)
  }
  for(let i=0;i<11;i++){
    const a=i*Math.PI/10
    w.piece('stone',[-21,4.41*sin(a),3.81*cos(a)],[2.26,1.42,1.36],w.pick(w.colors))
    w.piece('leaf',[25+cos(i)*3,6,sin(i)*4],[.68,1+w.rng()*3,.64],ice)
    w.piece('stone',[25+cos(i)*3,8.39,sin(i)*4],[4.51,2.81,3.42],w.pick(w.colors))
  }
  for(const z of [-5.7,5.7]) peak(w,28,z,-17,4.16,26,.61,-.34)
  for(let j=0;j<13;j++){
    const x=-21-j*.79
    w.box([x,3.46,0],[.79,.56,4.48],w.pick(w.colors))
    for(const s of [-1,1]) w.piece('stone',[x,1.21,s*1.78],[1.04,2.53,1.14],w.pick(w.colors))
    if(j%3===1){
      for(const s of [-1,1]) w.beam([x,0,s*.76],[x,2.52,s*.58],.13,oak,true)
      w.box([x,2.45,0],[.23,.24,1.96],oak)
      w.lamp([x,1.75,0],.91)
    }
  }
  w.willow(-21,6,0,8,true)
  needle(w,-30,-6,6,true)
  for(let i=0;i<5;i++) peak(w,-30+i*1.69,-6,-.2,1.57,10-Math.abs(i-2)*1.52,.21,-.77)
  for(let i=0;i<4;i++) w.piece('stone',[-18+i*.88,1,-3],[.43,1.31,.49],0x988794)
  const p=(x:number,y:number,z:number):Point=>[23+x,y,z]
  w.piece('round',p(0,1.21,0),[1.25,.58,.54],milk)
  for(const x of [-.76,.76]) for(const z of [-.31,.31]) w.beam(p(x,1.26,z),p(x,.02,z),.124,bark,true)
  w.path([p(-.89,1.24,0),p(-1.38,2.05,0),p(-1.95,1.91,0)],.36,oak,.81)
  w.piece('round',p(-1.68,2.04,0),[.5,.37,.34],oak)
  w.piece('round',p(-2.02,1.88,0),[.26,.23,.29],milk)
  w.piece('disk',p(-1.72,2.11,0),[.39,.22,.39],night,[0,0,.18])
  for(const s of [-1,1]){
    w.piece('leaf',p(-1.49,2.43,s*.16),[.12,.24,.098],oak,[s*.26,0,.26])
    w.piece('round',p(-2.19,1.89,s*.13),[.051,.046,.059],bark)
    w.piece('ring',p(.52*s,1.24,0),[.68,.85,.61],brass,[0,0,1.57])
  }
  w.path([p(1.04,1.47,0),p(1.39,1.32,0),p(1.64,.66,.03),p(1.49,.26,.21)],.156,bark,.87)
  for(let j=0;j<12;j++) w.piece('stone',p(cos(j),1.33+.23*sin(j*4),.47*sin(j)),[.19,.18,.13],bark)
  w.box(p(0,1.81,0),[1.74,.18,1.54],bark)
  for(let j=0;j<24;j++){
    const a=j*tau/24
    if(j<2||j>22) continue
    w.box(at(23,0,a,.69,2.38),[.18,1,.11],w.pick(wood),a)
    if(j%6===0){
      w.box(at(23,0,a,.76,2.39),[.34,.46,.086],gold,a,'light')
      w.box(at(23,0,a,.82,2.39),[.043,.49,.047],bark,a)
      w.box(at(23,0,a,.82,2.43),[.37,.048,.047],bark,a)
    }
  }
  for(const h of [1.94,2.84]) w.piece('ring',p(0,h,0),[.76,.58,.76],brass)
  w.spire(23,0,2.86,1.13,1.47,.37,[0x27828a,0x2d657f,0x44a799])
  for(const s of [-1,1]) w.beam(p(.22*s,.16,.97),p(.22*s,1.89,.76),.022,bark,true)
  for(let i=0;i<10;i++) w.box(p(0,.21+.17*i,.96-.021*i),[.49,.054,.056],brass)
  w.lamp(p(.39,2.19,.68),.51)
  for(const i of [-1,0,1]) w.piece('leaf',p(i*.16,1.99,.28),[.08,.12,.08],i===0?ice:red,undefined,'light')
  for(let i=0;i<20;i++) w.mushroom(21+w.rng()*5,0,-3-w.rng()*2,.52+w.rng(),w.pick([red,gold,ice]))
  w.allows=(x,z)=>Math.abs(x)<15.24?Math.abs(z)<.62:hypot(Math.abs(x)-26,z)<11.5
}
