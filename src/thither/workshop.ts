import { at, bark, brass, iron, jade, milk, moss, oak, PI, plum, tau, wood } from '../hither/craft'
import { Grove, leaf } from './forest'

const colors=[plum,0xcc3b48,0x39999a,0xffbc42,0x634e9a]
const up=6.096

export function market(w:Grove){
  for(let i=-1;i<=1;i++){
    const x=17+i*i*1.9,z=20+i*7,y=w.ground(x,z)
    w.box([x,y+.46,z],[1.57,.94,4.39],oak)
    for(const s of [-1,1]) for(const d of [-1,1]) w.beam([x+s*.91,y,z+d*2.24],[x+s*.91,y+2.74,z+d*2.24],.082,bark,true)
    for(let j=0;j<12;j++){
      const c=j%2?milk:colors[i+2]
      for(const s of [-1,1]){
        w.piece('box',[x+s*.74,y+2.96,z+(j-5.5)*.43],[1.72,.11,.438],c,[0,0,-s*.46])
        w.piece('leaf',[x+s*1.47,y+2.48,z+(j-5.5)*.43],[.11,.36,.23],c)
      }
      for(let k=0;k<4;k++) w.piece('round',[x-.42+k*.29,y+1.09,z+(j-5.5)*.36],[.16,.19,.16],w.pick(colors))
    }
    for(const d of [-1,1]){
      w.lamp([x-1.11,y+1.77,z+d*2.15])
      w.beam([x,y,z+d*2.61],[x,y+2.68,z+d*2.61],.068,milk,true)
      w.piece('round',[x,y+2.79,z+d*2.61],[.18,.61,.61],0xf85350)
      w.piece('ring',[x+.13,y+2.79,z+d*2.61],[.42,1,.42],milk,[0,0,PI/2])
    }
  }
  for(let i=0;i<5;i++){
    const x=-28+i*3.25
    w.beam([x,-2,-18],[x,2,-18],.11,bark,true)
    w.beam([x-1.2,1,-18],[x+1.2,1.39,-18],.08,oak,true)
    w.piece('log',[x,.58,-18],[.57,1.47,.38],plum)
    w.piece('stone',[x,1.79,-18],[.49,.54,.5],0xff841d)
    w.piece('log',[x,2.33,-18],[.73,.13,.67],bark)
    for(const s of [-1,1]) w.piece('leaf',[x+s*.17,1.87,-17.58],[.13,.12,.07],iron)
    for(let j=0;j<18;j++){
      const p=at(x,-12,j*2.4,w.rng()*3,-1.31)
      w.piece('stone',p,[.75,.28,.67],w.pick(leaf))
      if(j%3) w.piece('round',[p[0],-1.13,p[2]],[.47,.51,.44],0xf37d18)
    }
    for(let j=0;j<26;j++){
      const z=-4+j*1.21
      w.piece('stone',[x,-1.54,z],[1.21,.43,1.19],0x7c5435)
      w.mushroom(x+w.rng()-.5,-1.25,z,.44+w.rng()*.87,[0xffbf32,0xdedccc,iron,0x5cadb4,0xea4141][i])
    }
  }
  for(const z of [32,43]){
    for(let i=0;i<24;i++){
      const a=i*tau/24
      w.beam(at(-23,z,a,4.75,-2),at(-23,z,a,4.68,-.38),.093,oak,true)
      for(const y of [-.65,-1.14]) w.box(at(-23,z,a,4.71,y),[1.34,.18,.16],oak,a)
    }
  }
  w.piece('disk',[22,-1.51,-58],[14,.52,9],0x34716a)
  w.willow(33,-48,-1.61,12)
  for(let j=0;j<6;j++) w.piece('round',at(28,-40,j*tau/6,2,-1.64),[.51,.36,.49],0xe03435)
  w.piece('disk',[-12,-.24,-28.5],[6.56,.43,5.31],oak)
  for(const s of [-1,1]){
    const path=Array.from({length:11},(_,i):[number,number,number]=>[-13+s*.37,.06+.013*(i-5)**2,-29+i*.24])
    w.path(path,.079,oak)
    for(const d of [-1,1]) w.beam([-13+s*.37,.23,-27.8+d*.74],[-13+s*.31,.89,-27.8+d*.44],.093,milk,true)
  }
  w.piece('round',[-13,1,-27.8],[.47,.48,.89],milk)
  w.piece('stone',[-13,1.29,-27.8],[.51,.19,.58],moss)
  w.path([[-13,1,-27.21],[-13,1.85,-27.11],[-13,1.64,-26.53]],.28,milk,.82)
}

export function furnishings(w:Grove){
  function table(x:number,z:number,y:number,width:number){
    w.box([x,y+.83,z],[width,.16,1.16],oak)
    for(const s of [-1,1]) for(const t of [-1,1]) w.box([x+s*(width*.5-.19),y+.41,z+t*.43],[.13,.83,.13],bark)
    w.lamp([x-width*.32,y+.92,z])
  }
  for(const [x,z] of [[3,45],[-11,-31],[-2.7,-2.72]]){
    w.box([x,.46,z],[.914,.914,.914],jade)
    for(const y of [.13,.84]) w.box([x,y,z],[.96,.073,.96],brass)
    w.box([x+.62,.49,z],[.43,.06,.066],brass)
    w.box([x+.82,.66,z],[.073,.43,.071],plum)
  }
  table(0,43,0,1.83)
  for(let i=0;i<4;i++){
    const a=i*PI/2
    w.box(at(0,43,a,1.51,.36),[1,.71,.93],plum,a)
    w.box(at(0,43,a,1.93,.91),[1,1.38,.18],plum,a)
    w.piece('log',at(0,43,a,.52,1),[.091,.19,.091],milk)
  }
  for(let i=0;i<6;i++){
    const x=i%2?3:-3,z=12+(i>>1)*8
    table(x,z,0,3.46)
    for(let j=0;j<11;j++) w.piece(j%2?'stone':'box',[x-1.29+j*.26,1.1,z+w.rng()*.74-.37],[.16,.21,.17],w.pick(colors),[.17,j,.21])
    for(const s of [-1,1]){
      w.piece('disk',[x+s*.77,.46,z+1.06],[.36,.12,.36],s<0?plum:jade)
      w.beam([x+s*.77,0,z+1.06],[x+s*.77,.45,z+1.06],.11,bark,true)
    }
    const u=x+.88
    w.box([u,1.49,z],[.13,1.23,.22],oak)
    for(let j=0;j<4;j++) w.piece('leaf',[u,1.8,z+.17],[.099,.49,.047],j%2?milk:plum,[0,0,j*PI/4])
    w.piece('stone',[u,1.8,z+.22],[.12,.12,.08],brass)
  }
  w.box([-5.4,.68,25],[1.56,1.34,2.3],iron)
  w.piece('disk',[-5.4,1.41,25],[.61,.11,.61],0xff5415,undefined,'light')
  for(let j=0;j<10;j++){
    const a=(j+.5)*tau/10
    w.box(at(0,0,a,4.68,.57),[1.28,1.16,1.22],colors[j%5],a)
    w.box(at(0,0,a,4.01,.47),[.81,.914,.083],j<4?iron:oak,a)
    if(j<4) w.box(at(0,0,a+.11,3.67,.49),[.13,.91,.8],oak,a)
    for(const s of [-1,1]) w.piece('box',at(0,0,a+s*.076,4.66,1.34),[.93,.16,1.42],plum,[0,a,s*.56])
  }
  table(-9.43,4,0,3.21)
  w.box([-9,.026,1.91],[3.74,.04,2.56],plum)
  for(let j=0;j<13;j++){
    w.piece('log',[-10.66+j*.21,1.11,4],[.096,.38,.096],w.pick(colors))
    w.piece('log',[-10.66+j*.36,.77,6.83],[.23,1.46,.24],w.pick(colors))
  }
  for(let j=0;j<3;j++) for(const s of [-1,1]){
    w.box([s*3.7,1.16,-9-j*4.68],[2.71,2.32,4.14],w.pick(wood))
    for(let i=0;i<9;i++) w.box([s*2.33,1.16,-10.82-j*4.68+i*.46],[.19,2.21,.42],w.pick(wood))
    w.box([s*2.18,1.11,-9-j*4.68],[.11,.45,.14],brass)
  }
  w.lamp([0,1.48,-14])
  for(let i=0;i<5;i++){
    const a=i*.47-1.31
    w.box(at(0,-28.5,a,5.29,1.39),[1.49,1.88,.19],brass,a)
    w.box(at(0,-28.5,a,5.16,1.39),[1.23,1.61,.16],plum,a)
    w.piece('stone',at(0,-28.5,a,5.06,1.61),[.36,.47,.11],milk,[0,a,0])
  }
  w.piece('round',[0,.91,-44.71],[1.78,1.42,1.81],0xb65b39)
  w.box([0,.93,-43.08],[1.524,1.27,.19],iron)
  w.piece('round',[0,2.43,-44.71],[.91,.61,.92],iron)
  w.piece('disk',[0,2.86,-44.71],[.78,.11,.78],0xff6344,undefined,'light')
  table(-2.7,-41.1,0,2.83)
  for(const s of [-1,1]) for(let j=0;j<5;j++){
    w.box([s*3.86,.29+.42*j,-48.1],[1.04,.094,4.87],oak)
    for(let k=0;k<10;k++) w.piece('log',[s*3.73,.51+.42*j,-50.1+k*.42],[.16,.31,.16],w.pick(colors))
  }
  const cell=2.36
  for(let j=0;j<8;j++) w.box([cell-.47+j*.13,.04,-40.38],[.056,.09,1.34],iron)
  for(const s of [-1,1]){
    w.box([cell+s*.91,-.76,-40.38],[.3048,1.524,2.13],oak)
    w.box([cell,-.76,-40.38+s*.91],[1.524,1.524,.3048],oak)
  }
  w.box([cell,-1.51,-40.38],[1.52,.08,1.52],bark)
  w.box([cell,-.61,-40.38],[1.52,.04,1.52],0x5b5645)
  table(0,-60,0,2.86)
  for(let j=0;j<9;j++){
    const a=PI+j*.29
    for(let i=0;i<5;i++){
      const y=.22+.4*i
      w.box(at(0,-59.7,a,5.21,y),[1.62,.084,.71],oak,a)
      for(let k=0;k<8;k++) w.box(at(0,-59.7,a+(k-3.5)*.037,5.16,y+.21),[.17,.34,.39],w.pick(colors),a)
    }
  }
  w.piece('ring',[-4.76,1.26,-59.7],[.58,1,1.08],brass,[PI/2,PI/2,0])
  w.piece('disk',[-4.76,1.26,-59.7],[.57,.05,1.04],jade,[PI/2,PI/2,0])
  w.group=w.upper[0]
  for(let j=0;j<10;j++){
    const a=(j+.5)*tau/10
    const p=at(-5,0,a,3.43,up+.39)
    w.box(p,[1.04,.68,1.91],oak,a)
    for(let i=0;i<4;i++) w.box(at(-5,0,a,2.7+.39*i,up+.77),[1.07,.11,.4],colors[(i+j)%5],a)
    w.piece('round',at(-5,0,a,4.01,up+.87),[.44,.14,.28],milk,[0,a,0])
  }
  w.piece('disk',[-5,up+.03,0],[2.21,.05,2.21],jade)
  w.piece('ring',[-5,up+.09,0],[1.96,.47,1.96],brass)
  for(let i=0;i<8;i++) w.piece('leaf',at(-5,0,i*tau/8,.93,up+.087),[.23,.033,.76],milk,[0,i*tau/8,0])
  for(let j=0;j<3;j++){
    const z=-32.57+j*4.07
    for(const s of [-1,1]){
      w.box([-5+s*1.63,up+1.09,z],[.17,2.18,.27],oak)
      w.box([-5,up+1.09+s*.91,z],[3.48,.17,.27],oak)
    }
    for(let i=0;i<30;i++) w.box([-6.45+i*.1,up+1.07,z],[.072,1.74,.078],colors[(j+Math.floor(i/4))%5])
    table(-5,z+1.02,up,2.78)
  }
  w.box([-2,up+.41,-61],[2.71,.79,3.76],oak)
  w.box([-2,up+.71,-63],[2.86,1.51,.18],bark)
  for(const s of [-1,1]) w.piece('round',[-2+s*.67,up+1.02,-62.47],[.56,.17,.41],milk)
  w.piece('disk',[-1.11,up+.03,-57.53],[2.04,.05,1.18],plum)
  w.piece('ring',[-1.11,up+.08,-57.53],[1.86,.71,1.07],brass)
  w.box([-3.85,up+.52,-58.52],[.97,1.04,2.76],oak)
  for(let i=0;i<7;i++){
    w.piece('stone',[-3.75,up+1.22,-59.57+i*.33],[.21,.16,.14],0xe69892)
    w.piece('round',[-3.58,up+1.27,-59.57+i*.33],[.051,.057,.096],plum)
  }
  for(let j=0;j<30;j++) w.box([-3.05+j%5*.53,up+.86,-62.51+Math.floor(j/5)*.56],[.53,.13,.56],w.pick(colors))
  table(1.23,-62,up,2.29)
  w.box([1.37,up+1.23,-62],[1.16,.61,.92],0xc76652)
  for(const s of [-1,1]) w.piece('box',[1.37+s*.31,up+1.68,-62],[.79,.09,1.03],jade,[0,0,-s*.51])
  for(let j=0;j<12;j++){
    const a=j*tau/12
    const [x,,z]=at(6.02,-59.7,a,1.89,0)
    w.beam([x,up+1.8,z],[x,up+2.52,z],.024,bark,true)
    for(let i=0;i<10;i++) w.beam(at(x,z,i*tau/10,.29,up+.97),at(x,z,i*tau/10,.25,up+1.77),.022,brass,true)
    for(const y of [.96,1.77]) w.piece('ring',[x,up+y,z],[.31,1,.31],brass)
    w.piece('stone',[x,up+1.24,z],[.21,.17,.11],brass)
  }
  table(6.13,-59.74,up,1.46)
  w.group=w.root
}
