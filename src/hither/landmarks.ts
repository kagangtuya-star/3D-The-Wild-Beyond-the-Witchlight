import { PointLight } from 'three'
import { Site, at, bark, brass, cos, iron, jade, milk, moss, oak, PI, plum, shot, sin, tau, wood, type Point } from './craft'
import { boat } from './downfall'

const marble=[0xf7e6c6,0xdad2bc,0xefdfca,0xffefd9]

export function queensWay(w:Site){
  w.home=shot([26,25,50],[0,16,0])
  w.entry=shot([-16,1.65,0],[4,.52,0])
  const y=30.48
  for(const x of [-24,-10,11,25]){
    for(let i=0;i<28;i++){
      const r=1.12+2.55*(1-i/28)**6+.29*sin(i*PI/9)
      w.box([x,i-.69,0],[2*r,.986,4+r],w.pick(marble))
      if(i%6===0) w.box([x,i-.26,0],[2*r+.4,.23,4.52+r],0xbda98a)
      if(i<16){
        const a=i*2.39
        const scale=1/Math.max(Math.abs(sin(a)),Math.abs(cos(a)))
        w.mushroom(x+sin(a)*(r+.24)*scale,i-.44,cos(a)*(2.24+r*.5)*scale,1.41+w.rng(),w.pick([0xf06539,0xd95156,0xe6a72e,0x639cb3]))
      }
    }
    for(const s of [-1,1]){
      w.beam([x+s,1,-1.86],[x+s,25,-1.86],.22,milk,true)
      w.beam([x+s,1,1.86],[x+s,25,1.86],.22,milk,true)
    }
    for(let i=0;i<5;i++) w.box([x,26.55+i*.59,0],[3+i*.77,.61,5.31+i*.33],w.pick(marble))
    for(const s of [-1,1]){
      for(let k=0;k<3;k++){
        w.piece('leaf',[x+(k-1)*.63,25.7,s*3.14],[.33,1.86,.32],0xe0b970,[0,0,(1-k)*.29])
      }
      for(let j=0;j<4;j++) w.piece('leaf',[x,22.71,s*2.96],[.13,1.31,.17],brass,[0,0,j*.785])
    }
  }
  for(const x of [-17,18]){
    for(let i=0;i<28;i++){
      const a=(i+.5)*PI/28
      w.piece('box',[x+7*cos(a),21.7+7*sin(a),0],[2.11,.87,5.86],w.pick(marble),[0,0,a])
      if(i%3===0) w.beam([x+7*cos(a),21.7+7*sin(a),0],[x+7*cos(a),29.9,0],.39,0xe8d8be,false,4.74)
    }
    for(let i=-15;i<=15;i++){
      const u=x+i*.86
      w.box([u,y-.4,0],[.854,.8,6.096-w.rng()*.42],w.pick(marble))
      for(const s of [-1,1]){
        w.box([u,y+.12,s*2.86],[.87,.29,.31],milk)
        if(Math.abs(i)>12||i===6) continue
        w.piece('log',[u,y+.59,s*2.86],[.135,.86,.135],w.pick(marble))
        w.box([u,y+1.03,s*2.86],[.88,.17,.41],0xe4c28a)
        if(i%4===0) for(let j=0;j<6;j++) w.piece('leaf',[u+w.rng()-.5,y-.61,s*3.03],[.17,.49+w.rng()*1.2,.14],moss,[0,0,w.rng()*.19],'grass')
      }
    }
  }
  for(let i=0;i<46;i++) w.piece('stone',[(w.rng()-.5)*13,-.48+w.rng()*.85,(w.rng()-.5)*9],[1.3,.74,1.22],w.pick(marble),[i,i,0])
  w.deckHeights=[y]
}

export function tower(w:Site){
  w.home=shot([16,13.5,-22],[1.8,8.5,0])
  w.entry=shot([2,1.65,18],[2,7.8,0])
  w.island(0,0,13.5,13,1.12)
  const stone=[0x918085,0xc19981,0x877984,0xad988a,0x8a8283]
  for(let j=0;j<36;j++){
    const y=1.18+.436*j
    for(let i=0;i<24;i++){
      const a=(i+.5*(j%2))*tau/24
      if((j<6&&cos(a)>.94)||(j>31&&i%3===0)||(j>26&&i===12)||(j%11<4&&i%8===4)) continue
      const r=2.83+.44*(1-j/36)**4+(j===31||j===29?.24:0)
      w.piece('box',at(.28*y,0,a,r,y),[.266*r,.44,.56],w.pick(stone),[0,a,0])
      if(w.rng()<.073) w.piece('stone',at(.28*y,0,a,r+.31,y),[.43,.16,.38],moss)
    }
  }
  for(let j=0;j<76;j++){
    const y=1.21+j*.18,a=j*.26
    w.box(at(y*.28,0,a,1.7,y),[.66,.18,1.83],w.pick(stone),a)
    if(j%3===0) w.beam(at(y*.28,0,a,.92,y),at(y*.28,0,a,.92,y+1),.047,iron,true)
    w.beam(at(y*.28,0,a,.92,y+1),at(y*.28+.051,0,a+.26,.92,y+1.18),.067,bark,true)
  }
  for(let j=0;j<108;j++){
    const a=j*2.4,r=3.5+8.2*w.rng(),vine:Point[]=[]
    for(let k=0;k<7;k++){
      const y=1.02+(r<5?k*.86:.35+.48*sin(k*1.35))
      const p=at(.28*y,0,a+.11*k,r+sin(k*1.2)*.48,y)
      vine.push(p)
      w.piece('leaf',p,[.14,.42,.15],w.pick([0x3c2539,0x493541,0x334736]),[.63,a,k])
      if(k===3) w.piece('stone',p,[.28,.22,.24],w.pick([plum,moss]))
    }
    w.path(vine,.155,0x3a2434,.9)
  }
  for(let i=0;i<15;i++){
    const x=3.22+i*.2
    w.path([[x,16.88,-2.77],[x-.53,15.49,-3.46],[x+.24,14.8-w.rng()*1.67,-3.51]],.16,w.pick([plum,0xb3443d,0xb98a58]))
  }
  w.beam([3.1,16.95,-2.7],[6.1,16.95,-2.7],.18,bark,true)
  w.lamp([5.7,16.6,-3.2],1.15)
  for(const s of [-1,1]) w.beam([4.33+s*.84,15.87,-3.37],[4.21+s*.86,11.28,-4.36],.041,bark,true)
  for(let i=0;i<10;i++) w.piece('ring',[4.21,10.36+i*.11,-4.36],[.89+i*.018,1,.89+i*.018],i%2?oak:brass)
  w.piece('disk',[4.21,10.32,-4.36],[.89,.11,.89],oak)
  for(let i=0;i<12;i++) w.beam(at(4,-4.56,i*tau/12,.31,10.37),at(4,-4.56,i*tau/12,.31,11.12),.019,0xe8ecff,true)
  w.piece('ring',[4,11.12,-4.56],[.32,1,.32],0xe8ecff)
}

export function tollway(w:Site){
  w.home=shot([26,29,37],[0,6,0])
  w.entry=shot([0,1.65,26],[0,5.1,10])
  const y=9.144,r=12.192
  w.piece('disk',[0,3.91,0],[r,10.38,r],oak)
  w.platform(0,0,r,y)
  for(let i=1;i<23;i++) w.piece('ring',[0,9.1,0],[i*.52,.5,i*.5],0x935134)
  for(let i=0;i<86;i++){
    const a=i*tau/86,t=w.rng()*.98
    w.path([at(0,0,a,15+t*4,-1),at(0,0,a+.06,r,3+t),at(0,0,a,r-.39,y-.45+t)],.94,w.pick([0x533236,0x7a4436,0x673336]),.87)
    for(let j=0;j<13;j++) w.piece('leaf',at(0,0,a+.047*sin(j*.62),r+.53,9.47-j*.47),[.25,.53,.18],w.pick([moss,jade,0x4a8735]),[.2,a,.52*sin(j)],'grass')
  }
  for(let i=0;i<12;i++){
    const a=(i+.5)*tau/12
    const [x,,z]=at(0,0,a,9,y)
    const p=(s:number,d:number,h:number):Point=>[x+s*cos(a)+d*sin(a),y+h,z-s*sin(a)+d*cos(a)]
    w.beam(p(0,-1.67,2.51),p(0,1.67,2.51),.079,bark,true)
    for(const s of [-1,1]){
      w.beam(p(0,1.6,2.51),p(s*1.5,1.6,0),.088,oak,true)
      w.beam(p(0,-1.6,2.51),p(s*1.5,-1.6,0),.088,oak,true)
      for(let k=0;k<6;k++) for(let j=0;j<4;j++){
        w.piece('box',p(s*(j+.5)*.375,(k-2.5)*.53,2.51-(j+.5)*.6275),[.75,.064,.55],
          w.pick(i%2?[plum,0xd47951,0xbf4954]:[jade,0x397c84,0x559574]),[0,a,-s*1.03])
      }
    }
    w.lamp(p(1.21,-1.89,0))
    const p1=at(0,0,i*tau/12,12,6.096),p2=at(0,0,i*tau/12,19,4.8)
    w.board(p1,p2)
    w.board(p2,at(0,0,(i+1)*tau/12,19,4.8))
    w.board(p2,at(0,0,(i+.17*sin(i))*tau/12,29,1.524),1.7,true)
    if(i%3===0){
      for(const s of [-1,1]) w.beam(at(0,0,i*tau/12+.046*s,13,6.1),at(0,0,i*tau/12+.046*s,12.8,9.64),.052,brass,true)
      for(let j=0;j<10;j++) w.box(at(0,0,i*tau/12,13-j*.02,6.19+.36*j),[1.24,.1,.11],oak,i*tau/12)
    }
  }
  w.box([0,9.76,0],[2.25,1.26,1.69],bark)
  for(let j=-3;j<=3;j++){
    const h=3.51-.41*Math.abs(j)
    w.box([j*.31,10.39,-.83],[.29,h,.21],oak)
    w.piece('leaf',[j*.31,10.43+h*.5,-.83],[.17,.39,.16],brass)
    w.box([j*.31,9.78,.86],[.29,1.17,.11],w.pick(wood))
    w.piece('leaf',[j*.31,9.76,.94],[.13,.36,.068],j%2?brass:jade)
  }
  for(const s of [-1,1]){
    w.beam([s*.93,9.19,.73],[s*.99,10.96,.69],.14,bark,true)
    w.beam([s*.98,10.88,-.86],[s*.99,10.89,.81],.17,oak,true)
    w.piece('round',[s*.99,10.91,.83],[.19,.21,.19],brass)
    w.piece('leaf',[s*.21,11.53,-.66],[.14,.47,.09],milk,[0,0,-s*.31])
  }
  w.piece('round',[0,10.46,.05],[.95,.21,.76],plum)
  w.piece('ring',[0,11.28,-.66],[.42,1,.42],brass,[1.57,0,0])
  w.path([[.39,11.84,-.68],[.78,11.57,-.57],[.89,10.66,-.32],[1.12,10.39,.37],[1.35,9.23,.61]],.114,0x2385ef)
  for(let i=0;i<61;i++) w.piece('stone',at(0,0,i*2.4,1.4+2*w.rng(),9.28),[.29,.17,.19],w.pick([brass,jade,milk,plum]))
  boat(w,16,3)
  boat(w,-14,-9)
  w.deckHeights=[y]
}

export function telemy(w:Site){
  w.home=shot([2.6,10.8,20],[0,6.4,2])
  w.entry=shot([.9,1.65,11],[0,1.1,4])
  w.island(0,0,22,21,4.5)
  for(let j=0;j<15;j++){
    const a=.93+j*.312,r=12+5*w.rng()
    w.willow(r*sin(a),r*cos(a),3.81,8+8*w.rng())
  }
  for(let i=0;i<38;i++) w.piece('stone',[sin(i*.33)*1.67,w.height(sin(i*.33)*1.67,5+i*.39),5+i*.39],[1.38,.13,.49],w.pick([0xaeaa78,0xb8ac73,0x999e73]))
  const y=4.61
  for(const [z,r,d] of [[-1,3.048,4.572],[-7.36,1.85,2.21]]){
    w.piece('disk',[0,y-.04,z],[r,.18,d],0x876247)
    for(let j=0;j<48;j++){
      const a=j*tau/48
      if(Math.abs(sin(a)*r)<.83&&(z===-1||cos(a)>0)) continue
      w.piece('stone',[sin(a)*(r+.51),y+.77,z+cos(a)*(d+.56)],[.91,1.47,.84],w.pick([0x746358,0x8b786a,0x746668]))
    }
    w.group=w.roof
    const front=z===-1
    w.piece('round',[0,y+(front?3.84:2.94),z],[r+2.8,1.13,d+(front ? .95 : 1.33)],0x7a9a4d)
    if(front){
      // The stone arch rises above the six-foot ceiling inside the hill.
      const ceiling=y+.11+1.8288
      w.piece('disk',[0,ceiling+.55,z],[r+.24,1.1,d+.14],0x624334)
      for(let j=-5;j<=5;j++){
        const a=j*.206,x=1.29*sin(a),h=y+2.3+1.29*cos(a)
        w.piece('round',[x,h,4.614],[.047,.047,.034],brass)
        if(j%2===0) continue
        const drop=h-.37-.12*cos(a*5)
        w.beam([x,h,4.61],[x,drop,4.61],.014,brass,true)
        w.piece('ring',[x,drop-.084,4.61],[.093,1,.093],brass,[PI/2,0,0])
        w.box([x,drop-.31,4.61],[.041,.29,.047],brass)
        w.box([x+.04,drop-.41,4.61],[.12,.056,.046],brass)
      }
    }
    for(let i=0;i<50;i++){
      const a=i*2.4
      if(front&&cos(a)>.84) continue
      w.piece('stone',[sin(a)*(r+1.65),y+1.46,z+cos(a)*(d+.97)],[1.88,2.37,1.31],w.pick([moss,jade,0x869f59,0x6d965e]))
    }
    w.group=w.root
  }
  for(let j=-11;j<=11;j++){
    const a=j*.226
    w.piece('box',[1.32*sin(a),y+2.3+1.32*cos(a),4.16],[.32,.47,.89],w.pick(marble),[0,0,-a])
  }
  for(let i=0;i<96;i++){
    const a=i*2.4,r=6.1+w.rng()*5.1
    const x=r*sin(a),z=r*cos(a)
    if(z>0&&Math.abs(x)<3) continue
    const y=w.height(x,z)
    for(let j=0;j<4;j++) w.piece('leaf',at(x,z,j*1.57,.18,y+.26),[.12,.42,.11],w.pick([0x83bf76,0xa2c174,jade]),[.44,j*1.57,.17],'grass')
    if(i%3===0) w.mushroom(x,y,z,.42+w.rng()*.56,0xc7734d)
  }
  for(const s of [-1,1]){
    w.beam([s*1.2,y-.2,4.17],[s*.77,y+1.32,4.17],.39,milk,false,.92)
    w.lamp([s*1.65,y+1.82,4.93])
  }
  for(let i=0;i<5;i++) w.box([0,y+.52-i*.121,3.68+i*.36],[1.91,.23,.42],w.pick(marble))
  for(let j=-3;j<2;j++){
    w.beam([-2.94,y+1.53,j],[2.94,y+1.53,j],.019,bark,true)
    for(let k=0;k<18;k++){
      const x=-2.53+k*.29,c=w.pick([brass,iron,milk]),l=.22+w.rng()*.29
      if(Math.abs(x+.25*j)<.58) continue
      w.piece('ring',[x,y+1.45,j],[.103,1,.1],c,[PI/2,0,0])
      w.box([x,y+1.41-l*.5,j],[.036,l,.046],c)
      w.box([x+.059,y+1.45-l,j],[.12,.066,.041],c)
    }
  }
  for(let i=0;i<210;i++){
    const a=i*2.4,r=2.62*w.rng(),x=sin(a)*r,z=-1+cos(a)*r*1.52,c=w.pick([brass,milk,iron])
    w.piece('ring',[x,y+.091,z],[.081,.81,.081],c)
    w.box([x+.19,y+.091,z],[.27,.043,.056],c)
    w.box([x+.29,y+.091,z+.05],[.077,.041,.14],c)
  }
  w.box([0,y+.22,-8],[2.2,.42,1.22],plum)
  w.piece('round',[-.63,y+.54,-8],[.42,.2,.52],milk)
  w.lamp([-1.49,y+.08,-4.02])
  const glow=new PointLight(0xffa144,13,6)
  glow.position.set(-1.49,y+.56,-4.02)
  w.root.add(glow)
  w.moving.push(t=>glow.intensity=13+1.6*sin(t*9)+.85*cos(t*21))
  w.cuts=[shot([1,22,2],[0,4.6,-2.55])]
  w.deckHeights=[y+.11]
}
