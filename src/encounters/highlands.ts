import { Mason } from '../masonry'
import { at,bark,brass,cos,hypot,iron,milk,moss,oak,shot,sin,tau,type Point } from '../hither/craft'
import { gold,ice,needle,night,peak } from '../yon/ridge'
import { crystals,flower,landscape,stump } from './land'
import { wheels } from './wood'

function hive(w:Mason,x:number,y:number,z:number,r:number){
  for(let j=0;j<9;j++){
    const s=r*(1-.68*((j-2)/7)**2)
    w.piece('round',[x,y+j*.19*r,z],[s,.26*r,s],j%2?0xe69a34:0xf4b541)
  }
  w.piece('round',[x,y+r*.47,z+r*.96],[r*.22,r*.28,.09],bark)
  const swarm=w.layer()
  swarm.position.set(x,y,z)
  for(let i=0;i<48;i++){
    const [u,b,v]=at(0,0,i*2.4,r*(1.12+w.rng()),w.rng()*r*2.1)
    w.piece('round',[u,b,v],[.06,.068,.09],gold,undefined,'light')
    for(const s of [-1,1]) w.piece('leaf',[u+s*.049,b+.067,v],[.049,.092,.041],milk,[.23,i,s*.44])
  }
  w.moving.push(t=>{swarm.rotation.y=t*.69;swarm.position.y=y+.16*sin(t*3.24)})
  w.group=w.root
}
function beeFarm(w:Mason){
  const r=4.572
  for(let j=0;j<9;j++) for(let i=0;i<32;i++){
    const a=tau*(i+.5*(j%2))/32
    if(cos(a)>.74||j>4+3*sin(a*3)+1.3*cos(a*7)) continue
    const p=at(8,-6,a,r,j*.49+.32)
    w.box(p,[.88,.47,.68],w.pick(w.paving),a,'paint')
    if(i%3===0) w.piece('stone',at(8,-6,a,r-.24,j*.49+.62),[.48,.29,.42],moss)
  }
  w.box([8,.67,-6],[4.6,1.14,2.52],oak,-.51)
  for(let i=0;i<9;i++) w.box([8+sin(i),1.29+i*.009,-6+cos(i)],[.7,.043,.49],milk,i)
  for(const [x,z] of [[-6,-6],[-4,-3],[-2,-7]]){
    w.piece('log',[x,.91,z],[1.06,1.44,1.07],0xd49b65)
    for(const y of [.42,1.49]) w.piece('ring',[x,y,z],[1.05,1,1.05],iron)
    w.piece('round',[x,1.75,z],[1.29,.41,1.29],0xd05636)
    for(let i=0;i<13;i++) w.piece('round',at(x,z,i*2.4,.91,2.04),[.11,.049,.11],milk)
    w.solid(x,z,1.14)
  }
  stump(w,9,5,3.048,3.048)
  hive(w,9,3.24,5,1.74)
  for(let j=-2;j<=2;j++) for(let i=-2;i<=2;i++){
    if(Math.abs(i)+Math.abs(j)>3) continue
    const x=9+i*.69+(j%2)*.34,y=1.71+j*.56
    const pt=(k:number):Point=>[x+.4*sin(k*1.047),y+.4*cos(k*1.047),7.96-.13*i*i]
    for(let k=0;k<6;k++) w.beam(pt(k),pt(k+1),.059,brass,true)
    w.piece('round',[x,y,7.97-.13*i*i],[.26,.26,.11],0xff8924,undefined,'light')
  }
  w.home=shot([-10,21,26],[2,1,0])
  w.entry=shot([7,1.65,11],[9,2.63,6])
}

function observatory(w:Mason){
  for(let i=0;i<4;i++){
    w.piece('disk',[0,.3+i*.22,0],[3.75-i*.47,.26,3.75-i*.47],w.colors[i])
    w.piece('ring',[0,.43+i*.22,0],[3.65-i*.47,.71,3.65-i*.47],brass)
    w.platform(0,0,3.75-i*.47,.43+i*.22)
  }
  for(let j=-4;j<=4;j++){
    const h=3.69-Math.abs(j)*.42
    w.box([j*.31,1.2+h*.5,-1],[.3,h,.64],w.pick(w.colors),0,'paint')
    w.piece('leaf',[j*.31,1.2+h,-1],[.19,.47,.37],brass)
  }
  w.piece('stone',[0,1.36,0],[1.49,.56,1.14],night)
  for(const s of [-1,1]){
    w.box([s*1.14,1.74,0],[.42,1.21,2.16],w.edge,0,'paint')
    w.piece('leaf',[s*1.14,2.37,.83],[.25,.49,.27],gold,undefined,'light')
  }
  const orrery=w.layer()
  orrery.position.y=3.66
  for(let j=0;j<3;j++){
    const r=2.86+j*.56,a=.44+j*.81
    const orbit=(t:number):Point=>[r*sin(t),-r*cos(t)*sin(a),r*cos(t)*cos(a)]
    for(let i=0;i<64;i++) w.beam(orbit(i*tau/64),orbit((i+1)*tau/64),.036,brass,true)
    for(let i=0;i<16;i++){
      const t=i*tau/16
      w.piece('leaf',[r*sin(t),-r*cos(t)*sin(a),r*cos(t)*cos(a)],[.094,.21,.094],i%2?milk:ice,undefined,'light')
    }
  }
  w.moving.push(t=>orrery.rotation.y=t*.14)
  w.group=w.root
  w.home=shot([4,7,15],[0,2.6,0])
  w.entry=shot([2,1.65,9],[0,3.2,0])
}

function kite(w:Mason){
  const end:Point=[-6,10.69,0]
  w.beam([1, .71,0],end,.024,milk,true)
  for(let i=0;i<5;i++){
    const t=(i+.62)/5
    for(const s of [-1,1]) w.piece('leaf',[1-t*7+s*.14,.71+9.98*t,0],[.23,.16,.091],0x2896ff,[0,0,.46],'light')
  }
  const sail=w.layer()
  sail.position.set(...end)
  const corners:Point[]=[[0,1.53,0],[1.32,.31,0],[0,-1.63,0],[-1.32,.31,0]]
  w.profile(1,4,(i,j)=>j?[0,.23,.42]:corners[i],i=>i%2?0x8ecf29:0x58a939)
  for(let j=0;j<4;j++) w.beam(corners[j],corners[(j+1)%4],.044,bark,true)
  for(const s of [-1,1]){
    w.piece('leaf',[s*.41,.53,.36],[.31,.19,.092],milk,[0,0,s*.42],'light')
    w.piece('leaf',[s*.37,.52,.44],[.054,.17,.045],night)
  }
  w.piece('round',[0,-.08,.34],[.71,.38,.129],night)
  for(let i=-3;i<=3;i++) w.piece('leaf',[i*.167,.14-.013*i*i,.46],[.087,.139,.036],milk)
  for(const s of [-1,1]) w.path([[0,-1.61,0],[s*.28,-2.28,0],[-.31,-3.17,s*.21],[.46,-4.12,s*.34],[.71,-5.4,0]],.061,s<0?gold:moss,.81)
  w.moving.push(t=>sail.rotation.set(.14*sin(2*t),.31*cos(1.7*t),-.31+.22*sin(t)))
  w.group=w.root
  w.home=shot([2,9,17],[-4,6.8,0])
  w.entry=shot([-3,1.65,8],[-6,9,0])
}
function puppetShow(w:Mason){
  wheels(w,-3,0,.18,1.1)
  for(const s of [-1,1]){
    for(let j=0;j<4;j++){
      const x=-3+s*(1.18+j*.26)
      w.piece('log',[x,3.61,1.62],[.21,3.16,.23],j%2?0x452038:night)
      w.piece('ring',[x,3.13,1.62],[.22,.71,.22],brass)
    }
    w.lamp([-3+s*1.96,2.17,2.42])
  }
  w.box([-3,3.61,-.28],[3.96,3.38,.15],0x293973)
  w.piece('round',[-3,4.31,-.13],[.71,.71,.1],milk,undefined,'light')
  for(let j=0;j<16;j++){
    const a=j*Math.PI/15
    w.box([-3+2.43*cos(a),5.24+1.13*sin(a),0],[.46,.19,5.48],j%2?0x65375a:0x482650)
    w.piece('leaf',[-3+2.43*cos(a),5.19+1.13*sin(a),2.73],[.18,.32,.11],brass)
  }
  for(let i=-1;i<=1;i++){
    const doll=w.layer()
    doll.position.set(-3+i*.81,3,1)
    w.piece('round',[0,.49,0],[.21,.23,.18],milk)
    w.piece('disk',[0,.67,0],[.24,.093,.21],brass)
    for(let k=-1;k<=1;k++) w.piece('leaf',[k*.127,.78,0],[.067,.169,.052],gold,[0,0,-k*.36])
    for(let k=-1;k<=1;k++) w.piece('round',[0,.13*k,.21],[.033,.033,.026],gold)
    w.piece('log',[0,0,0],[.19,.61,.21],[0xc43555,0x387391,brass][i+1])
    for(const s of [-1,1]){
      w.piece('round',[s*.079,.51,.16],[.029,.04,.023],night)
      w.piece('round',[s*.109,.42,.14],[.047,.033,.027],0xcd5757)
      w.beam([0,.23,0],[s*.33,.01,0],.063,oak,true)
      w.beam([s*.11,-.24,0],[s*.17,-.59,0],.074,bark,true)
      w.beam([s*.33,.01,0],[s*.33,2.52,0],.009,milk,true)
    }
    w.moving.push(t=>{doll.position.y=3.12+.23*sin(t*3+i);doll.rotation.z=.21*cos(t*3+i)})
  }
  w.group=w.root
  w.home=shot([5,6,13],[-3,2.8,0])
  w.entry=shot([-3,1.65,7],[-3,3.45,0])
}
function twister(w:Mason){
  const funnel=w.layer()
  for(let i=0;i<690;i++){
    const a=i*2.4,t=w.rng(),r=(.47+5.6*t**1.6)*(.7+.34*w.rng())
    w.piece('leaf',at(sin(t*6)*1.39,0,a,r,t*16),[r*.39,.097+.24*t,.13+r*.04],
      i%21?w.pick(w.colors):ice,[.14,a,.19],i%21?'paint':'light')
  }
  for(let k=0;k<9;k++){
    const pt=(j:number)=>{
      const t=j/96,a=t*19+k*.698
      return at(sin(t*6)*1.39,0,a,.61+5.64*t**1.6,t*16)
    }
    for(let j=0;j<96;j++) w.beam(pt(j),pt(j+1),.03+.057*j/96,k%2?ice:0x9783d3,true)
  }
  w.moving.push(t=>funnel.rotation.y=t*1.71)
  w.group=w.root
  w.home=shot([9,14,29],[0,7,0])
  w.entry=shot([2,1.65,10],[0,5,0])
}
function trophies(w:Mason,id:string){
  if(id==='hoard'){
    for(let i=0;i<2100;i++){
      const x=w.rng()*30-15,z=w.rng()*24-12
      if(hypot(x,z)<3.7||Math.abs(x)<1.5&&z>0) continue
      const r=.31+w.rng()**2*1.48
      w.piece('stone',[x,.16,z],[r,r*.89,r*.84],w.pick(w.paving),[.54,i,.73])
      if(i%21===0) crystals(w,x,z,.43,r*1.51,w.pick([0xc96dde,0x57c7fe,gold]))
      w.solid(x,z,r*.78)
    }
    w.box([0,.78,0],[2.4,1.08,1.27],oak)
    w.piece('box',[0,1.76,-.76],[2.39,1.21,.28],bark,[-.41,0,0])
    for(const x of [-.96,0,.96]) w.box([x,.78,0],[.16,1.12,1.32],brass)
    for(let j=0;j<92;j++) w.piece('stone',[w.rng()*2-1,1.34+w.rng()*.18,w.rng()-.5],[.13,.09,.17],w.pick([brass,gold,ice,0xfb79a6]))
    w.home=shot([5,7,11],[0,.61,0])
  }else if(id==='nests'){
    for(const [x,z,h] of [[-8,2,3],[9,-7,6],[-6,-8,4],[7,6,2]]){
      peak(w,x,z,-7,3.14,h+7,.58,0)
      for(let i=0;i<70;i++){
        const a=i*2.4,y=h+.6*w.rng()
        w.beam(at(x,z,a,1.64,y),at(x,z,a+.98,1.64,y+.14),.086,w.pick([oak,bark,brass]),true)
      }
      for(let i=0;i<3;i++) w.piece('round',at(x,z,2.094*i,.57,h+.35),[.37,.61,.36],milk,[.21,i,.13])
    }
    w.home=shot([3,24,22],[0,1,0])
    w.entry=shot([1,1.65,9],[7,2.52,6])
  }else if(id==='goats'){
    for(let i=-1;i<=1;i++){
      const x=i*4,z=i*i*2-3
      w.piece('stone',[x,1.58,z],[.89,.91,1.46],ice)
      for(const s of [-1,1]){
        for(const d of [-1,1]) w.path([[x+s*.54,1.48,z+d*.83],[x+s*.52,.79,z+d*.96],[x+s*.53,.18,z+d*.84]],.19,0x6c6080,.87)
        w.path([[x+s*.32,2.61,z+1.28],[x+s*.61,3.27,z+.89],[x+s*.73,3.09,z+.46],[x+s*.59,2.78,z+.52]],.19,brass,.72)
        w.piece('leaf',[x+s*.32,2.41,z+1.69],[.14,.073,.092],gold,undefined,'light')
      }
      w.piece('stone',[x,2.38,z+1.28],[.53,.69,.63],0xb4b3c4)
      w.piece('stone',[x,2.11,z+1.77],[.32,.32,.31],iron)
      w.piece('leaf',[x,1.63,z+1.66],[.31,.59,.24],milk)
    }
    w.home=shot([6,8,15],[0,1,-2])
  }
}

export function ridge(w:Mason,id:string){
  const cliff=id==='nests'||id==='kite',bridge=id==='procession',shadow=id==='shadows'
  landscape(w,{region:'rock',
    relief:cliff?(x,z)=>-6*Math.min(1,Math.max(0,Math.abs(x+.57*cos(z))-5.3)):undefined,
    bank:bridge?(x,z)=>Math.abs(z-.57*x-2*sin(x*.31))-1.81:id==='rods'||id==='goats'||shadow?
      (x,z)=>Math.min(hypot(x-6,z-4)-2.12,hypot(x+6,z+4)-1.91,hypot(x-1,z-8)-1.76):undefined,
    road:shadow?(x,z)=>Math.abs(z-4*cos(x*.24)):id==='guides'?(x,z)=>Math.abs(z-6+Math.abs(x-2)*.76):undefined,
    clear:(x,z)=>hypot(x,z)/4})
  for(let j=0;j<25;j++){
    const x=(j%2?-1:1)*(6+w.rng()*7.89),z=-10+w.rng()*19
    if(cliff||id==='hoard'||id==='apiary'&&x>0||bridge&&x>0) continue
    const h=(z>2?1.8:5.46)*w.rng()+.41
    peak(w,x,z,-.53,1.16+w.rng(),h,.15,.47)
    if(j%3===0) crystals(w,x,z+.87,.21,1.49,ice)
    w.solid(x,z,.91)
  }
  if(!cliff) for(let i=-5;i<=5;i++) peak(w,i*2.72,-10,-1,2.13,2+w.rng()*7,.074,.48*sin(i))
  w.home=shot([8,13,19],[0,1.74,0])
  w.entry=shot([0,1.65,8],[0,1.6,0])
  if(id==='rods'||id==='shadows'){
    for(const s of [-1,1]){
      const x=s*4,z=-4+s*2
      needle(w,x,z,.21,s===1)
      for(let j=0;j<15;j++) w.box([x,.54+j*.39,z],[.94,.064,.11],brass,j*.36)
      for(let j=0;j<6;j++) w.beam(at(x,z,j*1.047,1.17,.16),[x,2,z],.099,iron,true)
      if(shadow){
        const u=s*1.5
        w.piece('stone',[u,.31,3],[.57,.099,1.19],0x21132d)
        w.piece('round',[u,.32,1.88],[.51,.092,.58],0x21132d)
        for(const d of [-1,1]){
          w.piece('leaf',[u+d*.58,.32,2],[.67,.077,.31],0x21132d,[0,d*.78,0])
          w.piece('leaf',[u+d*.19,.43,1.82],[.11,.018,.051],0xc172ed,undefined,'light')
          w.path([[u,.32,2.63],[u+d*.94,.31,2.77],[u+d*1.09,.32,2.23]],.092,0x21132d)
          w.piece('leaf',[u+d*.28,.31,4.37],[.17,.079,.91],0x21132d,[0,d*.14,0])
        }
      }
    }
    w.home=shadow?shot([6,8,13],[0,1,2]):shot([7,13,22],[0,4,-2])
    w.entry=shadow?shot([-1.5,1.65,8],[-1.5,.14,2.7]):shot([1,1.65,11],[4,5,-2])
  }else if(id==='guides'){
    peak(w,0,-1,-.17,3.28,2.21,.76,0)
    w.platform(0,-1,2.38,2.05)
    for(let j=0;j<58;j++){
      const [x,,z]=at(0,-1,j*2.4,1.3+w.rng()*1.19,0)
      flower(w,x,2.14,z,.31,0xffc13a)
    }
    w.beam([-.62,1.9,-1],[-.4,3.28,-1],.057,moss,true)
    flower(w,-.4,3.23,-1,.76,gold)
    for(let j=0;j<18;j++){
      const a=.73+j*.29
      w.piece('leaf',[1+.59*sin(a),3+.59*cos(a),-1],[.18,.28,.11],milk,[0,0,-a],'light')
    }
    w.home=shot([4,6,10],[0,2,-1])
  }else if(id==='throne') observatory(w)
  else if(id==='apiary') beeFarm(w)
  else if(id==='keeper'){
    w.beam([-4,.19,-2],[2,2.4,-1],.21,oak,true)
    hive(w,1,1.51,-1,1.47)
    for(let j=0;j<23;j++){
      const x=-5+j*.42,z=-6+.15*j
      w.piece('stone',[x,.47,z],[.32,.41,.28],milk)
      if(j%2) for(const s of [-1,1]) w.path([[x,.48,z],[x,.98,z+s*.76],[x,.31,z+s*1.5]],.091,milk,.81)
    }
    w.home=shot([6,7,12],[0,1,-1])
  }else if(id==='kite') kite(w)
  else if(bridge){
    w.board([4,.49,-12],[5,1.78,0],1.89,true)
    w.board([5,1.78,0],[3,.39,12],1.89,true)
    for(let i=0;i<8;i++){
      const z=-7+i*2,x=5.82-(z>0?z/6:-z/12),h=2.45-Math.abs(z)*.113
      w.piece('log',[x,h,z],[.18,.43,.19],brass)
      w.piece('round',[x,h-.23,z],[.08,.121,.08],gold,undefined,'light')
      w.piece('ring',[x,h+.28,z],[.086,.56,.086],brass,[1.57,0,0])
    }
    w.entry=shot([3.71,1.65,8],[5,1.7,-6])
    w.home=shot([-11,18,22],[3,.8,0])
  }else if(id==='wagon') puppetShow(w)
  else if(id==='tornado') twister(w)
  else if(id==='ridge-camp'){
    for(const [x,z] of [[-5,-4],[5,-6],[-6,4],[7,5]]) w.willow(x,z,.21,5.1,true)
  }else trophies(w,id)
}
