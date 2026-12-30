import * as T from 'three'
import { Workshop, bark, brass, milk, tau } from '../cottage/workshop'
import { Fabric, blue, bulb, canopy, gold, grape, jade, lights, paints, polar, rose, star } from './fabric'
import { pond, tree } from './park'
import { mirror } from '../world/sky'
import type { Point } from '../scene'

const {sin,cos}=Math
function wagon(w:Workshop,x:number,z:number,a:number,c:number,tank=false){
  const at=(u:number,y:number,v:number)=>polar(x+u*cos(a),z-u*sin(a),a,v,y)
  w.box(at(0,.8,0),[5.6,.24,2.65],bark,a)
  for(const s of [-1,1]) for(const end of [-1,1]){
    const p=at(end*1.94,.66,s*1.33)
    w.piece('ring',p,[.63,1.42,.63],brass,[1.57,a,0])
    for(let k=0;k<4;k++) w.piece('box',p,[1.22,.066,.083],bark,[0,a,k*tau/8])
    w.beam(at(end*2.45,.83,s*1.2),at(end*2.45,3.21,s*1.2),.11,brass,true)
  }
  if(tank){
    const water=new T.Mesh(new T.BoxGeometry(4.9,2.32,2.4),new T.MeshPhongMaterial({color:0x63f2ff,transparent:true,opacity:.54}))
    water.rotation.y=a;water.position.set(...at(0,2,0))
    w.root.add(water)
    for(let j=0;j<14;j++) w.piece('leaf',at(w.rng()*4-2,1.3,w.rng()*2-1),[.18,.58,.22],jade,[0,a,.3])
  }else{
    w.box(at(0,2,0),[4.9,2.29,2.4],c,a)
    for(const side of [-1,1]) for(const j of [-1,0,1]){
      w.box(at(j*1.56,2,side*1.24),[1.13,1.61,.12],brass,a)
      w.box(at(j*1.56,2,side*1.32),[.92,1.36,.08],j?milk:grape,a,j?'light':'wood')
      w.box(at(j*1.56,2,side*1.39),[.088,1.38,.09],bark,a)
    }
  }
  for(let j=-6;j<=6;j++) w.piece('box',at(0,3.78-j*j*.019,j*.24),[5.43,.17,.28],j%2?c:brass,[.155*j,a,0])
  for(const side of [-1,1]){
    for(let j=-5;j<=5;j++) bulb(w,at(j*.49,2.97,side*1.52),.113)
    for(const k of [-1,1]){
      w.box(at(k*1.52,1.24,side*1.5),[1.28,.32,.34],bark,a)
      for(let j=-2;j<=2;j++) w.piece('stone',at(k*1.52+j*.24,1.49,side*1.5),[.18,.21,.18],j%2?rose:gold)
    }
  }
}

function staff(w:Workshop){
  const x=-76,z=-56
  for(let i=0;i<8;i++){
    const a=i*tau/8+.32
    wagon(w,x+sin(a)*9.7,z+cos(a)*9.7,a,paints[i%6],i===2)
  }
  for(let i=1;i<72;i++){
    const a=i*tau/72
    for(let j=0;j<4;j++){
      const p=polar(x,z,a,15.2,j*1.55+.66)
      w.piece('stone',p,[1.21,1.11,.762],w.pick([0x315346,0x426849,0x59853b]),[0,a,.16])
      w.piece('leaf',polar(x,z,a,16,j*1.55+.81),[.12,.79,.13],bark,[.98,a,0])
    }
    if(i%3===0) w.piece('round',polar(x,z,a,16,3.4),[.27,.27,.31],rose)
  }
  w.beam([x-1,2.44,z+15.2],[x+1,2.44,z+15.2],.14,bark,true)
  for(let i=0;i<12;i++) w.piece('stone',polar(x,z,i*tau/12,.98,.19),[.36,.24,.31],i%2?0x756065:0x544054,[.16,i,.14])
}

function booths(w:Workshop,f:Fabric){
  const rows=[[-14,-42,3,8.5,0],[20,-32,5,8.6,0],[17,-100,7,8.6,0],
    [-68,22,5,7.8,0],[-49,89,7,8.6,0],[23,26,6,7.8,1],[71,-98,5,8,1],
    [-79,-12,2,7.6,1],[1,29,3,7.9,1]]
  for(const [x,z,n,d,turn] of rows) for(let j=0;j<n;j++){
    const u=x+(turn?0:j*d),v=z+(turn?1:0)*j*d
    const color=paints[j%6]
    canopy(w,f,u,v,3.47,3.06,3+j%3,[color,milk],10,1,.17)
    for(const s of [-1,1]) w.beam([u+s*2.34,0,v],[u+s*2.34,3.79,v],.12,brass,true)
    w.box([u,.65,v+.4],[5,1.3,1.8],color)
    w.box([u,1.34,v+.4],[5.12,.16,1.96],brass)
    for(let i=0;i<7;i++){
      const px=u+(i-3)*.65
      w.box([px,.63,v+1.31],[.61,1.16,.07],i%2?color:milk)
      w.piece('leaf',[px,.68,v+1.39],[.24,.46,.07],i%2?milk:color)
      for(let k=0;k<2;k++){
        const y=1.62+k*.52
        w.piece(j%2?'round':'disk',[px,y,v+.78-k],[.235,.42,.25],paints[(i+j+k)%6])
        w.piece('log',[px,y+.29,v+.78-k],[.13,.27,.13],gold)
      }
    }
    w.box([u,1.84,v-.21],[4.76,.2,.78])
    lights(w,f,[u-2.34,3.38,v],[u+2.34,3.38,v],.35,false)
    for(const k of [-1,0,1]) bulb(w,[u+k*1.42,.77,v+1.32],.13)
  }
}

function illusion(w:Workshop,f:Fabric,roof:T.Group){
  const x=-91,z=21
  w.box([x,.09,z],[16.76,.18,30.48],grape)
  for(let j=0;j<9;j++) for(const side of [-1,1]){
    const a=-side*Math.PI/2+.16*sin(j)
    const u=x+side*8,v=z+(j-4)*3.34
    w.box([u,3,v],[3.38,6,.49],grape,a)
    w.box([u-.32*side,3,v],[3.12,5.45,.25],gold,a)
    w.box([u-.52*side,3,v],[2.79,5.09,.21],j%2?0x588dbc:0x8aced8,a)
    for(const y of [.46,5.45]) bulb(w,[u-.7*side,y,v],.17)
    w.piece('leaf',[u-.67*side,3,v],[.63,2.36,.024],0xbdfaff,[0,a,-.32])
    w.box([x+side*4,.192,v],[.18,.022,3.34],gold)
    w.piece('leaf',[x,.212,v],[1.22,.018,1.57],j%2?rose:gold)
  }
  w.box([x,3,z-15],[16.6,6,.31],blue)
  const gate=mirror(w.clock)
  gate.rotation.x=0;gate.position.set(x,2.94,z-14.7);gate.scale.multiplyScalar(1.83)
  w.root.add(gate)
  w.piece('ring',[x,2.94,z-14.6],[1.9,2,2.78],brass,[1.57,0,0])
  for(const s of [-1,1]){
    w.box([x+s*5,3,z+15],[6.24,6,.28],grape)
    star(w,x+s*5,3.3,z+15.3,1.7)
  }
  const cover=new Fabric()
  w.group=roof
  for(let i=0;i<18;i++) cover.patch(16,3,i%2?rose:milk,(u,v)=>[x+17*(u-.5),6+4*Math.sin(u*Math.PI),z-15.4+(i+v)*30.8/18])
  for(const side of [-1,1]) for(let j=0;j<12;j++)
    cover.patch(3,2,j%2?blue:grape,(u,v)=>{
      const t=(j+u)/12
      return [x+17*(t-.5),6+4*v*Math.sin(t*Math.PI),z+15*side]
    })
  for(const k of [-1,0,1]) canopy(w,cover,x,z+k*9.1,5.61,8.4,k?7:10,[grape,milk,blue,milk],16,1,1.53)
  cover.sew(roof)
  w.group=w.root
  canopy(w,f,x-4,z+18,2.57,3.85,3.63,[rose,milk],16,1,1.26)
  const glass=new T.Mesh(new T.BoxGeometry(2.4,3.4,2.32),new T.MeshPhongMaterial({color:0xdeefff,transparent:true,opacity:.28}))
  glass.position.set(x-4,1.79,z+18)
  w.root.add(glass)
  w.piece('stone',[x-4,1.3,z+18],[.66,1.14,.55],rose)
  w.piece('round',[x-4,2.56,z+18],[.54,.54,.48],milk)
  for(const s of [-1,1]) w.beam([x-4+s,0,z+19],[x-4+s,4,z+19],.079,brass,true)
}

// Keep the decorative pass after the seeded layout so it cannot move the trees.
export function finishVenues(w:Workshop){
  for(let j=-7;j<=7;j++){
    const x=3+j*.312,z=-4+j*.113,top=8.16-Math.abs(j)*.352
    for(const y of [1.57,top-.48,top-.67]) w.piece('disk',[x,y,z],[.151,.085,.151],y<2?grape:gold)
    w.piece('leaf',[x-.045,top-.94,z+.13],[.083,.187,.05],j%2?grape:jade,[0,-.35,0])
    bulb(w,[x-.1,1.39,z+.27],.068)
  }
  for(const y of [1,1.82,2.21]) w.box([3,y,-4.18],[4.91,.115,.24],y===1?bark:grape,-.35)
  for(const s of [-1,1]){
    const x=3+s*2.42,z=-4+s*.88
    w.beam([x,.99,z],[x,2.39,z],.103,bark,true)
    w.piece('ring',[x,2.67,z],[.37,.8,.37],brass,[1.57,-.35,0])
    star(w,x,2.67,z+.04,.27)
  }
  for(const side of [-1,1]){
    const at=(u:number,y:number,d:number)=>polar(24+u*cos(.22),-12-u*sin(.22),.22,d*side,y)
    for(const s of [-1,1]){
      w.box(at(s*1.56,2.14,1.4),[1,.058,.065],bark,.22)
      w.piece('ring',at(s*1.94,.66,1.39),[.49,.57,.49],rose,[1.57,.22,0])
      w.piece('round',at(s*1.94,.66,1.43),[.158,.158,.125],brass)
      for(let k=0;k<5;k++){
        const p=at(s*1.56+.45*cos(k*.78),2.7+.26*sin(k*.78),1.38)
        w.piece('leaf',p,[.094,.134,.078],gold,[0,.22,k*.78])
      }
    }
    w.piece('ring',at(0,2.18,1.45),[.32,.75,.32],brass,[1.57,.22,0])
    w.piece('leaf',at(0,2.18,1.46),[.16,.25,.06],milk,[0,.22,0],'light')
    for(let i=0;i<3;i++) w.box(at(0,.83-i*.27,1.57+i*.29),[1.18,.13,.35],bark,.22)
  }
  const x=-76,z=-56
  for(let j=0;j<7;j++){
    const a=j*tau/7
    w.beam(polar(x,z,a,.81,.28),polar(x,z,a+.48,.13,.76),.14,bark,true)
    w.beam(polar(x,z,a,.82,.28),polar(x,z,a,.84,.27),.117,brass,true)
  }
  const glow=new T.PointLight(0xff7835,22,9,1.5)
  glow.position.set(x,1.23,z)
  w.root.add(glow)
  const flames=w.layer()
  flames.position.set(x,.44,z)
  for(let i=0;i<26;i++){
    const r=.48*Math.sqrt(i/26),a=i*2.4
    w.piece('leaf',polar(0,0,a,r,.41-r*.46),[.18,1.12-r*1.35,.15],
      i%3?0xf74a17:0xffaa32,[.19,a,.26*sin(i)],'light')
    w.piece('leaf',polar(0,0,a,r,1.1+w.rng()*1.46),[.018,.046,.019],gold,undefined,'light')
  }
  w.group=w.root
  return (t:number)=>{
    flames.scale.y=.92+.12*sin(8*t)+.09*cos(17*t)
    flames.rotation.y=t*.46
    glow.intensity=24*flames.scale.y
  }
}

function race(w:Workshop){
  const x=-92,z=77,r=146.304/tau
  const teams=[0xff80ae,blue,grape,0x6fb631,gold,0xf07828,rose,0x342235]
  for(let j=0;j<80;j++){
    const a=j*tau/80
    w.box(polar(x,z,a,r,.052),[2.56,.088,13.2],0xbb714f,a)
    for(const d of [-6.7,6.7]) w.box(polar(x,z,a,r+d,.16),[2.43,.24,.25],j%2?milk:rose,a)
    if(j>40&&j<72) for(let k=0;k<4;k++)
      w.box(polar(x,z,a,31+k,.31+k*.34),[2.57,.64+k*.68,.96],k%2?rose:brass,a)
  }
  for(let i=0;i<8;i++){
    const u=x+r+1.54*(i-3.5),c=teams[i]
    w.piece('round',[u,.57,z],[.59,.41,1.64],0xb8b273)
    w.piece('round',[u,.93,z+1.27],[.45,.57,.38],0xb8b273)
    w.piece('round',[u,1.43,z-.22],[.69,1.08,1.04],c)
    w.box([u,2.43,z-.22],[.81,.22,.78],brass)
    for(const s of [-1,1]){
      w.piece('ring',[u+.53*s,1.43,z-.22],[.59,1.17,.59],gold,[0,0,1.57])
      w.beam([u,1.32,z+1.33],[u+.31*s,1.86,z+1.56],.064,bark,true)
      w.piece('round',[u+.31*s,1.86,z+1.56],[.14,.15,.14],milk)
      w.piece('round',[u+.31*s,1.86,z+1.68],[.068,.084,.06],bark)
    }
  }
  tree(w,x,z,15)
  w.path([[x,6,z],[x+6,11,z],[x+13,10,z],[x+19,11,z]],.72,bark,.71)
  w.box([x+16,5.2,z],[8,.42,3.6])
  for(const j of [13,19]) for(const s of [-1,1]) w.beam([x+j,5,z+1.54*s],[x+j,10,z],.11,brass,true)
}

function mine(w:Workshop){
  const x=-10,z=119
  for(let i=0;i<60;i++){
    const a=tau*i/60
    w.box(polar(x,z,a,14,.22),[.44,.4,3.45],bark,a)
    for(const r of [12.9,15.1]) w.box(polar(x,z,a,r,.5),[1.68,.22,.16],brass,a)
  }
  for(let i=0;i<15;i++){
    const a=i*2.4
    w.piece('stone',polar(x,z,a,Math.sqrt(i)*2.47,2),[3.48,4+w.rng()*7,3.41],i%2?0x524373:0x445579,[.24,a,.32])
  }
  for(const side of [-1,1]){
    const u=x+13*side
    w.piece('stone',[u,4,z-2],[4.64,4.5,5],jade)
    w.piece('round',[u,3.35,z+1.86],[3.74,3.08,1.42],0x291636)
    w.piece('round',[u,6.07,z+2.33],[3.04,1.12,1.41],0x358773)
    for(const s of [-1,1]){
      w.piece('round',[u+s*.97,6.39,z+3.58],[.44,.23,.21],bark)
      bulb(w,[u+s*1.94,7.17,z+1.61],.53)
      w.piece('leaf',[u+s*1.93,7.27,z+2.1],[.17,.46,.12],bark)
      w.piece('leaf',[u+s*2.2,7.98,z+1.55],[1.61,.32,.69],jade,[0,0,s*.41])
      w.piece('leaf',[u+s*3.29,8,z-1],[.72,3.39,.82],gold,[-.46,0,-.59*s])
      for(let i=-3;i<=3;i++) w.piece('leaf',[u+i*.89,3.27+s*(2.55-i*i*.129),z+3.09],[.39,.86,.39],milk)
    }
  }
  for(let i=-1;i<=1;i++){
    const a=i*.28
    w.box(polar(x,z,a,14,1.32),[3.22,1.34,2.43],rose,a)
    w.box(polar(x,z,a,14,2),[2.97,.12,2.19],bark,a)
    for(const j of [-1,1]) w.piece('ring',polar(x,z,a+j*.074,15.23,.83),[.47,.76,.47],brass,[1.57,a,0])
  }
}

export function venues(w:Workshop,f:Fabric,roof:T.Group){
  staff(w);booths(w,f);illusion(w,f,roof);race(w);mine(w)
  wagon(w,24,-12,.22,grape)
  wagon(w,3,-6,-.35,rose)
  for(let j=-7;j<=7;j++){
    const p:Point=[3+j*.312,4.5-Math.abs(j)*.176,-4+j*.113]
    w.piece('disk',p,[.132,p[1]*2-2,.132],brass)
    w.piece('log',[p[0],p[1]*2-.84,p[2]],[.226,.46,.226],gold,[0,0,Math.PI])
    w.piece('ring',[p[0],p[1]*2-.61,p[2]],[.24,.49,.24],gold)
    w.piece('disk',[p[0],p[1]*2-.61,p[2]],[.18,.028,.18],bark)
    w.box([p[0],1.16,p[2]+.19],[.298,.097,.62],j%3?milk:bark,-.35)
  }
  canopy(w,f,37,0,5.97,4,6.75,[grape,blue,grape,milk],24,1,.76)
  w.piece('disk',[37,1.1,0],[4.29,2.19,4.29],0x292962)
  w.piece('ring',[37,2.1,0],[4.38,1.71,4.38],brass)
  for(let j=0;j<16;j++){
    const a=tau*j/16
    if(j%2===0) w.beam(polar(37,0,a,4.29,0),polar(37,0,a,4.29,4.84),.11,brass,true)
    bulb(w,polar(37,0,a,4.35,.56+w.rng()),.12)
    w.piece('leaf',polar(37,0,a,4.34,1.02),[.41,.94,.071],j%2?blue:grape,[0,a,0])
  }
  for(let i=0;i<6;i++){
    w.box([34.5+i*.59,2.29,3.36],[.5,.31,.8],i%2?rose:milk)
    w.box([34.5+i*.59,2.41,3.36],[.066,.16,.82],gold)
  }
  for(let i=0;i<2;i++){
    const x=34+i*6
    w.beam([x,0,6],[x,6.3,6],.25,brass,true)
    for(const s of [-1,1]) for(const k of [-1,1])
      w.piece('round',[x+s*.71,6.18+k*.47,6],[.54,.95,.14],k===1?0xd7f6ff:0x99d3ff,[0,0,-s*k*.72])
    w.piece('leaf',[x,6,6],[.32,1.28,.33],milk)
  }
  w.beam([34,5.13,6],[40,5.13,6],.18,brass,true)
  for(let i=0;i<8;i++){
    const a=i*tau/8
    tree(w,53+cos(a)*18,-124+sin(a)*12,8,true)
    const p=polar(-41,61,a,6.1,1.3)
    w.box(p,[1.56,2.6,.32],paints[i%6],a)
    bulb(w,polar(-41,61,a,6.33,1.27))
    canopy(w,f,p[0],p[2],1.26,2.69,2.76,[paints[i%6],milk],8)
  }
  tree(w,-41,61,19)
  for(const x of [-42.25,-40.5]){
    w.piece('round',[x,7.3,64],[1.62,2.52,1.65],milk)
    for(const y of [6.2,7.4,8.6]) w.piece('ring',[x,y,64],[1.55,.99,1.55],brass)
    for(let i=0;i<6;i++) bulb(w,polar(x,64,tau*i/6,1.61,7.14),.24)
  }
  w.piece('round',[-41,2,65.3],[1.55,2.4,.66],bark)
  for(let i=0;i<4;i++){
    const x=41+i*7
    w.box([x,.69,-124],[2,1.38,10],bark)
    for(const s of [-1,1]) w.box([x+1.77*s,.45,-124],[.69,.9,10])
    for(let j=0;j<6;j++){
      w.piece('disk',[x,1.43,-128+j*1.63],[.68,.11,.68],milk)
      w.piece('round',[x,1.62,-128+j*1.63],[.47,.24,.47],j%2?rose:gold)
    }
  }
  for(const x of [33,73]){
    w.beam([x-2,5.1,-124],[x+2,5.1,-124],.18,bark,true)
    for(const s of [-1,1]) w.beam([x+s*.85,1,-124],[x+s*.85,5.1,-124],.05,brass,true)
    w.box([x,1,-124],[2,.18,.84],rose)
  }
  pond(w,-21,-105,18,11)
  for(let j=-8;j<=8;j++)
    w.piece('leaf',[-21+sin(j*.155)*3.7,1.83+cos(j*.155)*2,-105],[.99,4.35,1.28],j%2?0xffc5cb:milk,[-.33,0,-j*.146])
  w.piece('round',[-21,.44,-101],[5,.68,4],0xffaeab)
  bulb(w,[-21,2,-100],1.07,0x9fffff)
  for(let i=0;i<9;i++){
    const a=i*tau/9
    for(let j=0;j<31;j++){
      const t=j/30
      const p=polar(-21,-101,a,t*6.3,1.13+3.4*Math.sin(Math.PI*t)-t)
      w.piece('leaf',p,[.081,.13,.082],0x80cdea,[0,a,.34],'light')
    }
  }
}
