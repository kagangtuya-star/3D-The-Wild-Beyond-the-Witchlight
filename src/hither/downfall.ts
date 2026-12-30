import { Site, at, bark, brass, cos, iron, jade, milk, moss, oak, PI, plum, shot, sin, tau, wood, type Point } from './craft'

export const anchors:Point[]=[[-32,4.8,-24],[-23,7.1,36],[25,5,-14],[26,8,20]]

export function boat(w:Site,x:number,z:number,y=0){
  const parent=w.group,boat=w.layer()
  w.moving.push((_,tide)=>boat.position.y=tide)
  for(let i=-6;i<=6;i++){
    const t=i/6,b=y+.12*t*t,d=.72-.59*t*t
    w.box([x,b,z+2*t],[2*d,.11,.34],w.pick(wood))
    for(const s of [-1,1]) w.box([x+s*d,b+.22,z+2*t],[.11,.51,.4],oak,-s*t*.55)
    if(i%4===0) w.box([x,b+.34,z+2*t],[2*d,.1,.26],oak)
  }
  w.beam([x-1,y+.48,z-.84],[x+1.4,y+.47,z+1],.043,brass,true)
  w.group=parent
}

function balloon(w:Site,x:number,z:number,y:number,storm=false){
  const colors=[0xae4950,0xb87843,0xce9c52,0x568e79,0x7b5049,0xc36643]
  if(storm){
    for(let j=0;j<24;j++) w.piece('stone',at(x,z,j*2.4,1.91*w.rng(),y+4.8+w.rng()*2),[1.74,1.83,1.88],w.pick([0x423555,0x51476e,0x675679]))
    w.path([[x,y+5,z],[x-.77,y+3,z+.2],[x-.13,y+3,z],[x-.93,y+1.9,z]],.047,0xcfecff)
    for(let i=-6;i<=6;i++) w.box([x+i*.33,y+.44,z],[.34,.91,1.68],0x352830)
    w.box([x,y+1,z],[4.8,.16,2],iron)
    for(let i=-3;i<=3;i++) w.piece('round',[x+i*.53,y+1.3,z],[.18,.26,.19],i%2?jade:0x838799)
  }else{
    w.profile(10,32,(i,j)=>at(x,z,tau*i/32,[.54,.91,1.51,2,2.31,2.39,2.28,1.96,1.44,.86,0][j],
      y+1.84+.493*j),i=>w.pick(i%3?colors:[plum,0x997751]))
    for(let j=0;j<10;j++) w.piece('disk',[x,y+.065+j*.104,z],[1+j*.029,.093,1+j*.029],j%2?oak:0xc79457)
    for(let i=0;i<4;i++) w.beam(at(x,z,i*PI/2,1,y+.74),at(x,z,i*PI/2,1.65,y+2.94),.048,bark,true)
    w.piece('leaf',[x,y+1.59,z],[.26,.6,.26],0xff7734,undefined,'light')
  }
  for(let j=0;j<12;j++){
    const a=j*tau/12
    w.path([[x,y+(storm?8.5:6.79),z],at(x,z,a,storm?2.9:1.99,y+5.38),
      at(x,z,a,storm?3.4:2.44,y+4.31),at(x,z,a,storm?2:1.05,y+.8)],.034,bark)
  }
}

function pavilion(w:Site){
  const marble=0xffebcb
  for(let i=0;i<5;i++) w.piece('disk',[-7,.94+.18*i,-30.5],[5.2-.32*i,.19,5.2-.32*i],marble)
  w.platform(-7,-30.5,4,1.74)
  for(let j=0;j<10;j++){
    const a=(j+.5)*tau/10
    w.beam(at(-7,-30.5,a,3.55,1.74),at(-6.5,-30.5,a,3.55,5.81+sin(a)*.44),.19,marble,true)
    for(const h of [1.88,5.57]) w.piece('disk',at(h<3?-7:-6.5,-30.5,a,3.55,h+(h<3?0:sin(a)*.44)),[.36,.37,.36],brass)
    w.piece('round',at(-7,-30.5,a,2,1.87),[.62,.19,.44],j%2?plum:jade,[0,a,0])
  }
  w.box([-7,2.11,-31.7],[1.69,.8,1.2],jade)
  for(let i=-3;i<4;i++) w.piece('leaf',[-7+i*.23,3,-32.21],[.34,1.31-Math.abs(i)*.19,.17],brass,[0,0,-.16*i])
  w.box([-7,2.57,-31.52],[.52,.17,.36],plum,.17)
  w.path([[-5,1.8,-31],[-5.74,3.33,-31],[-4.55,3.58,-31],[-5,1.8,-31]],.062,brass)
  for(let i=0;i<6;i++) w.beam([-5+i*.078,1.8+.29*i,-31],[-5+i*.078,3.47,-31],.013,milk)
  w.group=w.roof
  w.profile(12,48,(i,j)=>{
    const a=i*tau/48,t=j*PI/24,r=4.34*cos(t)
    return at(-6.5,-30.5,a,r,5.74+sin(t)*3.4+r*.13*sin(a))
  },(i,j)=>j===0||i%6===0?brass:marble)
  w.piece('leaf',[-6.5,9.52,-30.5],[.31,.87,.31],brass)
  w.group=w.root
}

function palace(w:Site){
  w.willow(31,-15,0,17,false,true)
  for(let j=0;j<2;j++){
    w.group=j?w.upper[0]:w.root
    const h=-.076+j*3.2
    for(let i=0;i<40;i++){
      const a=i*tau/40
      const p=(r:number,y:number)=>at(31,-15,a,r,h+y)
      const radius=j?4.28:3
      w.sector(p(radius,-.08),radius,.15,j?3.65:6,40,w.pick(wood),a)
      if(i%5===0) w.beam(p(5.9,-.23),p(6.17,3.48),.19,bark,true)
      if(Math.abs(i-(j?25:5))<=1) continue
      const glass=i%5===2
      w.box(p(6,1.6),[.99,3.27,.22],glass?0xfea032:w.pick(wood),a,glass?'light':'wood')
      for(const y of [.21,1.02,2.63,3.07]) w.box(p(6.14,y),[1,.17,.18],bark,a)
      if(glass) w.box(p(6.14,1.7),[.071,2.82,.1],oak,a)
      if(j&&i%3===0) w.beam(p(2.54,0),p(2.54,.96),.079,brass,true)
      if(i%5===1){
        w.box(p(4.78,.32),[1.13,.69,.74],oak,a)
        w.box(p(4.78,.65),[1.23,.11,.78],brass,a)
        w.lamp(p(4.78,.74))
        w.piece('round',p(3.76,.24),[.7,.19,.47],i%2?jade:plum,[0,a,0])
      }
    }
    if(j) w.piece('ring',[31,h+.92,-15],[2.52,1,2.52],brass)
  }
  w.group=w.root
  w.thatch(31,-15,6.32,7.43,5,.33)
  w.board([35,.38,-11],[38,.38,-8],2.8)
  w.board([26.8,3.12,-19.2],[24,2.7,-25],2)
  w.cuts=[shot([33,19,-9],[31,0,-15]),shot([33,22,-9],[31,3,-15])]
  w.deckHeights=[0,3.13]
}

function north(w:Site){
  for(const [x,z,r,d,h] of [[-46,13,9,18,1.4],[-29,11,7,15,1],[-40,-2,9,6,1],[-39,-27,10,10,1.2],
    [-5,-34,14,8,1.2],[13,-37,14,4,1],[32,-31,15,13,2.8],[39,-20,7,8,1.1]]){
    w.island(x,z,r,d,h,x>20?(u,v)=>Math.hypot(u-31,v+15)-6.2:undefined)
  }
  for(let i=0;i<13;i++){
    const x=-33+i*.51
    w.piece('stone',[x,.21,-5.34],[.74,.59,.82],moss)
  }
  for(const [x,z,h] of [[-49,12,14],[-42,23,8],[-29,15,13],[-44,-30,11],[-9,-38,13],[29,-38,12]]) w.willow(x,z,.66,h)
  for(const x of [-37,-34]) boat(w,x,18)
  w.board([-38,.88,-4],[-31,.72,-5],3.1)
  balloon(w,-32,-5,.86)
  for(const i of [1,-1]){
    for(const s of [-1,1]) w.beam([-32+i,1.72,-5+s*.56],[-33+i*1.69,.76,-5+s*1.12],.04,bark,true)
    w.beam([-31,.02,-5+i*.41],[-31.16,1.96,-5+i*.41],.069,oak,true)
  }
  for(let j=0;j<6;j++) w.box([-31.04,.18+j*.31,-5],[.12,.09,.98])
  for(let i=0;i<5;i++){
    const z=-7.9-2.43*i,x=-44.5+sin(i)*.61
    w.piece('stone',[x,.01,z],[1.29,.63,1.12],0x767777)
    w.platform(x,z,.99,.51)
  }
  w.hut(-36,-26,1.829,4.3,3.55,PI/2,true)
  w.board([-31.8,1.83,-26],[-28,1.82,-27],3.4)
  w.board([-31,1.83,-25],[-35,.86,-19],1.6)
  for(let j=0;j<3;j++){
    w.box([-38,2.36,-28+j*2],[1.4,1.04,1.49],0x482c30)
    w.piece('log',[-35+j,2.33,-29],[.48,1,.48],oak)
    w.piece('ring',[-35+j,2.62,-29],[.45,1,.45],iron)
    w.piece('stone',[-37+j,1.94,-26],[.64,.3,.49],iron)
  }
  w.group=w.roof
  for(let i=0;i<9;i++) w.piece('stone',[-34+i*.41,10+i*.48,-26],[.52+.093*i,.46+.094*i,.54+.08*i],0x695661)
  w.group=w.root
  w.board([-28,1.82,-27],[-13,1,-29],2,true)
  for(let j=0;j<8;j++){
    const p:Point=[-27+j*1.72,3.15,-28.13-j*.23]
    w.beam([p[0],0,p[2]],p,.087,oak,true)
    w.piece('round',p,[.32,.24,.29],moss)
    w.piece('ring',[p[0],3.37,p[2]],[.25,1,.25],brass)
    for(const s of [-1,1]){
      w.piece('round',[p[0]+s*.16,3.27,p[2]+.19],[.092,.1,.09],milk)
      w.piece('leaf',[p[0]+s*.19,3.44,p[2]],[.084,.15,.08],brass)
    }
  }
  pavilion(w)
  w.hut(38,-35,2.52,1.83,2.65,0)
  for(const s of [-1,1]) for(let j=0;j<7;j++) w.path([[38+s*.2,2.5,-34.78],[38+s*1.2,3.76,-35.8+j*.21],
    [38+s*.73,4.9,-36]],.103,bark)
  w.piece('disk',[38,1.62,-20],[3.05,.28,3.05],0x946343)
  w.willow(38,-20,1.63,7,true)
  for(const s of [-1,1]){
    for(let j=0;j<21;j++) w.piece('ring',[38+s*(.46+.118*j),1.89+1.03*(1-j/20)**3,-19.91],[.1,1,.095],iron,[PI/2,j%2*1.57,0])
    w.beam([38+s*2,1.79,-19],[38+s*2.3,2.8,-19],.058,oak,true)
    w.piece('leaf',[38+s*2.3,2.8,-19],[.18,.41,.066],iron)
  }
  w.board([43,1.92,-33],[54,1.27,-33],2.54,true)
  w.board([54,1.27,-36],[54,1.27,-30],5)
  balloon(w,54,-33,1.28,true)
  palace(w)
}

function south(w:Site){
  w.island(32,30,13,19,1.28)
  w.island(46,36,9,12,1.13)
  w.island(4,40,11,16,1.12)
  w.island(-23,36,7,7,3.048)
  w.willow(26,20,.78,15,true)
  w.piece('round',[26,3.4,21.14],[.67,1.36,.42],bark)
  w.willow(51,31,.86,9)
  for(let i=0;i<100;i++){
    const x=25+w.rng()*9,z=25+w.rng()*17
    if(Math.hypot(x-31,z-34)<3.3) continue
    const y=w.height(x,z)
    for(let j=0;j<5;j++) w.piece('leaf',[x+w.rng()*.64,y+.21,z+w.rng()*.61],[.13,.28+w.rng()*.3,.12],
      w.pick([jade,moss,0xc9b437]),[.25,j,j*.16],'grass')
    if(i%3===0) w.piece('round',[x+.19,y+.51,z+.31],[.13,.14,.13],i%2?milk:plum)
  }
  for(let i=0;i<92;i++){
    const p=at(46,34,i*2.4,Math.sqrt(i)*.69,1)
    w.mushroom(...p,.66+w.rng()*1.17,w.pick([0xd64b47,0xff8041,plum]))
  }
  w.board([37,1.26,41],[37,1.7,47],2)
  w.board([34,1.7,47],[10,1.63,43],2,true)
  w.board([4,1.63,43],[-18,1.3,38],1.92,true)
  w.board([0,1.53,42],[-5,1.23,58],2.4,true)
  w.board([-5,1.23,55],[-5,1.23,61],5)
  w.board([4,1.35,35],[2.5,1.11,28],2.6)
  w.board([2.5,1.11,26],[2.5,1.11,30],4.2)
  for(const [x,z,y,door] of [[37,47,1.7,-PI/2],[7,43,1.63,PI/2],[31,34,1.4,0],[38,27,1.47,PI],[1,37,1.52,PI/2]]){
    w.hut(x,z,y,3.06,2.74,door)
    for(let i=0;i<6;i++) w.piece('round',at(x,z,door+.9+i*.82,2.24,y+.16),[.64,.18,.42],i%2?jade:plum,[0,door+i*.82,.12])
    w.box([x-1,y+.42,z-1.41],[1.34,.77,.79],oak)
    w.piece('log',[x,y+.3,z],[.48,.65,.48],iron)
    for(let i=0;i<6;i++) w.piece('leaf',at(x,z,i,.17,y+.68),[.13,.34,.1],0xff6a14,undefined,'light')
    if(x===7) for(let i=0;i<3;i++){
      w.box([x+.61+i*.32,y+.99,z-2.29],[.12,2,.12])
      w.box([x+.61+i*.32,y+1.72,z-2.29],[.74,.094,.13],iron)
    }
  }
  for(const s of [-1,1]){
    w.piece('round',[-5+s*.68,1.86,58],[.55,.58,1.2],jade)
    w.piece('round',[-5+s*.49,2.64,58.57],[.31,.36,.28],moss)
    w.piece('round',[-5+s*.49,2.71,58.79],[.18,.18,.13],brass)
    w.piece('leaf',[-5+s*.49,2.71,58.91],[.16,.056,.06],iron)
  }
  w.piece('round',[-5,2,58],[1.02,.74,1.13],0x678944)
  w.beam([-5,1,56],[-5,2.9,56],.13,oak,true)
  w.beam([-5,2.6,56],[-5,2.4,57.8],.053,bark,true)
  w.piece('round',[2.5,1.78,28],[.61,.56,.61],0x1f4640)
  w.piece('ring',[2.5,2.17,28],[.54,1,.54],iron)
  w.piece('disk',[2.5,2.19,28],[.5,.02,.5],0x85c446,undefined,'light')
  for(let j=0;j<6;j++) w.beam(at(2.5,28,j*tau/6,.46,1.11),at(2.5,28,j*tau/6,.33,1.66),.064,iron,true)
  w.beam([2.6,2.21,28],[3.23,2.97,28],.057,oak,true)
  for(const x of [-24.7,-21.3]) for(const z of [34.3,37.7]){
    w.beam([x,2.32,z],[x,7.04,z],.161,bark,true)
    w.beam([x,3.19,z],[-46-x,5.98,z],.13,oak)
    w.lamp([x,7.06,z])
  }
  for(let i=-6;i<=6;i++) w.box([-23+.32*i,6.04,36],[.31,.11,4.25],w.pick(wood))
  w.beam([-23,6,36],[-23,7.28,36],.13,oak,true)
  w.beam([-23,7,37],[-23,7.54,34.61],.22,brass,true)
  w.piece('ring',[-22.68,6.82,36],[.43,1,.43],brass,[0,0,PI/2])
}

export function downfall(w:Site){
  w.home=shot([48,117,124],[0,3,5])
  w.entry=shot([-24,1.65,-27.31],[-7,3.31,-30])
  north(w)
  south(w)
  for(const [x,y,z] of anchors) w.beam([x,-1,z],[x,y+.22,z],.12,bark,true)
  const marks:Point[]=[[-34,2,25],[-32,8,-5],[-45,1,-11],[-36,11,-26],[-22,4,-27],[-7,10,-30.5],
    [-13,1,-13],[38,9,-35],[38,7,-20],[54,10,-33],[31,14,-15],[0,25,0],[26,14,20],[47,3,34],
    [37,10,47],[7,10,43],[-5,4,58],[2.5,3,28],[-23,8,36]]
  marks.forEach((p,i)=>w.markers.push([`D${i+1}`,p]))
}
