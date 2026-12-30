import * as T from 'three'
import { Workshop, bark, brass, iron, milk, moss, oak, tau, v } from '../cottage/workshop'
import type { Point, Shot } from '../scene'

export { Workshop, bark, brass, iron, milk, moss, oak, tau, v }
export type { Point, Shot }
export const {sin,cos,PI,hypot}=Math
export const reed=0xbc903d, jade=0x358574, plum=0x7b4054
export const at=(x:number,z:number,a:number,r:number,y:number):Point=>[x+r*sin(a),y,z+r*cos(a)]
export const shot=(eye:Point,target:Point):Shot=>({eye,target})
export const wood=[0x976044,0xa3663e,0xb97a4c,0x845441,0xc28d54]
const greens=[0x467858,0x6d933b,0x89a83c,0x368063,0x9ca941]

// Coordinates are metres. Each ribbon also supplies a continuous walking surface.
export class Site extends Workshop {
  roof=this.layer()
  upper=[this.layer(),this.layer()]
  home=shot([26,23,38],[0,5,0])
  entry=shot([0,1.65,13],[0,3,0])
  cuts:Shot[]=[]
  deckHeights:number[]=[]
  markers:[string,Point][]=[]
  moving:((t:number,tide:number)=>void)[]=[]
  ground:(x:number,z:number)=>number=()=>0
  private surfaces:((x:number,z:number)=>number|undefined)[]=[]
  private blocked:((x:number,z:number)=>boolean)[]=[]
  private batches=new Map<T.Group,{pos:number[],rgb:number[]}>()
  constructor(root:T.Group){
    super(root)
    this.group=root
  }
  height(x:number,z:number){
    let h=this.ground(x,z)
    for(const sample of this.surfaces) h=Math.max(h,sample(x,z)??-Infinity)
    return h
  }
  solid(x:number,z:number,r:number){
    this.blocked.push((u,d)=>hypot(x-u,z-d)<r)
  }
  allows(x:number,z:number){
    return !this.blocked.some(test=>test(x,z))
  }
  platform(x:number,z:number,r:number,y:number){
    this.surfaces.push((u,d)=>hypot(x-u,z-d)<r?y:undefined)
  }
  board(a:Point,b:Point,width=1.6,rail=false){
    const dx=b[0]-a[0],dz=b[2]-a[2],len=hypot(dx,dz)
    const angle=Math.atan2(dx,dz),steps=Math.ceil(len/.35)
    const p=(t:number,d=0,h=0):Point=>[a[0]+dx*t+d*cos(angle),a[1]+(b[1]-a[1])*t+h,a[2]+dz*t-d*sin(angle)]
    this.surfaces.push((x,z)=>{
      const t=((x-a[0])*dx+(z-a[2])*dz)/(len*len)
      if(t<-.03||t>1.03||Math.abs((x-a[0])*dz-(z-a[2])*dx)>len*width*.53) return
      return a[1]+(b[1]-a[1])*t
    })
    const count=Math.ceil(len/3.35)
    // Keep the combined displacement of adjacent corners inside the .014 plank gap.
    const jitter=Math.min(.028,.024/(width+.14))
    for(let j=0;j<steps;j++) this.box(p((j+.5)/steps,0,-.072),[width+this.rng()*.14,.14,len/steps-.014],this.pick(wood),angle+(this.rng()-.5)*jitter)
    for(const s of [-1,1]){
      const d=s*(width*.5-.13)
      this.beam(p(0,d,-.21),p(1,d,-.21),.19,bark)
      for(let j=0;j<=count;j++){
        const tip=p(j/count,d,rail?.91:.31)
        this.beam([tip[0]+.11,-1.3,tip[2]],tip,.12,oak,true)
        this.piece('disk',tip,[.136,.12,.136],brass)
        if(j<count&&rail) this.beam(tip,p((j+1)/count,d,.91),.066,bark,true)
        if(j%3===1&&s===1) this.lamp(tip,.76)
      }
    }
  }
  lamp([x,y,z]:Point,s=1){
    this.piece('log',[x,y+.26*s,z],[.14*s,.4*s,.14*s],0xff8a32,undefined,'light')
    for(const h of [.07,.46]) this.piece('disk',[x,y+h*s,z],[.19*s,.086*s,.19*s],brass)
    this.piece('leaf',[x,y+.55*s,z],[.19*s,.17*s,.19*s],iron)
  }
  // Faceted profiles allow split eaves, creased fabric and eroded banks in one batch.
  profile(rows:number,cols:number,point:(i:number,j:number)=>Point,tint:(i:number,j:number)=>number){
    const batch=this.batches.get(this.group)??{pos:[],rgb:[]}
    this.batches.set(this.group,batch)
    let last:Point[]=[]
    for(let j=0;j<=rows;j++){
      const row=Array.from({length:cols},(_,i)=>point(i,j))
      if(j) for(let i=0;i<cols;i++){
        const k=(i+1)%cols,c=new T.Color(tint(i,j-1)).multiplyScalar(.93+.12*this.rng())
        batch.pos.push(...last[i],...last[k],...row[i],...row[i],...last[k],...row[k])
        for(let n=0;n<6;n++) batch.rgb.push(c.r,c.g,c.b)
      }
      last=row
    }
  }
  // Smooth indexed terrain surface with painterly world-space micro-detail (no radial checkerboard seams).
  surface(rows:number,cols:number,point:(i:number,j:number)=>Point,tint:(x:number,y:number,z:number,i:number,j:number)=>T.Color,
    closed=true){
    const pos:number[]=[],rgb:number[]=[],idx:number[]=[]
    const stride=cols+(closed?0:1)
    for(let j=0;j<=rows;j++){
      for(let i=0;i<stride;i++){
        const p=point(i,j)
        pos.push(...p)
        const c=tint(p[0],p[1],p[2],i,j)
        rgb.push(c.r,c.g,c.b)
      }
    }
    for(let j=0;j<rows;j++){
      for(let i=0;i<cols;i++){
        const k=closed?(i+1)%cols:i+1
        const a=j*stride+i,b=j*stride+k,c=(j+1)*stride+i,d=(j+1)*stride+k
        idx.push(a,b,c,c,b,d)
      }
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    geo.setIndex(idx)
    geo.computeVertexNormals()
    const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.88,metalness:.02})
    mat.onBeforeCompile=shader=>{
      shader.vertexShader=`varying vec3 surfPos;\n`+shader.vertexShader.replace('#include <worldpos_vertex>',
        `#include <worldpos_vertex>\nsurfPos=(modelMatrix*vec4(transformed,1.)).xyz;`)
      shader.fragmentShader=`varying vec3 surfPos;\n`+shader.fragmentShader.replace('#include <color_fragment>',
        `#include <color_fragment>
        float s1=sin(surfPos.x*.43+sin(surfPos.z*.37))*cos(surfPos.z*.41-surfPos.x*.29);
        float s2=sin(surfPos.x*2.1+surfPos.z*1.7)*cos(surfPos.z*2.3-surfPos.x*1.5);
        float s3=sin(surfPos.x*7.4-surfPos.z*6.1)*cos(surfPos.z*8.2+surfPos.x*5.9);
        diffuseColor.rgb*=.92+.09*s1+.05*s2+.03*s3;`)
    }
    const mesh=new T.Mesh(geo,mat)
    mesh.receiveShadow=true
    this.group.add(mesh)
    return mesh
  }
  flush(){
    for(const [layer,{pos,rgb}] of this.batches){
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
      geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
      geo.computeVertexNormals()
      const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,flatShading:true,roughness:.8,metalness:.05})
      mat.onBeforeCompile=shader=>{
        shader.vertexShader=`varying vec3 profPos;\n`+shader.vertexShader.replace('#include <worldpos_vertex>',
          `#include <worldpos_vertex>\nprofPos=(modelMatrix*vec4(transformed,1.)).xyz;`)
        shader.fragmentShader=`varying vec3 profPos;\n`+shader.fragmentShader.replace('#include <color_fragment>',
          `#include <color_fragment>
          float p1=sin(profPos.x*1.3+sin(profPos.z*1.1+profPos.y*.9))*cos(profPos.z*1.4-profPos.y*.8);
          float p2=sin(profPos.x*5.7+profPos.y*4.3)*cos(profPos.z*6.1-profPos.x*3.9);
          diffuseColor.rgb*=.95+.055*p1+.025*p2;`)
      }
      const mesh=new T.Mesh(geo,mat)
      mesh.castShadow=mesh.receiveShadow=true
      layer.add(mesh)
    }
    this.batches.clear()
    super.flush()
  }
  island(x:number,z:number,rx:number,rz:number,h=.8,exclude?:(x:number,z:number)=>number){
    const n=48,phase=this.rng()*tau
    const edge=(a:number)=>1+.069*sin(5*a+phase)+.054*cos(7*a-phase)+.042*sin(11*a)
    const mudA=new T.Color(0x5d4847),mudB=new T.Color(0x7c6452)
    const grassA=new T.Color(0x5f8c44),grassB=new T.Color(0x88a443)
    this.surface(9,n,(i,j)=>{
      const a=i*tau/n,r=edge(a)*(j===0?1:j===1?1.03:1-(j-1)/8)
      const y=j===0?-2:j===1?.04:h*(1-.48*r**5)+.12*r*sin(a*9+j)
      const u=x+sin(a)*rx*r,d=z+cos(a)*rz*r
      return [u,exclude&&exclude(u,d)<1?-1.4:y,d]
    },(u,_y,d,_i,j)=>{
      const t=T.MathUtils.clamp(.5+.28*sin(u*.42+cos(d*.38))+.22*cos(d*.48-u*.31),0,1)
      return j<2?mudA.clone().lerp(mudB,t):grassA.clone().lerp(grassB,t)
    })
    this.surfaces.push((u,b)=>{
      const a=(u-x)/rx,c=(b-z)/rz,r=hypot(a,c)/edge(Math.atan2(a,c))
      return r<1&&(!exclude||exclude(u,b)>0)?h*(1-.48*r**5):undefined
    })
    for(let i=0;i<n;i++){
      const a=tau*i/n,r=edge(a),u=x+rx*sin(a)*r,d=z+rz*cos(a)*r
      if(exclude&&exclude(u,d)<1.2) continue
      this.piece('stone',[u,.05,d],[.53+this.rng(),.28+h*.24,.69],this.pick(greens),[.1,a,.14])
      for(let k=0;k<4;k++) this.piece('leaf',[u+this.rng()-.5,.43,d+this.rng()-.5],[.12,.37+this.rng()*.62,.09],
        this.pick(greens),[.13,k,.42],'grass')
    }
  }
  thatch(x:number,z:number,y:number,r:number,h:number,lean:number,burnt=false){
    const saved=this.group
    this.group=this.roof
    const n=56,rows=9
    const straw=burnt?[0x584140,0x825334,0x92663c,0xb48035]:[0xd99a38,0xc58532,0xb97334,0xe9ba4e,0xf5c955]
    const bundle=Array.from({length:n},()=>this.pick(straw))
    const pt=(i:number,j:number):Point=>{
      const t=Math.floor(j/2)/rows+(j%2)*1.16/rows,a=i*tau/n+.52*t
      const rad=Math.max(.03,r*((1-t)**2*.53+.47*(1-t)+.046+(j%2)*.035))*(1+.039*sin(a*6))
      return at(x+lean*t**2,z+.19*sin(4*t),a,rad,y+t*h+.16*sin(a*3+t)+.063*cos(i*3))
    }
    this.profile(2*rows-1,n,pt,(i,j)=>j%2?0x825027:bundle[i])
    for(let i=0;i<n;i++){
      const p=pt(i,0)
      this.piece('leaf',p,[r*.083,.32+this.rng()*.54,.17],bundle[i],[.88,i*tau/n,0])
      if(i%4===0){
        const q=pt(i,2)
        this.piece('stone',q,[.49,.27,.41],this.pick(greens))
        this.piece('leaf',[p[0],p[1]-.28,p[2]],[.11,.69,.1],moss,[.13,i,.1],'grass')
      }
    }
    const apex:Point=[x+lean,y+h,z-.14]
    this.piece('ring',apex,[r*.095,1.7,r*.095],bark)
    if(!burnt){
      this.path([apex,[x+lean+.32,y+h+.62,z],[x+lean+.85,y+h+.78,z],[x+lean+1,y+h+.46,z]],.12,bark,.76)
      this.lamp([x+lean+1,y+h-.09,z],.89)
    }
    this.group=saved
  }
  hut(x:number,z:number,y:number,r:number,h:number,door=0,burnt=false){
    this.piece('disk',[x,y-.17,z],[r+.27,.29,r+.27],bark)
    this.platform(x,z,r+.3,y)
    for(let j=-10;j<=10;j++){
      const u=j*r/10.5
      this.box([x+u,y-.029,z],[r/10.6,.085,2*Math.sqrt(r*r-u*u)],this.pick(wood))
    }
    const n=32
    for(let i=0;i<n;i++){
      const a=door+i*tau/n
      const p=(s:number,b:number)=>at(x,z,a,r+s,y+b)
      if(i%4===0) this.beam(p(0,-y-1),p(.14,h+.24),.132,bark,true)
      if(i===0||i===1||i===31) continue
      const window=i%8===4
      const c=burnt?this.pick([0x533436,0x422f36,0x614733]):this.pick(wood)
      this.box(p(0,h*.5),[r*.208,h,.18],window?burnt?iron:0xff9b3d:c,a,window&&!burnt?'light':'wood')
      for(const b of [.21,h-.24,...(window?[.92,h-.63]:[])]) this.box(p(.1,b),[r*.213,.16,.23],bark,a)
      if(window) this.box(p(.15,h*.5),[.056,h,.05],brass,a)
    }
    this.lamp(at(x,z,door+tau/16,r+.26,y+1.44))
    this.thatch(x,z,y+h,r+.78,r*1.35+.36,r*.36,burnt)
  }
  willow(x:number,z:number,y:number,h:number,bare=false,cuttable=false){
    const p=(dx:number,b:number,dz:number):Point=>[x+h*dx,y+h*b,z+h*dz]
    const c=bare?0xa48a63:0x51333a
    const trunk=[p(0,-.06,0),p(.065,.24,-.05),p(-.038,.48,0),p(.06,.68,.03),p(.03,.96,0)]
    if(cuttable){
      const split=p(.05,.19,-.04)
      this.beam(trunk[0],split,h*.084,c,true)
      this.group=this.upper[0]
      this.path([split,trunk[1],p(.015,.37,-.025)],h*.078,c,.82)
      this.group=this.roof
      this.path([p(.015,.37,-.025),...trunk.slice(2)],h*.059,c,.72)
    }else this.path(trunk,h*.104,c,.69)
    for(let i=0;i<9;i++){
      const a=tau*i/9,u=sin(a),d=cos(a)
      if(!cuttable) this.path([p(.06,.26,-.05),p(.14*u,.17,.15*d),p(.22*u,.05,.23*d),p(.31*u,-.13,.32*d)],h*.045,c,.72)
      else if(i===3||i===7) this.path([p(.01,.37,0),p(.39*u,.32,.39*d),p(.48*u,.39,.48*d)],.51,c,.72)
      const b=.58+.31*this.rng(),r=.23+.15*this.rng()
      const head=p(u*r,b,d*r)
      this.path([p(-.03,.45,0),p(u*r*.45,b-.13,d*r*.42),head,p(u*r*1.12,b+.13,d*r*1.15)],h*.041,c,.62)
      for(let k=0;k<(bare?1:4);k++){
        const q=at(head[0],head[2],k*2.4,h*.09,head[1]+this.rng()*.15*h)
        const tint=this.pick(greens)
        if(bare){
          this.beam(head,q,h*.009,c,true)
          this.piece('leaf',q,[.2,.45,.16],tint,[.47,i,.8])
          continue
        }
        this.piece('stone',q,[h*.164,h*.095,h*.16],tint,[.07,a,.21])
        for(let j=0;j<7;j++){
          const len=h*(.08+this.rng()*.18)
          this.piece('leaf',at(q[0],q[2],j*2.4,h*.118,q[1]-.71*len),[h*.023,len,h*.016],
            j%2?tint:this.pick(greens),[.08,j,.16],'grass')
        }
      }
    }
    if(cuttable) this.group=this.root
    this.solid(x,z,h*.092)
  }
  mushroom(x:number,y:number,z:number,h:number,color=0xe85545){
    this.path([[x,y-.14,z],[x+.09*h,y+.48*h,z],[x,y+.82*h,z]],.128*h,0xffdcaf,.74)
    this.piece('round',[x,y+h*.73,z],[h*.42,.104*h,.42*h],milk)
    this.piece('round',[x,y+h*.84,z],[h*.46,h*.195,h*.46],color,[.06,0,.09])
    for(let j=0;j<6;j++) this.piece('stone',at(x,z,j*tau/6,.29*h,y+.989*h),[.061*h,.026*h,.064*h],milk)
  }
}
