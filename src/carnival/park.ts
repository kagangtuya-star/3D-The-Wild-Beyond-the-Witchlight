import * as T from 'three'
import { Workshop, bark, brass, milk, tau } from '../cottage/workshop'
import { random, type Point } from '../scene'
import { cloud } from '../world/sky'
import { Fabric, bulb, gold, lights, paints, polar } from './fabric'

type Pair=[number,number]
const spline=(pts:Pair[],loop=false)=>new T.CatmullRomCurve3(pts.map(([x,z])=>new T.Vector3(x,0,z)),loop)
export const bridge=(x:number,z:number)=>Math.abs(z-5)<=2.35?Math.max(0,3.48*(1-((x-50.7)/8.4)**2)):0
// Clockwise river centreline. Local X/Z in metres, north is -Z.
export const river=spline([[-114,7],[-97,-17],[-103,-55],[-79,-78],[-38,-84],[-47,-103],
  [-33,-120],[6,-124],[33,-144],[71,-143],[98,-126],[126,-111],[126,-68],[106,-43],
  [72,-40],[61,-18],[50,0],[52,38],[38,76],[13,99],[17,126],[-23,143],[-62,130],
  [-89,119],[-129,97],[-127,49],[-105,32]],true)
const lanes:Pair[][]=[
  [[51,5],[32,7],[5,2],[-16,-6],[-43,-15],[-69,5],[-81,36],[-60,57],[-56,97],[-26,102],[12,87],[33,52],[32,7]],
  [[-43,-15],[-54,5],[-29,22],[-5,19],[5,2],[13,-27],[35,-48],[61,-54],[84,-77],[82,-106],[44,-111],[8,-99],[-12,-77],[0,-56],[13,-27]],
  [[-56,97],[-39,78],[-16,81],[12,87]],[[-29,22],[-58,34],[-60,57]],
  [[-5,19],[13,47],[9,66],[-16,81]],[[-12,-77],[-36,-69],[-26,-48],[-16,-6]],
  [[-26,102],[-11,114]],[[35,-48],[32,-80],[44,-111]],[[13,47],[33,52]],
]
export function pond(w:Workshop,x:number,z:number,rx:number,rz:number){
  const geo=new T.CircleGeometry(1,96).rotateX(-Math.PI/2)
  const p=geo.attributes.position
  for(let j=1;j<p.count;j++){
    const a=Math.atan2(p.getX(j),p.getZ(j)),s=1+.044*Math.sin(7*a)+.036*Math.sin(11*a)
    p.setXYZ(j,p.getX(j)*rx*s,0,p.getZ(j)*rz*s)
    for(let i=0;i<4;i++){
      const u=x+p.getX(j)+w.rng()-.5,v=z+p.getZ(j)+w.rng()-.5
      w.piece('leaf',[u,.29,v],[.13,.31+w.rng()*.68,.17],w.pick([0x507549,0x7db85e,0x289782]),[.42,a,.14],'grass')
      if(i===0) w.piece('stone',[u,.055,v],[.85,.29,.86],w.pick([0x8c977b,0x608d5a,0x67536b]))
    }
  }
  const material=new T.ShaderMaterial({
    uniforms:{clock:w.clock},
    vertexShader:`varying vec3 p;void main(){p=position;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 p;uniform float clock;void main(){
      vec2 u=p.xz;
      float a=sin(6.*length(u)+clock*2.4);
      float g=sin(u.y*12.+sin(u.x*2.+clock)+a+clock)+cos(u.x*1.5+u.y*8.+clock*.7);
      vec3 c=mix(vec3(.085,.29,.56),vec3(.21,.78,.74),.5+.04*a+.3*cos(u.x*.5+sin(u.y*.59))+.08*g);
      c+=vec3(.52,.49,.37)*smoothstep(1.65,2.,g);
      gl_FragColor=vec4(c,1.);
    }`,
  })
  const mesh=new T.Mesh(geo,material)
  mesh.position.set(x,.069,z)
  w.root.add(mesh)
}
export function tree(w:Workshop,x:number,z:number,h:number,fruit=false){
  const lean=(w.rng()-.5)*h*.41
  w.path([[x,-.2,z],[x+lean,h*.33,z-.22],[x+lean*.36,h*.78,z]],h*.073,bark,.72)
  const c=w.pick(fruit?[0x739c40,0x99b647]:[0x247066,0x267657,0x228887,0x469057,0x896393])
  const tips=fruit?0xccdb4d:w.pick([0x76c171,0x8fc955,0x3cbaa2,0xf28e92])
  for(let i=0;i<6;i++){
    const a=i*2.4,r=h*(.12+w.rng()*.19)
    const p=polar(x,z,a,r,h*(.62+.061*i))
    w.beam([x+lean,h*.34,z],p,h*.035,bark,true)
    w.piece('stone',p,[h*.235,h*.183,h*.215],c,[.13,a,.26])
    const root=polar(x,z,a,h*.14,.04)
    w.beam(root,[x+lean*.4,h*.17,z],h*.049,bark,true)
    for(let k=0;k<4;k++){
      const q=polar(p[0],p[2],a+k*1.58,h*.19,p[1]+h*(w.rng()-.3)*.22)
      w.piece('leaf',q,[h*.114,h*.19,h*.093],k%2?tips:c,[.3,a+k*1.58,1.06])
      if(i%2===0) w.piece('leaf',[q[0],q[1]-.125*h,q[2]],[.06*h,.195*h,.055*h],c,[.12,k,.24])
      if(fruit) w.piece('round',[q[0],q[1]-.68,q[2]],[.18,.24,.18],k%2?gold:0xef6337)
    }
  }
}

function pool(c:CanvasRenderingContext2D,x:number,z:number,r:number){
  const fade=c.createRadialGradient(x,z,0,x,z,r)
  fade.addColorStop(0,'#ffc437ce')
  fade.addColorStop(.52,'#ff973d50')
  fade.addColorStop(1,'#ff672400')
  c.fillStyle=fade
  c.fillRect(x-r,z-r,2*r,2*r)
}

function meadow(w:Workshop,f:Fabric,shore:T.Vector2[]){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=2048
  const c=canvas.getContext('2d')!,rng=random(742)
  c.translate(1024,1024);c.scale(6.4,6.4)
  c.fillStyle='#47765d';c.fillRect(-160,-160,320,320)
  for(let i=0;i<5300;i++){
    c.fillStyle=i%2?'#94b25024':'#143a5328'
    c.beginPath();c.ellipse(rng()*320-160,rng()*320-160,rng()*8,rng()*6,i,0,tau);c.fill()
  }
  const lamps:Pair[]=[]
  for(const lane of lanes){
    const curve=spline(lane),pts=curve.getSpacedPoints(180)
    c.beginPath()
    for(const p of pts) c.lineTo(p.x,p.z)
    c.lineCap='round'
    for(const [i,color] of ['#cbab6c40','#ddae7866','#bc7750','#d39564'].entries()){
      c.lineWidth=10-i*1.65;c.strokeStyle=color;c.stroke()
    }
    let prev:Point|undefined
    for(let i=0;i<180;i+=Math.max(3,Math.round(180*15/curve.getLength()))){
      const p=pts[i],d=pts[i+1].clone().sub(p).normalize()
      const dir=i%2?1:-1
      const x=p.x+dir*d.z*4,z=p.z-dir*d.x*4
      if(Math.hypot(x-3,z+6)<9 || Math.hypot(x-37,z)<12 || Math.hypot(x+91,z-21)<15 ||
        Math.hypot(x+48,z+31)<21 || Math.hypot(x+92,z-77)<32 || Math.hypot(x-47,z+79)<11){
        prev=undefined
        continue
      }
      const top:Point=[x,5.6+rng()*1.5,z]
      w.beam([x,0,z],top,.119,bark,true)
      w.piece('log',[x,.6,z],[.27,1.2,.27],brass)
      bulb(w,[x,top[1]+.27,z],.32)
      lamps.push([x,z])
      if(prev && Math.hypot(prev[0]-x,prev[2]-z)<24){
        const aboveOrgan=Math.abs((prev[0]+x)*.5)<5&&Math.abs((prev[2]+z)*.5)<5
        if(!aboveOrgan) lights(w,f,prev,top,1.55)
      }
      prev=top
    }
    for(let j=0;j+1<pts.length;j+=2){
      const p=pts[j],d=pts[j+1].clone().sub(p).normalize(),k=(rng()>.5?1:-1)*(3.1+rng()*2.15)
      const x=p.x+k*d.z,z=p.z-k*d.x
      const flower=w.pick([...paints,milk])
      for(let k=0;k<5;k++){
        const a=k*2.4,s=.4+.45*rng(),u=x+Math.sin(a)*s,v=z+Math.cos(a)*s
        w.piece('leaf',[u,s*.35,v],[.17,s*.62,.12],k%2?0x8fb33c:0x40996b,[0,j,.69],'grass')
        w.piece('leaf',[u,s*.75,v],[.21,.19,.21],k%2?flower:milk,[.38,a,.16])
      }
    }
  }
  for(const [x,z] of lamps) pool(c,x,z,6.5)
  for(const [x,z,r] of [[47,-79,17],[-48,-31,32],[37,0,12],[-11,38,10],[-41,61,12],[-91,21,20]]) pool(c,x,z,r)
  for(let i=0;i<90000;i++){
    const gx=rng()*320-160,gz=rng()*320-160
    c.fillStyle=i%3===0?'#ffc65428':i%3===1?'#2a5a4430':'#7ab05226'
    c.fillRect(gx,gz,.22+rng()*.42,.26+rng()*.32)
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=8
  const geo=new T.ShapeGeometry(new T.Shape(shore)).rotateX(-Math.PI/2)
  const {uv,position}=geo.attributes
  for(let i=0;i<position.count;i++) uv.setXY(i,.5+position.getX(i)/320,.5-position.getZ(i)/320)
  const groundMat=new T.MeshStandardMaterial({map,roughness:.9,metalness:.02})
  groundMat.onBeforeCompile=shader=>{
    shader.vertexShader=`varying vec3 gPos;\n`+shader.vertexShader.replace('#include <worldpos_vertex>',
      `#include <worldpos_vertex>\ngPos=(modelMatrix*vec4(transformed,1.)).xyz;`)
    shader.fragmentShader=`varying vec3 gPos;\n`+shader.fragmentShader.replace('#include <color_fragment>',
      `#include <color_fragment>
      float tuft=sin(gPos.x*3.4+sin(gPos.z*2.9))*cos(gPos.z*3.2-gPos.x*2.1);
      float pebble=sin(gPos.x*11.5+gPos.z*9.3)*cos(gPos.z*12.1-gPos.x*8.7);
      diffuseColor.rgb*=.94+.055*tuft+.035*pebble;`)
  }
  const ground=new T.Mesh(geo,groundMat)
  ground.receiveShadow=true
  w.root.add(ground)
}

export function park(w:Workshop,f:Fabric,night:{value:number}){
  const shore:T.Vector2[]=[],side=new Fabric()
  const bank=(u:number,s:number,y:number):Point=>{
    const p=river.getPointAt(u),d=river.getTangentAt(u)
    return [p.x+d.z*s,y,p.z-d.x*s]
  }
  const samples=480
  for(let i=0;i<samples;i++){
    const u=i/samples
    const [x,,z]=bank(u,-3.048,0)
    shore.push(new T.Vector2(x,-z))
    const crossing=(Math.abs(z-5)<6&&x>35)||(Math.abs(x-3)<9&&z<-100)
    if(i%4===0&&!crossing){
      const p=bank(u,-3.65,0)
      w.beam(p,[p[0],1.5,p[2]],.14,bark,true)
      bulb(w,[p[0],1.8,p[2]],.28)
    }
    const q=bank(u,5.15,-.32)
    w.piece('stone',q,[2.3,1+w.rng()*1.3,2.2],w.pick([0x367462,0x5b8758,0x9cab57]))
    if(i%6===0 && Math.abs(z-5)>11&&!(Math.abs(x+10)<23&&z>119)) tree(w,q[0],q[2],5+w.rng()*9)
    const p=bank(u,-4.3,0)
    const clearance=(Math.abs(x)<17&&z<-106)||(Math.abs(x+10)<19&&z>117)
    if(i%9===0 && Math.abs(z-5)>11&&!clearance) tree(w,p[0],p[2],4+w.rng()*6)
    for(const [s,t,a,b,tint] of [[-3.048,-3.048,0,-3.4,0x91574d],[3.048,4,-3.4,0,0x835243],
      [4,6,0,-1,0x417567],[6,5,-1,-3,0x704860],[5,4,-3,-3.6,brass],[4,3,-3.6,-7,0x473553]]){
      side.patch(1,1,tint,(du,v)=>bank((i+du)/samples,s+(t-s)*v,a+(b-a)*v))
    }
  }
  side.sew(w.root)
  meadow(w,f,shore)
  const water=new T.PlaneGeometry(1,1,samples,2)
  const {position,uv}=water.attributes
  for(let i=0;i<position.count;i++) position.setXYZ(i,...bank(uv.getX(i),(uv.getY(i)-.5)*6.4,-.31))
  const mat=new T.ShaderMaterial({
    uniforms:{clock:w.clock,night},side:T.DoubleSide,
    vertexShader:`varying vec2 q;void main(){
      q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 q;uniform float clock,night;
    void main(){
      vec2 p=q*vec2(120.,1.);
      float rip=sin(p.y*63.+p.x*12.+clock*2.)*.036+cos(p.x*27.-clock+p.y*27.)*.04;
      vec3 c=mix(vec3(.095,.32,.48),vec3(.15,.71,.73),abs(2.*p.y-1.)+rip);
      c*=1.-night*.4;
      float glint=abs(fract(p.x+.5+rip*1.7)-.5);
      c+=vec3(1.,.61,.21)*exp(-glint*18.-p.y*2.7)*1.75;
      c+=.114*smoothstep(.04,.076,rip);
      gl_FragColor=vec4(c,1.);
    }`,
  })
  const stream=new T.Mesh(water,mat)
  stream.name='water'
  w.root.add(stream)
  const fogRing=new T.Mesh(new T.PlaneGeometry(540,560).rotateX(-Math.PI/2),new T.ShaderMaterial({
    uniforms:{clock:w.clock,night},transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;uniform float clock,night;${cloud}
    void main(){
      vec2 q=p*.013;
      float n=silk(q+vec2(clock*.008,-clock*.006));
      float f=silk(q*2.3-n-clock*.009);
      float r=length(p*vec2(1.06,.92));
      float inner=smoothstep(105.,148.,r+n*22.);
      float outer=1.-smoothstep(195.,265.,r-f*18.);
      float alpha=inner*outer*smoothstep(.2,.76,n*.6+f*.4)*.72;
      vec3 duskCol=mix(vec3(.38,.25,.54),vec3(.88,.58,.66),f);
      vec3 nightCol=mix(vec3(.16,.13,.35),vec3(.42,.34,.66),f);
      gl_FragColor=vec4(mix(duskCol,nightCol,night),alpha);
    }`,
  }))
  fogRing.position.set(0,-4.5,0)
  w.root.add(fogRing)
  for(let j=0;j<=30;j++){
    const x=42.3+j*.56,h=bridge(x,5)
    w.box([x,h-.04,5],[.556,.29,4.6])
    for(const z of [2.8,7.2]) if(j%5===0){
      w.beam([x,h-.14,z],[x,h+1.3,z],.14,bark,true)
      bulb(w,[x,h+1.51,z],.23)
      if(j<30){
        const end=bridge(x+2.8,z)
        for(const dy of [1,-.24]) w.beam([x,h+dy,z],[x+2.8,end+dy,z],dy>0?.086:.186,brass,true)
      }
    }
  }
  return (x:number,z:number)=>{
    if(x>42&&x<59&&Math.abs(z-5)<2) return true
    let inside=false
    for(let i=0,j=shore.length-1;i<shore.length;j=i++){
      const a=shore[i],b=shore[j]
      if((a.y>-z)!==(b.y>-z)&&x<a.x+(b.x-a.x)*(-z-a.y)/(b.y-a.y)) inside=!inside
    }
    return inside
  }
}
