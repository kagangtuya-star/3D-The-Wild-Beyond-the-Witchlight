import { at, bark, brass, cos, milk, oak, shot, sin, tau, wood } from '../hither/craft'
import { Mason, circle, rect } from '../masonry'
import { gold, ice, needle, night, peak, red } from './ridge'
import { chair, curtain, engine, mask, stage } from './theatre'

const floor=6.096
const slate=[0x3d345d,0x593b6c,0x2b3158,0x6a426c]
function clutter(w:Mason,x:number,z:number,n:number){
  const y=w.deck.y
  for(let j=0;j<n;j++){
    const u=x+j%3*1.36,b=y+.58+Math.floor(j/3)*1.17,d=z+.25*w.rng()
    w.box([u,b,d],[1.29,1.16,1.14],w.pick(wood))
    for(const k of [-1,1]){
      w.box([u+k*.56,b,d],[.11,1.2,1.18],bark)
      w.beam([u-.52,b+k*.46,d+.58],[u+.52,b-k*.46,d+.58],.1,brass)
    }
  }
}
function cage(w:Mason,x:number,z:number,r:number){
  const y=w.deck.y
  for(const h of [.1,1.93,2.27]) w.piece('ring',[x,y+h,z],[r,1,r],brass)
  for(let i=0;i<16;i++) w.path([at(x,z,i*tau/16,r,y),at(x,z,i*tau/16,r,y+2.26),[x,y+2.72,z]],.048,night)
}
function lift(w:Mason){
  const y=w.deck.y
  for(let i=0;i<9;i++) w.box([24.5+i*.35,y+.065,24.4],[.34,.13,3.04],w.pick(wood))
  for(const x of [24.5,27.3]) for(const z of [23,25.8]) w.beam([x,y,z],[x,y+floor,z],.062,night,true)
}
function cellar(w:Mason){
  w.level('B1',-floor,shot([28,52,24],[28,-6,11]),shot([31,1.65,11],[43,1.5,10]))
  w.hall([[32,0],[39,-4],[50,-4],[50,11],[43,19],[31,21],[29,13]])
  w.hall(rect(26,8,5.4,5.3))
  w.hall(circle(26,23,6))
  w.link([[46,-3],[46,-8]])
  w.link([[27,9],[35,9],[35,17],[26,23],[9,23]])
  w.link([[24,12],[17,16],[14,13]],1.1)
  for(const x of [9,13,17]) for(const z of [20,26]){
    w.hall(circle(x,z,1.83,10))
    w.link([[x,z],[x,23]],1.1)
  }
  w.doors=[[50,4],[14,13]]
  w.build()
  w.mark('M11',40,8,24);w.mark('M12',26,8,15);w.mark('M13',13,23,14)
  lift(w)
  for(const x of [9,13,17]) for(const z of [20,26]){
    w.path([[x-1.22,-4.7,z],[x-.45,-5.35,z],[x+.45,-5.35,z],[x+1.22,-4.7,z]],.39,0x936455)
    for(const k of [-1,1]) w.box([x+k*1.21,-5.37,z],[.17,1.47,.18],oak)
  }
  for(const [x,z] of [[37,1],[44,5],[38,14],[24,4]]){
    w.box([x,-5.08,z],[3.7,.21,1.54],oak)
    for(const k of [-1,1]) w.box([x+k*1.51,-5.6,z],[.24,1,1.45],bark)
    for(let i=0;i<7;i++) w.piece('log',[x-1.36+.45*i,-4.81,z],[.15,.31,.14],w.pick([brass,ice,red]))
  }
  clutter(w,21.5,11,5);clutter(w,28,27,4);clutter(w,46,7,7)
  w.piece('round',[28,-4.53,5],[1.22,1.22,.13],milk)
  mask(w,24,-4.37,4.47,.7)
  for(let j=0;j<9;j++){
    w.piece('stone',at(42,15,j*.7,1.43,-5.41),[.52,.69,.55],night)
    w.piece('leaf',at(42,15,j*.7,.68,-5.04),[.47,w.rng()+.42,.47],0xff6a16,undefined,'light')
  }
  for(let i=0;i<32;i++) w.box([46,-6+i*.19,-2-i*.277],[2.21,.23,.32],w.pick(w.paving))
}
function backstage(w:Mason){
  w.defaultLevel=1
  w.entry=shot([31,1.65,10],[43,3.21,-13])
  w.level('1F',0,shot([13,96,27],[13,0,6]),w.entry)
  w.hall(circle(18.25,33.4,4.85),1,true)
  w.link([[18.25,33],[18.25,18],[24,13]],3.2,4.57)
  w.hall([[17,-14],[24,-20],[42,-22],[50,-18],[50,14],[44,19],[24,19],[17,13]],3.048,true)
  w.link([[18,24.4],[39,24.4],[39,14]])
  w.hall(rect(26,24.4,3.1,2.84))
  w.hall(rect(3,16.7,10.66,4.63))
  w.hall(rect(14.4,-19.5,5.37,6.91))
  w.hall(circle(-21.5,22.5,4.67))
  w.hall(rect(-16.9,12.6,6.24,4.04))
  w.link([[-21.5,14],[-21.5,20.6],[-4,20.6]])
  w.link([[2,17],[6,17],[6,6]])
  w.link([[15,-19],[22,-12]])
  for(const [x,z] of [[-20,6],[-15,6],[-12,6],[-25,11],[-25,16]]){
    w.hall(rect(x,z,1.63,1.91))
    w.link([[x,z],[Math.max(x,-21),Math.max(z,10)]],1.49)
  }
  w.hall(circle(0,0,10.61));w.hall(rect(6,0,6.8,10.61))
  w.link([[-12.9,-5.3],[-7,-5.3]],3.15)
  w.hall(circle(-12.9,-5.3,1.59))
  w.link([[10,0],[21,0]])
  w.hall(rect(-18.3,-18.4,7.45,4.56),2.438)
  w.link([[-17,-16],[-6,-5]])
  w.hall(rect(-3,-19,6.23,6.87))
  w.link([[6,-8],[6,-21],[-2,-21]],3.1)
  w.doors=[[50,3],[18.25,28.9],[46,-20],[-12.9,-5.3]]
  w.build()
  for(const [code,x,z,r] of [
    ['M1',18,33,14],['M2',34,0,54],['M3',32,24,18],['M4a',3,17,17],['M4b',14,-20,18],
    ['M5',-21,22,13],['M6',-17,12,18],['M7',1,0,28],['M8',-18,-18,18],['M9',6,-15,12],['M10',-3,-19,18],
  ] as const) w.mark(code,x,z,r)
  lift(w);stage(w)
  w.spiral(-12.9,-5.3,1,-.1,floor,1.2)
  w.group=w.scenery
  peak(w,18.25,33.4,-48,5.9,47.76,.77,0)
  w.spiral(18.25,33.4,5.51,-18.288,0,1.49,1.57)
  w.group=w.deck.base
  curtain(w,18.25,0,28.95,3.58,3.66,true)
  for(const [x,z] of [[-6,14],[1,14],[9,19],[11,-24],[12,-15],[16,-18]]) clutter(w,x,z,5)
  chair(w,6,0,14,Math.PI,2.17)
  w.piece('round',[.41,.71,18],[1.4,.73,.78],oak)
  w.piece('round',[.41,1.08,18],[1.2,.48,.65],milk)
  for(let i=0;i<3;i++){
    const a=i*tau/3
    const [x,,z]=at(-21.5,22.5,a,3.76,0)
    w.piece('round',[x,1.79,z],[.92,1.36,.16],ice,[0,a,0])
    w.piece('ring',[x,1.79,z],[.98,1,1.38],brass,[1.57,a,0])
    for(let j=0;j<12;j++) w.piece('round',[x+cos(a)*sin(j*.524),1.79+1.39*cos(j*.524),z-sin(a)*sin(j*.524)],[.1,.1,.1],gold,undefined,'light')
    chair(w,x-1.45*sin(a),0,z-1.45*cos(a),a+Math.PI)
    w.piece('round',[5,1.4,-13.6-i*3.048],[.72,1.42,.28],i===1?ice:brass)
  }
  for(const [x,z] of [[-20,6],[-15,6],[-12,6],[-25,11],[-25,16]]){
    w.box([x,.31,z],[1.32,.61,2.34],oak)
    w.box([x,.68,z],[1.28,.21,2.27],0x567696)
    w.piece('round',[x,.87,z-.72],[.55,.19,.36],milk)
  }
  w.piece('disk',[-18,.5,12],[1.26,1,1.26],oak)
  for(let i=0;i<4;i++) chair(w,-18+2*sin(i*1.57),0,12+2*cos(i*1.57),i*1.57)
  for(const z of [-4.57,4.57]) for(const x of [1,10]){
    w.box([x,1.64,z],[5.42,3.28,.54],bark)
    for(let j=0;j<5;j++){
      w.box([x,j*.62+.14,z],[5.56,.12,.98],oak)
      for(let k=0;k<24;k++) w.box([x-2.51+k*.218,j*.62+.39,z],[.19,.33+w.rng()*.23,.81],w.pick([red,brass,0x365762,oak,0x704171]))
    }
  }
  for(let i=0;i<3;i++) chair(w,-4+sin(i*2.1)*2,0,cos(i*2.1)*2,i*2.1,1.36)
  w.piece('disk',[-4,.074,0],[3.85,.052,3.85],0x90314f)
  w.piece('ring',[-4,.11,0],[3.5,.44,3.5],brass)
  w.piece('disk',[-4,.48,0],[.86,.96,.86],oak)
  w.lamp([-4,1,0])
  for(let j=0;j<10;j++) w.box([1,.21+j*.33,3.14+j*.082],[1,.069,.1],oak)
  for(const x of [.5,1.5]) w.beam([x,0,3.1],[x,3.6,4.05],.063,brass,true)
  for(let j=-4;j<=4;j++){
    if(j<=-2) continue
    const a=j*.256-Math.PI/2
    const p=at(0,0,a,9.67,1.33)
    w.box(p,[2.36,2.68,.59],bark,a)
    for(let k=0;k<10;k++) for(let row=0;row<4;row++){
      const q=at(0,0,a+(k-4.5)*.023,9.37,.43+row*.61)
      w.box(q,[.19,.44+w.rng()*.13,.36],w.pick([red,brass,0x365762,oak,0x704171]),a)
    }
  }
  for(const x of [-21,-16]) cage(w,x,-20,1.38)
  for(const s of [-1,1]){
    w.piece('round',[-18.4+s*1.524,1.24,-16],[.39,.39,.39],brass)
    w.beam([-18.4+s*1.524,1.24,-16],[-18.4+s*1.524,2.43,-16],.035,brass)
    mask(w,-18+s*1.33,1.53,-22.41,.62,s===1)
  }
  chair(w,-18.4,0,-16)
  for(let j=0;j<4;j++){
    w.box([-3,.085*j,-18+j*1.24],[9.75,.17*j+.07,1.24],0x552747)
    for(let i=0;i<9;i++) chair(w,-7+i,j*.17,-18+j*1.24)
  }
  w.box([-3,.36,-23],[11,.72,4],w.colors[2])
  curtain(w,-3,.71,-24.66,10.71,3.56)
  w.piece('round',[-3,3.41,-23],[.46,.46,.46],milk,undefined,'light')
  for(const x of [-3.52,-2.48]) w.beam([x,1.23,-22],[x,4.41,-22],.035,brass)
  w.box([-3,1.24,-22],[1.18,.12,.59],oak)
}
function towers(w:Mason){
  w.level('2F',floor,shot([-6,77,21],[-6,6,4]),shot([1,1.65,9],[0,3,0]))
  w.hall(circle(0,0,10.81,36),15.24,true)
  for(const z of [-9.14,9.14]){
    w.hall(circle(16.84,z,4.78),floor,true)
    w.link([[16,z],[7,z*.48]])
  }
  w.hall(circle(-21.34,23,4.68));w.link([[-21,23],[-5,6]])
  w.hall(rect(-24.3,.54,4.58,5.36))
  for(const [x,z] of [[-22,-7],[-32,5],[-27,10],[-22,11]]){
    w.hall(rect(x,z,2.32,2.29));w.link([[x,z],[Math.max(-26,x),Math.min(4,Math.max(z,-3))]],1.45)
  }
  w.link([[-23,0],[-8,0]])
  w.link([[-12.9,0],[-12.9,-5.3]])
  w.hall(rect(-15,-15.4,4.83,4.61));w.hall(circle(-20,-15.4,3))
  w.link([[-13,-14],[-6,-6]])
  w.doors=[[-21,27.7]]
  w.build()
  w.mark('M14',0,0,29);w.mark('M16',-21,23,14);w.mark('M17',-24,0,23);w.mark('M18',-15,-15,15)
  w.spiral(-12.9,-5.3,1,floor,2*floor,1.2)
  const machine=w.layer()
  w.through.push({group:machine,level:3,also:4})
  w.piece('disk',[0,floor-.11,0],[10.33,.21,10.33],night)
  engine(w,floor)
  w.group=w.deck.base
  clutter(w,-24,21,5)
  w.piece('disk',[-19,6.61,22],[1.5,1,1.5],oak)
  w.lamp([-19,7.11,22],1.5)
  w.piece('disk',[-19,floor+.37,-15],[2.73,.74,2.73],night)
  curtain(w,-17,floor,-18.27,6.4,4.6)
  for(let i=0;i<5;i++) chair(w,-15.2,floor,-17+i*1.13,1.57)
  for(const [x,z] of [[-22,-7],[-32,5],[-27,10],[-22,11]]) cage(w,x,z,1.61)
  mask(w,-24,8,-4.27,1.03,true)
  for(const z of [-9.14,9.14]){
    w.mark(z<0?'M15a':'M15b',17,z,13)
    w.piece('disk',[17,floor+.074,z],[3.62,.061,3.62],0x8b2344)
    w.piece('ring',[17,floor+.11,z],[3.22,.48,3.22],brass)
    for(const k of [-1,1]) chair(w,15,floor,z+k*.86,-1.57,1.34)
    for(let i=0;i<16;i++){
      const p=at(17,z,i*.196,4.57,floor+1)
      w.beam([p[0],floor,p[2]],p,.074,night,true)
      w.beam(p,at(17,z,(i+1)*.196,4.57,floor+1),.082,brass,true)
    }
    w.group=w.deck.high
    for(let i=0;i<20;i++){
      const a=.157*i
      if(i>4&&i<16) continue
      w.piece('log',at(17,z,a,4.63,9.1),[.54,5.94,.54],red)
    }
    w.group=w.deck.base
  }
  const balloon=w.layer(w.scenery)
  w.piece('log',[-27,6,31],[1.85,1.78,1.85],oak)
  for(let i=0;i<16;i++){
    const p=at(-27,31,i*2.4,2.82,15+w.rng()*3.4)
    w.piece('stone',p,[3.24,2.81,3.23],w.pick(w.colors))
    w.beam(at(-27,31,i*2.4,1.61,6.81),p,.057,gold)
  }
  w.moving.push(t=>balloon.position.y=.55*sin(t*.71))
  w.level('3F',2*floor,shot([-5,58,13],[-5,12,0]),shot([7,1.65,0],[0,1.5,0]))
  for(let i=0;i<32;i++){
    const a=i*tau/32,b=a+tau/32
    const pt=(q:number,r:number):[number,number]=>[sin(q)*r,cos(q)*r]
    w.hall([pt(a,6.1),pt(a,7.81),pt(b,7.81),pt(b,6.1)],1,true)
    w.doors.push(pt(a,6.92))
  }
  w.hall(rect(-23.2,0,6.32,6.16),5.2)
  w.hall(circle(-29,0,4.26),5.2)
  w.link([[-22,0],[-7,0]],2.79,5.2)
  w.link([[-12.9,-5.3],[-4.9,-5.3]])
  for(const z of [-9.14,9.14]) w.hall(circle(16.84,z,4.78),5.2)
  w.link([[7,0],[16.84,0],[16.84,9]],2.91,5.2)
  w.link([[16.84,0],[16.84,-9]],2.91,5.2)
  w.build()
  w.mark('M19',0,6.81,22);w.mark('M20',17,-9,13);w.mark('M21',17,9,13);w.mark('M22',-23,0,17)
  const y=2*floor
  for(let j=0;j<32;j++){
    const a=j*tau/32
    for(const s of [-1,1]) w.piece('log',at(0,0,a,6.12,y+.61+s*.25),[.29,.52,.29],gold,[s<0?0:Math.PI,0,0])
    w.beam(at(0,0,a,6.12,y+1.22),at(0,0,a+tau/32,6.12,y+1.22),.13,night,true)
  }
  for(let i=0;i<30;i++){
    const x=14+i%10*.57,b=y+.49+Math.floor(i/10)*.73
    w.piece('round',[x,b,-11.45],[.21,.26,.21],0x57d4ff,undefined,'light')
    w.piece('disk',[x,b+.26,-11.45],[.081,.18,.08],brass)
    if(i%10===0) w.box([16.6,b-.27,-11.45],[6,.11,.72],oak)
  }
  for(let i=0;i<3;i++) cage(w,14.55+i*2,-8,.79)
  w.piece('log',[17,y+3.6,-9],[.76,1.24,.76],ice)
  for(const s of [-1,1]) for(let j=0;j<7;j++){
    w.beam([17,y+1,9],[17+s*(3.59-j*.19),y+1.54,7+j*.62],.081,brass)
    w.piece('leaf',[17+s*1.61,y+1.25,8+j*.29],[1.81,.088,.51],milk,[0,s*(.61-j*.19),.13*s])
  }
  w.piece('round',[17,y+.66,9],[.66,.64,2.72],bark)
  for(let i=0;i<100;i++){
    const x=-28+i%20*.51,b=y+.36+Math.floor(i/20)*.68
    for(const s of [-1,1]) w.piece('log',[x,b+s*.126,-5.37],[.15,.23,.15],milk,[s<0?0:Math.PI,0,0])
    if(i%20===0) w.box([-23.17,b-.26,-5.37],[10.4,.12,.71],bark)
  }
  for(let i=0;i<7;i++){
    const x=-27+i*1.28
    w.beam([x,y+1.62,2],[x,y+5,2],.022,brass)
    w.piece('stone',[x,y+1.71,2],[.32,.42,.31],milk)
    w.piece('log',[x,y+1,2],[.43,.71,.37],w.pick([red,brass,night]))
    for(const s of [-1,1]){
      w.beam([x,y+1.31,2],[x+s*.57,y+.92,2],.083,oak,true)
      w.beam([x+s*.17,y+.72,2],[x+s*.22,y+.21,2.13],.088,bark,true)
      w.piece('round',[x+s*.12,y+1.78,2.24],[.052,.062,.05],night)
    }
  }
  w.box([-23,y+4.97,2],[9.41,.13,.19],oak)
  w.box([-29,y+.68,0],[2.54,1.32,3.16],bark)
  for(let j=0;j<5;j++){
    w.box([-29,y+1.43+j*.39,0],[2.48,.13,3.12],brass)
    for(let i=0;i<6;i++) w.piece('round',[-28.03,y+1.63+j*.39,-1.21+i*.49],[.16,.13,.15],0x13b485,undefined,'light')
  }
  clutter(w,-26,4,4)
}
export function motherhorn(w:Mason){
  w.extent=68
  w.home=shot([103,41,78],[11,5,1])
  w.group=w.scenery
  peak(w,-4,0,-91,38,90.4,.96,0)
  peak(w,33,0,-65,25,57.9,.96,0)
  for(let i=0;i<29;i++){
    const a=i*tau/29
    const x=31+sin(a)*17.6,z=cos(a)*17.6
    peak(w,x,z,-54-w.rng()*23,6+w.rng()*3.7,51,.41,.11)
    w.beam([x,-13,z],[x,-.51,z],2.92,w.pick(w.colors),true)
  }
  for(let i=0;i<21;i++){
    const a=i*.19+2.65,h=12+w.rng()*31
    const x=sin(a)*34-5,z=cos(a)*33
    const radius=12+w.rng()*7
    peak(w,x,z,-73,radius,73+h,.083,-.23)
    if(i%4===0) needle(w,x-.23*radius,z,h-.3,i%8===0)
    for(let k=0;k<3;k++) peak(w,x+6*sin(i+k*2.1),z+7*cos(i+k*2.1),-46,4+w.rng()*4,43+h*(.48+.48*w.rng()),.1,-.7)
  }
  cellar(w);backstage(w);towers(w)
  w.group=w.roof
  w.spire(0,0,20.87,11.7,13.8,-2.54,slate)
  for(const [x,z,y,r,h,k] of [[16.84,-9.14,17.24,5.64,18,2],[16.84,9.14,17.24,5.64,15,-1.36],[-21,23,12,5.51,9,-1],[-21.5,22.5,6,5.4,7,2],[-23,0,17.33,9.4,13,-2]]){
    w.spire(x,z,y,r,h,k,slate)
    needle(w,x+k,z-.08*r,y+h-.36,z<0)
  }
  for(let i=0;i<12;i++){
    const a=i*tau/12
    w.spire(10*sin(a),10*cos(a),20.9,1.55,4.4,.48,slate)
  }
}
