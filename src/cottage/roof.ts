import * as T from 'three'
import type { Point } from '../scene'
import { Workshop, bark, brass, moss, oak, tau, v } from './workshop'

type Gable=[x:number,z:number,y:number,width:number,length:number,rise:number,lean:number,turn?:boolean]
export function roofs(w:Workshop, roof:T.Group, custom?:Gable[]) {
  w.group=roof
  const vertices:number[]=[], colors:number[]=[]
  function face(a:Point,b:Point,c:Point,color:number,shade=1) {
    vertices.push(...a,...b,...c)
    const rgb=new T.Color(color).multiplyScalar(shade)
    for(let i=0;i<3;i++) colors.push(...rgb.toArray())
  }
  const slate=[0x204c57,0x306870,0x417b74,0x37626a,0x4f8981,0x315264,0x446775]
  const fern=[0x597e45,0x96a94c,0x6d9d4c,0x44876a]
  function gable(x:number,z:number,y:number,width:number,length:number,rise:number,lean:number,turn=false) {
    const place=(u:number,h:number,d:number):Point=>turn?[x+d,y+h,z-u]:[x+u,y+h,z+d]
    const rows=Math.ceil(rise*2.35), cols=Math.ceil(length*1.76)
    const pt=(s:number,t:number,d:number,lift=0) => {
      const bend=lean*(t*t*t-.28*Math.sin(Math.PI*t))
      const sweep=(.14+.48*t)*Math.pow(Math.abs(2*d/length),3)
      return place(s*(1-t)*width*.5+bend+s*lift*.65,rise*(.38*t+.62*t*t)+sweep+lift,d+.39*t*t)
    }
    for(const side of [-1,1]) {
      for(let j=0;j<rows;j++) {
        const t=j/rows, high=(j+1)/rows
        for(let k=0;k<cols;k++) {
          const left=(k/cols-.5)*length,right=((k+1)/cols-.5)*length
          const mid=(left+right)/2
          const c=w.pick(w.rng()<.12+(1-t)*.13?fern:slate)
          const a=pt(side,t,left,.055), b=pt(side,t,right,.055)
          const l=pt(side,high,left), r=pt(side,high,right)
          const tip=pt(side,t-.14/rows,mid,.065)
          const tone=.8+w.rng()*.36
          face(a,tip,l,c,tone);face(l,tip,r,c,tone*.94);face(tip,b,r,c,tone*.84)
          face(a,tip,pt(side,t,left),bark);face(b,tip,pt(side,t,right),bark)
          face(pt(side,t,left),tip,pt(side,t,right),bark)
        }
      }
      for(const end of [-1,1]) {
        const d=end*length/2
        for(let i=0;i<rows;i++){
          const t=i/rows, h=(i+1)/rows
          const a=pt(side,t,d), b=pt(side,h,d), c=pt(0,t,d), e=pt(0,h,d)
          face(a,b,c,i%2?oak:0xa36540);face(b,c,e,i%2?oak:0xa36540)
          w.beam(a,b,.16,bark)
          w.beam(pt(side,t,d+.095*end),pt(side,h,d+.095*end),.045,brass,true)
        }
        const endPoint=pt(side,0,d)
        w.path([endPoint,place(side*(width*.5+.24),.28,d),place(side*(width*.5+.28),.54,d)],.108,bark,.72)
      }
      w.beam(pt(side,0,-length/2),pt(side,0,length/2),.18,bark)
      for(let j=0;j<length*3;j++){
        const d=(w.rng()-.5)*length
        const [a,h,b]=pt(side,0,d)
        w.piece('stone',[a,h+.05,b],[.23,.14,.32],w.pick(fern))
        if(w.rng()>.42) w.piece('leaf',[a,h-.24,b],[.088,.24+w.rng()*.45,.11],moss)
      }
    }
    for(const end of [-1,1]) {
      const d=end*length/2
      const top=pt(0,1,d)
      w.beam(place(0,-.1,d),top,.14,bark)
      const [a,h,b]=top
      w.path([top,[a+.13,h+.4,b],[a+.08,h+.69,b],[a-.12,h+.83,b]],.078,brass,.78)
      w.piece('stone',[a-.12,h+.84,b],[.12,.14,.12],brass)
      if(rise<1.7) continue
      const radius=Math.min(.69,rise*.165)
      const center=place(-lean*.07,rise*.34,d+.29*end)
      const rot:Point=[Math.PI/2,turn?Math.PI/2:0,0]
      w.piece('disk',center,[radius,.111,radius],0xff7023,rot,'light')
      w.piece('ring',center,[radius,1.5,radius],bark,rot)
      const hub=place(-lean*.07,rise*.34,d+.373*end)
      w.piece('ring',hub,[radius*.96,.7,radius*.96],brass,rot)
      for(let i=0;i<8;i++) {
        const a=i*tau/8
        w.beam(hub,place(-lean*.07+Math.cos(a)*radius,rise*.34+Math.sin(a)*radius,d+.374*end),.048,bark)
      }
      w.piece('stone',hub,[.108,.108,.108],brass)
    }
    for(let i=0;i<cols;i++) w.beam(pt(0,1,(i/cols-.5)*length),pt(0,1,((i+1)/cols-.5)*length),.107,0x844931,true)
  }
  const gables:Gable[]=custom??[
    [-1,-.5,14.82,10.35,9.4,6.22,1.86],[-7.52,0,10.87,5.7,16.24,3.98,-.94],
    [-1.45,5.38,10.88,6.4,3.6,2.46,.68],[4.65,4.52,10.83,9.3,7.32,3.87,1.24],
    [5.15,-4.51,10.87,5.46,8.4,3.2,-1,true],[-1.12,-5.96,10.88,6.22,4.3,2.45,.66],
    [4.63,-.51,10.8,3.95,4.4,1.66,-.42],
  ]
  for(const spec of gables) gable(...spec)
  if(!custom) for(const [x,z,y,dx] of [[-4.2,-1,17.4,-.8],[6.85,2.64,12.3,.83],[-7.83,-4,13.3,-.54]]) {
    const a:Point=[x,y,z], b:Point=[x+dx,y+2.2,z+.3], c:Point=[x+dx*.64,y+3.56,z+.2]
    w.beam(a,b,.79,0x723d39)
    w.beam(b,c,.76,0x7a3f38)
    for(let j=0;j<10;j++) {
      const p=(j<6?v(a).lerp(v(b),j/6):v(b).lerp(v(c),(j-6)/4))
      w.box(p.toArray(),[.85,.075,.85],0x522f39,.08)
    }
    w.box(c,[1.03,.34,1.03],0x51303a)
    w.box([c[0],c[1]+.19,c[2]],[.66,.1,.66],0x261e2a)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  const tiles=new T.Mesh(geo,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,flatShading:true}))
  tiles.castShadow=tiles.receiveShadow=true
  roof.add(tiles)
}
