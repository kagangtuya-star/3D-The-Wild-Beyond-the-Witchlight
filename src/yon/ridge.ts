import * as T from 'three'
import { at, brass, cos, sin, tau, type Point } from '../hither/craft'
import { Mason } from '../masonry'
import { cloud } from '../world/sky'

export const night=0x302441,ice=0xa5c4ee,gold=0xffbd54,red=0xc42c47
const strata=[0x504972,0x373559,0x635481,0x544778,0x424068,0x72658b]
export function peak(w:Mason,x:number,z:number,y:number,r:number,h:number,top=.06,lean=.34){
  const n=14,phi=w.rng()*tau
  const seams=Array.from({length:n},()=>w.pick(strata))
  const radii=seams.map((_,i)=>(.72+.38*w.rng())*(1+.16*sin(3*i+phi)))
  const shoulder=.42+.22*w.rng()
  const point=(i:number,j:number):Point=>{
    const t=j/10,a=i*tau/n+phi+.26*t
    const ledge=t<shoulder?1-.38*(t/shoulder)**.9:(1-.38)*(1-(t-shoulder)/(1-shoulder))**.92
    const d=r*radii[i]*(top+(1-top)*ledge)*(1+.09*sin(24*t+phi)+.06*cos(5*i+j*1.4))
    return at(x+lean*r*t*t,z+.24*r*sin(4.5*t+phi)*(1-t),a,d,y+h*(t+.032*sin(a*3+j)*sin(t*Math.PI)))
  }
  w.profile(11,n,(i,j)=>j===11?[x+lean*r,y+h,z]:point(i,j),(i,j)=>j>=9?0x9c92b6:j>=7&&i%2===0?0x7d74a1:j<2?0x352e54:seams[i])
}
export function needle(w:Mason,x:number,z:number,y:number,sun:boolean){
  const p:Point=[x,y+7.62,z]
  w.path([[x,y-2,z],[x,y+2,z],[x,y+6.3,z]],.21,brass,.58)
  w.piece('ring',p,[1.43,1.46,1.43],gold,[1.57,0,0])
  for(let j=0;j<12;j++){
    const a=j*tau/12
    if(!sun&&j>0&&j<6) continue
    w.piece('leaf',[x+sin(a)*1.39,y+7.62+cos(a)*1.39,z],[.24,sun?.65:.35,.19],gold,[0,0,-a])
  }
  if(sun) w.piece('round',p,[.86,.86,.29],gold,undefined,'light')
}
export function storm(scene:T.Scene,w:Mason){
  const r=w.extent
  const sun=new T.DirectionalLight(0xffdcbe,2.3)
  sun.position.set(r*.8,r*1.41,r*.67)
  sun.castShadow=true
  sun.shadow.mapSize.set(2048,2048)
  sun.shadow.normalBias=.043
  sun.shadow.bias=-.00032
  Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:.2,far:r*4})
  sun.shadow.camera.updateProjectionMatrix()
  const sky=new T.HemisphereLight(0xe6ddff,0xaf7bb8,1.57)
  const rim=new T.DirectionalLight(0x64cbff,2.24)
  rim.position.set(-11,12,-17)
  const fog=scene.fog=new T.FogExp2(0x9084cd,.006)
  scene.add(sky,sun,rim)
  const flash={value:0}
  const dome=new T.Mesh(new T.SphereGeometry(470,32,16),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:{clock:w.clock,flash},
    vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 p; uniform float clock,flash;${cloud}
    void main(){
      vec3 d=normalize(p);vec2 q=d.xz/(.31+abs(d.y));
      float n=silk(q*2.+clock*.018), f=silk(q*3.+n*1.4-clock*.012);
      float v=smoothstep(.16,.83,.44*n+.56*f);
      vec3 c=mix(vec3(.115,.096,.292),vec3(.62,.45,.81),v);
      c+=vec3(.33,.43,.55)*v*v+vec3(.28,.13,.16)*exp(-abs(d.y)*6.);
      c=mix(c,vec3(.42,.41,.72)+.36*v,smoothstep(.0,.5,-d.y));
      gl_FragColor=vec4(c*vec3(.74,.81,.94)+flash*.15*v,1.);
    }`,
  }))
  scene.add(dome)
  w.group=w.scenery
  for(let i=0;i<61;i++){
    const a=i*2.4,d=r*(1.85+w.rng()*1.83),h=r*(.16+w.rng()*.81)
    const x=d*sin(a),z=d*cos(a)
    const width=r*(.14+w.rng()*.53)
    peak(w,x,z,-1.67*r,width,h+1.43*r,.025,sin(a*3))
    if(i%5===1) needle(w,x+width*sin(a*3),z,h-.24*r-.2,!!(i%2))
  }
  const lightning=w.layer(w.scenery)
  for(let k=0;k<6;k++){
    let p=at(0,0,k*1.05+.36,r*1.77,r*1.51)
    for(let i=0;i<18;i++){
      const q:Point=[p[0]+r*(w.rng()-.5)*.18,p[1]-r*.09,p[2]+r*(w.rng()-.5)*.13]
      w.beam(p,q,.003*r,0xf9ffff)
      if(i%4===1) w.path([q,[q[0]+r*.1,q[1]-r*.09,q[2]],[q[0]+r*.06,q[1]-r*.18,q[2]],[q[0]+r*.19,q[1]-r*.28,q[2]]],.0016*r,ice,.68)
      p=q
    }
  }
  const sparks:number[]=[]
  for(let i=0;i<900;i++){
    const a=w.rng()*tau,d=r*(.55+w.rng()*1.75)
    sparks.push(d*sin(a),r*(.08+w.rng()**1.7*.82),d*cos(a))
  }
  const dust=new T.BufferGeometry()
  dust.setAttribute('position',new T.Float32BufferAttribute(sparks,3))
  const stars=new T.Points(dust,new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{clock:w.clock,scale:{value:1}},blending:T.AdditiveBlending,
    vertexShader:`uniform float clock,scale;varying float k;void main(){
      vec4 p=modelViewMatrix*vec4(position+vec3(sin(clock*.6+position.z),cos(clock*.5+position.x),0.),1.);
      gl_Position=projectionMatrix*p;gl_PointSize=scale*clamp(290./-p.z,1.5,11.);k=.42+.45*sin(clock*1.8+position.y*31.);}`,
    fragmentShader:`varying float k;void main(){vec2 p=abs(gl_PointCoord-.5);
      gl_FragColor=vec4(1.,.82,.56,k*.58*(1.-smoothstep(0.,.45,length(p)+min(p.x,p.y)*2.4)));}`,
  }))
  stars.onBeforeRender=renderer=>{
    stars.material.uniforms.scale.value=Math.min(1,renderer.domElement.height/1080)
  }
  w.scenery.add(stars)
  const cloudSea=new T.Mesh(new T.PlaneGeometry(r*7.5,r*7.5).rotateX(-Math.PI/2),new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{clock:w.clock,flash},
    vertexShader:`varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;uniform float clock,flash;${cloud}
    void main(){
      vec2 q=p/${(r*.42).toFixed(1)};
      float n=silk(q+vec2(clock*.014,-clock*.009));
      float f=silk(q*2.1-n+vec2(-clock*.01,clock*.016));
      float mask=smoothstep(.26,.78,n*.6+f*.4)*(1.-smoothstep(${(r*1.8).toFixed(1)},${(r*3.5).toFixed(1)},length(p)));
      vec3 col=mix(vec3(.24,.2,.46),vec3(.68,.58,.88),f)+flash*.22;
      gl_FragColor=vec4(col,mask*.62);
    }`,
  }))
  cloudSea.position.y=-r*.32
  w.scenery.add(cloudSea)
  return (camera:T.Camera,cut:number,density:number,on:boolean)=>{
    dome.position.copy(camera.position)
    const t=w.clock.value%6.4
    flash.value=!cut&&on?Math.exp(-((t-2.7)**2)*43)+.64*Math.exp(-((t-3.13)**2)*72):0
    lightning.visible=flash.value>.115
    rim.intensity=2.24+flash.value*5
    sky.intensity=cut?2.46:1.57+flash.value
    fog.density=density*Math.min(1,r*1.45/Math.max(1,camera.position.length()))*(cut?.34:1)
  }
}
