import { Mason } from '../masonry'
import { at,bark,brass,cos,hypot,iron,milk,oak,shot,sin,tau,wood,type Point } from '../hither/craft'
import { autumn,flower,landscape,rim,stump,summer,tree } from './land'
import { cauldron,web } from './fen'

function supper(w:Mason,x:number,z:number,y:number,small:boolean){
  const l=small?1.55:5.49,b=small?.83:1.24
  for(let j=-3;j<=3;j++) w.box([x+j*b*.28,y+.94,z],[b*.28,.14,l],w.pick(wood))
  w.box([x,y+1.02,z],[b*.77,.039,l+.08],0xb73853)
  for(const s of [-1,1]){
    for(const d of [-1,1]) w.beam([x+b*.81*s,y,z+d*l*.43],[x+b*.72*s,y+.93,z+d*l*.41],.107,bark,true)
    w.box([x+s*.4*b,y+1.05,z],[.059,.03,l],brass)
    for(let i=0;i<(small?1:5);i++){
      const v=z+(small?0:(i-2)*1.05),u=x+b*s*.63
      w.piece('disk',[u,y+1.049,v],[.27,.045,.27],milk)
      w.piece('ring',[u,y+1.08,v],[.24,.24,.24],brass)
      w.piece('round',[u,y+1.13,v],[.16,.083,.12],0xd87832)
      w.piece('log',[u,y+1.17,v-.32],[.089,.23,.08],brass)
      w.piece('disk',[x+s*(b+.46),y+.29,v],[.36,.61,.36],oak)
      w.piece('round',[x+s*(b+.46),y+.61,v],[.42,.13,.42],0x258c8f)
    }
  }
  for(let j=0;j<3;j++) w.piece('disk',[x,y+1.18+j*.23,z],[.42-j*.09,.23,.42-j*.09],j%2?0xfa7193:milk)
  for(let j=0;j<9;j++) w.piece('round',at(x,z,j*.698,.167,y+1.79),[.063,.072,.063],0xda224c)
  for(let j=0;j<22;j++) w.piece('round',at(x,z,j*tau/22,.4,y+1.25),[.078,.061,.071],milk)
  if(small){
    w.piece('round',[x,y+1.24,z-.59],[.23,.21,.19],0x269497)
    w.piece('disk',[x,y+1.45,z-.59],[.17,.06,.17],brass)
    w.piece('ring',[x+.21,y+1.26,z-.59],[.11,.38,.11],brass,[1.57,0,0])
    w.path([[x-.15,y+1.24,z-.59],[x-.31,y+1.25,z-.59],[x-.39,y+1.39,z-.59]],.071,0x269497,.7)
    w.piece('round',[x,y+1.49,z-.59],[.047,.063,.047],milk)
    w.piece('disk',[x,y+.29,z-1.19],[.36,.61,.36],oak)
    w.piece('round',[x,y+.61,z-1.19],[.42,.13,.42],0x258c8f)
  }
  if(!small) for(const s of [-1,1]){
    for(let i=-1;i<=1;i++){
      const u=x+i*.31,h=y+2.21-.38*Math.abs(i)
      w.beam([x,y+1.06,z+s*1.73],[u,h,z+s*1.73],.052,brass,true)
      w.piece('leaf',[u,h+.15,z+s*1.73],[.074,.23,.07],0xff9c32,undefined,'light')
    }
    for(let i=0;i<22;i++) w.piece('round',at(x,s*2.37+z,i*2.4,.29*w.rng(),y+1.18+w.rng()*.23),[.13,.13,.13],w.pick([0x913458,0xe45445,0xecc149]))
  }
}
export function wheels(w:Mason,x:number,z:number,y:number,r:number){
  for(const s of [-1,1]) for(const d of r<1?[0]:[-1,1]){
    const u=x+s*r*1.84,v=z+d*1.34*r
    const point=(a:number):Point=>[u,y+r+r*sin(a),v+r*cos(a)]
    w.piece('ring',[u,y+r,v],[r,1.6*r,r],bark,[0,0,1.57])
    w.piece('disk',[u,y+r,v],[.24*r,.54*r,.24*r],brass,[0,0,1.57])
    for(let i=0;i<6;i++) w.beam(point(i*.524),point(i*.524+Math.PI),.041,brass,true)
  }
  w.box([x,y+1.57*r,z],[3.43*r,.21,r*5.19],oak)
}
function stage(w:Mason){
  for(let i=0;i<49;i++){
    const x=(i-24)*.45
    w.piece('log',[x,4.3,-9.59+.14*cos(i*1.6)],[.39,6.27,.35],i%2?0x402956:0x302347)
    for(let j=0;j<3;j++) w.piece('leaf',[x,1.51+w.rng()*4.91,-9.06],[.049,.13,.05],milk,undefined,'light')
  }
  w.piece('round',[0,4.33,-8.81],[1.35,1.35,.22],0xffc974,undefined,'light')
  w.piece('round',[.51,4.63,-8.69],[1.14,1.14,.23],0x563166)
  for(let j=0;j<19;j++) w.box([0,1.03,-10+j*.36],[23,.22,.35],w.pick(wood))
  for(const s of [-1,1]){
    w.board([s*9,1.11,-3.61],[s*9,.21,0],1.89)
    for(let j=0;j<5;j++){
      const x=s*(8+j*.62)
      w.piece('log',[x,4,-8],[.56,6.3,.47],j%2?0x853054:0xc33857)
      w.piece('ring',[x,2.42,-8],[.58,.92,.57],brass)
    }
    tree(w,s*12,-8,10,summer)
  }
  for(let i=0;i<65;i++){
    const x=(i-32)*.31,y=7.42-.71*cos(x*.81)
    w.piece('round',[x,y,-8],[.71,.91,.54],0xaa2d4e)
    w.piece('round',[x,y-.88,-7.62],[.099,.12,.1],milk,undefined,'light')
    const p=(t:number):Point=>[7*sin(t),3.79+1.42*sin(t*2),-8.41]
    w.beam(p(i*tau/65),p((i+1)*tau/65),.071,brass,true)
  }
  for(let j=0;j<6;j++) for(let i=-4;i<=4;i++){
    const x=i*2.86,z=1.23+j*1.67-.22*i*i,y=.32+j*.158
    w.box([x,y+.43,z],[2.48,.18,.67],w.pick(wood),-.16*i)
    for(const s of [-1,1]) w.beam([x+s*.96,.05,z+s*i*.14],[x+s*.96,y+.49,z+s*i*.14],.11,bark,true)
    if((i+j)%3===0) flower(w,x,y+.57,z,.29,0xff8145)
  }
  w.entry=shot([0,1.65,5],[0,2.4,-8])
  w.home=shot([6,19,25],[0,2,-2])
}
function village(w:Mason){
  const places=[[ -10,7,3.1,3],[-9,.4,2.55,4],[-3,-4,3.1,4.9],[8,-8,3.63,6],[12,.4,2.24,4.3],[5.6,7,3.2,3.3]]
  for(const [i,[x,z,r,h]] of places.entries()){
    stump(w,x,z,r*.71,h,true)
    w.platform(x,z,r,h+.1)
    w.piece('disk',[x,h,z],[r,.27,r],oak)
    for(let k=0;k<32;k++){
      const a=k*tau/32,b=h+.35+1.71*w.rng()
      w.box(at(x,z,a,r-.18,h+.17),[r*.195,.12,.58],w.pick(wood),a)
      if(k%5===0||cos(a)>.31) continue
      w.beam(at(x,z,a,r-.26,h),at(x,z,a,r-.15,b),.096,bark,true)
      if(k%4===1) w.lamp(at(x,z,a,r-.15,b))
    }
    if(i%2) supper(w,x,z,h+.14,true)
    else{
      w.box([x,h+.2,z],[2,.16,2.6],0xad313f)
      for(let k=0;k<11;k++) w.piece('stone',at(x,z,k*2.4,1.28,h+.33),[.37,.25,.32],w.pick([brass,oak,iron]))
    }
    const [u,v,,b]=places[(i+1)%places.length]
    const a=Math.atan2(u-x,v-z)
    w.board(at(x,z,a,r-.14,h+.16),at(u,v,a+Math.PI,places[(i+1)%places.length][2]-.14,b+.16),1.46,true)
  }
  w.board([-9,3.15,9],[-4,.28,11],1.64,true)
  w.entry=shot([-10,1.65,6.36],[-9,2.64,-1])
  w.home=shot([7,28,29],[0,2,0])
  w.gridY=6.45
}
function instruments(w:Mason){
  for(let i=0;i<3;i++){
    const x=i*3.7-3.7,z=i===1?-4:-1.86
    w.path([[x-1,.22,z],[x+.94,.22,z],[x+1.16,3.86,z],[x+.63,3.67,z],[x-.15,2.62,z],[x-1,2.83,z],[x-1,.22,z]],.12,brass)
    for(let j=-4;j<=4;j++) w.beam([x+j*.21,.26,z],[x+j*.21,2.71+Math.max(0,j)*.23,z],.016,milk,true)
    for(let j=-2;j<=2;j++) w.piece('leaf',[x+.27*j,3.21+.37*cos(j),z],[.14,.39,.12],0xee7f46,[0,0,-j*.43])
    for(let j=0;j<8;j++) w.piece('stone',at(x,z,j*.785,1.1,.32),[.36,.25,.31],w.pick(w.colors))
  }
  const notes=w.layer()
  for(let i=0;i<16;i++){
    const [x,y,z]=at(0,0,i*2.4,4.76,2+sin(i)*1.32)
    w.piece('round',[x,y,z],[.19,.13,.12],milk,undefined,'light')
    w.beam([x+.13,y,z],[x+.13,y+.63,z],.031,brass,true)
    w.piece('leaf',[x+.25,y+.54,z],[.19,.079,.084],milk,[0,0,-.62],'light')
  }
  w.moving.push(t=>{notes.rotation.y=t*.17;notes.position.y=.21*sin(t*2)})
  w.group=w.root
}

export function grove(w:Mason,id:string){
  const tea=id==='tea',dark=id==='meenlock',river=id==='brook',grave=id==='vigil'
  const colors=tea?[0x692d79,0xec5264,0xc751ad,0x6c66d5,0xfd9cbb]:id==='grove-camp'?autumn:dark?[0x31233b,0x593053,0x693642]:summer
  const ditch=(x:number,z:number)=>grave?hypot(x*.91+z*.44,(z*.91-x*.44)*1.89):hypot(x+9,z+6)
  landscape(w,{region:'wood',foliage:tea?colors:undefined,
    bank:river?(x,z)=>Math.abs(x-1.11*sin(z*.41))-4.32:id==='centaur'?(x,z)=>hypot(x-7,(z+6)*1.14)-4.45:undefined,
    relief:dark||grave?(x,z)=>-(grave?.73:4)*Math.min(1,Math.max(0,((grave?1.57:2.34)-ditch(x,z))*1.8)):undefined,
    clear:(x,z)=>dark?ditch(x,z)/6:hypot(x,z)/(id==='theatre'?12:grave?2.1:4.1),
    road:river?(_,z)=>Math.abs(z+.76):id==='feast'?(x,z)=>Math.abs(z-1+.066*x):id==='trail'?(x,z)=>Math.abs(z-.31*x-6):undefined})
  if(!['dryad','village','theatre'].includes(id)) rim(w,colors,tea?21:14,dark?(x,z)=>hypot(x+9,z+4)/5:undefined)
  w.home=shot([6,12,18],[0,1,0])
  if(tea||id==='feast'){
    if(tea){
      supper(w,0,-1,.22,true)
      w.entry=shot([2.3,1.65,1.82],[0,1.16,-1])
      w.home=shot([3,5,8],[0,1,-1])
      for(let j=0;j<270;j++){
        const [x,,z]=at(0,-1,j*2.4,2.21+w.rng()*6,0)
        flower(w,x,.31,z,.26+w.rng()*.54,w.pick(colors))
      }
    }else{
      w.board([8,1.12,-3.74],[8,1.12,3.74],7.47,true)
      w.board([4.3,1.12,.1],[1,.21,.52],1.73)
      supper(w,8,0,1.14,false)
      w.home=shot([-6,10,11],[6,1,0])
      w.entry=shot([4.82,1.65,1.32],[8,1.18,0])
    }
  }else if(river){
    w.board([-6,.34,-.76],[.12,1.24,-.76],2.2,true)
    w.board([.12,1.24,-.76],[6,.34,-.76],2.2,true)
    w.home=shot([10,15,19],[0,1,0])
    w.entry=shot([-7,1.65,-.76],[4,1.4,-.76])
  }else if(id==='dryad'){
    stump(w,1,-2,2.1,1.69)
    for(let i=0;i<7;i++){
      const [x,,z]=at(1,-2,i*.897,4.62,0)
      for(let k=0;k<27;k++){
        const a=k*2.4
        w.piece('leaf',at(x,z,a,w.rng()*.71,.74+w.rng()*.64),[.21,.44,.19],w.pick(autumn),[.77,a,.34],'grass')
      }
    }
    for(let i=0;i<17;i++){
      const a=i*2.4,[x,,z]=at(0,-1,a,6+w.rng()*5,0)
      stump(w,x,z,.48+w.rng()*.61,.68+w.rng())
      w.beam([x,.47,z],[x+3*sin(a+1.3),.42,z+3*cos(a+1.3)],.32,oak,true)
      if(i%3===0) w.mushroom(x,.3,z+1.24,1.18,0xe9862d)
    }
    w.home=shot([7,16,19],[0,0,-1])
    w.entry=shot([-6,1.65,1.9],[1,.91,-2])
  }else if(id==='village') village(w)
  else if(id==='theatre') stage(w)
  else if(dark){
    web(w,-9,-6,2.54,false)
    w.home=shot([2,15,12],[-7,0,-4])
    w.entry=shot([-9,1.65,-3.21],[-9,-1.94,-6])
    for(let j=0;j<12;j++){
      const a=tau*j/12
      w.path([at(-9,-6,a,2.42,.35),at(-9,-6,a,2.09,-.44),at(-9,-6,a+.4,1.84,-2.97)],.14,bark,.8)
      for(const d of [-1,1]) w.piece('leaf',at(-9,-6,a+d*.054,2.06,-.27),[.063,.097,.059],0xff723c,undefined,'light')
    }
  }else if(grave){
    for(let i=-8;i<=8;i++) w.box([i*.137,-.34,i*.066],[.112,.059,1.24],0xc39b64,-.45)
    for(let i=0;i<56;i++){
      const a=i*2.4,x=1.78*sin(a),z=.98*cos(a)+.44*x
      w.piece('stone',[x,.23,z],[.29,.19,.21],w.pick(w.paving))
      if(i%2) flower(w,x,.41,z,.32,0xffc1dd)
    }
    for(const s of [-1,1]) w.lamp([s*2,.32,s*.69],1.21)
    w.home=shot([2,7,8],[0,.22,0])
    w.entry=shot([0,1.65,4],[0,0,0])
  }else if(id==='centaur'){
    w.home=shot([1,14,17],[4,.4,-4])
    w.entry=shot([.6,1.65,6.4],[2.71,.16,1.45])
    for(let j=0;j<17;j++){
      const x=1+j*.24,z=6-j*.62
      for(const s of [-1,1]){
        const hx=x+s*.34+(j%2?.05:-.05),hz=z+s*.13+(j%2?-.08:.08),hy=w.ground(hx,hz)
        w.piece('disk',[hx,hy+.018,hz],[.13,.022,.16],0x53392e,[0,-.37,0])
        w.piece('disk',[hx+.02,hy+.024,hz-.03],[.09,.02,.11],0x3b2720,[0,-.37,0])
      }
    }
    w.path([[-1,.21,-3],[-1.4,1.3,-3],[-.74,2.6,-3]],.061,brass)
    w.beam([-1,.21,-3],[-.74,2.6,-3],.018,milk,true)
    stump(w,-2,-3,.84,1.28)
  }else if(id==='trail'){
    for(let i=0;i<15;i++){
      const x=-8+i*1.14,z=-10+i*1.27+.43*cos(i*Math.PI)
      for(let j=-1;j<=1;j++) w.piece('stone',[x+j*.17,w.ground(x,z)+.03,z+.11*Math.abs(j)],[.092,.048,.43],0x423032,[0,.68+j*.33,0])
    }
    wheels(w,-3,3,.24,.65)
    for(const s of [-1,1]){
      w.beam([-3+s*.71,1.31,2],[-3+s*.67,.45,-1.32],.082,brass,true)
      w.piece('leaf',[-3+s*.74,1.74,3.64],[.46,.18,.16],0x218979,[.24,s*.42,.19])
    }
    for(let i=-5;i<=5;i++){
      const a=i*.31
      w.box(at(-3,3,a,1.04,1.77),[.32,1.12-.13*Math.abs(i),.13],i%2?brass:oak,a)
    }
    w.entry=shot([1,1.65,7],[-3,1,3])
  }else if(id==='music'){
    instruments(w)
    w.entry=shot([-2,1.65,7.5],[0,1.69,-2])
  }
  else if(id==='butter'){
    w.entry=shot([.4,1.65,7],[.44,1.04,0])
    cauldron(w,1.4,0,.87,0x51d4c5)
    w.mushroom(-.84,.26,-.53,1.86,0xeb9133)
    w.piece('stone',[-.64,.48,.78],[.91,.53,.82],0x836177)
    w.piece('disk',[-.64,1,.78],[.47,.11,.47],iron)
    w.piece('disk',[-.64,1.072,.78],[.41,.038,.41],0xffbd21,undefined,'light')
    w.beam([-.32,1,.82],[.31,1.23,1.62],.061,iron,true)
    w.home=shot([4,5,8],[.36,.84,0])
  }
}
