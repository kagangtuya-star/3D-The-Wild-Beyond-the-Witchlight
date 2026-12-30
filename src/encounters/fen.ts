import * as T from 'three'
import { Mason } from '../masonry'
import { at,bark,brass,cos,hypot,iron,jade,milk,oak,shot,sin,tau,wood,type Point } from '../hither/craft'
import { crystals,landscape,stump } from './land'
import { peak } from '../yon/ridge'

export function cauldron(w:Mason,x:number,z:number,y:number,c:number){
  w.profile(7,28,(i,j)=>at(x,z,i*tau/28,[.24,.65,.81,.72,.79,.63,.64,0][j],y+[0,.12,.6,.99,1.06,1.1,.94,.94][j]),
    (_,j)=>j===6?c:j===4?brass:iron)
  for(let i=0;i<16;i++){
    const a=i*tau/16
    w.piece('round',at(x,z,a,.76,y+.81),[.046,.046,.046],brass)
    if(i%4===0) w.piece('stone',at(x,z,a,.54,y+.06),[.15,.21,.15],iron)
  }
  for(const s of [-1,1]) w.piece('ring',[x+s*.8,y+.82,z],[.19,.54,.19],brass,[1.57,0,0])
  const steam=w.layer()
  for(let i=0;i<32;i++){
    const r=.03+.082*w.rng()
    w.piece('round',at(0,0,i*2.4,w.rng()*.52,w.rng()**3*1.68),[r,r,r],c,undefined,'light')
  }
  const light=new T.PointLight(c,9,5)
  steam.add(light)
  w.moving.push(t=>{steam.position.set(x,y+1+.08*cos(t*3),z);steam.rotation.y=t*.61;light.intensity=9+2*sin(5*t)})
  w.group=w.root
}

function wreck(w:Mason){
  for(let i=0;i<=6;i++){
    const x=-1+i*1.67
    for(const s of [-1,1]){
      const z=s*4.3,h=s<0?3+w.rng()*2:1+w.rng()
      w.path([[x-.6,-1,z],[x,1.37,z],[x+.23,h,z]],.22,bark,.71)
      for(let k=0;k<7;k++) w.piece('leaf',[x+.27,h-k*.27,z+.23],[.13,.35,.093],jade,[.22,k,.37],'grass')
    }
  }
  w.board([4,1.45,-4.33],[4,1.45,4.33],10.06)
  for(let i=0;i<12;i++){
    const x=-1+i*.86
    const h=1.45+1.36*cos(i*.68)**2
    w.box([x,1.41+h*.5,-4.38],[.83,h,.17],w.pick(wood))
    if(i%3===0) w.mushroom(x,1.41,-3.88,.45+w.rng(),0xc6456b)
  }
  for(let i=0;i<17;i++){
    const a=tau*i/17
    w.piece('log',at(1,-2.5,a,.79,2.24),[.045,1.64,.045],iron)
  }
  for(const h of [1.52,3.06]) w.piece('ring',[1,h,-2.5],[.81,.9,.81],brass)
  w.board([-1,1.45,0],[-10,.84,2])
  w.board([-10,.84,2],[-13,.38,11])
  cauldron(w,4,0,1.47,0x42ff7a)
  w.entry=shot([-.9,1.65,.2],[4,1.2,0])
  w.home=shot([-9,13,16],[2,1,0])
  w.gridY=1.56
}

export function web(w:Mason,x:number,z:number,r:number,net:boolean){
  const pt=(i:number,d:number,h:number)=>at(x,z,tau*i/24,r*d,h)
  const silk=net?0xdccaff:0x7c4864
  for(let i=0;i<24;i++){
    const c=w.pick([bark,0x342338,0x673144])
    const d=.12+w.rng()*.95,b=w.rng()*.93
    const low=Math.min(i,24-i)<3
    w.path([pt(i,.91,.14),pt(i,1.08,low?.49:.91+b),pt(i-.4,1.52,.43),pt(i+d,1.76,.17),pt(i+.25,1.78+d,-.19)],.31,c,.81)
    if(!low) w.path([pt(i-.4,1.52,.43),pt(i-.64,1.67,.55+b),pt(i-1.7,1.81,.63+d)],.14,c,.52)
    if(i%4===0){
      const [u,,v]=pt(i,1.22,0)
      crystals(w,u,v,.28,.81,0xfa3a41)
    }
    if(!net) continue
    w.beam(pt(i,0,.41),pt(i,1.03,1.05),.015,silk,true)
    w.beam(pt(i,1.03,1.05),pt(i,1.08,low?.49:.91+b),.019,silk,true)
    for(let j=1;j<=10;j++){
      const d=j*.091,h=.41+d*.64
      const mid=pt(i+.5,d*.95,h-.051)
      w.beam(pt(i,d,h),mid,.012,silk,true)
      w.beam(mid,pt(i+1,d,h),.012,silk,true)
      if((j+i)%7===0) w.piece('round',mid,[.041,.053,.041],milk,undefined,'light')
    }
  }
  w.solid(x,z,r)
}
export function fen(w:Mason,id:string){
  const raft=id==='raft',ruin=id==='ruin',marsh=id==='landing',grass=id==='stilts',hole=id==='trapdoor'
  const pool=(x:number,z:number)=>hypot(x+1,z+2)
  landscape(w,{region:'fen',
    bank:raft?(x,z)=>Math.abs(z-.65*x-2+1.3*sin(x*.56))-4.5:ruin?(x,z)=>hypot(x-4,z)-8:
      marsh?(x,z)=>sin(x*.43)+cos(z*.62)+sin(x*.78-z)*.51-.19:grass?(x,z)=>cos(.66*x-z*.23)+sin(z*.86)+.61:undefined,
    relief:hole?(x,z)=>-4.4*Math.min(1,Math.max(0,3.99-pool(x,z))):undefined,
    clear:(x,z)=>hypot(x,z)/(grass?1.6:5)})
  for(const [x,z,h] of [[-12,-8,8],[10,-8,11],[13,4,7],[-13,5,6],[-4,-10,8]]){
    const u=x+w.rng()*2-1,v=z+w.rng()*2-1
    w.willow(u,v,Math.max(-.58,w.ground(u,v)),h*(.81+.42*w.rng()),ruin||hole||id==='mephits'||x===13)
    if(ruin||hole||marsh) for(let i=0;i<18;i++){
      const [a,,b]=at(u,v,i*2.4,.96+w.rng()*1.64,0)
      w.mushroom(a,Math.max(0,w.ground(a,b)),b,.29+w.rng()*.61,i%2?0x9a459c:0xf65277)
    }
  }
  w.home=shot([9,18,23],[0,1,0])
  w.entry=shot([0,1.65,7],[0,.78,-1])
  if(raft){
    const boat=w.layer()
    for(let j=-4;j<=4;j++){
      w.beam([j*.269,0,-1.2192],[j*.269,0,1.2192],.144,w.pick(wood),true)
      for(const s of [-1,1]) w.piece('ring',[j*.269,0,s*.87],[.15,.36,.15],milk,[1.57,0,0])
    }
    for(const s of [-1,1]) w.beam([-1.21,.13,s*.87],[1.21,.13,s*.87],.069,bark,true)
    w.beam([-1.02,.21,1.11],[1.02,.21,-1.14],.059,brass,true)
    w.moving.push(t=>{boat.position.set(-4,.12+.054*sin(t*1.4),-.56);boat.rotation.set(.035*cos(t),.72,.04*sin(t))})
    w.group=w.root
    w.platform(-4,-.56,1.29,.28)
    w.home=shot([2,8,11],[-4,.4,-.56])
    w.entry=shot([-3,1.65,4],[-4,.21,-.56])
  }else if(ruin) wreck(w)
  else if(hole){
    web(w,-1,-2,3.67,true)
    w.entry=shot([-1,1.65,3.6],[-1,.42,-1])
    w.home=shot([6,16,14],[-1,0,-2])
  }else if(grass){
    for(let i=0;i<460;i++){
      const x=w.rng()*29-14.5,z=w.rng()*23-11.5,h=.74+w.rng()*1.47
      if(Math.abs(x-1.78*sin(z*.43))<2.69) continue
      w.beam([x,-.28,z],[x+.17,h,z],.025,0x7da342,true)
      w.piece('log',[x+.17,h,z],[.082,.51,.081],0xa2502a,[0,0,-.1])
    }
    for(let i=0;i<6;i++){
      const x=i%2?-2.2:1.9,z=i*2.8-8
      for(const s of [-1,1]){
        w.beam([x+s*.64,-.4,z],[x+s*.18,3.38,z],.068,oak,true)
        w.box([x+s*.33,1.81,z],[.42,.09,.32],brass)
      }
      for(let j=0;j<10;j++){
        w.beam(at(x,z,j*.628,.51,2.3),at(x,z,j*.628,.51,3.3),.029,iron,true)
        w.piece('round',at(x,z,j*2.4,.31,2.45+.067*j),[.17,.21,.17],w.pick([milk,0xa4e7e8,0xff9494]))
      }
      for(const h of [2.29,2.83,3.33]) w.piece('ring',[x,h,z],[.54,.63,.54],brass)
    }
    w.entry=shot([0,1.65,9],[0,2,0])
  }else if(marsh){
    for(const [x,z,r] of [[-8,3,1.65],[6,-4,1.22],[-2,-6,1.81],[5,3,1.16]]){
      stump(w,x,z,r,r*1.5)
      for(let j=0;j<21;j++){
        const [u,,v]=at(x,z,2.4*j,r*(1+w.rng()),0)
        w.mushroom(u,.03,v,.36+w.rng()**2*2.46,w.pick([0xab42ac,0xd46afa,0x7755ff]))
      }
    }
  }else if(id==='redcaps'){
    for(let i=0;i<128;i++){
      const [x,,z]=at(0,-1,i*2.4,w.rng()**.5*5,0)
      w.mushroom(x,.17,z,.31+w.rng()**3*2.63,w.pick([0xca1939,0x922138,0xff3226]))
    }
    w.home=shot([6,8,13],[0,1,0])
    w.entry=shot([0,1.65,10],[0,1,-1])
  }else{
    for(let i=0;i<5;i++){
      const [x,,z]=at(0,0,i*tau/5+.5,4.3,0)
      w.piece('round',[x,.19,z],[2,.26,1.79],0x644046)
      for(let j=0;j<19;j++) w.piece('stone',at(x,z,j*.331,1.78,.34),[.42,.31,.33],0x80604c)
      for(const s of [-1,1]){
        w.path([[x+s*.41,.42,z],[x+s*.9,1.55,z],[x+s*.71,1.91,z]],.23,0x784955,.74)
        for(let j=0;j<3;j++) w.piece('leaf',[x+s*(.89+.14*j),2,z],[.079,.34,.096],0xca8d5b,[0,0,s*(.4-.29*j)])
        w.piece('leaf',[x+.18*s,.68,z+.52],[.11,.066,.08],0xffba39,undefined,'light')
      }
      w.piece('stone',[x,.48,z],[.68,.48,.56],0x795148)
    }
    w.home=shot([5,10,14],[0,.5,0])
  }
}

export function ride(w:Mason){
  w.columns=10
  landscape(w,{region:'stars'})
  for(let j=0;j<17;j++) peak(w,-5+sin(j)*1.17,j*1.27-10,.16,1.44,1.86+3*w.rng(),.12,-.5)
  const p=(t:number,r=0):Point=>[-5+(10+r)*sin(t*Math.PI),3.4+sin(t*tau)*1.61,-(10+r)*cos(t*Math.PI)]
  for(let i=0;i<84;i++){
    const t=i/84
    w.beam(p(t,-.92),p(t,.92),.14,oak)
    for(const s of [-.65,.65]){
      w.beam(p(t,s),p((i+1)/84,s),.079,brass,true)
      if(i%7===0){
        const [x,y,z]=p(t,s)
        w.beam([x,0,z],[x,y,z],.097,bark,true)
        w.lamp(p(t,s*1.52))
      }
    }
  }
  for(let i=0;i<4;i++){
    const car=w.layer()
    w.box([0,.23,0],[1.61,.29,2.14],oak)
    for(const s of [-1,1]){
      for(const z of [-.72,.72]) w.piece('disk',[s*.68,.19,z],[.29,.19,.29],iron,[0,0,1.57])
      w.box([s*.79,.71,0],[.14,.89,2.17],[0x1fabad,0xca346a,0xffac24,0x9064f4][i])
      w.box([0,.71,s*1.04],[1.62,.78,.14],oak)
      w.box([s*.8,1.16,0],[.21,.099,2.26],brass)
    }
    w.moving.push(t=>{
      const f=.54+.29*sin(t*.36)-i*.083
      car.position.set(...p(f))
      car.lookAt(...p(f+.005))
    })
  }
  w.group=w.root
  for(let j=0;j<1100;j++){
    const s=.025+w.rng()**5*.115
    w.piece('leaf',[w.rng()*15-7.5,.41+w.rng()**3*10,w.rng()*24-12],[s,2*s,s],w.pick([0xffc637,0xff6da9,0x76c8ff]),undefined,'light')
  }
  w.entry=shot([-1,1.65,2.8],[4.7,3.8,-1])
  w.home=shot([16,13,17],[0,2,0])
}
