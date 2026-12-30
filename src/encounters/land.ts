import * as T from 'three'
import { Mason } from '../masonry'
import { at,bark,brass,cos,milk,sin,tau,type Point } from '../hither/craft'
import { cloud } from '../world/sky'

type Field=(x:number,z:number)=>number
export type Landscape={
  region:'fen'|'wood'|'rock'|'cave'|'stars'
  bank?:Field
  relief?:Field
  road?:Field
  clear?:Field
  foliage?:number[]
}
const palette={
  fen:[0x467065,0x84a34c,0x80b74a,0x26a990],
  wood:[0x2d8053,0x94bd50,0xbad544,0x479b69],
  rock:[0x696186,0x9994ac,0xa981ad,0x64b3ce],
  cave:[0x322742,0x66507a,0x8c49b7,0x3ac7d2],
  stars:[0x2d215b,0x63439f,0xdd449a,0x3a93da],
}
const clamp=(x:number)=>Math.min(1,Math.max(0,x))
export function water(w:Mason,X:number,Z:number){
  const surface=new T.Mesh(new T.PlaneGeometry(X*2,Z*2).rotateX(-Math.PI/2),new T.ShaderMaterial({
    uniforms:{clock:w.clock},vertexShader:`varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float clock;varying vec2 p;${cloud}
      void main(){
        vec2 q=p*vec2(.26,.48);float t=clock*.16;
        float f=silk(q*.85+vec2(t*.35,-t*.22)),v=silk(q*1.85-f*1.1+vec2(-t*.32,t*.28));
        vec3 c=mix(vec3(.04,.20,.30),vec3(.14,.64,.62),smoothstep(.15,.85,f*.62+v*.38));
        float caustic=smoothstep(.62,.92,f*.5+v*.5);
        c+=vec3(.34,.72,.68)*caustic*.34;
        vec2 uv=p*.34,cell=floor(uv);
        float r=fract(sin(dot(cell,vec2(42.,17.)))*4373.+t*.8);
        float d=length(fract(uv)-.5);
        c+=vec3(.48,.86,.84)*(1.-r)*smoothstep(.92,1.,cos((d-.45*r)*12.))*smoothstep(.76,.92,f+.28*v)*.45;
        gl_FragColor=vec4(c,1.);
      }`,
  }))
  surface.name='water'
  w.root.add(surface)
}

export function landscape(w:Mason,options:Landscape){
  const {region,relief,bank,road,clear}=options
  const wood=region==='wood',fen=region==='fen',rock=region==='rock'
  const X=w.columns*.762,Z=12.192,n=w.columns*5,m=80
  const colors=palette[region]
  const ground=w.ground=(x,z)=>{
    const grit=.058*sin(x*2+z*.7)*cos(z*2.1-x)+.035*sin(z*4.1+x)
    const coast=bank?Math.min(.21,Math.max(-1.42,bank(x,z)*.49)):.21
    return coast+grit+(relief?.(x,z)??0)
  }
  const geo=new T.PlaneGeometry(X*2,Z*2,n,m).rotateX(-Math.PI/2)
  const p=geo.getAttribute('position'),rgb=[]
  const dark=new T.Color(colors[0]),light=new T.Color(colors[1])
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),y=ground(x,z)
    p.setY(i,y)
    const fleck=.21*sin(x*.46+sin(1.46*z))+.18*cos(z*.84+x*.28)+.18*sin(z*.49-x)+.19*w.rng()
    const tint=dark.clone().lerp(light,clamp(.42+fleck))
    if(region==='cave') tint.lerp(new T.Color(0xbb8163),clamp(1.21-y*1.7)*.76)
    if(bank) tint.lerp(new T.Color(rock?0x544566:0xa1865b),clamp(.92-bank(x,z)*1.46))
    if(road) tint.lerp(new T.Color(rock?0x463958:0xae764b),clamp(1.37-road(x,z)+fleck))
    tint.multiplyScalar(.9+w.rng()*.2)
    rgb.push(...tint.toArray())
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.computeVertexNormals()
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.88,metalness:.02})
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 groundUV;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ngroundUV=position.xz;')
    shader.fragmentShader=`varying vec2 groundUV;\n${cloud}\n`+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float grit=silk(groundUV*4.2)+.36*silk(groundUV*18.);
      diffuseColor.rgb*=.64+.48*grit+.18*smoothstep(.83,.98,grit);`)
  }
  const land=new T.Mesh(geo,mat)
  land.receiveShadow=true
  w.root.add(land)
  if(bank) water(w,X,Z)
  const depth=relief?-8:-2.76
  w.profile(6,2*(n+m),(i,j)=>{
    const k=i%(n+m),s=i<n+m?1:-1
    const x=s*(k<n?X*(2*k/n-1):X),z=s*(k<n?-Z:Z*(2*(k-n)/m-1))
    const r=[1,1,1.004,1.004,1,.974,0][j]
    return [x*r,[Math.max(ground(x,z),bank?0:depth),depth+.82,depth+.68,depth+.53,depth+.12,depth,depth][j],z*r]
  },(_,j)=>[rock?0x514267:0x513342,0x2a384c,brass,0x20364b,brass,0x251f39][j])
  const allow=w.allows.bind(w)
  w.allows=(x,z)=>Math.abs(x)<X-.14&&Math.abs(z)<Z-.14&&allow(x,z)&&w.height(x,z)>-1.6
  w.heights=(_,x,z)=>Math.max(bank?0:-8,w.height(x,z))
  const flowers=options.foliage??[0xf88798,0xf5c241,0x96cdef,0xffedac]
  for(let i=0;i<w.columns*(wood?75:fen?61:38);i++){
    const x=(w.rng()-.5)*(2*X-.62),z=(w.rng()-.5)*(2*Z-.62),y=ground(x,z)
    if((road?.(x,z)??2)<1||(clear?.(x,z)??2)<1||y<-1.5) continue
    if(bank&&y<.03){
      if(rock||i%4||y<-.98) continue
      const r=.16+w.rng()*.39
      w.piece('disk',[x,.019,z],[r,.042,r*.88],w.pick(colors))
      if(i%12===0) flower(w,x,.08,z,.32,0xff89bd)
      continue
    }
    const a=i*2.4,s=.11+w.rng()**2*.47
    if(i%3===0||(!wood&&!fen)){
      w.piece('stone',[x,y,z],[s*1.23,s*.46,s*.83],w.pick(rock?w.colors:colors),[.12,a,.14])
      if(i%4) continue
    }
    for(let k=0;k<4;k++){
      const b=a+k*1.57
      w.piece('leaf',at(x,z,b,s*.44,y+s*.5),[s*.24,s*.84,s*.103],w.pick(colors),[.43+.66*w.rng(),b,.14],'grass')
    }
    if(i%8===1) flower(w,x,y+.25,z,s,w.pick(flowers))
    if(wood&&i%23===2) w.mushroom(x,y,z,.56+w.rng(),w.pick(flowers))
  }
}
export function flower(w:Mason,x:number,y:number,z:number,s:number,tint:number){
  for(let j=0;j<6;j++) w.piece('leaf',at(x,z,j*1.047,s*.36,y+s*.22),[s*.24,s*.5,s*.14],tint,[1.12,j*1.047,0])
  w.piece('round',[x,y+.19*s,z],[.22*s,.2*s,.22*s],milk,undefined,'light')
}
export function tree(w:Mason,x:number,z:number,h:number,colors:number[]){
  const y=w.ground(x,z),phase=w.rng()*tau
  const p=(a:number,r:number,t:number):Point=>at(x+.07*h*sin(phase+5*t)*Math.min(1,4*t),z,phase+a,h*r,y+t*h)
  w.solid(x,z,.081*h)
  w.profile(12,18,(i,j)=>p(i*tau/18,(.085+.014*cos(7*i)+.057*Math.exp(-j))*(1-j*.067),j*.079-.034),
    i=>[0x50303b,0x6b3942,0x864b3f][i%3])
  for(let i=0;i<8;i++){
    const a=i*2.4,t=.54+w.rng()*.38,d=.21+.16*w.rng()
    w.path([p(a,.03,.21),p(a,.14,.059),p(a-.18,.29,-.057)],h*.052,bark,.64)
    const [u,b,v]=p(a,d,t)
    w.path([p(a,0,t*.53),p(a+.25,d*.52,t-.19),p(a,d,t),p(a+.14,d*1.12,t+.11)],h*.04,bark,.69)
    const color=w.pick(colors),r=h*(.13+.095*w.rng())
    w.profile(6,15,(k,j)=>{
      const angle=k*tau/15+.19*j
      return at(u,v,angle,r*sin(j*.524)*(1+.14*cos(5*angle)),b+r*(j-3)*.193+.13*sin(k*3+j))
    },(_,j)=>j<2?colors[0]:color)
    for(let j=0;j<17;j++) w.piece('leaf',at(u,v,j*2.4,r*.88,b+.23*r*sin(j)),[r*.21,r*.36,r*.16],j%3?color:w.pick(colors),[.96,j*2.4,.63],'grass')
  }
}
export function rim(w:Mason,colors:number[],count=15,clear?:Field){
  for(let i=0;i<count;i++){
    const a=.98+(tau-1.96)*(i+.4)/count
    const x=sin(a)*(12.2+w.rng()*1.6),z=cos(a)*(9.4+w.rng()*1.42)
    if(w.ground(x,z)>.02&&(clear?.(x,z)??2)>1) tree(w,x,z,(z>1?4:7)+w.rng()*5,colors)
  }
}
export const summer=[0x235347,0x41874b,0x94b638,0x68ad54,0x2b926b]
export const autumn=[0x793444,0xbd4544,0xe77929,0xdb942a,0xf5c343]
export function crystals(w:Mason,x:number,z:number,y:number,h:number,c:number){
  for(let j=0;j<7;j++){
    const a=j*2.4,r=w.rng()*.42*h,s=h*(.25+w.rng()*.75)
    w.piece('leaf',at(x,z,a,r,y+s*.42),[s*.24,s*.81,s*.29],c,[r/h,a,.17],j%3?'paint':'light')
  }
}
export function stump(w:Mason,x:number,z:number,r:number,h:number,walkable=false){
  const y=w.ground(x,z)
  const edge=(i:number)=>r*(1+.08*sin(i*2.15))
  w.profile(5,30,(i,j)=>at(x,z,i*tau/30,edge(i)*[1.44,1,.91,.76,.32,0][j],
    y+[-.23,h*.49,h,h,h,h][j]),(i,j)=>j<2?[0x5e3341,0x914c36,bark][i%3]:j===2?bark:0xc58047)
  for(let i=0;i<9;i++){
    const a=i*tau/9
    w.path([at(x,z,a,.68*r,y+h*.8),at(x,z,a+.16,r*1.33,y+.14),at(x,z,a,r*2,y-.13)],.22*r,bark,.64)
    if(i<4) w.piece('ring',[x,y+h,z],[r*(.17+i*.15),.25,r*(.15+i*.16)],0x8a4734)
  }
  if(!walkable) w.solid(x,z,r)
}
