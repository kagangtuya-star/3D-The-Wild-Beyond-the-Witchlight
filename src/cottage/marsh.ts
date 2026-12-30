import * as T from 'three'
import { random, type Point } from '../scene'
import { Workshop, bark, cell, moss, oak, tau, v } from './workshop'

export function marsh(w:Workshop, town=false) {
  const wetland=w.layer()
  const floating=w.layer()
  const rng=random(29845)
  const foliage=random(656)
  const leaves:T.Vector3[]=[]
  const hues:number[]=[]
  function tree(x:number,z:number,h:number) {
    const p=(a:number,y:number,b:number):Point=>[x+a*h,y*h,z+b*h]
    const dx=(rng()-.5)*.48
    const trunk=[p(0,-.09,0),p(-.063,.22,.07),p(dx,.44,0),p(dx-.084,.68,-.09),p(dx,.89,.02)]
    w.path(trunk,h*.095,0x52343a,.72)
    for(let i=0;i<7;i++){
      const a=tau*i/7,d=Math.cos(a),e=Math.sin(a)
      w.path([trunk[1],p(d*.135,.15,e*.135),p(d*.25,.061,e*.25),p(d*.31,-.07,e*.31)],h*.051,bark,.72)
      const j=i%3+2
      const end=p(dx+d*.32,.69+i*.043,e*.31)
      w.path([trunk[j],p(dx+d*.21,.54+i*.044,e*.22),end],h*.036,oak,.58)
      for(let k=0;k<6;k++){
        const a2=rng()*tau
        const center=v(end).add(new T.Vector3(Math.cos(a2)*h*.124,rng()*h*.14,Math.sin(a2)*h*.13))
        const c=w.pick([0x2b6e5a,0x275962,0x46794f,0x538d5c,0x9da843,0x749635])
        w.piece('stone',center.toArray(),[h*.155,h*(.051+rng()*.05),h*.135],c,[.1,rng()*3,.17])
        for(let m=0;m<15;m++){
          const angle=foliage()*tau,r=.06+foliage()*.055
          const base=center.clone().add(new T.Vector3(h*r*Math.sin(angle),h*(foliage()-.32)*.122,h*r*Math.cos(angle)))
          const spread=new T.Vector3(Math.cos(angle),0,-Math.sin(angle)).multiplyScalar(h*(.016+.022*foliage()))
          const axis=new T.Vector3(.097*Math.sin(angle),(foliage()-.73)*.104,.097*Math.cos(angle)).multiplyScalar(h)
          const mid=base.clone().addScaledVector(axis,.47)
          mid.y+=h*.024
          const left=mid.clone().add(spread),right=mid.clone().sub(spread)
          mid.y+=h*.009
          const tip=base.clone().add(axis)
          leaves.push(base,left,mid,mid,left,tip,base,mid,right,mid,tip,right)
          const rgb=new T.Color(c).multiplyScalar(.71+foliage()*.61)
          for(const value of [.65,1,1.2,1.2,1,1.5,.61,1.1,.84,1.1,1.5,.84])
            hues.push(rgb.r*value,rgb.g*value,rgb.b*value)
        }
        for(let l=0;l<5;l++){
          const a3=rng()*tau, size=h*(.057+rng()*.147)
          w.piece('leaf',[center.x+Math.cos(a3)*h*.118,center.y-size*.77,center.z+Math.sin(a3)*h*.118],
            [h*.011,size,h*.015],c,[.11,a3,rng()*.25],'grass')
        }
      }
    }
    for(let i=0;i<14;i++){
      const a=rng()*tau
      w.piece('stone',p(Math.cos(a)*.092,.12+rng()*.13,Math.sin(a)*.105),[.39,.09,.35],w.pick([moss,0xe88036,0xc04b35]))
    }
  }
  const base=w.layer()
  const scale=town?2.2:1
  base.scale.set(scale,1,scale)
  if(!town) for(const [y,h,r,c] of [[-1.47,1.8,25.9,0x2a3b42],[-2.34,.2,25.95,0x6b7c74],[-2.66,.48,25.5,0x1d313d]]) {
    const band=new T.Mesh(new T.CylinderGeometry(r,r-.18,h,96),new T.MeshStandardMaterial({color:c,roughness:.85,metalness:.06}))
    band.position.y=y
    base.add(band)
  }
  w.group=wetland
  for(let i=0;i<32;i++) {
    const a=tau*i/32
    const d=(20.5+rng()*2.2)*scale, x=Math.cos(a)*d,z=Math.sin(a)*d
    for(let j=0;j<9;j++){
      const u=x+rng()*4-2,b=z+rng()*4-2
      const r=1+rng()*2.3
      w.piece('stone',[u,-.88,b],[r,1.28+rng()*.83,r],w.pick([0x48594b,0x4c5246,0x4d7162,0x758243]),[.1,rng()*3,.15])
      w.piece('stone',[u,.36,b],[r*.76,.46,r*.65],w.pick([moss,0x657935,0x51764a,0x446c49]))
    }
    if((z<4||x< -16||x>19) && i%2===0) tree(x,z,6.2+rng()*(z>3?2.3:6.6))
    for(let j=0;j<20;j++){
      const u=.81*x+rng()*4-2,b=.81*z+rng()*4-2
      if(j%4===0) w.piece('stone',[u,-.26,b],[.76,.59,.55],0x637155)
      for(let k=0;k<6;k++) {
        const h=.39+rng()*.62
        w.piece('leaf',[u+rng()*.48,h*.45-.27,b+rng()*.48],[.071,h,.041],w.pick([0xa1ac36,0x658934,0x24715a]),[.24,rng()*tau,rng()-.5],'grass')
      }
      if(j%2===0){
        w.beam([u,-.6,b],[u,1,b],.035,0x92a550,true)
        w.piece('round',[u,1,b],[.08,.23,.08],0x8b4132)
      }
    }
  }
  const canopy=new T.BufferGeometry().setFromPoints(leaves)
  canopy.setAttribute('color',new T.Float32BufferAttribute(hues,3))
  canopy.computeVertexNormals()
  const willow=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
  willow.onBeforeCompile=shader=>{
    shader.uniforms.clock=w.clock
    shader.vertexShader='uniform float clock;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      `#include <begin_vertex>
       transformed.x+=.057*sin(position.x*.63+position.y*1.9+clock*1.6);
       transformed.y+=.031*cos(position.z*3.+position.x+clock*1.32);`)
  }
  wetland.add(new T.Mesh(canopy,willow))
  w.group=floating
  for(let i=0;i<78;i++){
    const a=tau*rng(),d=7+rng()*(town?17:10)
    const x=d*Math.cos(a),z=d*Math.sin(a)
    for(let j=0;j<5;j++){
      const r=.18+rng()*.49
      w.piece('disk',[x+rng()*2-1,.026+j*.008,z+rng()*2-1],[r,.024,r*.89],w.pick([0x327460,0x568939,0x98b640,0x518c67]),[0,rng()*3,0])
    }
    if(i%2===0){
      for(let j=0;j<11;j++) {
        const t=j*tau/11
        w.piece('leaf',[x+.16*Math.cos(t),.21,z+.16*Math.sin(t)],[.096,.24,.111],j%2?0xff699c:0xffbad3,[0,-t,-.86])
      }
      w.piece('round',[x,.28,z],[.115,.13,.115],0xffad39,undefined,'light')
    }
  }
  return {floating,base,scale}
}

const noise = `
float hash(vec2 p) {
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p) {
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}`

export function atmosphere(scene:T.Scene, renderer:T.WebGLRenderer, w:Workshop,base:T.Group,scale=1) {
  const target=new T.WebGLRenderTarget(640,384)
  const mirror=new T.PerspectiveCamera()
  const matrix=new T.Matrix4()
  const uniforms={clock:w.clock, reflection:{value:target.texture}, project:{value:matrix}, dusk:{value:1},extent:{value:scale}}
  const vertexShader=`varying vec3 wp;
    void main(){
      wp=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
    }`
  const sky=new T.Mesh(new T.SphereGeometry(300,32,16),new T.ShaderMaterial({
    vertexShader,side:T.BackSide,depthWrite:false,uniforms,
    fragmentShader:`varying vec3 wp;uniform float dusk;uniform float clock;${noise}
    void main(){
      vec3 dir=normalize(wp-cameraPosition);
      vec2 uv=dir.xz/(.22+abs(dir.y))*.83+clock*.003;
      float n=.5*noise(uv*2.)+.28*noise(uv*4.)+.14*noise(uv*8.)+.08*noise(uv*16.);
      float h=smoothstep(-.03,.61,dir.y+.13*n);
      vec3 horizon=mix(vec3(.76,.91,.84),vec3(1.,.69,.5),dusk);
      vec3 zenith=mix(vec3(.23,.6,.76),vec3(.23,.21,.47),dusk);
      vec3 c=mix(horizon,zenith,h);
      c=mix(c,vec3(.97,.8,.73),smoothstep(.46,.77,n)*.7);
      float sun=max(dot(dir,normalize(vec3(-.91,.32,-.41))),0.);
      c+=vec3(1.,.58,.24)*(.43*pow(sun,19.)+.61*pow(sun,480.));
      c=mix(c,vec3(.37,.53,.57),smoothstep(-.01,.53,-dir.y));
      gl_FragColor=vec4(c,1.);
    }`,
  }))
  const water=new T.Mesh(new T.CircleGeometry(26.04*cell,112).rotateX(-Math.PI/2),new T.ShaderMaterial({
    uniforms,vertexShader,side:T.DoubleSide,transparent:true,
    fragmentShader:`varying vec3 wp; uniform mat4 project; uniform sampler2D reflection; uniform float clock,dusk,extent;
    ${noise}
    void main(){
      vec2 p=wp.xz;
      float t=clock*.37;
      float n=noise(p*.32+t*.25);
      float ripple=noise(p*vec2(.58,3.4)+n*2.+vec2(t,-t));
      float rad=length(p)/extent;
      float shoal=smoothstep(19.,32.,rad+n*6.-wp.y*2.);
      vec3 base=mix(vec3(.052,.21,.27),vec3(.18,.55,.48),n+.34*shoal);
      vec4 clip=project*vec4(wp,1.);
      vec2 uv=clip.xy/clip.w*.5+.5+vec2(.006,.02)*(ripple-.5)+.008*(n-.5);
      vec3 r=texture2D(reflection,clamp(uv,.002,.998)).rgb;
      float fres=1.-abs(normalize(cameraPosition-wp).y);
      vec3 c=mix(base,sqrt(max(r,vec3(0.))),.28+fres*.34);
      c+=vec3(.12,.047,.015)*smoothstep(.58,.8,r.r)*dusk;
      c+=vec3(.55,.78,.65)*smoothstep(.79,.98,ripple)*(.23+.63*shoal);
      c+=vec3(.15,.14,.048)*smoothstep(.48,.91,n)*shoal;
      vec3 mistEdge=mix(vec3(.56,.75,.76),vec3(.67,.65,.70),dusk*.55);
      float rimFade=smoothstep(32.5,39.2,rad+n*2.4);
      c=mix(c,mistEdge,rimFade*.78);
      float edgeAlpha=1.-smoothstep(36.8,39.6,rad+n*1.2)*(extent>1.5?.88:0.);
      gl_FragColor=vec4(c,edgeAlpha);
    }`,
  }))
  scene.add(sky,water)
  const mist=new T.Mesh(new T.PlaneGeometry(98,98).rotateX(-Math.PI/2),new T.ShaderMaterial({
    uniforms,vertexShader,transparent:true,depthWrite:false,
    fragmentShader:`varying vec3 wp; uniform float clock,extent; ${noise}
      void main(){
        vec2 p=wp.xz*.11;
        float n=noise(p+clock*.032)*.62+noise(p*2.7-clock*.054)*.38;
        float rad=length(wp.xz)/extent;
        float outer=1.-smoothstep(34.,48.,rad);
        float collar=smoothstep(26.,37.,rad)*outer*.52;
        float wisps=smoothstep(.27,.76,n)*outer*.26+collar*smoothstep(.22,.72,n);
        gl_FragColor=vec4(.68,.84,.85,wisps);
      }`,
  }))
  scene.add(mist)
  water.scale.set(scale,1,scale)
  mist.scale.set(scale,1,scale)
  // Keep the far hemisphere within the clip plane on portrait displays.
  sky.scale.setScalar(scale===1?1:scale*.74)
  const stars=new T.BufferGeometry()
  const positions=[]
  for(let i=0;i<480;i++) positions.push((w.rng()-.5)*58,w.rng()**2*13+.64,(w.rng()-.5)*58)
  stars.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  const glow=new T.Points(stars,new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`uniform float clock; varying float strength;
      void main(){
        vec3 p=position+vec3(sin(position.y+clock),sin(position.x+clock*.7),cos(position.z+clock))*.37;
        vec4 mv=modelViewMatrix*vec4(p,1.);
        strength=.57+.43*sin(position.z*21.+clock*2.);
        gl_PointSize=clamp(660./-mv.z,3.,42.);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`varying float strength;
      void main(){
        float d=length(gl_PointCoord-.5);
        gl_FragColor=vec4(1.,.91,.36,strength*(exp(-d*10.)+1.-smoothstep(.034,.09,d)));
      }`,
  }))
  scene.add(glow)
  let last=-1
  function reflect(cam:T.Camera,time:number) {
    mist.position.y=water.position.y+.65
    if(!(cam instanceof T.PerspectiveCamera) || cam.position.y<water.position.y || (time>=last&&time-last<.075)) return
    last=time
    mirror.copy(cam)
    mirror.position.y=2*water.position.y-cam.position.y
    const dir=cam.getWorldDirection(new T.Vector3())
    dir.y*=-1
    mirror.up.set(0,-1,0)
    mirror.lookAt(dir.add(mirror.position))
    mirror.updateMatrixWorld()
    matrix.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
    base.visible=water.visible=false
    renderer.setRenderTarget(target)
    renderer.render(scene,mirror)
    renderer.setRenderTarget(null)
    base.visible=water.visible=true
  }
  return {water,reflect,dusk:uniforms.dusk,dispose:()=>target.dispose()}
}
