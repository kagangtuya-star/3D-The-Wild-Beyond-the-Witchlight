import * as T from 'three'
import { display } from './diorama'
import { Mason } from './masonry'
import { at,bark,brass,cos,hypot,milk,oak,shot,sin,tau,wood,type Point } from './hither/craft'
import { cloud } from './world/sky'
import { peak,storm } from './yon/ridge'
import { places } from './atlas'
import { random } from './scene'
import { fen,ride } from './encounters/fen'
import { grove } from './encounters/wood'
import { caverns } from './encounters/caves'
import { ridge } from './encounters/highlands'
import { sunbeams } from './thither/forest'

const X=15.24,Z=12.192
const greens=[0x538c54,0x89ad3d,0x37846a,0x6fb452,0x3dae95]
const cap=[0xf35654,0xc32d53,0xeb7b32,0xac4caa,0xfdac36]
const walkX=(z:number)=>8+1.86*sin(z*.31)
const walkZ=(x:number)=>-2.6-.08*x
const edge=(z:number)=>4.8+.41*cos(z*.53)

function terrain(w:Mason,id:string){
  const ravine=id==='chasm',forest=id==='mushrooms',camp=id==='camp'
  const shore=(x:number,z:number)=>camp?9.77-hypot(x*.84+.24*z,z):
    forest?Math.abs(z+.29*x+sin(x*.4))-3.69:Math.abs(x+.58*z+1.73*sin(.48*z))-3.1-2.1*Math.exp(-((z+4)**2)/6)
  const ground=w.ground=(x,z)=>{
    const n=.13*sin(z*1.46+x)+.086*cos(x*.86-z*1.8)
    if(ravine) return Math.abs(x+1.67)<edge(z)?-13+n:.12+n
    return Math.max(-2,Math.min(.21,shore(x,z)*.61)+n*(camp&&hypot(x,z)<5?.27:.82))
  }
  const geo=new T.PlaneGeometry(X*2,Z*2,96,76).rotateX(-Math.PI/2)
  const p=geo.getAttribute('position'),rgb=[]
  const baseCol=new T.Color(ravine?0x665e82:forest?0x457548:0x5d8d44)
  const lightCol=new T.Color(ravine?0x8a82a3:forest?0x6e9c46:0x89ab46)
  const bankCol=new T.Color(0x97775b),campCol=new T.Color(0xbc884d)
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),d=shore(x,z)
    p.setY(i,ground(x,z))
    const n=T.MathUtils.clamp(.46+.24*sin(x*.48+cos(z*.42))+.18*cos(z*.57-x*.34)+.12*sin(x*1.1+z*.9),0,1)
    const c=baseCol.clone().lerp(lightCol,n)
    if(!ravine) c.lerp(bankCol,T.MathUtils.clamp(1-d*.95,0,1)*.82)
    if(camp) c.lerp(campCol,T.MathUtils.clamp(1-hypot(x-1.4,z)/4.8,0,1)*.85)
    rgb.push(c.r,c.g,c.b)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.computeVertexNormals()
  const groundMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.88,metalness:.02})
  groundMat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 groundUV;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ngroundUV=position.xz;')
    shader.fragmentShader=`varying vec2 groundUV;\n${cloud}\n`+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float grit=silk(groundUV*3.6)+.32*silk(groundUV*14.);
      diffuseColor.rgb*=.72+.38*grit+.12*smoothstep(.82,.98,grit);`)
  }
  const land=new T.Mesh(geo,groundMat)
  land.receiveShadow=true
  w.root.add(land)
  const bottom=ravine?-14:-3.1
  w.profile(5,344,(i,j)=>{
    const k=i%172,a=k<96?k*(2*X/96)-X:X,b=k<96?-Z:(k-96)*(2*Z/76)-Z
    const x=i<172?a:-a,z=i<172?b:-b,r=[1,1,1,.993,.969,0][j]
    return [x*r,[Math.max(ground(x,z),ravine?-13:0),bottom+.61,bottom+.5,bottom+.13,bottom,bottom][j],z*r]
  },(_,j)=>[ravine?0x484064:0x48303a,brass,0x184354,brass,0x352d45][j])
  if(!ravine){
    const water=new T.Mesh(new T.PlaneGeometry(X*2,Z*2).rotateX(-Math.PI/2),new T.ShaderMaterial({
      uniforms:{clock:w.clock},vertexShader:`varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`uniform float clock;varying vec2 p;${cloud}
        void main(){vec2 q=p*vec2(.32,.52);float t=clock*.14;
        float f=silk(q+vec2(t,-t*.7));
        float v=silk(q*2.1-f*1.1+vec2(-t*.8,t*.6));
        vec3 c=mix(vec3(.042,.20,.29),vec3(.14,.62,.62),smoothstep(.18,.84,f*.65+v*.35));
        float caustic=smoothstep(.64,.93,f*.5+v*.5);
        c+=vec3(.34,.68,.66)*caustic*.34;
        c+=vec3(.65,.88,.84)*smoothstep(.82,.97,v*f+.22)*.24;
        gl_FragColor=vec4(c,1.);}`,
    }))
    water.name='water'
    w.root.add(water)
  }
  for(let i=0;i<1150;i++){
    const x=(w.rng()-.5)*29.8,z=(w.rng()-.5)*23.71,y=ground(x,z)
    if(ravine&&(y<0||Math.abs(z-walkZ(x))<1.37)||camp&&hypot(x-1,z)<5||forest&&Math.abs(x-walkX(z))<1) continue
    if(y<0){
      if(ravine||i%4||shore(x,z)<-2.74) continue
      const r=.16+w.rng()*.42
      w.piece('disk',[x,.036,z],[r,.05,r*.85],w.pick(greens))
      if(i%12===0){
        for(let j=0;j<9;j++) w.piece('leaf',at(x,z,j*.698,.13,.18),[.071,.19,.067],j%2?0xff8fc6:milk,[1,j*.698,0])
        w.piece('round',[x,.26,z],[.083,.089,.083],0xffbb42,undefined,'light')
      }
      continue
    }
    if(i%3===0) w.piece('stone',[x,y,z],[.63,.21+w.rng()*.38,.49],w.pick(ravine?w.colors:greens))
    if(ravine&&i%4) continue
    const s=.18+w.rng()**2*.6
    for(let j=0;j<7;j++) w.piece('leaf',at(x,z,j*.897,s*.48,y+s*.53),[s*.17,s*.89,s*.081],
      w.pick(ravine?[0xd1859b,0xa784c8,0x58acc8]:greens),[.41+w.rng()*.64,j*.897,.09],'grass')
    if(i%9===1) w.piece('leaf',[x,y+s*1.45,z],[.11,.19,.11],w.pick(cap),undefined,'light')
    if(forest&&i%6===0) w.mushroom(x,y,z,.74+w.rng()*2.16,w.pick(cap))
  }
  const allows=w.allows.bind(w)
  w.allows=(x,z)=>Math.abs(x)<X-.16&&Math.abs(z)<Z-.16&&allows(x,z)&&
    (!ravine||ground(x,z)>-1||Math.abs(z-walkZ(x))<.64)
  w.heights=(_,x,z)=>ravine&&Math.abs(z-walkZ(x))<.75?Math.max(ground(x,z),sag((x+7.36)/11.67)):
    forest&&Math.abs(x-walkX(z))<.93?deck(z):Math.max(0,ground(x,z))
}

function campfire(w:Mason,permanent=false){
  if(!permanent){
    w.entry=shot([1.04,1.65,5.72],[1.4,.93,0])
    w.effectName='夜宿与篝火'
  }
  for(let j=0;j<3;j++){
    const a=j*tau/3+Math.PI
    w.beam(at(1.4,0,a-.62,2.58,.47),at(1.4,0,a+.62,2.58,.47),.3,bark,true)
    for(const s of [-1,1]){
      const p=at(1.4,0,a+s*.62,2.58,.47)
      w.beam(p,at(1.4,0,a+s*.635,2.61,.47),.219,0xc28a51,true)
      w.beam(at(1.4,0,a+s*.635,2.61,.47),at(1.4,0,a+s*.65,2.63,.47),.113,oak,true)
    }
    for(let k=0;k<4;k++) w.beam(at(1.4,0,a,.51,.26),at(1.4,0,a+.89,.53,.41+k*.047),.14,oak,true)
  }
  for(let j=0;j<13;j++) w.piece('stone',at(1.4,0,j*tau/13,.8,.31),[.26,.21,.22],w.pick(w.colors))
  for(const s of [-1,1]){
    w.piece('disk',[.23,.36,s*.43],[.32,.36,.32],bark)
    w.piece('ring',[.23,.55,s*.43],[.31,.58,.31],brass)
  }
  const light=new T.PointLight(0xff7725,26,12,1.5)
  light.position.set(1.4,1.48,0)
  const fire=permanent?w.root:w.effect
  fire.add(light)
  const flame=w.layer(fire)
  flame.position.set(1.4,.42,0)
  for(let i=0;i<32;i++){
    const a=i*2.4,r=w.rng()*.43
    w.piece('leaf',at(0,0,a,r,.55-r*.62),[.2,1.16-r*1.47,.14],i%3?0xff5614:0xffcd38,[.24,a,.17],'light')
  }
  w.moving.push(t=>{flame.scale.y=.96+.14*sin(9*t)+.11*cos(14*t);light.intensity=32*flame.scale.y})
  w.group=w.root
}
const deck=(z:number)=>3.74-.024*z+.24*sin(z*.48)
const sag=(t:number)=>.31-.95*sin(Math.PI*T.MathUtils.clamp(t,0,1))
function crossing(w:Mason,ravine:boolean){
  const n=ravine?36:72
  const pt=(i:number,s=0,h=0):Point=>{
    const t=i/n,x=t*11.67-7.36,z=Z*(2*t-1)
    return ravine?[x,sag(t)+h,walkZ(x)+s]:[walkX(z)+s,deck(z)+h,z]
  }
  for(let i=0;i<n;i++){
    w.box(pt(i+.5,0,-.082),ravine?[.3,.16,1.61+w.rng()*.19]:[1.75+w.rng()*.19,.16,.325],w.pick(wood),ravine?.08:.43*cos(pt(i)[2]*.31))
    for(const s of [-.74,.74]){
      w.beam(pt(i,s,-.19),pt(i+1,s,-.19),.081,bark,true)
      w.beam(pt(i,s,1),pt(i+1,s,1),.041,brass,true)
      if(i%6===0){
        w.beam(pt(i,s,-.27),pt(i,s,1.12),.089,bark,true)
        if(i%12===0) w.lamp(pt(i,s,1.11),.91)
      }
    }
  }
  if(!ravine){
    w.entry=shot([walkX(3.5),1.65,3.5],[6.44,1.36,-3])
    for(const [x,z,r,h] of [[7.21,-9,3.6,3.84],[5.94,-3,3.24,3.49],[9.64,3.57,3.16,3.2],[8.5,10,3.17,2.82],
      [-.31,-7.72,3.37,5.51],[-10,-5.6,3.07,4.52],[-5,8.37,2.68,3.4],[-12,8,2.22,5.4],[13,-6,2.31,5.14]]){
      const c=w.pick(cap)
      w.path([[x,-.26,z],[x+.39,h*.37,z-.24],[x-.24,h*.67,z],[x,h-.23,z]],.66,0xffcf99,.8)
      if(x>4&&x<12){
        const top=deck(z)-.16
        for(const s of [-1,1]) w.beam([walkX(z)+s*.58,h-.89,z],[walkX(z)+s*.58,top,z],.126,bark,true)
      }
      w.profile(6,36,(i,j)=>at(x,z,i*tau/36,r*[0,.64,1,.96,.72,.34,0][j],h+r*[-.26,-.14,-.13,-.09,-.019,.045,.06][j]+.061*sin(i*.87)),
        (i,j)=>j<2?i%2?milk:0xe39971:c)
      for(let i=0;i<28;i++){
        const d=r*(.38+.54*w.rng())
        w.piece('round',at(x,z,i*2.4,d,h+.093*r-.19*d*d/r),[.19,.072,.19],milk)
        w.piece('leaf',at(x,z,i*2.4,r*.97,h-r*.15),[.057,.087,.067],0xff8782,undefined,'light')
      }
    }
    return
  }
  w.entry=shot([-9.18,1.65,walkZ(-9.18)],[5,1.32,-3])
  for(const s of [-1,1]){
    for(let i=0;i<18;i++){
      const z=-11+i*1.32,x=-1.67+s*(edge(z)+.41)
      peak(w,x,z,-13,1.26,13,.76,0)
      if(i%3===0) for(let j=0;j<6;j++)
        w.piece('leaf',[x-s*.82,-2-w.rng()*7,z+sin(j)],[.23,.52+w.rng(),.26],j%2?0x8a76fa:0x58adc6,[.38,i,.56],'light')
    }
    for(let j=0;j<8;j++) peak(w,s*(8+w.rng()*5),-10+w.rng()*3,-.41,2.26,3+w.rng()*5,.13,s*.58)
    w.willow(10*s,5*s,0,6.8,true)
  }
  w.willow(5,.3,.09,5.8,true)
}

function fireflies(w:Mason,scene:T.Scene){
  const geo=new T.BufferGeometry(),p=[]
  for(let i=0;i<740;i++) p.push(w.rng()*30-15,.26+w.rng()**2*6,w.rng()*24-12)
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  scene.add(new T.Points(geo,new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{clock:w.clock},
    vertexShader:`uniform float clock;varying float k;void main(){
      k=.51+.48*sin(position.z*8.+clock*1.59);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position+vec3(sin(clock+position.y),k,0.),1.);
      gl_PointSize=projectionMatrix[3][3]>0.?4.:clamp(205./gl_Position.w,2.,27.);}`,
    fragmentShader:`varying float k;void main(){vec2 q=abs(gl_PointCoord-.5);
      gl_FragColor=vec4(.97,.83,.29,k*pow(1.-smoothstep(.0,.5,length(q)),2.));}`,
  })))
}
function glimmer(scene:T.Scene,w:Mason,cave=false){
  const sun=new T.DirectionalLight(cave?0xd8c4ff:0xffecac,cave?1.55:2.45)
  sun.position.set(-17,26,16);sun.castShadow=true
  sun.shadow.mapSize.set(2048,2048)
  Object.assign(sun.shadow.camera,{left:-23,right:23,top:23,bottom:-23,near:1,far:82})
  sun.shadow.normalBias=.035
  sun.shadow.camera.updateProjectionMatrix()
  const sky=new T.HemisphereLight(cave?0xa592d6:0xffefdf,cave?0x463260:0xbc93ce,cave?1.35:1.65)
  const rim=new T.DirectionalLight(cave?0x9f7aff:0x71eafa,cave?1.2:1.39)
  rim.position.set(12,9,-16)
  const fog=scene.fog=new T.FogExp2(cave?0x261d3b:0x82b8b3,.014)
  const night={value:cave?1:0}
  const dome=new T.Mesh(new T.SphereGeometry(255,32,16),new T.ShaderMaterial({
    uniforms:{clock:w.clock,night},side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 p;uniform float clock,night;${cloud}
      void main(){vec3 d=normalize(p);float f=silk(d.xz*3./(.39+abs(d.y))+clock*.011);
      vec3 day=mix(vec3(.073,.22,.34),vec3(.71,.94,.78),f+.24*exp(-abs(d.y)*4.));
      gl_FragColor=vec4(mix(day,vec3(.06,.054,.21)+vec3(.26,.34,.56)*f*f,night),1.);}`,
  }))
  scene.add(dome,sun,sky,rim)
  fireflies(w,scene)
  return (camera:T.Camera,_cut:number,density:number)=>{
    const on=cave||w.effect.visible||w.columns===10
    night.value=Number(on)
    dome.position.copy(camera.position)
    if(!cave){
      sun.intensity=on?.39:2.45;sky.intensity=on?.68:1.65;rim.intensity=on?.96:1.39
      sky.color.set(on?0x849bff:0xffefdf);sun.color.set(on?0x8694e8:0xffecac)
      fog.color.set(on?0x4c448a:0x82b8b3)
    }
    fog.density=density*Math.min(1,27/Math.max(camera.position.length(),1))
  }
}
export function create(renderer:T.WebGLRenderer,id:string,site=id){
  const w=new Mason(new T.Group()),scene=new T.Scene()
  w.group=w.root;w.extent=24;w.encounter=true;w.fog=.012
  w.effectOn=site.endsWith('-night')
  const ravine=id==='chasm',forest=id==='mushrooms'
  w.home=ravine?shot([14,35,41],[0,-3,0]):shot([13,30,36],[0,1,0])
  w.entry=shot([-2,1.65,5],[1,1,-3])
  if(!['river','chasm','mushrooms','camp'].includes(id)){
    const {chapter,sheet}=places.find(p=>p.id===id)!
    w.rng=random(27431+Number(sheet!.replace('-',''))*8191)
    w.home=shot([8,19,24],[0,1,0])
    w.entry=shot([0,1.65,6],[0,1,0])
    if(chapter===1) ride(w)
    else if(chapter===2) fen(w,id)
    else if(id==='warren'||id==='tunnels'){
      const ceiling=caverns(w,id==='tunnels')
      const light=glimmer(scene,w,true)
      return display(renderer,id,w,scene,(camera,cut,fog)=>{
        const inside=camera.position.y<(id==='tunnels'?2.65:3.32)
        if(inside!==ceiling.visible) renderer.shadowMap.needsUpdate=true
        ceiling.visible=inside
        light(camera,cut,fog)
      })
    }
    else if(chapter===3){
      grove(w,id)
      if(id==='grove-camp'||id==='butter'||id==='music') campfire(w,id!=='grove-camp')
      if(id!=='meenlock'){
        const beams=sunbeams(scene,w,22)
        w.moving.push(()=>beams.visible=!w.effect.visible)
      }
    }
    else if(chapter===4){
      ridge(w,id)
      if(id==='ridge-camp') campfire(w)
      else return display(renderer,id,w,scene,storm(scene,w),true)
    }else throw Error(`Missing encounter ${id}`)
    return display(renderer,id,w,scene,glimmer(scene,w))
  }
  terrain(w,id)
  if(ravine||forest) crossing(w,ravine)
  if(id==='camp') campfire(w)
  if(!ravine){
    for(const [x,z,h] of [[-13,-8,10],[12,-9,11],[-13,6,6],[13,5,8],[-5,-10,7],[-11,-3,8],[4,-10,9]]){
      if(forest&&x>0) continue
      w.willow(x,z,Math.max(0,w.ground(x,z)),h,id==='river'&&x===-11)
    }
    if(id==='river') for(const [x,z] of [[-8,-2],[5,4],[-4,6],[10,1],[-2,-6]]){
      w.willow(x,z,-.45,4.23,true)
      for(let i=0;i<6;i++) w.piece('leaf',at(x,z,i*2.4,.8,.47+w.rng()*.71),[.087,.21,.081],0x77ffaa,undefined,'light')
    }
  }
  return display(renderer,id,w,scene,ravine?storm(scene,w):glimmer(scene,w),ravine)
}
