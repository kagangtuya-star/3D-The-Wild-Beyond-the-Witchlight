import * as T from 'three'
import { Workshop, bark, brass, milk, oak, tau } from '../cottage/workshop'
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

function balloons(w:Workshop,x:number,y:number,z:number,seed:number){
  for(let k=0;k<4;k++){
    const a=seed*1.7+k*1.57,bx=x+sin(a)*.42,by=y+1.15+k*.28,bz=z+cos(a)*.42
    w.beam([x,y,z],[bx,by-.28,bz],.018,milk,true,'paint')
    w.piece('round',[bx,by,bz],[.29,.35,.29],paints[(seed+k)%6])
  }
}

function booths(w:Workshop,f:Fabric){
  const rows=[[-14,-42,3,8.5,0],[20,-32,5,8.6,0],[17,-100,7,8.6,0],
    [-68,22,5,7.8,0],[-49,89,7,8.6,0],[23,26,6,7.8,1],[71,-98,5,8,1],
    [-79,-12,2,7.6,1],[1,29,3,7.9,1]]
  for(const [rowIdx,[x,z,n,d,turn]] of rows.entries()) for(let j=0;j<n;j++){
    const u=x+(turn?0:j*d),v=z+(turn?1:0)*j*d
    const color=paints[(rowIdx+j)%6],accent=paints[(rowIdx+j+2)%6]
    const kind=(rowIdx*3+j)%5
    const rise=2.65+((rowIdx+j)%3)*.65
    canopy(w,f,u,v,3.47,3.48,rise,kind===3?[grape,accent,milk]:[color,milk],10,1,.14+.06*(kind%3))
    for(const s of [-1,1]) w.beam([u+s*2.34,0,v],[u+s*2.34,3.42,v],.12,brass,true,'paint')
    // Differentiated signboard hung cleanly beneath front canopy eaves (zero fabric clipping)
    w.box([u,2.78,v+2.05],[2.4,.48,.12],kind%2?grape:color,0,'paint')
    w.box([u,2.78,v+2.05],[2.52,.56,.08],brass,0,'paint')
    for(const s of [-.85,.85]) w.beam([u+s,3.02,v+2.05],[u+s,3.44,v+2.05],.03,brass,true,'paint')
    if(kind===0||kind===3) star(w,u,2.78,v+2.14,.28)
    else for(const s of [-.75,0,.75]) bulb(w,[u+s,2.78,v+2.14],.1,s===0?gold:milk)
    // Counter base with distinct paneling
    w.box([u,.65,v+.4],[5,1.3,1.8],color,0,'paint')
    w.box([u,1.34,v+.4],[5.16,.16,1.98],brass,0,'paint')
    if(kind%2===0){
      for(let i=0;i<7;i++){
        const px=u+(i-3)*.65
        w.box([px,.63,v+1.31],[.61,1.16,.07],i%2?color:milk,0,'paint')
        w.piece('leaf',[px,.68,v+1.39],[.24,.46,.07],i%2?milk:accent)
      }
    }else{
      for(let i=0;i<5;i++){
        const px=u+(i-2)*.92
        w.box([px,.65,v+1.32],[.76,1.02,.08],i%2?milk:accent,0,'paint')
        w.piece('ring',[px,.65,v+1.38],[.24,.45,.24],gold,[1.57,0,0])
      }
    }
    // 5 distinct stall interior & prize displays
    if(kind===0){
      // Ring-toss & milk-bottle knockdown
      w.box([u,1.84,v-.35],[4.6,.18,.68],bark)
      for(const bx of [-1.4,0,1.4]){
        for(let row=0;row<3;row++) for(let k=0;k<3-row;k++){
          const px=u+bx+(k-(2-row)*.5)*.28,py=2.08+row*.36
          w.piece('log',[px,py,v-.35],[.11,.34,.11],milk)
          w.piece('disk',[px,py+.19,v-.35],[.07,.06,.07],gold)
        }
      }
      for(let k=0;k<6;k++) w.piece('ring',[u-1.5+k*.6,1.46,v+.86],[.22,.5,.22],paints[(k+j)%6])
    }else if(kind===1){
      // Balloon-dart shooting gallery
      w.box([u,2.22,v-.55],[4.5,1.72,.14],0x33254b,0,'paint')
      for(let r=0;r<3;r++) for(let c=0;c<7;c++){
        w.piece('round',[u-1.8+c*.6,1.72+r*.48,v-.42],[.2,.24,.18],paints[(c+r+j)%6])
      }
      for(let k=0;k<4;k++) w.piece('leaf',[u-1.2+k*.8,1.52,v+.82],[.07,.32,.07],gold,[1.3,k*.4,0])
    }else if(kind===2){
      // Cotton candy, caramel apples & sweets
      w.box([u,1.82,v-.28],[4.5,.16,.72],milk,0,'paint')
      for(let i=0;i<6;i++){
        const px=u-1.75+i*.7
        w.beam([px,1.42,v+.72],[px,1.95,v+.72],.032,milk,true,'paint')
        w.piece('round',[px,2.08,v+.72],[.26,.34,.26],i%2?0xff94c8:0x96e9ff)
        w.piece('round',[px,2.05,v-.28],[.22,.22,.22],i%2?rose:gold)
      }
      for(let t=0;t<3;t++) w.piece('disk',[u,1.55+t*.22,v+.24],[.48-t*.12,.18,.48-t*.12],t%2?0xffa3be:milk)
    }else if(kind===3){
      // Fortune teller, crystal orb & fey masks
      w.box([u,2.15,v-.58],[4.4,1.65,.12],grape,0,'paint')
      w.piece('disk',[u,1.48,v+.35],[.45,.12,.45],brass)
      w.piece('round',[u,1.88,v+.35],[.38,.38,.38],0x8cf4ff,undefined,'light')
      for(const s of [-1,1]){
        w.piece('round',[u+s*1.4,1.72,v+.35],[.26,.34,.12],s<0?gold:rose)
        w.piece('leaf',[u+s*1.4,2.62,v+.65],[.36,.24,.1],s<0?milk:gold,[0,0,s*.2])
        bulb(w,[u+s*1.85,1.56,v+.82],.14,0xffc864)
      }
    }else{
      // Toy plushies & glowing paper-lantern booth
      w.box([u,1.86,v-.26],[4.6,.18,.76],oak)
      for(let i=0;i<5;i++){
        const px=u-1.6+i*.8
        w.piece('round',[px,2.18,v-.26],[.26,.32,.24],paints[(i+rowIdx)%6])
        w.piece('round',[px,2.52,v-.26],[.2,.2,.19],milk)
        w.piece('round',[px,2.85,v+.65],[.21,.26,.21],i%2?0xffb547:0xff7ba8,undefined,'light')
        w.beam([px,3.3,v+.65],[px,3.05,v+.65],.02,brass,true,'paint')
      }
    }
    // Side props: balloon bouquets on dedicated posts outside canopy overhang, plus barrels/crates
    if((rowIdx+j)%3===0){
      const bx=u+3.75,bz=v+1.45
      w.beam([bx,0,bz],[bx,1.35,bz],.06,brass,true,'paint')
      balloons(w,bx,1.35,bz,rowIdx*7+j)
    }
    if((rowIdx+j)%4===1){
      w.piece('log',[u-2.85,.46,v+.55],[.42,.88,.42],bark)
      w.piece('ring',[u-2.85,.68,v+.55],[.44,.5,.44],brass)
    }else if((rowIdx+j)%4===2){
      w.box([u+2.9,.32,v+.45],[.76,.62,.74],oak)
      w.box([u+2.9,.68,v+.45],[.62,.1,.6],brass,0,'paint')
    }
    lights(w,f,[u-2.34,3.32,v],[u+2.34,3.32,v],.32,false)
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
    w.box([x+s*5,3,z+15],[6.24,6,.28],grape,0,'paint')
    w.box([x+s*2.05,3,z+15.2],[.32,6.1,.38],brass,0,'paint')
    star(w,x+s*5,3.3,z+15.3,1.7)
    // Velvet entrance curtains
    w.piece('log',[x+s*1.65,3.1,z+15.35],[.45,5.8,.35],rose)
    w.piece('ring',[x+s*1.75,2.2,z+15.4],[.52,.9,.52],gold)
  }
  // Ornate golden arched portal & chase bulbs at Hall of Illusions
  for(let i=-6;i<=6;i++){
    const a=i*.22,px=x+2.15*sin(a),py=5.2+1.25*cos(a)
    w.box([px,py,z+15.35],[.45,.36,.28],brass,-a,'paint')
    if(i%2===0) bulb(w,[px,py,z+15.54],.13,i===0?gold:milk)
  }
  w.box([x,.08,z+17.2],[3.8,.08,4.6],rose,0,'paint')
  w.box([x,.1,z+17.2],[3.2,.09,4.2],gold,0,'paint')
  w.box([x,.12,z+17.2],[2.8,.1,3.9],grape,0,'paint')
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
  w.box([x-4,.45,z+18],[2.42,.9,2.34],grape,0,'paint')
  w.piece('stone',[x-4,1.55,z+18],[.66,1.14,.55],rose)
  w.piece('round',[x-4,2.52,z+18],[.46,.46,.44],milk)
  w.piece('round',[x-4,1.42,z+18.65],[.32,.32,.32],0x8cf6ff,undefined,'light')
  for(const s of [-1,1]) w.beam([x-4+s,0,z+19],[x-4+s,4,z+19],.079,brass,true,'paint')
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
  // Carnival midground street furniture: signposts, benches, poster easels & balloon carts
  const signs:[number,number,number][]=[[30,11,.2],[-18,-10,.7],[11,-24,-.3],[-30,31,.4],[15,-64,-.5],[-44,50,.9]]
  for(const [idx,[sx,sz,rot]] of signs.entries()){
    w.beam([sx,0,sz],[sx,3.5,sz],.12,bark,true)
    w.piece('disk',[sx,.22,sz],[.42,.44,.42],brass)
    bulb(w,[sx,3.72,sz],.18,gold)
    for(let k=0;k<3;k++){
      const a=rot+k*1.15,y=2.1+k*.42
      w.box([sx+sin(a)*.48,y,sz+cos(a)*.48],[1.18,.26,.08],paints[(idx+k)%6],a,'paint')
      w.piece('leaf',[sx+sin(a)*1.08,y,sz+cos(a)*1.08],[.16,.28,.08],gold,[0,a,1.57])
    }
  }
  const benches:[number,number,number][]=[[16,10,.3],[-25,-8,.4],[-14,16,-.5],[26,-52,.2],[5,-42,.8],[-58,42,-.3],[36,-62,-.6]]
  for(const [bx,bz,rot] of benches){
    w.box([bx,.46,bz],[2.2,.14,.62],0xa66242,rot)
    w.box([bx-sin(rot)*.26,.82,bz-cos(rot)*.26],[2.2,.52,.11],0x8c4d35,rot)
    for(const s of [-.86,.86]){
      const px=bx+cos(rot)*s,pz=bz-sin(rot)*s
      w.box([px,.26,pz],[.14,.52,.58],brass,rot,'paint')
    }
    w.piece('log',[bx+cos(rot)*1.45,.36,bz-sin(rot)*1.45],[.32,.66,.32],grape)
    w.piece('stone',[bx+cos(rot)*1.45,.82,bz-sin(rot)*1.45],[.46,.32,.46],0x489259)
    w.piece('round',[bx+cos(rot)*1.45,1.04,bz-sin(rot)*1.45],[.14,.14,.14],rose)
  }
  // Whimsical balloon & sweet carts near main plazas
  for(const [idx,[cx,cz,rot]] of ([[-25,-22,.5],[36,-65,-.4],[15,15,.2]] as const).entries()){
    w.box([cx,1.05,cz],[2.2,.95,1.25],paints[idx*2],rot,'paint')
    w.box([cx,1.56,cz],[2.32,.12,1.38],brass,rot,'paint')
    for(const s of [-.78,.78]) w.piece('ring',[cx+cos(rot)*s,.52,cz-sin(rot)*s+.58],[.46,1,.46],brass,[1.57,rot,0])
    for(const s of [-.95,.95]) w.beam([cx+cos(rot)*s,1.55,cz-sin(rot)*s],[cx+cos(rot)*s,2.95,cz-sin(rot)*s],.06,brass,true,'paint')
    w.box([cx,3.02,cz],[2.4,.28,1.5],idx%2?rose:jade,rot,'paint')
    bulb(w,[cx,2.8,cz],.16)
    balloons(w,cx+cos(rot)*1.05,2.4,cz-sin(rot)*1.05,idx+9)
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
    w.sector(polar(x,z,a,r,.052),r,.088,13.2,80,j%2?0xc4825c:0xb87551,a,'paint')
    for(const d of [-6.7,6.7]) w.sector(polar(x,z,a,r+d,.16),r+d,.24,.25,80,j%2?milk:rose,a,'paint')
    if(j%2===0) for(const l of [-4.5,-1.5,1.5,4.5]) w.box(polar(x,z,a,r+l,.105),[1.4,.022,.09],milk,a,'paint')
    if(j>40&&j<72){
      for(let k=0;k<4;k++) w.sector(polar(x,z,a,31+k,.31+k*.34),31+k,.64+k*.68,.96,80,k%2?rose:brass,a,'paint')
      if(j%4===0){
        const p=polar(x,z,a,34.4,2.85)
        w.beam([p[0],1.6,p[2]],p,.09,brass,true,'paint')
        bulb(w,[p[0],3.02,p[2]],.14,j%8?gold:milk)
      }
    }
  }
  // Checkered Starting/Finish Archway over the 8 racing snails
  for(const d of [-6.7,6.7]){
    w.beam([x+r+d,0,z+2.2],[x+r+d,6.1,z+2.2],.22,brass,true,'paint')
    w.piece('leaf',[x+r+d,6.65,z+2.2],[.42,.82,.42],gold)
  }
  w.beam([x+r-6.8,5.7,z+2.2],[x+r+6.8,5.7,z+2.2],.18,brass,true,'paint')
  for(let k=0;k<16;k++){
    const px=x+r-6.1+k*.81
    w.box([px,5.3,z+2.2],[.78,.72,.12],k%2?milk:0x271e38,0,'paint')
    if(k%2===0) bulb(w,[px,5.88,z+2.34],.13,gold)
  }
  for(let i=0;i<8;i++){
    const u=x+r+1.54*(i-3.5),c=teams[i]
    w.piece('round',[u,.57,z],[.59,.41,1.64],0xb8b273)
    w.piece('round',[u,.93,z+1.27],[.45,.57,.38],0xb8b273)
    w.piece('round',[u,1.43,z-.22],[.69,1.08,1.04],c)
    w.box([u,2.43,z-.22],[.81,.22,.78],brass,0,'paint')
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
  for(const j of [13,19]) for(const s of [-1,1]){
    w.beam([x+j,5,z+1.54*s],[x+j,10,z],.11,brass,true,'paint')
    bulb(w,[x+j,6.3,z+1.6*s],.16)
  }
  for(const s of [-1,1]) w.beam([x+12.2,6.2,z+s*1.6],[x+19.8,6.2,z+s*1.6],.08,brass,true,'paint')
}

function mine(w:Workshop){
  const x=-10,z=119
  for(let i=0;i<60;i++){
    const a=tau*i/60
    w.box(polar(x,z,a,14,.22),[.44,.4,3.45],bark,a)
    for(const r of [12.9,15.1]) w.sector(polar(x,z,a,r,.5),r,.22,.16,60,brass,a)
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
  // Grand arched Witchlight Entrance Gate with iridescent fairy butterflies & marquee lights
  for(let i=0;i<2;i++){
    const x=34+i*6
    w.beam([x,0,6],[x,6.3,6],.24,brass,true,'paint')
    w.piece('disk',[x,.32,6],[.55,.64,.55],grape)
    w.piece('ring',[x,5.15,6],[.38,1,.38],gold)
    // Layered iridescent fairy butterfly sculpture
    for(const s of [-1,1]){
      w.piece('leaf',[x+s*.72,6.65,6],[.95,.72,.12],0x8cf4ff,[0,0,-s*.52])
      w.piece('leaf',[x+s*.62,6.62,6.09],[.65,.46,.08],0xff8ad8,[0,0,-s*.52],'light')
      w.piece('leaf',[x+s*.56,5.88,6],[.72,.58,.11],0x9e7bff,[0,0,s*.48])
      w.piece('leaf',[x+s*.48,5.86,6.08],[.44,.36,.07],gold,[0,0,s*.48])
      w.path([[x,6.62,6],[x+s*.22,7.12,6],[x+s*.42,7.28,6.06]],.038,gold,.7,'paint')
    }
    w.piece('leaf',[x,6.15,6],[.22,1.15,.22],gold)
    // Flanking flower urns at entrance posts
    w.piece('log',[x+(i?1.3:-1.3),.46,6.2],[.44,.9,.44],grape)
    w.piece('stone',[x+(i?1.3:-1.3),1.05,6.2],[.62,.44,.62],0x428f58)
    for(let k=0;k<4;k++) w.piece('round',polar(x+(i?1.3:-1.3),6.2,k*1.57,.28,1.28),[.15,.14,.15],k%2?rose:gold)
  }
  for(let j=0;j<=12;j++){
    const t=j/12,ax=34+6*t,ay=5.15+1.45*sin(t*Math.PI)
    if(j<12) w.beam([ax,ay,6],[34+6*(j+1)/12,5.15+1.45*sin((j+1)/12*Math.PI),6],.17,brass,true,'paint')
    bulb(w,[ax,ay+.18,6.14],.13,j%2?milk:gold)
    if(j>0&&j<12) w.piece('leaf',[ax,ay-.36,6],[.28,.45,.08],paints[j%6],[0,0,0])
  }
  star(w,37,7.05,6.05,.62)
  // Pixie Kingdom cottages & enchanted tree
  for(let i=0;i<8;i++){
    const a=i*tau/8
    tree(w,53+cos(a)*18,-124+sin(a)*12,8,true)
    const p=polar(-41,61,a,6.1,1.22),pc=paints[i%6]
    w.piece('disk',p,[1.02,2.44,1.02],pc)
    w.piece('ring',[p[0],2.38,p[2]],[1.06,.8,1.06],brass)
    w.piece('disk',polar(p[0],p[2],a,1.04,1.52),[.34,.08,.34],0xfff0a2,[1.57,a,0],'light')
    w.piece('ring',polar(p[0],p[2],a,1.06,1.52),[.37,.6,.37],brass,[1.57,a,0])
    w.box(polar(p[0],p[2],a,1.02,.52),[.52,.98,.14],bark,a)
    bulb(w,polar(p[0],p[2],a,1.22,1.18),.11,gold)
    canopy(w,f,p[0],p[2],1.48,2.52,2.68,[pc,milk],8)
  }
  tree(w,-41,61,19)
  for(const x of [-42.25,-40.5]){
    w.piece('round',[x,7.3,64],[1.62,2.52,1.65],milk)
    for(const y of [6.2,7.4,8.6]) w.piece('ring',[x,y,64],[1.55,.99,1.55],brass)
    for(let i=0;i<6;i++) bulb(w,polar(x,64,tau*i/6,1.61,7.14),.24)
  }
  w.piece('round',[-41,2,65.3],[1.55,2.4,.66],bark)
  w.piece('disk',[-41,2.25,65.96],[.42,.08,.42],0xffd970,[1.57,0,0],'light')
  w.piece('ring',[-41,2.25,65.98],[.46,.7,.46],gold,[1.57,0,0])
  for(let k=0;k<7;k++){
    const ma=k*.62
    w.piece('disk',polar(-41,61,ma,2.2,.6+k*.82),[.52,.16,.44],k%2?rose:gold)
  }
  // Feasting Orchard: checkered tablecloths, towering berry/custard pies, candlesticks & cider barrels
  for(let i=0;i<4;i++){
    const x=41+i*7
    w.box([x,.69,-124],[2,1.38,10],bark)
    w.box([x,1.41,-124],[2.16,.1,10.2],milk,0,'paint')
    w.box([x,1.44,-124],[1.22,.08,10.26],i%2?rose:jade,0,'paint')
    for(const s of [-1,1]) w.box([x+1.77*s,.45,-124],[.69,.9,10])
    for(let j=0;j<6;j++){
      const pz=-128+j*1.63
      w.piece('disk',[x,1.53,pz],[.72,.14,.72],0xe8b566)
      w.piece('round',[x,1.68,pz],[.52,.28,.52],j%2?rose:0xffbd42)
      w.piece('ring',[x,1.64,pz],[.66,.8,.66],0xdc9e47)
      if(j%2===0){
        w.piece('log',[x+.68,1.72,pz+.65],[.07,.44,.07],brass)
        bulb(w,[x+.68,1.98,pz+.65],.11,0xffcf5a)
      }
    }
    if(i<3){
      w.beam([x,0,-129.4],[x,5.1,-129.4],.11,bark,true)
      w.beam([x+7,0,-118.6],[x+7,5.1,-118.6],.11,bark,true)
      bulb(w,[x,5.25,-129.4],.16,gold)
      bulb(w,[x+7,5.25,-118.6],.16,gold)
      lights(w,f,[x,4.9,-129.4],[x+7,4.9,-118.6],1.05,true)
    }
  }
  // Cider barrels at Orchard entrance
  for(const s of [-1,1]){
    w.piece('log',[51.5+s*1.2,.62,-117.5],[.52,1.12,.52],bark)
    for(const y of [.32,.92]) w.piece('ring',[51.5+s*1.2,y,-117.5],[.54,.6,.54],brass)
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
