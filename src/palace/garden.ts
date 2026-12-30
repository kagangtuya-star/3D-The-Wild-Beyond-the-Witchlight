import { at, brass, cos, hypot, milk, oak, shot, sin, tau, type Point } from '../hither/craft'
import { Mason } from '../masonry'

export const ivory=0xffebd2, azure=0x4097b2,berry=0xc12d64,teal=0x207968,ink=0x352b56
export const h=9.144, lawn=-6.096
const greens=[0x366643,0x368358,0x86b742,0x69a44b,0x387952]
const flowers=[0xfd4a74,0xe6285c,0xffbc47,0xfff4bb,0xbf8aea,0xff8ca5]

export function vine(w:Mason,path:Point[],size:number){
  w.path(path,size*.82,0x3f7834,.982)
  path.forEach(([x,y,z],i)=>{
    const a=i*2.38
    w.piece('leaf',at(x,z,a,size*1.18,y+.18),[size*.68,size*1.65,size*.34],w.pick(greens),[1.05,a,.28])
    if(i%2===0) w.piece('stone',at(x,z,a+1.4,size*.92,y+.12),[size*.58,size*.52,size*.58],w.pick(greens))
    if(i%3===0) w.piece('round',at(x,z,a+.7,size*.95,y+size*.55),[size*.52,size*.48,size*.52],w.pick(flowers))
  })
}
function bed(w:Mason,x:number,z:number,r:number,c:number){
  for(let i=0;i<18;i++){
    const a=i*2.4,d=r*Math.sqrt(i/18),b=.54+w.rng()*.41
    w.piece('stone',at(x,z,a,d,lawn+b*.45),[.71,b*.66,.69],w.pick(greens))
    w.piece('stone',at(x,z,a,d,lawn+b+.12),[.28,.23,.28],i%4?c:w.pick(flowers))
    w.piece('leaf',at(x,z,a,d,lawn+b+.32),[.09,.11,.09],milk)
  }
}
function guard(w:Mason,x:number,z:number,stag:boolean){
  const b=lawn+3.048
  w.piece('disk',[x,lawn+1.5,z],[9.2,3.07,9.2],ivory)
  for(let i=0;i<42;i++){
    const a=i*tau/42
    if(stag?i>17&&i<24:i>7&&i<12) continue
    w.box(at(x,z,a,9.3,b+.63),[1.49,1.4,.66],ivory,a,'paint')
    w.group=w.deck.high
    w.box(at(x,z,a,9.3,b+5.21),[1.48,7.85,.61],w.pick(w.colors),a,'paint')
    w.box(at(x,z,a,9.3,b+9.1),[1.48,.31,.84],brass,a,'paint')
    if(i%4===1) w.piece('leaf',at(x,z,a,9.3,b+9.5),[.46,1.43,.46],ivory)
    w.group=w.deck.base
    if(i%3===1) w.piece('stone',at(x,z,a,6.97,b+.84),[2.13,1.68,2.21],w.pick(greens))
  }
  w.group=w.deck.high
  w.willow(x-3,z-2,b,stag?9:13)
  w.group=w.deck.base
  w.piece('disk',[x,b+.41,z],[2.53,.82,2.53],ivory)
  for(const s of [-1,1]){
    for(const d of [-1,1]) w.path([[x+.52*s,b+2.43,z+d],[x+.6*s,b+1.73,z+d*1.21],[x+.62*s,b+.81,z+d]],.21,ink)
    if(stag) for(let i=0;i<4;i++) w.path([[x,b+3.8,z+1.6],[x+s*.89,b+4.51,z+1.44],[x+s*(1.26+i*.24),b+5.48-i*.23,z+1.27-i*.33]],.094,brass)
  }
  w.piece('round',[x,b+2.44,z],[.81,.84,1.62],ink)
  w.piece('stone',[x,b+3.35,z+1.37],[stag?.63:1.22,1.12,.91],stag?ink:brass)
  w.piece('round',[x,b+3.48,z+2],[.57,.59,.64],ink)
  for(const s of [-1,1]) w.piece('leaf',[x+.29*s,b+3.62,z+2.52],[.09,.11,.09],gold,undefined,'light')
}
const gold=0xffc65f
export function garden(w:Mason){
  w.entry=shot([1.4,1.65,56],[0,16,13])
  w.level('G',lawn,shot([0,111,72],[0,lawn,57]),w.entry)
  const onLawn=(x:number,z:number)=>hypot(x/40,(z-46)/37)<1&&z>21
  w.deck.ground.push(onLawn,(x,z)=>Math.abs(x)<4.1&&z>79&&z<103,(x,z)=>hypot(x+36,z-70)<9||hypot(x-41,z-46)<9)
  const east=(x:number,z:number)=>z>20&&z<42&&Math.abs(x-34-(z-20)*.311)<1.46
  w.deck.ground.push(east,(x,z)=>Math.abs(x)<32&&z>21.5&&z<30.5)
  w.profile(24,84,(i,j)=>{
    const a=i*tau/84,r=j<3?[.68,.88,1.02][j]:(24-j)/21
    const y=j===0?-22:j===1?-12:j===2?lawn-.7:lawn+.031*sin(i+j)
    return [40*sin(a)*r*(1+(j<2?.05*sin(7*a):0)),y,46+37*cos(a)*r*(1+(j<2?.05*cos(6*a):0))]
  },(_,j)=>j===0?0x7b698a:j===1?0x9f8ba8:j===2?0xd9c2cc:w.pick([0x659449,0x619d55,0x669950]))
  for(let j=0;j<104;j++){
    const a=j*tau/104,x=40*sin(a),z=46+37*cos(a)
    if(z<22||Math.abs(x)<4.35||hypot(x+36,z-70)<9||hypot(x-41,z-46)<9) continue
    w.box([x,lawn+.56,z],[2.51,1.33,.79],ivory,a,'paint')
    w.group=w.deck.high
    w.box([x,-.06,z],[2.57,12.19,.77],w.pick(w.colors),a,'paint')
    w.box([x,6,z],[2.71,.44,1.08],brass,a)
    for(let k=0;k<5;k++) w.piece('stone',at(x,z,a+k*1.9,.48,6-k*.53),[1.19,.94,.89],w.pick(greens))
    if(j%3===0) vine(w,Array.from({length:13},(_,i)=>at(x+sin(i),z,a,1.1,6-i*.94)),.35)
    w.group=w.deck.base
  }
  w.box([0,lawn-.54,92],[8.81,1.07,22],ivory,0,'paint')
  for(const z of [87,94,101]){
    for(const s of [-1,1]){
      w.box([s*3.7,lawn-7.5,z],[1.2,13.5,1.4],0xd8c3ce,0,'paint')
      w.box([s*3.7,lawn-1.2,z],[1.5,.45,1.7],brass,0,'paint')
    }
    w.box([0,lawn-1.4,z],[8.2,.7,1.2],0xcbb6c8,0,'paint')
  }
  for(let i=0;i<18;i++){
    const a=i*tau/18,x=39*sin(a),z=46+36*cos(a)
    if(z<26) continue
    w.piece('stone',[x,-13-w.rng()*5,z],[7+w.rng()*4,8+w.rng()*4,7+w.rng()*4],w.pick([0x9985a4,0xb49db8,0x857396]))
  }
  for(const s of [-1,1]){
    const x=s<0?-36:41,z=s<0?70:46
    w.piece('log',[x,-14,z],[9.23,16.3,9.23],0x947492,[Math.PI,0,0])
    for(let j=0;j<9;j++){
      const a=tau*j/9
      w.piece('leaf',at(x,z,a,8.43,-10),[1.44,7.8,1.29],0xd4b8ce)
    }
    for(let i=0;i<10;i++){
      const x=(i*.46+.17)*s
      w.beam([x,lawn,83],[x,0,83],.067,0xdfe7ff,true)
      w.piece('leaf',[x,0,83],[.19,.52,.19],brass)
    }
    for(const b of [lawn+.5,-.48]) w.box([s*2.18,b,83],[4.45,.14,.18],brass)
    for(let i=0;i<8;i++) w.lamp([s*4,lawn,86+i*2.1],1.52)
  }
  guard(w,-36,70,false);guard(w,41,46,true)
  for(let j=0;j<18;j++) w.box([-21-j*.36,lawn+.17*j,70],[.41,.29,2.4],ivory,0,'paint')
  for(let j=0;j<50;j++) w.box([34+j*.14,-.16-j*.061,20+j*.45],[3,.36,.55],ivory,-.25,'paint')
  w.box([0,-.47,26],[64,.93,9],ivory,0,'paint')
  for(let j=0;j<36;j++){
    const y=-j*.16933,z=30+j*.458
    w.box([0,y-.17,z],[4.13,.34,.54],ivory,0,'paint')
    for(const s of [-1,1]){
      w.box([s*2.15,y+.44,z],[.29,1.29,.5],brass)
      if(j%6===0) w.lamp([s*2.15,y+1.06,z],1.52)
    }
  }
  w.heights=(n,x,z)=>n?w.levels[n].y:east(x,z)?-.16-(z-20)*.136:
    Math.abs(z-70)<1.22&&x<-21&&x>-27.5?lawn+(-21-x)*.47:hypot(x+36,z-70)<9||hypot(x-41,z-46)<9?lawn/2:
    Math.abs(x)<2.2&&z<46.5?Math.min(0,(30-z)*.37):z<30?0:lawn
  const creek=(points:number[][])=>{
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[u,v]=points[i]
      const d=hypot(u-x,v-z)
      for(let j=0;j<d*2;j++){
        const t=j/(d*2)
        w.piece('disk',[x+t*(u-x),lawn+.072,z+t*(v-z)],[1,.052,1],azure)
        if(j%3===0) w.piece('leaf',[x+t*(u-x),lawn+.142,z+t*(v-z)],[.36,.024,.059],ice)
      }
    }
  }
  creek([[-39,50],[-32,47],[-26,48],[-28,56],[-22,59],[-16,57],[-16,50],[-19,47],[-17,43],[-11,41],[-8,48],[0,44],[10,48],[15,45]])
  creek([[18,52],[21,58],[14,64],[17,70],[24,71],[23,76]])
  w.piece('disk',[18,lawn+.09,46],[7.23,.13,9.36],azure)
  for(let i=0;i<46;i++){
    const a=i*2.4,d=2+w.rng()*5
    w.piece('disk',at(18,46,a,d,lawn+.19),[.39,.069,.47],teal)
    if(i%3===0) w.piece('leaf',at(18,46,a,d,lawn+.34),[.21,.24,.21],ivory)
  }
  for(let i=0;i<12;i++){
    const a=i*tau/12
    w.piece('log',at(-1.7,64,a,5.21,lawn+1.46),[.79,3.16,.75],w.pick([0x7c706f,0x857477]),[.11,a,.12])
    w.piece('stone',at(-1.7,64,a,5.21,lawn+2.97),[.86,.47,.73],teal)
    w.piece('leaf',at(-1.7,64,a,4.48,lawn+1.74),[.17,.41,.13],ice,[0,a,0],'light')
  }
  w.group=w.deck.high
  w.spire(6,76,lawn+3.37,4.25,4,.42,[0x4375b9,ivory,berry,ivory])
  w.group=w.deck.base
  for(let i=0;i<8;i++) w.beam(at(6,76,i*tau/8,3.56,lawn),at(6,76,i*tau/8,3.56,lawn+3.62),.087,brass,true)
  w.box([6,lawn+.67,76],[3.47,1.36,1.73],teal)
  for(let i=0;i<7;i++) w.piece('disk',at(6,76,i*tau/7,1.12,lawn+1.4),[.24,.09,.24],ivory)
  for(let i=0;i<12;i++){
    bed(w,-27+5*sin(i*.524),39+5*cos(i*.524),1.2,flowers[i%6])
    w.piece('log',at(-27,39,i*.524,6.71,lawn+.87),[.09,1.76,.09],brass)
  }
  w.piece('ring',[-27,lawn+1.61,39],[6.72,.48,6.72],brass)
  w.piece('log',[-22,lawn+.58,54],[.83,1.26,.82],oak)
  w.beam([-22,lawn+1.11,54],[-21,lawn+2.17,54],.081,oak,true)
  w.piece('leaf',[-21.81,lawn+1.64,54],[.62,.47,.18],ice)
  for(let i=0;i<3;i++) w.piece('disk',[-7,lawn+.34+i*.61,48],[1.63-.48*i,.6,1.63-.48*i],ivory)
  for(let j=0;j<8;j++){
    const a=j*tau/8
    for(let k=0;k<17;k++) w.piece('round',at(-7,48,a,k*.086,lawn+1.81+k*.16-k*k*.014),[.11,.11,.11],ice,undefined,'light')
  }
  for(let i=0;i<7;i++) for(let j=0;j<22;j++){
    const a=Math.PI*j/21
    w.piece('round',[-7+(3+i*.12)*cos(a),lawn+1.51+(3+i*.12)*sin(a),48],[.13,.13,.13],flowers[i%6],undefined,'light')
  }
  for(let j=0;j<115;j++){
    const x=w.rng()*72-36,z=32+w.rng()*47
    if(!onLawn(x,z)||hypot(x/40,(z-46)/37)>.91||Math.abs(x)<4||hypot(x-6,z-76)<5||hypot(x+1.7,z-64)<6.81||hypot(x-18,z-46)<8.6) continue
    bed(w,x,z,1.43,w.pick(flowers))
    if(j%5===1&&Math.abs(x)>10&&hypot(x+7,z-48)>8){
      w.willow(x,z,lawn,7.2)
      for(let i=0;i<17;i++) w.piece('round',at(x,z,i*2.4,2.39,lawn+4.63+w.rng()),[.18,.21,.18],i%2?gold:ice)
    }
  }
  for(const s of [-1,1]) for(let j=0;j<7;j++){
    bed(w,s*4,32+j*2.1,1.25,j%2?berry:ivory)
    w.lamp([s*2.9,lawn+.31,32+j*2.1],1.21)
  }
  for(const [i,x,z,r] of [[1,0,84,16],[2,-6,74,54],[3,6,76,13],[4,-2,64,19],[5,-7,48,14],[6,-22,54,11],[7,-27,39,21],[8,18,46,26],[9,-36,70,26],[10,41,46,26]]) w.mark('P'+i,x,z,r)
}
const ice=0xb9ecff
