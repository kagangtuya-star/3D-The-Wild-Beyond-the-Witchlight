import { roofs } from '../cottage/roof'
import { Site, bark, brass, iron, jade, milk, oak, plum, shot, wood, type Point } from './craft'

export function inn(w:Site){
  w.home=shot([17,11,26],[0,7.38,0])
  w.entry=shot([0,1.65,11.35],[0,3.06,4])
  w.deckHeights=[2.4,5.6,8.8]
  for(const x of [-6,-2,2,6]) for(const s of [-1,1]){
    const dx=x*.27
    w.path([[x,2.24,s*3],[x+dx,2.02,s*5],[x+dx*1.21,.78,s*6],[x+dx*1.8,-1.49,s*6.3]],.71,0xb36a55,.79)
    w.piece('round',[x+dx,1.94,s*5],[.86,.76,.81],0xbf785e)
    for(let i=-1;i<=1;i++) w.piece('leaf',[x+dx+i*.28,1.81,s*5.7],[.16,.32,.12],milk,[s*.38,0,0])
  }
  w.board([0,2.4,4.8],[0,.4,11.6],2,true)
  for(const [f,y] of w.deckHeights.entries()){
    w.group=f?w.upper[f-1]:w.root
    const width=f?8:7,d=f?6:5
    w.cuts.push(shot([.1,y+20,8],[0,y,0]))
    if(f){
      const length=f===2?7.7:11.1
      w.box([-2,y+.018,0],[length,.033,1.63],f===2?plum:jade)
      for(const s of [-1,1]) w.box([-2,y+.041,s*.67],[length,.019,.085],brass)
      for(let j=-3;j<=3;j++) w.box([-2+j*.89,y+.042,0],[.44,.017,.44],milk,.785)
    }
    for(let i=-width*2;i<width*2;i++){
      const gap=f&&i>=10&&i<13
      const x=i*.5+.25
      if(gap) w.box([x,y-.11,(-d-2)/2],[.493,.21,d-2],oak)
      w.box([x,y-.11,gap?(d+2)/2:0],[.493,.21,gap?d-2:2*d],w.pick(wood))
    }
    const h=f===2?1.74:3.2
    for(const s of [-1,1]){
      for(const side of [false,true]){
        const p=(u:number,v:number,offset=0):Point=>side?[s*(width+offset),y+v,u]:[u,y+v,s*(d+offset)]
        const panel=(u:number,v:number,l:number,b:number,t:number,c:number,offset=0,glow=false)=>
          w.box(p(u,v,offset),side?[t,b,l]:[l,b,t],c,0,glow?'light':'wood')
        const length=side?d:width
        panel(0,0,2*length+.45,.37,.39,bark)
        panel(0,h-.12,2*length+.43,.29,.37,bark)
        for(let i=-length;i<=length;i+=2){
          const door=!side&&s>0&&!f&&i===-1
          panel(i,h/2,.23,h,.32,bark)
          if(door||i===length) continue
          const window=(i+length)%4===0&&f!==2
          for(let j=0;j<6;j++){
            const x=i+.17+j/3,lit=window&&j>0&&j<5
            panel(x,h/2,.333,h-.2,.18,lit?0xff9332:w.pick([0x9e5a3f,0xab6848,0x99543a,0x85463a]),0,lit)
          }
          if(!window){
            w.beam(p(i+.05,.09,.12),p(i+1.97,h-.16,.12),.16,bark)
            continue
          }
          for(const b of [.78,2.47]) panel(i+1,b,1.69,.16,.46,oak,.03)
          for(const b of [.38,2.83]) panel(i+1,b,1.5,.71,.31,oak)
          panel(i+1,1.61,.094,1.74,.39,bark)
          panel(i+1,1.61,1.44,.1,.37,bark)
          for(const j of [-1,1]) panel(i+1+.79*j,1.61,.21,1.66,.36,jade,.14)
          for(let k=0;k<7;k++) w.piece('stone',p(i+.42+k*.2,.97,.29),[.16,.16,.16],w.pick([0x9baf41,0x649242,0xda5366]))
        }
      }
    }
    if(f<2){
      const s=f?-1:1
      for(let i=0;i<16;i++){
        w.box([5.75,y+.1+.2*i,s*(1.875-i*.25)],[1.44,.19,.28],w.pick(wood))
        if(i%3===0) w.box([5,y+.66+.2*i,s*(1.875-i*.25)],[.11,1.09,.11],oak)
      }
      w.beam([5,y+1.1,s*1.88],[5,y+4.19,-s*1.88],.08,bark,true)
    }
    if(!f){
      for(const x of [-4,2.74]) for(const z of [-.3,2.63]){
        w.box([x,y+.85,z],[2.4,.16,1.18],oak)
        for(const s of [-1,1]){
          w.box([x+s*.83,y+.42,z],[.19,.87,.79],bark)
          w.box([x,y+.36,z+s*.92],[2.1,.46,.43],jade)
          w.piece('disk',[x+s*.58,y+.96,z],[.26,.065,.26],milk)
        }
        w.lamp([x,y+.95,z],.64)
      }
      w.box([-1.7,y+.55,-2.27],[7.46,1.13,.76],oak)
      for(let i=-5;i<3;i++){
        w.piece('log',[i,y+1.31,-2.32],[.13,.37,.14],i%2?jade:milk)
        w.piece('disk',[i,y+.68,-1.42],[.34,.14,.34],plum)
        w.beam([i,y,-1.42],[i,y+.7,-1.42],.11,bark,true)
      }
      w.box([-4,y+1.42,-4.33],[2,2.84,1.21],iron)
      for(let j=0;j<7;j++) w.piece('leaf',[-4.58+j*.2,y+.55,-3.56],[.19,.51+w.rng()*.39,.17],0xff742b,undefined,'light')
    }else{
      for(const s of [-1,1]){
        for(const x of [-6,-2,2]){
          if(f===1){
            w.box([x-1,y+1.41,s*1.19],[2,2.83,.16],oak)
            w.box([x+1.68,y+1.41,s*1.19],[.64,2.83,.16],oak)
            w.box([x+2,y+1.41,s*3.61],[.13,2.83,4.8],oak)
          }else if(x!==-2){
            w.box([x,y+.53,3.49*s],[1.37,1.07,1.08],oak)
            w.box([x,y+1,3.49*s],[1.41,.1,1.12],brass)
            for(const a of [-1,1]){
              w.box([x+a*.44,y+.58,3.49*s],[.1,1.17,1.19],iron)
              w.piece('log',[x+a*.57,y+.56,4.87*s],[.55,1.12,.55],oak)
              for(const b of [.22,.92]) w.piece('ring',[x+a*.57,y+b,4.87*s],[.54,1,.54],iron)
            }
            w.lamp([x,y+1.16,3.5*s])
            continue
          }
          w.box([x,y+.34,4*s],[1.54,.67,2.56],bark)
          w.box([x,y+.74,3.73*s],[1.51,.21,1.93],s===1?jade:plum)
          w.piece('round',[x,y+.82,4.94*s],[.65,.22,.33],milk)
          w.box([x+1.31,y+.4,s*4.78],[.79,.8,.7],oak)
          w.lamp([x+1.31,y+.85,s*4.78],.77)
        }
      }
    }
  }
  roofs(w,w.roof,[[0,0,10.46,13.9,17.8,4.56,1.25,true],[-4.51,5.07,10.39,6,4.3,3.72,-1.14],
    [3.24,5.1,10.37,5.2,4.42,3.09,.73],[.23,6.22,5.49,4.4,2.11,1.88,-.64]])
  for(let i=0;i<17;i++) w.box([-4-.025*i,10.64+.34*i,-4.33],[1.47,.33,1.21],w.pick([0x79685b,0x856e64,0x61575a]),i%2*.081)
  for(let i=0;i<9;i++) w.piece('stone',[-4.36+.33*i,16.61+.41*i,-4.36],[.42+.066*i,.5,.43+.057*i],0xbab5bb)
  w.group=w.root
  for(const s of [-1,1]) w.lamp([s*1.09,4.09,5.33],1.44)
  w.beam([2.6,5.29,5.7],[2.6,5.29,7.29],.089,bark,true)
  for(const z of [6.15,6.97]) w.beam([2.6,5.29,z],[2.6,4.75,z],.032,brass,true)
  w.piece('disk',[2.6,4.26,6.56],[.68,.14,.68],jade,[0,0,Math.PI/2])
  w.piece('ring',[2.6,4.26,6.56],[.68,1,.68],brass,[0,0,Math.PI/2])
  w.piece('round',[2.71,4.26,6.56],[.069,.41,.32],plum)
  w.piece('leaf',[2.73,4.65,6.44],[.06,.18,.09],milk,[.65,0,0])
  for(let i=0;i<53;i++){
    const p:Point=[(w.rng()-.5)*19,2+w.rng()*9,6.4+w.rng()*2]
    w.piece('stone',p,[.046,.046,.046],0xffecbb,undefined,'light')
  }
}
