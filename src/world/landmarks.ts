import { Workshop, tau, brass, bark, milk, iron } from '../cottage/workshop'
import type { Point } from '../scene'
import type { Region } from '../atlas'
import { mirror } from './sky'

export const points:Record<string,Point>={
  yon:[-15,4,-1],thither:[15,2,0],hither:[-.7,.4,9.7],palace:[0,5.8,-3],
  bavlorna:[-4.8,1.5,3.85],downfall:[-4.8,.6,3.85],carnival:[-8.6,2,15.2],
  'queens-way':[-6.21,1.5,12],tower:[-4.7,1,14],telemy:[3.68,.9,14],tollway:[-1.1,.6,6.2],
  pool:[15.8,1.1,3.7],nib:[15.3,1.2,10.9],oak:[16,2.8,-5.6],loomlurch:[10.03,2.28,-1.6],
  motherhorn:[-10.9,6.6,-7],henge:[-16,3.5,5],beacons:[-16.2,5,-.1],mine:[-14.4,3.48,9.8],
}

// A miniature spire has an ogee profile, flared cornice and a gilt needle.
function spire(w:Workshop,x:number,y:number,z:number,r:number,h:number,dark=false) {
    const white=dark?0x444262:0xffedcf,roof=dark?0x552e55:0x555098
    w.piece('disk',[x,y+h*.36,z],[r,h*.72,r],white)
    for(const f of [.15,.54,.68,.73]){
      w.piece('disk',[x,y+h*f,z],[r*1.14,.078,r*1.14],f===.68?brass:white)
    }
    for(let i=0;i<7;i++){
      const a=tau*i/7
      const X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r
      for(const f of [.34,.606]) w.piece('leaf',[X,y+h*f,Z],[.173*r,.057*h,.13*r],
        dark?0xff843a:0x406187,[0,a,0],dark?'light':'paint')
    }
    const profile=[1.39,1.08,.84,.65,.51,.389,.27,.17,.085]
    for(let i=0;i<profile.length;i++){
      const s=profile[i]*r
      w.piece('log',[x,y+h*(.739+i*.034),z],[s,.049*h,s],i===0?brass:roof)
    }
    w.beam([x,y+h,z],[x,y+h*1.083,z],.028,brass,true)
    w.piece('stone',[x,y+h*1.086,z],[.086,.146,.086],milk,undefined,'light')
}

function palace(w:Workshop){
  for(let i=0;i<44;i++){
    const a=i*tau/44
    const x=Math.cos(a)*2.81,z=-3+Math.sin(a)*2.81
    w.piece('stone',[x,3.289,z],[.33,.28,.287],w.pick([0xe9788a,0xeba650,0x548850,0x93ad40]))
  }
  for(const s of [-1,1]){
    w.box([s*1.1,4.25,-3.01],[1.7,2.3,1.04],0xeadab7)
    for(let j=0;j<5;j++) w.piece('leaf',[s*(.46+.356*j),4.6,-2.48],[.11,.49,.092],0x674378)
    spire(w,s*1.72,3.13,-2.98,.493,4.16)
    spire(w,s*.979,3.13,-1.91,.386,3.19)
    spire(w,s*.953,3.26,-3.96,.446,s===1?4.9:5.8)
    w.path([[s*.4,3.14,-.03],[s*.4,3.14,-1.9],[s*1.94,3.14,-2.22]],.075,brass)
  }
  spire(w,0,3.13,-3.1,.837,7.4)
  spire(w,0,3.12,-1.78,.628,3.54)
  w.piece('round',[0,3.71,-1.186],[.27,.65,.085],0x573845)
  for(let i=0;i<2;i++){
    const vine:Point[]=[]
    for(let j=0;j<28;j++){
      const a=j*.48+Math.PI*i
      vine.push([2.53+.22*Math.cos(a),2.93+j*.104,-3.42+.22*Math.sin(a)])
      if(j%4===0) w.piece('leaf',vine[j],[.15,.4,.149],0x82b137,[0,a,.95])
    }
    w.path(vine,.093,0x619545)
  }
  spire(w,2.53,5.72,-3.42,.388,2.84)
}

function peaks(w:Workshop){
  const [mx,,mz]=points.motherhorn
  w.piece('stone',[mx,3.39,mz],[2.28,3.19,2.46],0x49446b)
  for(let i=-2;i<=2;i++) spire(w,mx+i*.534,5.16,mz+.32*Math.abs(i),.36,4.16-.749*Math.abs(i),true)
  for(const [x,y,z] of [[-18.3,6,-6.83],[-12.1,5,1],[-14.6,3.7,9.27],[-18,4,4.1]]){
    w.beam([x,y-4,z],[x,y+1,z],.064,brass,true)
    w.piece('ring',[x,y+1.25,z],[.345,.86,.345],0xffbb53,[Math.PI/2,0,0],'light')
    for(let i=0;i<4;i++) w.piece('leaf',[x,y+1.25,z],[.076,.62,.066],milk,[0,0,i*tau/8],'light')
  }
  for(let i=0;i<8;i++){
    const a=i*tau/8
    w.piece('stone',[-16+Math.cos(a)*1.43,2.33,5+Math.sin(a)*1.43],[.28,1.58,.32],0xa18daf)
  }
}

function marsh(w:Workshop){
  for(let i=0;i<9;i++){
    if(i===3||i===6) continue
    const z=14-i*1.41,x=1-.64*z
    w.box([x,1.48,z],[.619,.176,1.689],0xf5e9be,-.569)
    for(const dx of [-.216,.216]){
      const arch:Point[]=[]
      for(let j=0;j<=8;j++){
        const a=j*Math.PI/8,u=.82*Math.cos(a)
        arch.push([x+dx-.54*u,.51+.855*Math.sin(a),z+u*.842])
      }
      for(const [j,p] of arch.entries()){
        if(j) w.beam(arch[j-1],p,.159,0xe9dcb8)
        if(j===0||j===8) w.beam([p[0],-.51,p[2]],p,.192,0xbfa992)
      }
      w.box([x+dx,1.62,z],[.076,.17,1.68],0xe6cd91,-.569)
    }
  }
  const [x,,z]=points.bavlorna
  for(const dx of [-.61,.61]) for(const dz of [-.414,.414]) w.beam([x+dx,-.4,z+dz],[x+dx,1.32,z+dz],.078,bark,true)
  // Tiny split gables echo the independent cottage without importing its meshes.
  for(const [u,v,h,r] of [[-.66,0,1.74,.46],[.62,0,1.81,.55],[0,-.23,2.49,.64]]){
    w.box([x+u,(h+1.09)/2,z+v],[r*1.69,h-1.09,.94],0xa45a34)
    for(const s of [-1,1]){
      w.box([x+u+s*.147,h-.291,z+v+.492],[.146,.22,.075],0xff9844,0,'light')
      for(let i=0;i<5;i++){
        const t=(i+.5)/5
        w.piece('box',[x+u+s*(1-t)*r+.126*t*t,h+r*t*t,z+v],[.399*r,.104,1.28],0x286362,[0,0,-s*Math.atan(2*t)])
      }
    }
  }
  for(let i=0;i<15;i++){
    const a=i*tau/15
    const dx=Math.cos(a),dz=Math.sin(a),len=1.42+w.rng()*1.74
    for(let j=0;j<12;j++){
      const d=len*(j+.5)/12, x=-1.1+dx*d,z=6.2+dz*d
      w.box([x,.416,z],[.15,.066,len/12-.009],w.pick([0xb37e47,0xd09c63,0x926349]),Math.PI/2-a)
      if(j%4===1) w.beam([x,-.12,z],[x,.55,z],.039,bark,true)
    }
  }
  w.piece('stone',[-1.1,.5,6.2],[.57,.62,.57],bark)
  for(let i=0;i<11;i++){
    const a=i*tau/11
    w.path([[-1.1,1.14,6.2],[-1.1+Math.cos(a)*.427,1.294,6.2+Math.sin(a)*.427],
      [-1.1+Math.cos(a)*.574,1.57+w.rng()*.21,6.2+Math.sin(a)*.574]],.08,0x78482e,.67)
  }
}

function swampRelief(w:Workshop){
  const [x,,z]=points.tower
  for(let i=0;i<9;i++){
    const r=i===8?.54:i%4===0?.48:.39
    w.piece('disk',[x+i*.066,.14+i*.28,z],[r,.32,r],i%4===0?0xbc9d77:0xe8cfa5,[0,0,-.23])
    if(i===3||i===6) w.piece('leaf',[x+i*.066,.14+i*.28,z+.39],[.1,.24,.055],iron,[0,0,-.23])
  }
  for(let i=0;i<8;i++){
    const a=i*tau/8
    w.box([x+.56+.43*Math.cos(a),2.65,z+.43*Math.sin(a)],[.19,.31,.16],0xe8cfa5,-a)
  }
  const [u,,v]=points.telemy
  for(let i=0;i<4;i++){
    const scale=2.08-i*.36
    w.piece('stone',[u,.12+i*.39,v],[scale,.8,scale*.89],i%2?0x97b550:0x749744)
  }
  w.piece('stone',[u,1.28,v+.98],[.46,.5,.21],bark)
  for(let i=0;i<10;i++){
    const a=i*tau/10
    if(Math.sin(a)>.76) continue
    const tx=u+Math.cos(a)*1.33,tz=v+Math.sin(a)*1.33
    w.path([[tx,.6,tz],[tx-.12,1.67,tz],[tx+.1,2.1,tz]],.094,bark,.8)
    for(let j=0;j<4;j++) w.piece('stone',[tx+.31*Math.cos(j*2),2.08+j*.071,tz+.31*Math.sin(j*2)],
      [.43,.29,.41],w.pick([0x547847,0xb4b53e,0x718f33]))
  }
}

function gateway(w:Workshop){
  const [px,,pz]=points.carnival
  w.piece('stone',[px,-.23,pz],[1.594,1.21,1.422],0x776184)
  const glass=mirror(w.clock)
  glass.position.set(px,2,pz)
  w.root.add(glass)
  for(const side of [-1,1]){
    w.path([[px+side*.91,.46,pz],[px+side*1.06,1.63,pz],[px+side*1.39,2.39,pz],
      [px+side*1.43,2.92,pz],[px+side*1.21,3.17,pz],[px+side*1.08,3.01,pz]],.08,brass,.89)
    for(let j=0;j<5;j++) w.piece('leaf',[px+side*(.198+j*.134),3.52-j*.059,pz-.364],
      [.13,.497-j*.051,.068],j%2?0xc7446c:0xffbd47,[0,0,-side*(.38+j*.11)])
  }
  for(const r of [.99,1.16]) w.piece('ring',[px,2,pz],[r,.946,r*1.45],brass,[1.331,0,0])
  for(let i=0;i<19;i++){
    const a=i*tau/19
    w.piece('stone',[px+Math.sin(a)*1.08,2+Math.cos(a)*1.53,pz-.37*Math.cos(a)],[.079,.079,.079],milk,undefined,'light')
  }
}

function forest(w:Workshop){
  for(const [x,z] of [[16,-5.6],[10.03,-1.6]]){
    for(let i=0;i<7;i++){
      const a=i*tau/7
      const u=x+1.059*Math.cos(a),v=z+.75*Math.sin(a)
      w.path([[x,1.01,z],[x+.2,3.58,z],[u,4.22,v]],.27,0x633732,.76)
      w.piece('stone',[u,4.46+.34*Math.sin(a),v],[1.02,.946,.88],w.pick([0xd86639,0xf0a12e,0x9faa3f]))
    }
  }
  w.piece('stone',[15.8,1.36,3.7],[.61,.47,.486],iron)
}

export function landmarks(w:Workshop,region?:Region){
  if(!region) palace(w)
  if(!region||region==='yon') peaks(w)
  if(!region||region==='hither') marsh(w)
  if(region==='hither') swampRelief(w)
  if(!region) gateway(w)
  if(!region||region==='thither') forest(w)
  if(region&&region!=='yon') return
  const arc=w.layer()
  w.path([[-18.3,7.25,-6.83],[-16.7,8.48,-6.84],[-16.25,8.13,-7],[-14.89,8.76,-6.91],[-14.68,8.23,-7],[-10.9,9.42,-7]],.057,0xb2edff)
  w.group=w.root
  return arc
}
