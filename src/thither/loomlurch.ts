import { at, bark, brass, cos, jade, milk, oak, PI, plum, shot, sin, tau, wood, type Point } from '../hither/craft'
import { Grove, leaf } from './forest'
import { furnishings, market } from './workshop'

const high=6.096,low=1.524
const rind=[0x4e2b35,0x774239,0x6c3d34,0x88533f,0x5c3934]
const towers=[0,-28.5,-59.7]
const rooms:[number,number,number][]=[
  [-3,0,63],[17,0,20],[0,0,44.3],[0,0,22],[-22,-1.52,20],[-13.6,0,-28.2],[0,0,0],
  [-6,high,0],[-8.6,0,4.5],[0,0,-14],[0,0,-28.5],[-6,high,-28.5],[0,0,-44.7],
  [0,0,-59.7],[28,-1.52,-40],[0,high,-59.7],[6.5,high,-59.7],
]

function tower(w:Grove,z:number,k:number){
  const r=5.82
  const face=(a:number,d:number,y:number)=>at(0,z,a,d,y)
  for(let f=0;f<2;f++){
    w.group=f?w.upper[0]:w.root
    const y=f*high
    for(let j=-17;j<=17;j++){
      const x=j*.33,len=Math.sqrt(r*r-x*x)
      const opening=f&&j>=8&&j<=16
      if(opening) w.box([x,y-.13,z+(-len-2.2)/2],[.324,.24,Math.max(.11,len-2.2)],oak)
      w.box([x,y-.13,z+(opening?(len+1.2)/2:0)],[.324,.24,opening?len-1.2:2*len],w.pick(wood))
    }
    for(let j=0;j<48;j++){
      const a=j*tau/48
      const opening=f?(Math.abs(cos(a))<.16):((Math.abs(sin(a))<.16&&(k!==2||cos(a)>0))||(sin(a)<-.98&&k!==2))
      if(opening){
        w.box(face(a,r,y+2.31),[.91,.26,.46],oak,a)
        continue
      }
      const window=j%8===4
      w.box(face(a,r,y+1.22),[.82,2.44,.31],w.pick(rind),a)
      if(window){
        w.piece('disk',face(a,r+.33,y+1.39),[.55,.17,.55],0xff9532,[PI/2,a,0],'light')
        w.piece('ring',face(a,r+.44,y+1.39),[.62,2,.62],brass,[PI/2,a,0])
        w.box(face(a,r+.49,y+1.39),[.09,1.11,.09],bark,a)
        w.box(face(a,r+.49,y+1.39),[1.11,.09,.09],bark,a)
        // Carved timber sill & flowerbox under tower windows
        w.box(face(a,r+.54,y+.72),[1.18,.22,.34],oak,a)
        for(const s of [-.34,0,.34]) w.piece('round',face(a+s*.06,r+.58,y+.88),[.15,.14,.15],s===0?0xffc44d:plum)
      }
      if(f===0){
        w.group=w.upper[0]
        w.beam(face(a,r,2.4),face(a+.055,r,high),.52,w.pick(rind),true)
        w.group=w.root
      }
      for(const b of [.16,2.31]) w.box(face(a,r+.14,y+b),[.86,.18,.21],oak,a)
      if(j%3===1) w.beam(face(a,r+.24,y),face(a+.054,r+.24,y+2.45),.17,bark,true)
    }
    w.piece('ring',[0,y-.18,z],[r,2,r],bark)
  }
  w.group=w.upper[0]
  for(let i=0;i<34;i++){
    const a=(i/33-1)*2.77+PI*.5,y=(i+.5)*high/34
    w.box(face(a,4.38,y),[.51,.17,1.84],w.pick(wood),a)
    if(i%3===0) w.beam(face(a,3.52,y),face(a,3.52,y+.86),.057,bark,true)
    w.beam(face(a,3.52,y+.86),face(a+.085,3.52,y+1.04),.054,brass,true)
  }
  // The two west wings look down into the garden. The aviary faces east.
  const s=k===2?1:-1
  const width=k===2?3.3:6.9
  for(let i=0;i<22;i++){
    const d=(i-10.5)*width/11
    const edge=5.7+width*Math.sqrt(1-(d/width)**2)*.63
    w.box([s*(edge+3.8)/2,high-.116,z+d],[edge-3.8,.21,width/11-.009],w.pick(wood))
    if(Math.abs(d)>.93){
      w.box([s*edge,high+1.22,z+d],[.18,2.44,width/11],w.pick(rind))
      if(i%3===2) w.piece('round',[s*(edge+.08),high+1.4,z+d],[.16,.49,.43],0xff9b32,undefined,'light')
    }
    if(k<2){
      w.box([s*(edge+1.31),high-.12,z+d],[2.84,.21,width/11-.009],w.pick(wood))
      w.box([s*(edge+2.62),high+.5,z+d],[.11,1.04,.14],oak)
      w.box([s*(edge+2.62),high+1,z+d],[.19,.16,width/11+.1],brass)
    }
    w.group=w.roof
    w.box([s*(edge+2.66)/2,high+2.54,z+d],[edge-2.1,.3,width/11+.03],w.pick(rind))
    w.piece('stone',[s*edge,high+2.71,z+d],[.71,.48,.68],w.pick(leaf))
    w.group=w.upper[0]
  }
  for(const side of [-1,1]) w.box([s*4.92,high+1.24,z+side*width],[2.11,2.49,.25],oak)
  w.group=w.roof
  w.piece('disk',[0,high+2.6,z],[6.19,.52,6.19],bark)
  w.tree(0,z,high+2.65,[22,34,26][k],4.25,false,.51)
  for(let i=0;i<24;i++){
    const a=i*tau/24
    w.path([face(a,5.74,8.35),face(a+.13,5,11.44),face(a-.19,3.43,14.6)],.64,w.pick(rind),.69)
    if(i%2) w.piece('stone',face(a,5.91,8.86),[1.42,.74,1.3],w.pick(leaf))
    if(i%3===0){
      const q=face(a,6.32,8.68)
      w.lamp(q,1.5)
      w.path([face(a,5.21,10),q,face(a+.08,6.63,7.65),face(a,6.24,5.32)],.126,0x59723a)
      for(let j=0;j<8;j++) w.piece('leaf',face(a+.09*sin(j),6.41,8.36-j*.43),[.31,.53,.17],w.pick(leaf),[.07,a,.41*cos(j)],'grass')
    }
  }
  w.piece('ring',[0,8.69,z],[6.28,2,6.28],oak)
  w.group=w.root
}

function hall(w:Grove,z:number,r:number,len:number,marketSide=false){
  for(let j=0;j<32;j++){
    const d=z+(j-15.5)*len/32
    const grate=z< -40&&j>=21&&j<=22
    w.box([grate?-1.36:0,-.13,d],[grate?2*r-2.72:2*r,.24,len/32-.012],w.pick(wood))
    if(grate) w.box([r-.84,-.13,d],[1.68,.24,len/32-.012],oak)
    for(const s of [-1,1]){
      const door=(marketSide&&s<0&&Math.abs(j-11)<2)||(z< -40&&s>0&&Math.abs(j-18)<3)
      const glass=marketSide&&s>0&&(Math.abs(j-8)<4||Math.abs(j-24)<4)
      if(!door){
        w.box([s*r,1.24,d],[.33,2.48,len/32],glass?0xff8733:w.pick(rind),0,glass?'light':'wood')
        if(glass){
          for(const h of [.34,2.27]) w.box([s*(r+.26),h,d],[.86,.36,len/32],oak)
          if(j%2) w.box([s*(r+.22),1.32,d],[.12,2.32,.086],bark)
          w.piece('stone',[s*(r+.47),.79,d],[.19,.26,.23],w.pick([plum,milk,jade]))
        }
      }
      if(!door&&!glass) w.beam([s*(r+.21),-1.73,d],[s*(r+.34),2.58,d+.27],len/52,w.pick(rind),true)
    }
  }
  for(const s of [-1,1]) for(const side of [-1,1]){
    w.box([s*(r+.9)/2,1.21,z+side*len/2],[r-.9,2.44,.21],oak)
    w.box([s*.93,1.21,z+side*len/2],[.17,2.44,.36],bark)
    w.box([s*.48,2.26,z+side*len/2],[1.1,.23,.36],bark)
    w.lamp([s*1.13,1.46,z+side*(len/2-.31)],.8)
  }
  w.group=w.roof
  for(let i=0;i<29;i++){
    const a=PI*i/28,pts:Point[]=[]
    for(let j=0;j<=12;j++){
      const d=z+len*(j/12-.5)
      pts.push([(r+.21)*cos(a)+.18*sin(i+j*.76),2.49+3.45*sin(a)+.17*cos(i*2+j),d])
    }
    w.path(pts,r*.083,w.pick(rind))
    if(i%2===0) for(let j=0;j<5;j++){
      const p=pts[Math.floor(w.rng()*13)]
      w.piece('stone',p,[.82,.42,1.35],w.pick(leaf),[.08,i*.3,.12])
      if(j%2===0) w.piece('leaf',[p[0],p[1]+.24,p[2]],[.18,.52,.14],w.pick(leaf),[.42,j*1.6,.22],'grass')
    }
    // Shelf-fungi & hanging moss vines along the lower eaves
    if(i===3||i===25) for(let j=1;j<12;j+=2){
      const p=pts[j],side=i<14?1:-1
      w.piece('disk',[p[0]+side*.32,p[1]-.08,p[2]],[.52,.12,.44],j%4===1?0xe89c46:0xc96c4a,[0,0,-side*.18])
      for(let m=0;m<3;m++) w.piece('leaf',[p[0]+side*.22,p[1]-.52-m*.36,p[2]+(m-1)*.18],[.12,.58,.1],w.pick(leaf),[.1,j,.15],'grass')
      if(j%4===3) w.lamp([p[0]+side*.48,p[1]-.86,p[2]],.86)
    }
  }
  // Crooked storybook brick/clay chimney with gentle smoke puffs on the workshop & kitchen roofs
  if(marketSide||z<-35){
    const cx=marketSide?-2.2:1.6,cz=z+(marketSide?3:-2),cy=5.65
    w.beam([cx,cy,cz],[cx-.55,cy+2.6,cz+.2],.86,0x73403c)
    w.box([cx-.55,cy+2.7,cz+.2],[1.06,.26,1.06],0x52313c,0,'paint')
    for(let s=0;s<5;s++) w.piece('round',[cx-.6-s*.35,cy+3.3+s*.75,cz+.2+sin(s)*.25],[.45+s*.18,.38+s*.14,.45+s*.18],0xd8e4df)
  }
  w.group=w.root
}

function crossing(w:Grove,a:Point,b:Point){
  for(let j=-4;j<=4;j++){
    const roots:Point[]=[]
    for(let k=0;k<=17;k++){
      const t=k/17
      roots.push([a[0]*(1-t)+b[0]*t+j*.51+.28*cos(j+8*t),a[1]*(1-t)+b[1]*t+.79*sin(t*PI)+.12*sin(j+16*t),
        a[2]*(1-t)+b[2]*t])
    }
    w.path(roots,.31,w.pick(rind))
  }
}

export function loom(w:Grove){
  w.home=shot([95,37,27],[0,10,-11])
  w.entry=shot([12,1.65,29],[10,3,12])
  w.cuts=[shot([80,107,5],[0,0,-4]),shot([51,86,-22],[0,6,-26])]
  w.deckHeights=[0,high]
  w.focus=rooms
  rooms.forEach(([x,y,z],i)=>w.markers.push([`L${i+1}`,[x,y+1.23,z]]))
  for(const [j,z] of towers.entries()) tower(w,z,j)
  hall(w,21.15,6.41,30.65,true)
  hall(w,-14.25,5.56,17.27)
  hall(w,-44.1,4.56,19.91)
  for(let j=0;j<25;j++){
    const a=j*tau/25
    if(Math.abs(sin(a))<.29) continue
    const p=(r:number,y:number)=>at(0,43.1,a,r,y)
    w.path([p(9,-2),p(6.56,.47),p(6.26,2.14),p(4.2,3.14)],.42,w.pick(rind),.73)
  }
  w.piece('disk',[0,-.22,43],[6.92,.36,7.38],oak)
  w.piece('disk',[-8.77,-.22,3.62],[5.07,.37,5.87],oak)
  for(let j=0;j<33;j++){
    const a=j*tau/33
    if(sin(a)>.64||sin(a)<-.95) continue
    w.box(at(-8.77,3.62,a,5.1,1.21),[1.06,2.44,.23],w.pick(rind),a)
  }
  w.group=w.roof
  w.piece('round',[0,3.1,43.1],[4.78,1.08,5.51],bark)
  for(let j=0;j<15;j++){
    const a=j*tau/15
    w.path([at(0,43.1,a,6.4,2.18),at(0,43.1,a+.22,4.44,3.48),at(0,43.1,a+.64,1.13,4.12)],.37,w.pick(rind),.81)
    w.piece('stone',at(0,43.1,a,4.34,3.74),[1.08,.64,1.12],w.pick(leaf))
  }
  w.piece('round',[-8.77,2.71,3.62],[5.42,1.23,5.5],0x754634)
  w.group=w.root
  w.board([-14,0,.1],[-14,0,7],2.1,true)
  w.board([-14,0,3.48],[-18,-low,3.48],1.8)
  w.board([-6.28,0,16.9],[-11.5,-low,16.9],2.2)
  w.board([4.4,0,-42.6],[10,-low,-42.6],1.87)
  w.group=w.upper[0]
  w.board([-12,high,-5.68],[-8.57,high,-5.68],2.15)
  for(let i=0;i<40;i++){
    const a=i/40*PI*.68
    w.box([-12-6.9*sin(a),high-(i+.51)*(high+low)/40,-6.28-6.9*(1-cos(a))],[.48,.18,1.81],oak,-a)
  }
  w.group=w.root
  crossing(w,[0,-.32,49],[-5.3,-2.01,77])
  crossing(w,[17,-1.79,34],[26,-1.86,67])
  for(let i=0;i<19;i++){
    const a=i*tau/19
    w.path([[0,1,43],at(0,43,a,9,.61),at(0,43,a+.19,13,-.87),at(0,43,a,18,-2.92)],.83,w.pick(rind),.64)
  }
  w.path([[0,1,-60],[0,.41,-70],[-3,-.43,-81],[-4,-.92,-86]],5.38,oak,.73)
  for(const z of [-43,-28,-12,5]) for(const s of [-1,1]){
    if(z===5&&s<0) continue
    w.path([[s*4,1.61,z],[s*10,.19,z+1.61],[s*12.4,1.82,z-3],[s*17,-1.7,z-6.57]],1.18,bark,.61)
    const rx=s*17,rz=z-6.57,ry=w.ground(rx,rz)
    w.piece('stone',[rx,ry+.15,rz],[2.2,.9,1.9],w.pick(leaf),[.1,z,.14])
    for(let k=0;k<5;k++) w.piece('leaf',at(rx,rz,k*1.25,1.2,ry+.45),[.22,.72,.16],w.pick(leaf),[.42,k*1.25,.15],'grass')
  }
  w.group=w.roof
  w.path([[4,8.2,-28.5],[9,8.89,-35],[8,7.26,-43],[6.1,7.76,-54.81]],.82,bark,.73)
  w.group=w.root
  market(w)
  furnishings(w)
}
