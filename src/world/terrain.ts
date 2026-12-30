import * as T from 'three'
import { random, type Point } from '../scene'
import { Workshop, tau } from '../cottage/workshop'

// Metres on the display model, not metres in Prismeer. North is -Z.
export const regions = {
  yon: [-15,-1,8.3,14.4,-.25],
  hither: [-1,9.3,9.4,10.3,.1],
  thither: [15,-.6,9.2,14.8,.24],
  palace: [0,-3,3.49,3.47,0],
} as const
type Region=keyof typeof regions
const rngSeed=2881
const {sin,cos,abs}=Math

function relief(id:Region,x:number,z:number){
  const waves=.31*cos(.71*x+.37*z)+.23*sin(1.2*z-.41*x)+.13*sin(2.8*x+z)
  switch(id){
    case 'yon': return 1.78+waves*1.6+.9*cos(x*.7+z*.23)-.086*z
    case 'hither': return Math.max(0,waves-.1)*.89
    case 'thither': return 1.03+waves+.21*cos(z*.63)-z*.047
    case 'palace': return 3.1
  }
}
const stream=(z:number)=>14.3+sin(z*.84)*1.43+sin(z*.42)*1.6
export function terrain(w:Workshop,only?:Region) {
  const rng=random(rngSeed)
  const positions:number[]=[],colors:number[]=[]
  function triangle(a:Point,b:Point,c:Point,color:number,light:number){
    positions.push(...a,...b,...c)
    const rgb=new T.Color(color).multiplyScalar(light)
    for(let i=0;i<3;i++) colors.push(rgb.r,rgb.g,rgb.b)
  }
  for(const id of Object.keys(regions) as Region[]){
    if(only&&id!==only) continue
    const [cx,cz,rx,rz,slant]=regions[id]
    const rim=(a:number)=>1+.06*sin(5*a+cx)+.038*cos(9*a+cz)+.027*sin(16*a)
    const columns=120,rows=id==='palace'?10:36
    let prev:Point[]=[]
    for(let j=0;j<=rows+4;j++){
      const row:Point[]=[]
      for(let i=0;i<columns;i++){
        const a=i*tau/columns, k=j-rows
        const r=rim(a)*(j<rows?(j+(j?rng()*.64-.32:0))/rows:[1,1.017,.99,.89,.68][k])
        const z=cz+rz*r*sin(a), x=cx+rx*r*cos(a)+slant*(z-cz)
        const y=relief(id,x,z)
        row.push([x,k<=0?y:[y, y-.38,-.87-rng()*.47,-2.42-rng()*.66,-3.52][k],z])
      }
      if(j) for(let i=0;i<columns;i++){
        const n=(i+1)%columns,a=prev[i],b=row[i],c=row[n],d=prev[n]
        const [x,y,z]=b
        const f=(sin(x*1.81)+sin(.62*z+x*.44)+cos(z*1.28))*.31
        let tint:number
        if(j>rows) tint=j===rows+1?0x7e8063:j===rows+4?0x424258:id==='yon'?0x575376:0x805953
        else if(id==='hither') tint=y<.04?(f<0?0x288c94:0x51b6ad):f>.07?0xaaba59:0x7a9d45
        else if(id==='thither') tint=abs(x-stream(z))<.33||Math.hypot(x-15.8,z-3.7)<1.94?0x4ebaca:f>.09?0xaec955:0x70a04d
        else tint=id==='yon'?(f>.34?0x797fa4:0x514b75):0xa0c35a
        triangle(a,b,c,tint,.84+rng()*.24)
        if(j>1) triangle(a,c,d,tint,.89+rng()*.26)
      }
      prev=row
    }
    for(let i=0;i<columns;i++) triangle(prev[i],prev[(i+1)%columns],[cx,-4.6,cz],0x4c495a,.92)
    for(let i=0;i<96;i++){
      const a=i*tau/96,r=rim(a)*(.9+rng()*.103)
      const z=cz+rz*r*sin(a),x=cx+rx*r*cos(a)+slant*(z-cz)
      const y=relief(id,x,z)
      w.piece('stone',[x,y-1.14,z],[.54+rng()*.56,1.04+rng()*.47,.48+rng()*.68],w.pick(
        id==='yon'?[0x72628b,0x4c506b,0x5a5780]:[0x86635d,0x957763,0x605369]),[.14,a,.15])
    }
    if(id==='palace') continue
    for(let i=0;i<(id==='thither'?495:238);i++){
      const a=rng()*tau,r=Math.sqrt(rng())*.95
      const z=cz+rz*r*sin(a),x=cx+rx*r*cos(a)+slant*(z-cz),y=relief(id,x,z)
      if(id==='yon'){
        if(Math.hypot(x+11,z+7)<2.65||Math.hypot(x+16,z-5)<2.1) continue
        const h=(.84+2.78*rng()**2)*(1-z*.038)
        const width=.4+rng()*.91
        const lean=(rng()-.5)*1.43
        for(let k=0;k<4;k++){
          const s=width*(1-k*.191)
          w.piece('stone',[x+lean*k/4,y+h*(k*.24-.035),z],[s,h*(k===3?.374:.52),s*.81],
            w.pick(k===3?[0x888bb7,0x9daace,0xb4aed7]:[0x424876,0x4b5581,0x6c6898]),[.16,.16*i,-lean*.28])
        }
        continue
      }
      const marsh=id==='hither'
      if(marsh && (Math.hypot(x+4.87,z-3.9)<2.34 || abs(x+.64*z-1)<.58)) continue
      if(!marsh && (abs(x-stream(z))<1.24 || Math.hypot(x-15.8,z-3.7)<2.76)) continue
      if(marsh && (y<.039 || rng()<.46)){
        w.piece('disk',[x,y+.015,z],[.09+rng()*.29,.017,.058],w.pick([0x7ad6ce,0x9cd3ae,0x52989e]))
        if(i%3===0){
          for(let k=0;k<5;k++) w.piece('disk',[x+.26*cos(k*2.3),y+.029+k*.009,z+.29*sin(k*2.3)],[.172,.019,.14],k%2?0x91b644:0x4b9160)
          for(let k=0;k<6;k++) w.piece('leaf',[x+.09*cos(k),y+.127,z+.09*sin(k)],[.057,.148,.072],0xff9bb2,[0,-k,-.72])
        }
        continue
      }
      const h=(marsh?.62:.98)*(1+rng()*1.16)
      const tone=marsh?w.pick([0x528445,0x98b444,0x408658]):w.pick([0x237457,0x358553,0x719e42,0x99af40,0x468143,0xce9037,0xedac40])
      const lean=(rng()-.5)*h*.44
      w.path([[x,y-.24,z],[x-lean*.29,y+h*.36,z],[x+lean,y+h*.78,z]],h*.094,0x694037,.65)
      for(let k=0;k<4;k++){
        const u=x+lean+cos(k*2.1)*.23*h,v=z+sin(k*2.1)*.21*h
        w.piece('stone',[u,y+h*(.68+k*.082),v],[h*.353,h*(marsh?.13:.29),h*.309],tone,[.12,k,.19])
        for(let j=0;j<3;j++) w.piece('leaf',[u+cos(j*2.1)*h*.221,y+h*(.74+k*.082),v+sin(j*2.1)*h*.21],
          [h*.133,h*.226,h*.128],tone,[0,-j*2.1,-.97])
        if(k===1) w.beam([x,y+h*.31,z],[u,y+h*.76,v],h*.058,0x563037,true)
      }
    }
  }
  const ground=new T.BufferGeometry()
  ground.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  ground.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  ground.computeVertexNormals()
  const mesh=new T.Mesh(ground,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true,roughness:.84,metalness:.03}))
  mesh.receiveShadow=mesh.castShadow=true
  w.root.add(mesh)
}
