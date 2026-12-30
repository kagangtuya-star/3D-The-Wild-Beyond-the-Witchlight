import { Mason,circle } from '../masonry'
import { at,bark,brass,cos,milk,oak,shot,sin,tau } from '../hither/craft'
import { azure,berry,h,ink,ivory,teal,vine } from './garden'

const glass=0x74e7f3
const jewels=[0xd3385b,0x365db9,teal,ivory,ink]
function seat(w:Mason,x:number,y:number,z:number,a:number,s=1){
  w.box([x,y+.31*s,z],[.7*s,.64*s,.66*s],brass,a)
  w.box(at(x,z,a,.31*s,y+.92*s),[.73*s,1.14*s,.16*s],berry,a)
  for(const k of [-1,1]) w.piece('leaf',at(x,z,a+k*.83,.45*s,y+1.41*s),[.11*s,.53*s,.11*s],brass)
}
function desk(w:Mason,x:number,y:number,z:number,r:number){
  w.piece('disk',[x,y+.53,z],[r*.54,1.06,r*.54],oak)
  w.piece('disk',[x,y+1,z],[r,.19,r],ivory)
  w.piece('ring',[x,y+1,z],[r,1,r],brass)
}
function figure(w:Mason,x:number,y:number,z:number,c:number,s=1){
  w.piece('log',[x,y+.61*s,z],[.46*s,1.14*s,.46*s],c)
  w.piece('stone',[x,y+1.25*s,z],[.37*s,.46*s,.31*s],c)
  w.piece('round',[x,y+1.81*s,z],[.28*s,.32*s,.27*s],c)
  for(const k of [-1,1]) w.path([[x,y+1.44*s,z],[x+.43*k*s,y+1.21*s,z],[x+.74*k*s,y+1.52*s,z+.12*s]],.098*s,c)
}
function bed(w:Mason,x:number,y:number,z:number,c:number,s=1){
  w.box([x,y+.48,z],[2.23*s,.91,3.36*s],bark)
  w.box([x,y+.99,z],[2.24*s,.21,3.37*s],c)
  w.piece('round',[x,y+1.19,z-1.25*s],[.89*s,.24,.37*s],ivory)
  for(const i of [-1,1]) for(const j of [-1,1]){
    const u=x+i*1.07*s,d=z+j*1.61*s
    w.piece('disk',[u,y+1.73,d],[.12,3.46,.12],brass)
    w.piece('leaf',[u,y+3.62,d],[.19,.51,.19],brass)
    w.piece('log',[u,y+2.56,d],[.26,1.68,.26],c)
    w.beam([u,y+3.41,d],[x-i*1.07*s,y+3.41,d],.09,brass)
  }
}
function shelf(w:Mason,x:number,y:number,z:number,black=false){
  w.box([x,y+1.96,z],[.71,3.92,4.86],bark)
  for(let j=0;j<6;j++){
    w.box([x,y+.16+j*.64,z],[1,.14,5],oak)
    for(let i=0;i<18;i++) w.box([x,y+.46+j*.64,z-2.23+i*.264],[.91,.41+w.rng()*.18,.24],black?ink:w.pick([...jewels,brass,oak]))
  }
}
function rug(w:Mason,x:number,y:number,z:number,a:number,b:number,c:number){
  w.box([x,y+.086,z],[a,.054,b],brass,0,'paint')
  w.box([x,y+.13,z],[a-.31,.054,b-.31],c,0,'paint')
  for(const i of [-1,1]) for(let j=0;j<10;j++) w.piece('leaf',[x+i*(a/2-.47),y+.17,z+(j-4.5)*b*.094],[.16,.041,.28],ivory)
}
function mosaic(w:Mason,x:number,y:number,z:number,r:number,c:number){
  w.piece('disk',[x,y+.052,z],[r,.04,r],c)
  for(const d of [.5,.85,.97]) w.piece('ring',[x,y+.08,z],[r*d,.34,r*d],brass)
  for(let i=0;i<24;i++){
    const a=i*tau/24
    w.piece('leaf',at(x,z,a,r*.68,y+.093),[r*.067,.037,r*.14],i%2?ivory:brass,[0,a,0])
  }
}
function banquet(w:Mason){
  const room=w.layer()
  w.through.push({group:room,level:2,also:3,interiorOnly:true})
  w.box([30,-.062,-27],[14.91,.12,30.3],ivory,0,'paint')
  rug(w,30,0,-27,8,21,berry)
  w.box([30,.71,-27],[2.83,1.18,17.6],oak)
  w.box([30,1.37,-27],[3,.23,17.8],ivory)
  for(let j=0;j<10;j++) for(const s of [-1,1]){
    const z=-34.6+j*1.69
    seat(w,30+s*2.16,.14,z,s*1.57)
    w.piece('disk',[30+s,1.56,z],[.4,.14,.4],brass)
    w.piece('stone',[30+s,1.76,z],[.26,.2,.28],w.pick([berry,teal,oak]))
    if(s===1) w.lamp([30,1.55,z])
  }
  // Corner standing gilded braziers & north sideboard buffet
  for(const s of [-1,1]) for(const d of [-1,1]){
    w.piece('log',[30+s*5.2,1.1,-27+d*11.4],[.28,2.1,.28],brass)
    w.piece('disk',[30+s*5.2,2.2,-27+d*11.4],[.56,.2,.56],brass)
    w.piece('leaf',[30+s*5.2,2.55,-27+d*11.4],[.28,.55,.28],0xffb448,undefined,'light')
  }
  w.box([30,.64,-41.2],[7.4,1.22,1.4],oak)
  w.box([30,1.3,-41.2],[7.6,.14,1.55],ivory,0,'paint')
  for(let k=-2;k<=2;k++){
    w.piece('log',[30+k*1.3,1.62,-41.2],[.18,.48,.18],brass)
    if(k%2===0) w.piece('round',[30+k*1.3,1.52,-40.9],[.36,.22,.36],k===0?berry:teal)
  }
  w.group=w.deck.interior
  for(let j=0;j<6;j++){
    const z=-34.8+j*3.04
    desk(w,42,0,z,1.08)
    seat(w,43.61,0,z,1.57)
    w.piece('log',[42,1.24,z],[.11,.36,.11],brass)
  }
}
export function lower(w:Mason){
  banquet(w)
  for(let i=0;i<10;i++){
    const a=i*tau/10
    seat(w,3.36*sin(a),0,-62+3.36*cos(a),a)
  }
  desk(w,0,0,-62,2.36)
  mosaic(w,0,0,0,8.51,0x647394)
  mosaic(w,0,0,-41,6.69,0x754061)
  for(let i=0;i<14;i++){
    const p=at(0,0,tau*i/14,7.16,0)
    for(const y of [.36,8.63]) w.piece('disk',[p[0],y,p[2]],[.74,.72,.74],brass)
    w.piece('log',[p[0],4.5,p[2]],[.52,8.78,.52],ivory)
    w.piece('leaf',[p[0],6.81,p[2]],[.67,1.67,.67],0xdbb586)
  }
  rug(w,0,0,-1,4.52,11,berry)
  seat(w,0,.16,2,0,2)
  for(let j=0;j<9;j++) w.piece('leaf',[(j-4)*.21,3.03,2.7],[.17,2-Math.abs(j-4)*.29,.13],brass)
  w.spiral(0,0,8.26,0,h,.48,1.65)
  w.piece('disk',[0,.31,-41],[4.32,.61,4.32],ink)
  w.piece('ring',[0,.64,-41],[4,1.32,4],brass)
  w.piece('round',[0,1.31,-41],[1.28,.91,1.28],0x231e33)
  w.piece('ring',[0,1.96,-41],[1.17,1.51,1.17],ink)
  w.piece('disk',[0,1.99,-41],[1.05,.11,1.05],0x3dd4b5,undefined,'light')
  for(let j=0;j<34;j++){
    const a=j*.167,r=2.36+.032*j
    w.piece('round',at(0,-41,a,r,1.31),[.89,.86,.84],teal)
    w.piece('leaf',at(0,-41,a,r,2),[.29,.49,.27],0x85bf74)
  }
  w.piece('stone',[0,1.76,-38],[1.24,1.12,1.52],teal)
  for(const k of [-1,1]){
    w.piece('leaf',[.71*k,2.68,-38],[.26,.91,.27],milk,[.52,0,-k*.24])
    w.piece('leaf',[1.68*k,2,-43],[1.24,2.07,.26],teal,[.47,0,.39*k])
    figure(w,k*4.81,0,-41,ivory)
    for(let j=0;j<26;j++) w.piece('stone',[k*(8+w.rng()*11),.18,-48-w.rng()*12],[.64,.42,.46],w.pick([ivory,oak,bark]),[.34,j,.81])
  }
  w.piece('disk',[-32,.27,-52],[7.27,.51,8.87],azure)
  w.piece('ring',[-32,.46,-52],[7.36,1,8.97],ivory)
  for(let j=0;j<5;j++){
    w.box([-36+j*2.89,.52,-34.93],[2,.96,.87],oak)
    const [x,y,z]=at(-35,0,j*tau/5,4.78,(j+.5)*3.048)
    for(let i=0;i<12;i++) w.beam(at(x,z,i*tau/12,.83,y),at(x,z,i*tau/12,.83,y+2.43),.041,brass,true)
    for(const b of [y,y+2.43]) w.piece('disk',[x,b,z],[.89,.18,.89],brass)
    w.beam([x,y+2.43,z],[x,2*h,z],.061,ink,true)
    bed(w,24+j*2.7,0,16, jewels[j],.77)
    w.piece('log',[24+j*2.7,2.74,18.91],[.31,.51,.31],brass)
  }
  w.piece('disk',[-35,.16,0],[7.51,.29,7.51],0x586534)
  rug(w,-23,0,-4,2.4384,12.192,teal)
  for(let j=0;j<8;j++){
    shelf(w,-36+j%4*3,0,j<4?-27:-18)
    w.beam([-17+j,0,-38],[-17+j,2.48,-38],.09,glass,true)
    w.box([-17+j,1.9,-38],[.63,.11,.12],brass)
    w.piece('disk',[23.7,1.25+j*.3048,-5],[.457-.031*j,.3048,.457-.031*j],j%2?ivory:berry)
    w.box([-15+j*4.32,2.25,21.01],[2.8,4.34,.13],ink)
    for(let k=0;k<18;k++) w.piece('leaf',[-16.23+j*4.32+w.rng()*2.46,.34+w.rng()*3.86,20.91],[.058,.107,.044],milk,undefined,'light')
  }
  desk(w,23.7,0,-5,1.96)
  vine(w,Array.from({length:25},(_,i)=>at(23.7,-5,i*.31,2.73+i*.12,.34)),.31)
  for(let j=0;j<3;j++) shelf(w,20,0,-40+j*2)
  desk(w,15,0,-38,1.28)
  for(let j=0;j<12;j++) w.piece('disk',[24+j*.3048,4.5,-55],[.061,h,.061],ink)
  for(const k of [-1,1]){
    w.piece('leaf',[31+k*2,3.14,-54],[1.67,3.31,.68],0x988287,[0,0,-k*.54])
    w.piece('ring',[-31+1.32*k,.92,13],[.91,1,.91],brass,[1.57,1.57,0])
    w.piece('leaf',[-31+.78*k,3.87,13],[.66,1.81,.22],glass,[0,0,-k*.49])
  }
  w.piece('stone',[31,2.19,-54],[1.68,2.26,1.61],ivory)
  w.piece('round',[31,4.36,-54],[1.31,1.26,1.24],ivory)
  w.piece('round',[-31,1.92,13],[1.51,1.64,2.26],glass)
  // Enrich 1F reception rooms, side parlors & galleries (P11, P15, P16, P20, P28)
  rug(w,-30,0,13,9.2,9.8,0x355c9e)
  for(const s of [-1,1]){
    w.box([-30+s*3.4,.52,18.2],[2.6,.74,1.1],berry,0,'paint')
    w.lamp([-30+s*4.2,.1,8.5],1.25)
  }
  rug(w,29.5,0,10.5,8.4,7.6,teal)
  desk(w,29.5,0,10.5,1.42)
  for(let k=0;k<4;k++) seat(w,29.5+2.3*sin(k*1.57),0,10.5+2.3*cos(k*1.57),k*1.57)
  rug(w,30.5,0,-54.8,8.5,10.2,0x6e3a6c)
  for(const s of [-1,1]) w.lamp([30.5+s*3.4,.1,-58.5],1.35)
  desk(w,-30.5,0,-22.8,1.36)
  for(const s of [-1,1]) seat(w,-30.5+s*2.1,0,-22.8,s*1.57)
  w.lamp([-30.5,1.1,-22.8],.95)
}
export function upper(w:Mason){
  for(let i=0;i<5;i++){
    const [x,z]=[[-34,-12],[-24,-11],[-34,-26],[-24,-24],[-34,-41]][i]
    rug(w,x,h,z,6.4,9,jewels[i])
    bed(w,x,h+.15,z-2,jewels[i])
    desk(w,x+1.71,h,z+2.82,.93)
    w.box([x-2.24,h+1.41,z+2],[1.68,2.83,1.22],oak)
  }
  rug(w,0,h,-53,6.84,29,ink)
  bed(w,0,h+.17,-58,ink,1.52)
  desk(w,-4.48,h,-41,1.21)
  for(let i=0;i<64;i++) w.box([-5.09+i%8*.17,h+1.14,-41.61+Math.floor(i/8)*.17],[.17,.09,.17],(i+Math.floor(i/8))%2?ink:berry)
  mosaic(w,24,h,-55,10.39,0x666b99)
  for(let j=0;j<40;j++){
    const x=24+sin(j*2.4)*Math.sqrt(j)*2.09,z=-55+cos(j*2.4)*Math.sqrt(j)*1.48
    figure(w,x,h+.12,z,j?[glass,0xb6f1ff,0x98b5eb][j%3]:ivory,j?.94+.14*sin(j):1.78)
  }
  w.piece('round',[24.6,h+3.34,-55],[.19,.19,.19],azure,undefined,'light')
  w.box([24.32,h+.76,-37],[2,1.51,1.31],berry)
  for(let i=0;i<24;i++) w.box([23.45+i*.076,h+1.55,-36.6],[.074,.13,i%3?.46:.31],i%3?ivory:ink)
  for(let i=0;i<4;i++){
    shelf(w,-37+i*3,h,14,true)
    w.box([23.49,h+1.6,-8+i*2],[.16,.91,.91],oak)
    w.lamp([23.41,h+1.31,-8+i*2],.77)
  }
  desk(w,-31,h,8,1.4)
  for(let i=0;i<12;i++) w.lamp(at(-31,9,i*tau/12,4,h+1.31+w.rng()*.81),.72)
  w.box([0,h+.47,19.81],[35,.91,2.96],0x163456,0,'paint')
  for(const k of [-1,1]) w.box([k*21.34,h+.47,10],[2.93,.91,15],0x163456,0,'paint')
  for(let i=0;i<11;i++){
    const x=(i-5)*3.048
    w.piece('leaf',[x,h+6.21,19.81],[.36,.68,.36],azure,undefined,'light')
    w.beam([x,h+6.41,19.81],[x,2*h,19.81],.033,ink)
    w.piece('round',[x,h+.96,19.81],[.26,.056,.74],glass)
  }
  w.piece('round',[0,h+1.24,20],[3.36,.57,1.14],oak)
  w.beam([0,h+1,20],[0,h+5,20],.091,brass,true)
  w.piece('leaf',[.69,h+3.21,20],[1.06,1.74,.21],ivory,[0,0,.42])
  for(let j=0;j<8;j++){
    const x=27+j%4*2.17
    figure(w,x,h,j<4?5.72:9.5,jewels[j%5])
    figure(w,-5.78+j*1.67,h+.53,-34,jewels[j%5])
    const p=at(31,17,j*tau/8,2.7,h+.53)
    w.piece('round',p,[.74,.48,.51],oak)
    w.path([p,[p[0]-.42,h+1.71,p[2]],[p[0]+.34,h+1.81,p[2]]],.045,brass)
    w.piece('leaf',[p[0]+.24,h+1.52,p[2]],[.22,.27,.12],ivory)
  }
  for(let i=0;i<3;i++){
    desk(w,-20+2*i,h+i*.58,-41,1.13)
    w.piece('round',[-20+2*i,h+1.68+i*.58,-41],[.64,.79,.64],azure)
    w.piece('stone',[-20+2*i,h+1.68+i*.58,-40.49],[.38,.46,.27],i?ivory:ink)
  }
  w.piece('round',[-19,h+3.51,-63],[2.39,3.41,.17],glass)
  w.piece('ring',[-19,h+3.51,-63],[2.48,1,3.48],brass,[1.57,0,0])
  desk(w,-34,h,-58,2)
  vine(w,Array.from({length:21},(_,i)=>at(-34,-58,.63*i,1.32,h+1+i*.27)),.22)
  for(let j=0;j<12;j++) w.piece('round',at(-34,-58,.52*j,1.26,h+1.43),[.21,.34,.21],jewels[j%5])
  for(let j=0;j<38;j++) w.piece('stone',[(w.rng()-.5)*6,h+w.rng()*6,-w.rng()*18],[.37,.24,.32],w.pick([oak,ivory,berry]),[j,j,.49])
  figure(w,0,12.19,-18.28,0x8a93b7)
  w.spiral(0,0,8.26,h,h*2,.83,3.24)
  // Enrich 2F galleries, ballroom perimeter & parlors (P33, P36, P37, P38, P43, P44, P46)
  rug(w,-19,h,-57.9,14.5,6.4,berry)
  for(let k=-2;k<=2;k++){
    w.box([-19+k*2.7,h+.52,-55.8],[1.9,.68,.95],ink,0,'paint')
    w.lamp([-19+k*2.7,h+.1,-60.4],1.08)
  }
  rug(w,-17.5,h,-41,11.8,8.4,0x3a6494)
  for(const s of [-1,1]){
    w.box([-17.5+s*4.5,h+.55,-41],[1.1,.78,3.2],berry,0,'paint')
    w.lamp([-17.5+s*4.6,h+.1,-45.2],1.18)
  }
  for(const sx of [10,36]) for(const sz of [-62,-46]){
    w.piece('log',[sx,h+1.05,sz],[.28,2,.28],brass)
    w.piece('disk',[sx,h+2.1,sz],[.55,.2,.55],brass)
    w.piece('round',[sx,h+2.45,sz],[.28,.34,.28],0x8cf4ff,undefined,'light')
  }
  rug(w,29.5,h,7.7,9.8,5.2,0x763b64)
  rug(w,30.5,h,16.8,7.8,5.6,teal)
  desk(w,31,h,17,1.25)
  rug(w,-31,h,12,8.4,10.2,0x49356e)
  for(const s of [-1,1]) seat(w,-31+s*2.3,h,8,s*1.57)
  rug(w,0,h,-33.5,11.2,3.4,berry)
}
export function crown(w:Mason){
  for(let i=2;i<=3;i++){
    const y=h*i
    w.level(`${i+1}F`,y,shot([7,y+29,15],[0,y+(i===2?4:0),0]),shot([0,1.65,6],[0,1.6,0]))
    w.hall(circle(0,0,h,36),h)
    w.build()
    w.mark(`P${47+i}`,0,0,23)
    w.group=w.deck.interior
    mosaic(w,0,y,0,7.31,i===2?0x917291:ink)
    if(i===2){
      w.spiral(0,0,8.25,y,y+h,.93,3.38)
      desk(w,0,y,0,1.24)
      w.box([0,y+1.23,0],[1.21,.28,.92],ink)
      w.piece('leaf',[.46,y+1.98,.1],[.17,.66,.11],0xff6829,[0,0,-.43],'light')
    }else{
      w.box([0,y+.66,0],[2.36,1.32,1.33],oak)
      for(const x of [-.89,0,.89]) w.box([x,y+.66,0],[.12,1.39,1.41],brass)
      const sword=w.layer(w.deck.interior)
      w.piece('leaf',[0,y+3.61,0],[.25,1.34,.084],glass,undefined,'light')
      w.box([0,y+4.93,0],[1.27,.14,.18],brass)
      w.piece('log',[0,y+5.33,0],[.098,.8,.098],berry)
      w.moving.push(t=>sword.rotation.y=t*.71)
      w.group=w.deck.interior
      for(let j=0;j<24;j++) w.piece('round',at(0,0,j*2.4,3+w.rng()*4,y+1+w.rng()*3),[.18,.18,.18],w.pick(jewels),undefined,'light')
      for(let j=0;j<8;j++){
        const a=j*tau/8
        w.piece('ring',[1.47*sin(a),y+1.93+1.47*cos(a),-8.64],[.54,1,.54],brass,[1.57,0,0])
      }
    }
    w.group=w.deck.base
  }
  const y=24.384
  w.level('藤',y,shot([39,48,14],[35,y,0]),shot([35,1.65,6],[35,2,0]))
  w.hall(circle(35,0,h),h)
  w.build()
  w.mark('P51',35,0,24)
  w.group=w.deck.interior
  for(const [x,z,a,b] of [[35,-5.2,.37,7.45],[35,3.21,.37,3.53],[35,8,.37,1.89],[40.36,0,6.77,.37]]){
    w.box([x,y+.61,z],[a,1.22,b],ivory,0,'paint')
    w.box([x,y+1.23,z],[a+.071,.15,b+.071],brass)
  }
  w.spiral(35,0,1.04,y,y+1.56,.64)
  for(let i=0;i<32;i++) w.piece('box',at(35,0,i*2.4,w.rng()*8,y+.39),[.81,.58,1.32],oak,[.32,i,.34],'wood')
  for(let i=0;i<3;i++) vine(w,Array.from({length:15},(_,k)=>at(35,0,i*2.09+k*.14,k*.55,y+.68)),.42)
  w.box([31,y+.71,4],[2.27,1.42,1.47],oak)
  w.group=w.deck.base
}
