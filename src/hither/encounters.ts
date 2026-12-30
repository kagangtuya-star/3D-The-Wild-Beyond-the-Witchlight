import { Site, at, bark, brass, iron, jade, milk, shot, tau } from './craft'

export function battlefield(w:Site){
  w.home=shot([3,3.45,7],[0,.91,0])
  w.entry=shot([0,1.65,10.8],[0,1.12,0])
  w.profile(20,60,(i,j)=>{
    const a=i*tau/60,r=(20-j)*.73*(1+.11*Math.sin(a*5))
    return at(0,0,a,r,-.072+.14*Math.sin(r*2.13)*Math.cos(a*6.2)-.48*(r/15)**6)
  },()=>w.pick([0x645455,0x725754,0x866359,0x625655]))
  for(let j=0;j<175;j++){
    const [x,,z]=at(0,0,j*2.4,2+w.rng()*12,0)
    if(j%4===0){
      w.beam([x,-.8,z],[x+.31,.84,z],.048,bark,true)
      w.piece('leaf',[x+.31,.84,z],[.11,.37,.056],0x946149,[0,0,-.22])
      w.piece('disk',[x-.43,.09,z],[.49,.12,.49],iron,[.24,j,.14])
      w.piece('ring',[x-.43,.14,z],[.49,1,.49],0xba7145,[.24,j,.14])
      w.piece('stone',[x-.43,.17,z],[.15,.12,.16],brass)
    }else{
      w.piece('stone',[x,-.32,z],[.83,.51,.74],w.pick([0x80675d,0x705452,0x4f6158]))
      w.beam([x-.32,.14,z],[x+.21,.18,z+.33],.062,milk,true)
      w.piece('stone',[x-.32,.14,z],[.11,.1,.12],milk)
    }
  }
  for(const x of [-2,2]){
    w.piece('stone',[x,-.23,0],[1.31,.36,1.34],0x765d4e)
    for(let i=0;i<7;i++) w.piece('log',[x,.79+i*.097,0],[.37-.068*Math.sin(i*.64),.147,.23],i%2?jade:iron)
    w.piece('stone',[x,1.72,0],[.32,.38,.29],jade)
    w.piece('leaf',[x,1.63,.29],[.067,.16,.1],brass)
    for(const s of [-1,1]){
      w.path([[x+s*.14,.79,0],[x+s*.22,.36,.04],[x+s*.24,-.16,0]],.16,iron)
      w.path([[x+s*.31,1.32,0],[x+s*.48,1.04,.1],[x+s*.49,.78,.33]],.11,iron)
      w.piece('stone',[x+s*.35,1.34,0],[.25,.22,.23],brass)
      w.piece('leaf',[x+s*.21,1.96,0],[.136,.28,.15],brass,[0,0,-s*.44])
      w.piece('round',[x+s*.128,1.79,.23],[.134,.127,.061],iron)
      w.piece('round',[x+s*.128,1.79,.29],[.051,.045,.032],0xfab453,undefined,'light')
    }
  }
}

export function well(w:Site){
  w.home=shot([9,8.5,16],[0,6.21,0])
  w.island(0,0,4,4,.29)
  w.solid(0,0,1.01)
  for(let j=0;j<10;j++) for(let i=0;i<12;i++){
    const a=(i+(j%2)*.5)*tau/12
    w.box(at(0,0,a,.72,.187+j*.303),[.396,.298,j===9?.51:.32],w.pick([0x675d67,0x796a5e,0x688774]),a)
  }
  const fountain=w.layer()
  fountain.name='fountain'
  for(let j=0;j<12;j++){
    const a=j*tau/12
    w.group=w.root
    w.piece('leaf',at(0,0,a,.85,2.33),[.15,.74,.17],jade,[0,a,0],'grass')
    w.group=fountain
    w.path([at(0,0,a,.47,2.91),at(0,0,a+.47,.26,8),at(0,0,a,.53,10.64+w.rng()*1.5),at(0,0,a,1.63,10.23)],.15,
      w.pick([0x7ed8ce,0x69c7d3,0x52a5bd]),.77)
  }
  for(let j=0;j<4;j++){
    const stream=w.layer(fountain)
    w.moving.push(t=>{
      stream.position.y=-((t*3.8+j*.51)%2)
      stream.rotation.y=.08*Math.sin(t+j)
    })
    for(let i=0;i<66;i++){
      const a=i*2.4,r=1.37+2.23*w.rng()
      w.piece('round',at(0,0,a,r,11.34-(r-1.37)*4.33+w.rng()*.89),[.036,.162,.038],i%4?0x83def1:0xe7fff7)
    }
  }
  w.group=w.root
}
