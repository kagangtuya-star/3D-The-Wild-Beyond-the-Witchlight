import * as T from 'three'
import { at, bark, brass, cos, milk, oak, sin, tau, wood, type Point } from '../hither/craft'
import { Mason } from '../masonry'
import { gold, ice, night, red } from './ridge'

export function chair(w:Mason,x:number,y:number,z:number,a=0,s=1){
  const p=(d:number,h:number,b:number):Point=>[x+s*(cos(a)*d+sin(a)*b),y+s*h,z+s*(cos(a)*b-sin(a)*d)]
  w.box(p(0,.52,0),[.84*s,.24*s,.78*s],red,a)
  w.box(p(0,.99,.32),[.77*s,.93*s,.16*s],0x862646,a)
  for(const i of [-1,1]){
    w.box(p(i*.36,.45,0),[.1*s,.88*s,.75*s],bark,a)
    w.box(p(i*.36,.89,0),[.13*s,.09*s,.79*s],brass,a)
    w.piece('round',p(i*.34,1.46,.34),[.086*s,.1*s,.086*s],gold)
  }
}
export function mask(w:Mason,x:number,y:number,z:number,s:number,sad=false){
  const tint=sad?ice:milk
  w.piece('stone',[x,y,z],[s,s*1.24,s*.34],tint)
  for(const k of [-1,1]){
    w.piece('leaf',[x+s*.39*k,y+s*.16,z+s*.32],[s*.35,s*.16,s*.081],night,[0,0,(sad?.37:-.37)*k])
    w.piece('leaf',[x+s*.8*k,y+s*.84,z],[s*.25,s*.89,s*.18],gold,[0,0,-k*.56])
  }
  w.path([-2,-1,0,1,2].map(i=>[x+s*i*.21,y+s*(-.54+(sad?-.056:.056)*i*i),z+s*.32]),s*.073,night)
}
export function curtain(w:Mason,x:number,y:number,z:number,l:number,h:number,dark=false){
  for(let i=0;i<24;i++){
    const t=(i+.5)/24-.5,b=h*(.25+.068*sin(i*.78)+.72*(2*t)**6)
    w.piece('log',[x+l*t,y+h-b/2,z],[l*.033,b,l*.025],dark?night:i%2?0x942449:red)
    w.piece('round',[x+l*t,y+h-b,z],[l*.034,.086,l*.027],brass)
  }
  for(const s of [-1,1]){
    w.box([x+s*.49*l,y+h*.5,z],[.32,h,.36],brass)
    w.lamp([x+s*.49*l,y+h,z],1.8)
  }
}
export function stage(w:Mason){
  const cx=33,cz=0
  for(let j=0;j<4;j++){
    const r=[2.3,2.62,7.8,8.11][j]
    for(let i=0;i<64;i++) w.beam(at(33,2,i*tau/64,r,.064),at(33,2,(i+1)*tau/64,r,.064),.051,j%2?night:brass,true)
  }
  for(let i=0;i<16;i++){
    const a=i*tau/16
    w.piece('leaf',at(33,2,a,4.88,.064),[.72,.043,i%2?1.52:2.19],i%2?0x524869:0xcea458,[0,a,0])
  }
  for(let j=0;j<5;j++){
    const rad=10.4+j*1.37,b=.49+j*.46
    for(let i=0;i<38;i++){
      if([9,18,19,28].includes(i)) continue
      const a=-Math.PI*(i+.5)/38,p=at(cx,cz,a,rad,b)
      w.box(at(cx,cz,a,rad,b*.5),[rad*.087,b,1.42],w.pick(w.colors),a,'paint')
      w.box(p,[rad*.086,.22,1.48],w.pick(w.paving),a,'paint')
      if(j<4||i%4===2) continue
      const [x,,z]=p
      w.piece('log',[x,b+.63,z],[.5,1.07,.45],night,[0,a,0])
      w.piece('stone',[x,b+1.39,z],[.38,.46,.38],night)
      for(const k of [-1,1]) w.piece('round',at(x,z,a+Math.PI+.28*k,.34,b+1.43),[.047,.063,.045],gold,undefined,'light')
    }
  }
  for(const z of [-9.1,9.1]){
    for(let i=0;i<33;i++) w.box([18.9+i*.19,6-i*.18,z+Math.sign(z)*i*.057],[.28,.23,1.67],w.pick(w.paving),0,'paint')
  }
  for(let i=0;i<3;i++) w.piece('disk',[44,.23+i*.39,-13.7],[6.36-.34*i,.43,6.36-.34*i],i===1?brass:w.colors[1])
  for(let i=0;i<14;i++){
    const a=i*.214+1.37
    w.piece('disk',at(44,-13.7,a,5.44,3.51),[.22,4.86,.22],gold)
    w.piece('leaf',at(44,-13.7,a,5.44,6),[.51,1.41,.46],gold)
    w.box(at(44,-13.7,a,5.4,3.38),[1.35,4.62,.39],i%2?0x872138:red,a)
  }
  for(const s of [-1,1]) mask(w,44+s*1.46,4.42,-17.86,1.17,s<0)
  for(let i=0;i<18;i++) w.lamp(at(44,-13.7,i*.21-1.95,5.57,1.27),.82)
  for(const z of [-4.4,6.5]){
    for(let j=0;j<24;j++) w.box([54,-.21,z-4.7+j*.4],[9,.37,.38],w.pick(wood))
    w.piece('disk',[55,.48,z],[2.74,.99,2.74],brass)
    w.piece('ring',[55,1.06,z],[2.52,1,2.52],night)
    for(const s of [-1,1]){
      w.beam([53,1,z+s],[55,7,z+s],.39,bark)
      w.beam([55,7,z+s],[63,8,z],.37,oak)
      w.beam([55,2,z+s],[60,7.64,z],.25,brass)
    }
    w.beam([63,8,z],[63,-3,z],.064,night,true)
    w.piece('ring',[63,-3,z],[.44,.9,.44],brass,[1.57,0,0])
    for(const s of [-1,1]) w.beam([49,-7,z],[57,-.4,z+s*3],.49,bark)
  }
  w.group=w.deck.high
  for(const p of [[25,0,17],[49,0,-6],[49,0,14],[20,0,-6]] as Point[]){
    const [x,,z]=p
    w.beam(p,[x,10,z],.32,bark,true)
    w.beam([x,10,z],[33,10,3],.27,oak,true)
    w.beam([x,10,z],[33,13,3],.049,night,true)
    w.lamp([x,10,z],2)
    for(let j=1;j<=8;j++) w.piece('round',[x+(33-x)*j/9,10+j/3,z+(3-z)*j/9],[.117,.162,.117],gold,undefined,'light')
  }
  for(let i=0;i<4;i++){
    const a=i*tau/4+.4
    const beam=new T.Mesh(new T.CylinderGeometry(.29,2.3,8.76,16,1,true),new T.ShaderMaterial({
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      uniforms:{tint:{value:new T.Color([0xff4055,0xffc667,0x54e3ff,0xcf65ff][i])}},
      vertexShader:`varying float v;void main(){v=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying float v;uniform vec3 tint;void main(){gl_FragColor=vec4(tint,.035+.19*v*v);}`,
    }))
    beam.position.set(...at(33,3,a,6.7,4.62))
    beam.rotation.set(.33,a,0,'YXZ')
    w.deck.high.add(beam)
  }
  for(let i=0;i<20;i++){
    const a=i*tau/20
    w.beam(at(33,3,a,8,10),at(33,3,a+tau/20,8,10),.23,bark,true)
    const tint=[0xff5463,0xffcb55,0x55ddee,0xd865eb][i%4]
    w.piece('disk',at(33,3,a,8,9.4),[.5,.88,.5],night)
    w.piece('disk',at(33,3,a,8,8.92),[.45,.13,.45],tint,undefined,'light')
    w.piece('ring',at(33,3,a,8,9.28),[.55,1,.55],brass)
  }
  const light=new T.PointLight(0xff6529,95,15)
  light.position.set(44,4,-12)
  w.deck.base.add(light)
  w.group=w.deck.base
}

export function engine(w:Mason,y:number){
  const base=w.group
  for(let i=0;i<5;i++) w.piece('disk',[0,y+.29+i*.51,0],[2.86-i*.38,.53,2.86-i*.38],i%2?night:brass)
  for(let j=0;j<8;j++){
    w.group=j<2?base:w.deck.high
    w.piece('disk',[0,y+1.524+j*3.048,0],[.36,3.048,.36],brass)
    w.piece('disk',[0,y+j*3.048,0],[.49,.28,.49],gold)
  }
  const arms=w.layer(base)
  for(let i=0;i<7;i++){
    const a=i*tau/7,h=y+3+i*.32
    w.beam([0,h,0],at(0,0,a,8,h),.23,brass,true)
    for(let k=1;k<6;k++) w.piece('stone',at(0,0,a,k*1.34,h),[.33,.33,.33],gold)
    if(i%2) w.piece('round',at(0,0,a,8.2,h),[.92,.92,.92],gold)
    else for(let j=-5;j<=5;j++){
      const r=8.66-j*j*.059
      w.piece('leaf',at(0,0,a+j*.046,r,h),[.61,.18,.64-.1*Math.abs(j)],milk,[0,a-j*.27,0])
    }
    for(let k=0;k<11;k++){
      const p=(j:number)=>at(0,0,a+.12*sin(1.7*j),.4+j*.64,h+.46+.37*sin(j*2+i))
      w.beam(p(k),p(k+1),.045,0x91eaff)
    }
  }
  const glow=new T.PointLight(0x61faff,142,16)
  glow.position.y=y+5
  arms.add(glow)
  w.moving.push(t=>arms.rotation.y=t*.22)
  w.group=base
}
