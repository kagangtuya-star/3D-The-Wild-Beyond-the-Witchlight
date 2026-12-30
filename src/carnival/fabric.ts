import * as T from 'three'
import { Workshop, bark, brass, milk, tau } from '../cottage/workshop'
import type { Point } from '../scene'

export const rose=0xda224e, grape=0x65358e, jade=0x159591, gold=0xffbd47, blue=0x305baf
export const paints=[rose,jade,grape,blue,0xfa6743,0xe95199]
export const polar=(x:number,z:number,a:number,r:number,y:number):Point=>[x+Math.sin(a)*r,y,z+Math.cos(a)*r]

// Consecutive strips share a draw call, but not normals across stitched seams.
export class Fabric {
  private pos:number[]=[]
  private rgb:number[]=[]
  private indices:number[]=[]
  patch(cols:number,rows:number,tint:number,sample:(u:number,v:number)=>Point){
    const c=new T.Color(tint)
    for(let j=0;j<=rows;j++) for(let i=0;i<=cols;i++){
      const n=this.pos.length/3
      this.pos.push(...sample(i/cols,j/rows))
      const s=.76+.24*Math.sin(Math.PI*i/cols)
      this.rgb.push(c.r*s,c.g*s,c.b*s)
      if(i&&j) this.indices.push(n-cols-2,n-cols-1,n,n,n-1,n-cols-2)
    }
  }
  sew(group:T.Group){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(this.rgb,3))
    geo.setIndex(this.indices)
    geo.computeVertexNormals()
    const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.76,metalness:.03})
    mat.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.28;')
    }
    const mesh=new T.Mesh(geo,mat)
    mesh.castShadow=mesh.receiveShadow=true
    group.add(mesh)
    this.pos=[];this.rgb=[];this.indices=[]
  }
}

export function bulb(w:Workshop,p:Point,r=.13,c=milk){
  w.piece(r<.33?'leaf':'round',p,[r,r*1.45,r],c,undefined,'light')
}

export function halos(root:T.Group,night:{value:number}){
  const pos:number[]=[],radii:number[]=[],m=new T.Matrix4()
  for(const node of root.children){
    if(!(node instanceof T.InstancedMesh)||node.material.customProgramCacheKey()!=='light') continue
    for(let i=0;i<node.count;i++){
      node.getMatrixAt(i,m)
      const e=m.elements
      const r=Math.hypot(e[0],e[1],e[2])
      if(r>.36||r<.11) continue
      pos.push(e[12],e[13],e[14])
      radii.push(r)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('radius',new T.Float32BufferAttribute(radii,1))
  const glow=new T.Points(geo,new T.ShaderMaterial({
    uniforms:{night},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`attribute float radius;void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      p.z+=radius*1.6;
      gl_Position=projectionMatrix*p;
      gl_PointSize=clamp(18000.*radius*projectionMatrix[1][1]/2.48/max(gl_Position.w,1.),6.,130.);
    }`,
    fragmentShader:`uniform float night;void main(){
      float s=max(0.,1.-2.*length(gl_PointCoord-.5));
      gl_FragColor=vec4(1.,.51,.12,s*s*s*(.44+night*.46));
    }`,
  }))
  root.add(glow)
}
export function lights(w:Workshop,f:Fabric,a:Point,b:Point,sag:number,flags=true){
  const count=Math.max(4,Math.ceil(Math.hypot(a[0]-b[0],a[2]-b[2])/1.35))
  const at=(t:number):Point=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t]
  for(let i=0;i<count;i++){
    w.beam(at(i/count),at((i+1)/count),.055,bark)
    bulb(w,at(i/count),flags?.17:.12,i%5?milk:0xff8142)
    if(flags) f.patch(2,1,paints[i%6],(u,v)=>{
      const [x,y,z]=at((i+.5+(u-.5)*.82*(1-v*.98))/count)
      return [x+v*.24,y-v*(i%2?.74:1.12),z+v*.18]
    })
  }
}
export function star(w:Workshop,x:number,y:number,z:number,r:number){
  for(let i=0;i<5;i++){
    const a=i*tau/5
    w.piece('leaf',[x+Math.sin(a)*r*.41,y+Math.cos(a)*r*.41,z],[r*.32,r*.67,r*.19],gold,[0,0,-a],'light')
  }
}

export function canopy(w:Workshop,f:Fabric,x:number,z:number,r:number,h:number,rise:number,
  colors:number[],count=16,stretch=1,twist=.12,wall=false){
  for(let i=0;i<count;i++){
    const color=colors[i%colors.length]
    const edge=(u:number,v:number):Point=>{
      const a=tau*(i+u)/count+twist*v
      const radius=r*(1-.985*v)*(1+.026*Math.sin(u*Math.PI))
      return [x+stretch*Math.sin(a)*radius+v*v*r*.06,h+rise*(.34*v+.66*v**3)-.06*r*Math.sin(u*Math.PI)*(1-v),z+radius*Math.cos(a)]
    }
    f.patch(3,6,color,edge)
    f.patch(4,1,i%2?color:grape,(u,v)=>{
      const p=edge(u,0)
      p[1]-=v*(.18+Math.min(r*.105,.8)*Math.sin(Math.PI*u))
      return p
    })
    const p=edge(0,0)
    bulb(w,p,Math.min(.19,r*.029))
    if(wall && i>0 && i<count-1){
      f.patch(3,2,i%2?colors[0]:milk,(u,v)=>{
        const a=tau*(i+u)/count,s=r*(.91+v*.084+.026*Math.sin(u*Math.PI))
        return [x+stretch*Math.sin(a)*s,h*(1-v),z+Math.cos(a)*s]
      })
      w.beam([p[0],0,p[2]],p,.093,brass,true)
    }
    if(i%2===0){
      for(let j=0;j<5;j++) w.beam(edge(0,j/5),edge(0,(j+1)/5),r*.009,brass)
    }
  }
  const px=x+r*.06
  w.beam([px,h+rise-.3,z],[px,h+rise+1.65,z],.08,brass,true)
  f.patch(7,1,colors[0],(u,v)=>[px+u*Math.min(3.7,r*.63),h+rise+1.6-.37*u-v*(1-u)*.95,z+.34*Math.sin(6*u)])
}

export function bigTop(w:Workshop,roof:T.Group){
  const hall=w.layer()
  hall.position.set(-48,0,-31)
  hall.rotation.y=.51
  const f=new Fabric()
  w.piece('disk',[0,.08,0],[21,.16,14.6],0x9e434b)
  w.piece('disk',[0,.19,0],[8,.1,7.4],0x612559)
  for(let i=0;i<32;i++){
    const a=tau*i/32
    w.piece('leaf',polar(0,0,a,5.3,.26),[.57,.046,i%2?1.6:2.55],i%2?gold:rose,[0,a,0])
    if(i%8===0) continue
    for(let k=0;k<5;k++){
      const s=9+k*1.07
      const p=polar(0,0,a,s,.38+.49*k)
      p[0]*=1.43
      const yaw=Math.atan2(Math.sin(a),1.43*Math.cos(a))
      const width=s*.19*Math.hypot(1.43*Math.cos(a),Math.sin(a))
      w.box(p,[width,.46+k*.97,1.03],bark,yaw)
      w.box([p[0],.7+k*.98,p[2]],[width,.18,1.02],k%2?0xc47a47:0xebac59,yaw)
      bulb(w,[p[0],.9+k*.98,p[2]],.09)
    }
  }
  const starXs=[-12,0,12]
  for(const x of starXs){
    const h=x?17:24
    w.group=hall
    if(x) w.beam([x,0,0],[x,h,0],.19,brass,true)
  }
  const spinStars=w.fleet(3,()=>star(w,0,0,0,1.52),roof)
  const starMats=starXs.map(()=>new T.Matrix4())
  const starDummy=new T.Object3D()
  w.group=hall
  w.piece('ring',[0,6,0],[1.75,.88,1.75],0xcefaff,[1.57,0,0],'light')
  for(const x of [-12,12]) w.beam([0,7.75,0],[x,15.7,0],.046,brass)
  for(let i=0;i<8;i++) lights(w,f,polar(0,0,tau*i/8,12,6.7),[0,10,0],1,false)
  for(let i=0;i<48;i++){
    const a=tau*i/48
    if(i<2||i>46||Math.abs(i-24)<2) continue
    const at=(u:number,y:number,s=1):Point=>[21*Math.sin(a+u*tau/48)*s,y,14.5*Math.cos(a+u*tau/48)*s]
    f.patch(6,3,i%2?rose:0xffdf9c,(u,v)=>at(u,v*7.2,1+.026*Math.sin(u*Math.PI)+.027*Math.sin(v*Math.PI)))
    w.beam(at(0,0),at(0,7.4),.13,brass,true)
    const p=at(.5,3.9,1.065)
    w.piece('leaf',p,[1.12,2.47,.19],i%2?gold:grape,[0,a,0])
    bulb(w,at(.5,3.9,1.08),.26)
  }
  for(const side of [-1,1]){
    f.patch(15,8,grape,(u,v)=>[side*(.1+5.6*u+3.2*(1-u)*Math.sin(v*2.1)),7.4*(1-v),14.7+.35*Math.cos(u*21)])
    w.piece('ring',[side*4.4,2.4,14.7],[1.24,2,.72],gold)
  }
  canopy(w,f,0,-20,5.75,4.5,6,[grape,milk,rose,milk],16,1,.16,true)
  for(const x of [-3,0,3]){
    w.box([x,1,-22],[2.4,.22,1.1])
    w.box([x,2.03,-22.45],[1.7,1.92,.18],0x96dfea)
    for(let j=0;j<10;j++) bulb(w,[x+(j%2?1:-1)*.97,1.24+Math.floor(j/2)*.4,-22.3])
    w.piece('disk',[x,.5,-21],[.42,.94,.42],rose)
  }
  for(const x of [-4,4]) w.box([x,1.48,-19],[1.35,2.96,2],0x623551)
  f.sew(hall)
  // One continuous flysheet, tensioned between three independent masts.
  w.group=roof
  for(let i=0;i<48;i++){
    const at=(u:number,v:number):Point=>{
      const a=tau*(i+u)/48,k=Math.sin(a),s=Math.sin(Math.PI*u)
      const dx=12*k, peak=17+7*Math.exp(-dx*dx/11)
      const d=Math.min(Math.abs(dx),12-Math.abs(dx))
      return [22.3*k*(1-v)+dx*v+.66*v*v,7.4+(peak-7.4)*(.35*v+.65*v**3)-d*.58*v**3-.58*s*(1-v),15.8*Math.cos(a)*(1-v)]
    }
    f.patch(4,12,[rose,milk,grape,milk][i%4],at)
    f.patch(5,1,i%2?rose:grape,(u,v)=>{
      const p=at(u,0)
      p[1]-=v*(.32+.82*Math.sin(u*Math.PI))
      return p
    })
    for(let j=0;j<9;j++){
      w.beam(at(0,j/9),at(0,(j+1)/9),.096,brass)
      if(i%3===0) bulb(w,at(0,j/9),.164)
    }
    bulb(w,at(.5,0),.23)
  }
  for(const x of [-12,0,12]) w.beam([x+.66,x?16:23,0],[x+.66,x?19:26,0],.1,brass,true)
  f.sew(roof)
  roof.position.copy(hall.position)
  roof.rotation.copy(hall.rotation)
  w.group=w.root
  return (t:number)=>{
    starXs.forEach((x,i)=>{
      starDummy.position.set(x+.66,(x?17:24)+2,0)
      starDummy.rotation.set(0,t*.61,0)
      starDummy.updateMatrix()
      starMats[i].copy(starDummy.matrix)
    })
    spinStars(starMats)
  }
}
