import { PointLight } from 'three'
import { Mason,type XY } from '../masonry'
import { bark,brass,cos,hypot,milk,oak,shot,sin } from '../hither/craft'
import { crystals,landscape } from './land'

// Centre lines traced in local metres. Intersecting sweeps open into each other.
const mine:XY[][]=[
  [[-15,-11],[-13,-8],[-11,-7],[-13,-5],[-13,0],[-10,3],[-6,3],[-2,1],[3,-4],[5,-6],[6,-8],[8,-10],[12,-10],[14,-8],[14,-6],[11,-5],[8,-5],[5,-6]],
  [[-13,0],[-10,-3],[-8,-4],[-6,-8],[-7,-10],[-5,-11],[-3,-10],[-2,-6],[-3,-3],[-6,0],[-11,0]],
  [[5,-6],[2,-7],[1,-10],[3,-11],[4,-10],[5,-6],[7,-3],[12,1],[12,6],[10,9],[7,9],[4,4],[1,3],[0,5],[3,8],[1,9],[-4,6],[-6,6],[-7,8],[-3,10],[-4,11],[-9,11],[-12,7],[-14,8],[-12,12]],
  [[12,1],[11,-1],[14,-2],[14,1],[12,1]],
]
const lair:XY[][]=[
  [[-15,-10],[-10,-8],[-11,-4],[-8,-3],[1,-5],[4,-8],[7,-7],[11,-8]],
  [[-8,-3],[-6,0],[-10,2],[-11,7]],
  [[1,-5],[5,-2],[7,3],[3,6],[0,9]],
]
export function caverns(w:Mason,narrow:boolean){
  const paths=narrow?mine:lair
  const halls: [number,number,number][]=narrow?[[5,-6,1.39],[-10,3,1.24],[12,1,1.22],[-4,6,1.3]]:
    [[-11,7,3.43],[7,3,5.5],[11,-8,2.79],[0,9,2.36],[-8,-3,1.53]]
  const widths=narrow?.4572:1.12
  const segments=paths.flatMap(path=>path.slice(1).map(([a,b],i)=>{
    const [x,z]=path[i],u=a-x,v=b-z,len=u*u+v*v
    return (p:number,q:number)=>{
      const t=Math.max(0,Math.min(1,((p-x)*u+(q-z)*v)/len))
      return (p-x-u*t)**2+(q-z-v*t)**2
    }
  }))
  function edge(x:number,z:number){
    let d=Infinity
    for(const line of segments) d=Math.min(d,line(x,z))
    d=Math.sqrt(d)-widths
    for(const [a,b,r] of halls) d=Math.min(d,hypot(x-a,z-b)-r)
    return d
  }
  const wall=narrow?2.4384:3.1
  const ceiling=w.layer()
  w.box([0,wall+.56,0],[31,.43,25],0x453454,0,'paint')
  for(let i=0;i<430;i++){
    const x=w.rng()*30-15,z=w.rng()*24-12
    w.piece('stone',[x,wall+.67,z],[1.46,.4+w.rng()*.24,1.36],w.pick(w.colors))
  }
  w.group=w.root
  landscape(w,{region:'cave',relief:(x,z)=>Math.min(1,Math.max(0,edge(x,z)*2.4))*(wall+.21*cos(x*2.4+z)*sin(z*3)),
    clear:()=>0})
  w.allows=(x,z)=>Math.abs(x)<15&&Math.abs(z)<12&&edge(x,z)<-.087
  w.home=shot([1,35,8],[0,1,0])
  w.entry=narrow?shot([-6.56,1.65,3],[-10,1.06,3]):shot([5,1.65,7],[7,.53,3])
  if(narrow){
    const glow=new PointLight(0xffa44c,7,5)
    glow.position.set(-10.28,1.24,3.52)
    w.root.add(glow)
  }
  const gems=[0xff4076,0x77ebbd,0xaf70ff,0x67afff,0xffc653]
  for(let i=0;i<4200;i++){
    const x=w.rng()*30-15,z=w.rng()*24-12,d=edge(x,z)
    if(d<.31||d>.82) continue
    const y=w.ground(x,z)
    w.piece('stone',[x,y-.62,z],[.35,.98,.32],w.pick(w.colors),[.08,i,.12])
    if(i%7===0) crystals(w,x,z,y-.55,.91,gems[Math.abs(Math.floor(x*.21+z*.28+7))%5])
  }
  for(const path of paths) for(let i=1;i<path.length;i++){
    const [x,z]=path[i],[a,b]=path[i-1],angle=Math.atan2(x-a,z-b)
    if(narrow){
      for(const s of [-1,1]){
        const u=x+s*cos(angle)*.45,v=z-s*sin(angle)*.45
        w.beam([u,.21,v],[u,2.59,v],.072,oak,true)
        if(s>0&&i%2) w.lamp([u,1.48,v],.53)
      }
      w.box([x,2.56,z],[1.23,.15,.16],bark,angle)
      w.box([x,.26,z],[.91,.046,.12],brass,angle)
    }
  }
  for(const [x,z,r] of halls){
    if(narrow){
      w.box([x+.45,.48,z-.3],[.61,.47,.83],oak)
      for(let i=-1;i<=1;i++) w.box([x+.45+i*.21,.48,z-.3],[.042,.52,.86],brass)
      crystals(w,x+.45,z-.3,.69,.56,0xf8ca55)
      w.lamp([x-.33,.26,z+.65],1.23)
    }else{
      const length=r*.17+.72
      for(let j=0;j<7;j++){
        const u=x+length*(j-3)/3,b=.54-.024*(j-3)**2
        for(const s of [-1,1]){
          w.path([[u,.31+b,z],[u+.08,.26+b*.87,z+s*b*.78],[u+.12,.23+b*.42,z+s*b],[u+.13,.21,z+s*b*.75]],.069,milk,.83)
        }
        w.piece('stone',[u,.34+b,z],[.14,.12,.15],milk)
        if(j<6) w.beam([u,.31+b,z],[u+length/3,.85-.024*(j-2)**2,z],.083,milk,true)
      }
      w.piece('stone',[x-length-.36,.51,z],[.38,.31,.36],milk)
      w.piece('stone',[x-length-.69,.37,z],[.28,.16,.24],milk)
      for(const s of [-1,1]) w.piece('round',[x-length-.54,.55,z+s*.25],[.13,.11,.09],bark)
      for(let i=0;i<24;i++){
        const a=i*2.4,u=x+sin(a)*r*.91,v=z+cos(a)*r*.91
        if(edge(u,v)>-.63) crystals(w,u,v,.2,.32+w.rng(),0xe65879)
      }
    }
  }
  return ceiling
}
