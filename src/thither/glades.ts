import * as T from 'three'
import { at, bark, brass, cos, iron, jade, milk, moss, oak, PI, plum, shot, sin, tau, wood, type Point } from '../hither/craft'
import { roofs } from '../cottage/roof'
import { cloud } from '../world/sky'
import { Grove, leaf } from './forest'

export function ring(w:Grove){
  w.home=shot([.48,3.35,6.78],[0,.28,-.4])
  w.entry=shot([0,1.65,5.2],[0,.34,0])
  const circle=w.layer()
  for(let i=0;i<75;i++){
    const a=i*tau/75
    const [x,y,z]=at(0,0,a,3.048,-.141)
    w.mushroom(x,y,z,.1524,w.pick([0xee4a38,0xff9247,0xd54850]))
    w.piece('stone',[x,y+.09,z],[.069,.024,.067],0xffbe5a,undefined,'light')
    const sparkle=at(0,0,a,3.03+.17*sin(i),.04+.31*w.rng())
    w.piece('leaf',sparkle,[.017,.041,.015],0xffdf50,undefined,'light')
    for(let j=0;j<5;j++){
      const b=a+j*tau/375
      w.piece('leaf',at(0,0,b,2.86+.029*cos(i*.42),-.098),[.039,.013,.059],j%2?0xffbc3f:0xffda74,[0,b,.12],'light')
    }
    for(let j=0;j<3;j++) w.piece('leaf',at(0,0,a+j*.007,3.19+w.rng()*.18,-.073),
      [.027,.11,.032],w.pick(leaf),[.29,a,.23],'grass')
  }
  w.group=w.root
  for(let i=0;i<18;i++){
    const a=.91+i*.246
    const [x,,z]=at(0,0,a,5.7+w.rng()*1.79,0)
    w.mushroom(x,w.ground(x,z),z,.76+w.rng()*1.16,w.pick([plum,0xf7ab34,0xfb6148]))
  }
  for(let i=0;i<380;i++){
    const a=i*2.4,d=Math.sqrt(w.rng())*2.81
    w.piece('leaf',at(0,0,a,d,-.102),[.046,.018,.12],w.pick([0xffce60,0xd69638,0xa9c257]),[.1,a+w.rng()*tau,.13])
  }
  w.group=w.spells
  for(let i=0;i<22;i++){
    const a=i*2.4,points:Point[]=[]
    for(let j=0;j<8;j++){
      const p=at(0,0,a+.22*sin(j*.8),3.27+j*.38,.06+.21*sin(j*1.74))
      points.push(p)
      w.piece('leaf',p,[.066,.32,.09],0x682451,[.63,a,j])
    }
    w.path(points,.104,0x45233e,.91)
  }
  w.group=w.root
  w.moving.push(()=>{
    const active=w.spells.visible
    circle.traverse(o=>{
      if(o instanceof T.InstancedMesh) o.material.color.set(active?0xfd50bf:0xffffff)
    })
  })
}

export function grandfather(w:Grove){
  w.home=shot([4,8.1,16],[0,7.4,0])
  w.tree(0,0,-.43,15,1.86,true,.84)
  for(let j=0;j<8;j++){
    const a=j*tau/8,[x,y,z]=at(0,0,a,4.38,4.54+2.11*(j%2))
    w.path([[0,3,0],[x*.72,y-.53,z*.72],[x,y,z]],.49,bark,.65)
    for(let k=0;k<13;k++) w.piece('ring',[x,y+.078*k,z],[.75-.04*Math.abs(k-5),1,.75-.04*Math.abs(k-5)],k%2?oak:brass)
    for(let i=0;i<14;i++) w.beam(at(x,z,i*tau/14,.7,y+.67),[x+.23,y+1.68,z],.093,oak,true)
    w.piece('round',[x,y+.51,z+.62],[.21,.33,.16],0xff952c,undefined,'light')
  }
  for(let j=0;j<620;j++){
    const a=j*2.4,d=w.rng()*6.45,x=d*sin(a),z=d*cos(a)
    w.piece('leaf',[x,w.ground(x,z)+.057,z],[.16,.046,.26],w.pick([0xeba93d,0xc14f21,0xc58035]),[.13,a,.099])
  }
  for(let i=0;i<3;i++){
    const [x,,z]=at(0,0,i*tau/3,4.55,0)
    w.box([x,0,z],[.083,.07,1.09],oak)
    w.path([[x,.04,z-.54],[x+.21,.07,z-.66],[x+.51,.06,z-.57],[x+.62,.04,z-.23]],.071,iron,.69)
    w.piece('stone',[x+.98,.49,z],[.33,.42,.6],milk)
    w.piece('stone',[x+.98,.84,z+.47],[.24,.28,.32],milk)
    for(const s of [-1,1]){
      w.piece('leaf',[x+.98+s*.11,1.12,z+.39],[.068,.22,.076],bark,[-.38,0,-s*.21])
      for(const d of [-.36,.36]) w.beam([x+.98+s*.19,.47,z+d],[x+.98+s*.2,-.18,z+d],.063,milk,true)
    }
  }
}

export function littleOak(w:Grove){
  w.home=shot([11,9.3,18],[0,6.28,0])
  w.entry=shot([2.1,1.65,17],[0,4.2,1])
  w.cuts=[shot([0,17,6],[0,6.2,0])]
  w.deckHeights=[6.1]
  w.focus=[[0,6.1,0]]
  w.group=w.roof
  w.tree(.23,-3.21,0,15,1.59)
  w.group=w.root
  for(const s of [-1,1]){
    w.path([[.2,2,-3],[s*2,4,-1],[s*3,5.91,1.56]],.69,oak,.74)
    w.path([[.2,3,-3],[s*4,5.59,-.9],[s*6,5.97,1.49],[s*7,7.66,1.91]],.47,bark,.69)
    for(const t of [-1,1]) w.beam([s*5.79+t*.57,5.92,1.31],[s*5.79+t*.57,.7,1.61],.041,brass,true)
    w.box([s*5.79,.69,1.61],[1.39,.18,.52],s<0?jade:plum)
    w.box([s*5.79,.79,1.61],[.24,.03,.24],milk,.78)
    for(const t of [-1,1]) w.beam([s*2.69+t*.41,-.08,2.3],[s*2.69+t*.41,6.12,1.62],.041,brass,true)
    for(let j=0;j<19;j++) w.box([s*2.69,.2+j*.321,2.26-j*.035],[.94,.081,.11],oak)
  }
  for(let i=-11;i<=11;i++){
    const gap=Math.abs(i)>=6&&Math.abs(i)<=8
    w.box([i*.38,6.02,gap?-1.06:0],[.37,.18,gap?4.03:6.18],w.pick(wood))
    if(gap) w.box([i*.38,6.02,2.65],[.37,.18,.9],oak)
  }
  for(const s of [-1,1]){
    for(let j=-10;j<=10;j++){
      const window=Math.abs(j)%7<2
      w.box([j*.38,7,s*2.91],[.377,window?.97:1.829,.14],window?0xffa12e:w.pick(wood),0,window?'light':'wood')
      for(const y of [6.35,7.69]) w.box([j*.38,y,s*2.91],[.39,.51,.19],w.pick(wood))
      if(j%5===0) w.box([j*.38,7,s*2.91],[.19,2.22,.32],bark)
    }
    w.box([s*3.94,7,0],[.18,1.829,5.79],oak)
    w.beam([s*3.77,6.22,3.07],[s*2.24,7.89,3.07],.16,bark)
    w.lamp([s*2.13,7.27,3.19])
    for(let i=0;i<5;i++) w.piece('round',[s*(1.12+i*.51),6.26,-1.81],[.49,.19,.64],i%2?plum:jade)
    w.box([s*2.67,6.66,.99],[1.17,1.17,.091],oak)
  }
  w.box([0,6.14,0],[3.32,.04,3.6],plum)
  for(let j=-3;j<=3;j++) w.box([j*.43,6.18,0],[.27,.034,.28],brass,.785)
  w.beam([0,7.94,0],[0,7.12,0],.029,brass,true)
  w.piece('log',[0,7.05,0],[.39,.31,.39],oak)
  for(let j=0;j<12;j++) w.piece('round',at(0,0,2.4*j,.26,7.21+w.rng()*.11),[.094,.11,.09],j%2?moss:0xff5345)
  w.piece('log',[3,6.61,-1.86],[.19,.37,.19],iron)
  w.beam([3,6.64,-1.86],[3.38,6.87,-1.86],.052,iron,true)
  w.piece('stone',[-3,6.89,-1.89],[.31,.38,.49],milk)
  w.piece('leaf',[-3,7.23,-1.68],[.08,.36,.08],brass,[.57,0,0])
  roofs(w,w.roof,[[0,0,7.9,6.8,9.12,2.97,1.03,true],[-1,2.3,7.83,4.17,2.97,2.3,-.42]])
  w.group=w.root
}

export function cave(w:Grove){
  w.home=shot([1.3,2.8,11],[0,1.72,1])
  w.entry=shot([.45,1.65,7],[0,1.22,0])
  w.cuts=[shot([1,12,6],[0,.55,-1])]
  w.focus=[[0,0,-1]]
  w.deckHeights=[0]
  w.tree(-5.5,5.64,w.ground(-5.5,5.64),13,.89)
  w.box([-5.45,1.98,6.62],[.79,1.12,.036],milk,.13)
  for(let i=0;i<4;i++) w.box([-5.49,1.64+i*.072,6.67],[.54,.028,.035],bark)
  w.piece('stone',[-5.47,2.16,6.68],[.19,.23,.05],bark)
  w.piece('disk',[0,-.15,-1],[4.64,.26,5.04],0x805b4e)
  for(let i=0;i<36;i++){
    const a=i*tau/36
    if(cos(a)>.87) continue
    w.piece('stone',at(0,-1,a,5,1),[1.44,2.6,1.64],w.pick([0x62555f,0x836054,0x856f5a]))
  }
  w.group=w.roof
  for(let i=0;i<61;i++){
    const a=i*2.4,r=Math.sqrt(i)*.94,y=3.5-2.9*(r/8)**2
    if(cos(a)>.65&&r>3.6) continue
    // Keep the passage from the stone arch to the wheel clear at eye level.
    const passage=r<3.6||(r<5.2&&cos(a)>.15)
    w.piece('stone',at(0,-1,a,r,passage?4.15:y),[1.9,passage?1.08:1.86,1.95],w.pick(leaf))
  }
  for(let i=-7;i<=7;i++){
    const a=i*.205,x=2.75*sin(a),y=.55+2.68*cos(a)
    w.box([x,y,3.26],[.74,.52,1.12],w.pick([0x78605e,0x64545d,0x937664]),-a,'paint')
    if(Math.abs(i)%2===0) w.piece('stone',[x*1.08,y+.35,3.34],[.54,.31,.46],w.pick(leaf))
  }
  for(const s of [-1,1]){
    w.path([[s*3.2,-.1,3.3],[s*3.1,1.6,3.4],[s*2.3,2.9,3.35],[s*.9,3.55,3.28]],.32,bark,.72)
    w.lamp([s*2.35,1.55,3.78],.82)
  }
  w.group=w.root
  for(let i=0;i<19;i++){
    const [x,,z]=at(0,-1,2.4*i,2.1+w.rng()*1.42,0)
    w.piece('stone',[x,.17,z],[.92,.49,.84],brass)
    for(let j=0;j<55;j++){
      const r=w.rng()*.91
      w.piece('disk',at(x,z,j*2.4,r,.67-.57*r*r),[.12,.059,.12],w.pick([milk,brass,0xffcc21]),[.29,j,.15])
    }
  }
  const gold=new T.PointLight(0xff9227,39,9)
  gold.position.set(0,2.2,1)
  w.root.add(gold)
  for(const s of [-1,1]) w.beam([-.48,1.25,-.3],[-.48+s*.75,0,-.3],.14,bark)
  w.box([.67,.61,-.34],[2.13,.11,.46],oak)
  w.box([1.49,.62,-.34],[.14,1.38,.34],bark)
  for(const r of [.82,.93]) w.piece('ring',[-.48,1.25,-.11],[r,1,r],oak,[PI/2,0,0])
  for(let i=0;i<14;i++) w.beam([-.48,1.25,-.11],[-.48+sin(i*tau/14)*.89,1.25+cos(i*tau/14)*.89,-.11],.039,brass,true)
  w.beam([-.48,2.14,-.11],[1.54,1.17,-.11],.016,milk,true)
  w.lamp([1.21,.68,0])
}

export function pool(w:Grove){
  w.home=shot([11,13,32],[0,5.12,0])
  w.entry=shot([0,1.65,80.8],[0,7.9,0])
  const water=new T.Mesh(new T.CircleGeometry(83,120).rotateX(-PI/2),new T.ShaderMaterial({
    uniforms:{clock:w.clock},
    vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 p;uniform float clock;${cloud}
      void main(){
        float r=length(p.xz);
        vec2 q=p.xz*.11;
        float f=silk(q+vec2(clock*.045,-clock*.032));
        float g=silk(q*2.3-f*1.1+vec2(-clock*.05,clock*.04));
        float shoal=smoothstep(48.,82.,r);
        vec3 deep=vec3(.048,.24,.36), shallow=vec3(.24,.69,.63);
        vec3 c=mix(deep,shallow,.22+.36*f+.42*shoal);
        float caustic=smoothstep(.64,.92,f*.55+g*.45);
        c+=vec3(.32,.56,.49)*caustic*(.28+.32*shoal);
        float ringWave=sin(r*1.85-clock*1.4+f*4.5);
        float shoreFoam=exp(-abs(r-5.4+.55*f)*1.9)*(.55+.45*ringWave);
        float outerFoam=smoothstep(74.,82.,r+f*2.5)*.38;
        c+=vec3(.72,.92,.88)*(shoreFoam*.48+outerFoam);
        c+=vec3(.24,.21,.10)*smoothstep(.58,.86,g)*(1.-shoal*.4);
        c*=1.-.38*exp(-abs(p.x-.34*p.z+.6*f)*.34)*smoothstep(0.,7.,p.z)*(1.-smoothstep(9.,19.,p.z));
        gl_FragColor=vec4(c,1.);
      }`,
  }))
  w.root.add(water)
  for(let i=0;i<64;i++){
    const a=i*tau/64,h=cos(a)<-.27?16+8*w.rng():3+w.rng()*3
    w.piece('stone',at(0,0,a,85,h*.27),[8,h,9],w.pick([0x4f575b,0x525a63,0x686b68]))
    w.piece('stone',at(0,0,a,85,h*1.17),[8,1.76,8],w.pick(leaf))
  }
  for(let j=0;j<9;j++){
    const r=4.57-j*.39
    for(let i=0;i<16;i++){
      const a=i*tau/16+j*.43
      w.piece('stone',[sin(a)*r*.84,j+.19,cos(a)*r*1.09],[1.09,1.17,1.41],w.pick([0x536477,0x635468,0x927e78]))
      if(i%3===1) w.piece('stone',[sin(a)*r,j+.73,cos(a)*r*1.17],[.73,.43,.89],w.pick(leaf))
    }
  }
  w.piece('disk',[0,9.03,0],[1.44,.22,1.41],moss)
  w.piece('round',[0,9.39,0],[.89,.36,.89],iron)
  w.piece('ring',[0,9.62,0],[.87,1,.87],brass)
  for(let i=0;i<16;i++) w.piece('stone',at(0,0,i*2.4,.63*w.rng(),9.72),[.19,.19,.18],bark)
  w.group=w.spells
  for(let i=0;i<24;i++) w.piece('leaf',at(0,0,i*2.4,.56*w.rng(),10.28),[.19,w.rng()*1.13+.49,.2],i%2?0xff8518:0xff4310,[.24,i,.12],'light')
  w.moving.push(t=>w.spells.scale.set(1+.057*sin(t*11),1,1+.063*cos(t*9)))
  w.group=w.root
  w.ground=(x,z)=>Math.max(0,Math.min(4,(Math.hypot(x,z)-81)*.48),9.144-Math.hypot(x,z)*1.85)
}
