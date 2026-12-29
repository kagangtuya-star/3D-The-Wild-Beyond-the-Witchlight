import { type Point } from '../scene'
import { Workshop, bark, brass, iron, milk, moss, oak, tau, v } from './workshop'

const planks = [0xa66942,0xb9784a,0x955538,0xbb8050,0xa05e43]
const siding = [0x844332,0x9f5737,0xb06543,0x753e31,0x864638]

export function house(w: Workshop, anchors?: Point[]) {
  const foundation = w.layer()
  const floors = [w.layer(),w.layer(),w.layer()]
  const walls = floors.map(f => w.layer(f))
  const ceilings = floors.map(f => w.layer(f))
  const doors = walls.map(f => w.layer(f))
  const decks = floors.map(() => [] as [number, number, number, number][])
  const barriers = floors.map(() => [] as [number, number, number, number][])
  const secret = w.layer(floors[1])
  const roof = w.layer()
  w.group = foundation
  function deck(x: number,z: number,r: number,b: number,y: number) {
    decks[(y-7)/2].push([x,z,r,b])
    const n = Math.round((b-z)*4)
    for (let i=0;i<n;i++) {
      const a = x + (r-x) * (0.24 + w.rng()*0.52)
      for (const [left,right] of [[x,a],[a,r]]) {
        w.box([(left+right)/2,y-.079,z+(i+.5)*(b-z)/n], [right-left-.009,.15,(b-z)/n-.009],w.pick(planks))
      }
    }
    w.box([(x+r)/2,y-.182,(z+b)/2],[r-x,.075,b-z],bark)
  }
  function rail(x: number,z: number,r: number,b: number,y: number) {
    const n = Math.ceil(Math.hypot(r-x,b-z)*2)
    for(let i=0;i<=n;i++){
      const a=x+(r-x)*i/n, c=z+(b-z)*i/n
      w.beam([a,y,c],[a+w.rng()*.06,y+.67,c],.07,oak)
    }
    w.beam([x,y+.65,z],[r,y+.65,b],.095,bark)
  }
  // A wall is specified once, including shared partitions and clear openings.
  function wall(f: number, alongZ: boolean, fixed: number, start: number, end: number, openings: [number,string][] = []) {
    const y = 7 + 2*f, height = f===2 ? 4 : 2
    const pos = (u: number,h: number,d=0): Point => alongZ?[fixed+d,y+h,u]:[u,y+h,fixed+d]
    const plank = (a:number,b:number,h:number,t:number,d:number,color:number,offset=0,light=false) => {
      if (b-a<.001) return
      w.box(pos((a+b)/2,h,offset), [b-a,t,d],color,alongZ?Math.PI/2:0,light?'light':'wood')
    }
    const solid = (a:number,b:number,lo:number,hi:number) => {
      if (b-a<.001 || hi<=lo) return
      const full=hi===height
      if(full) hi-=.045
      if (lo===0) barriers[f].push(alongZ?[fixed,a,fixed,b]:[a,fixed,b,fixed])
      const n = Math.ceil((hi-lo)/.196)
      for (let j=0;j<n;j++) {
        const h = lo+(j+.5)*(hi-lo)/n
        w.group = h<.53 ? floors[f] : walls[f]
        plank(a,b,h,(hi-lo)/n,.134,w.pick(siding),(j%2)*.012)
      }
      for (let u=a;u<b-.08;u+=1.55) {
        w.group = floors[f]
        if (lo===0) plank(u-.07,u+.07,.25,.5,.205,bark)
        w.group = walls[f]
        if (full) plank(u-.07,u+.07,(hi+Math.max(.5,lo))/2,hi-Math.max(.5,lo),.205,bark)
      }
    }
    let cursor=start
    for(const [u,kind] of openings) {
      const door=kind==='d', half=door?.37:.4
      const left=u-half, right=u+half, sill=door?0:.57, top=door?1.46:1.63
      solid(cursor,left,0,height)
      solid(left,right,0,sill)
      solid(left,right,top,height)
      w.group=walls[f]
      for(const du of [-half,half]) plank(u+du-.05,u+du+.05,(top+sill)/2,top-sill,.24,bark)
      plank(left-.12,right+.12,top,.11,.28,bark)
      if(door) {
        w.group=floors[f]
        plank(left,right,.026,.052,.23,brass)
        w.group=doors[f]
        for(let j=0;j<5;j++) plank(left+j*.148,left+j*.148+.145,.71,1.42,.072,0x47736a)
        for(const h of [.24,1.19]) plank(left,right,h,.08,.104,iron)
        for(const d of [-.09,.09]) w.piece('round',pos(u+.22,.67,d),[.052,.052,.052],brass)
      } else {
        plank(left,right,sill,.105,.34,oak)
        plank(left,right,1.09,1.02,.08,kind==='g'?0x66df99:0xff9b39,0,true)
        for(const du of [-.18,.18]) plank(u+du-.022,u+du+.022,1.09,1.06,.15,bark)
        for(const h of [.9,1.32]) plank(left,right,h,.04,.15,bark)
        for(const d of [-.132,.132]) {
          w.beam(pos(left-.11,top,d),pos(u,top+.2,d),.066,brass)
          w.beam(pos(u,top+.2,d),pos(right+.11,top,d),.066,brass)
        }
      }
      cursor=right
    }
    solid(cursor,end,0,height)
    w.group=walls[f]
    plank(start-.06,end+.06,height-.108,.14,.22,bark)
    w.group=floors[f]
    plank(start,end,-.074,.17,.205,bark)
  }
  const xwall = (f:number,z:number,x:number,r:number,...o:[number,string][])=>wall(f,false,z,x,r,o)
  const zwall = (f:number,x:number,z:number,b:number,...o:[number,string][])=>wall(f,true,x,z,b,o)

  // Four runs around the well, with a landing below the south trapdoor.
  const landings:Point[]=[[0,-.3,4.8],[-4.1,1.3,0],[.94,2.9,-4.1],[3.43,4.4,4.8],[0,7,4.8]]
  for(let i=0;i<4;i++) {
    const a=v(landings[i]),b=v(landings[i+1])
    const yaw=Math.atan2(b.x-a.x,b.z-a.z)
    const point=(t:number,side:number,down:number):Point=>[
      a.x+(b.x-a.x)*t+Math.cos(yaw)*side,a.y+(b.y-a.y)*t-down,a.z+(b.z-a.z)*t-Math.sin(yaw)*side]
    const length=Math.hypot(a.x-b.x,a.z-b.z)
    const steps=Math.max(Math.ceil(length/.34),Math.ceil((b.y-a.y)/.133))
    for(let j=0;j<steps;j++) w.box(point((j+.5)/steps,0,.055),[.98,.11,length/steps+.025],w.pick(planks),yaw)
    for(const side of [-.39,.39]) w.beam(point(0,side,.18),point(1,side,.18),.14,oak)
    if(i<3) {
      w.box(point(1,0,.09),[1.15,.18,1.15],oak)
      w.beam([b.x,-1,b.z],point(1,0,.11),.16,bark,true)
    }
  }
  for(let row=0;row<28;row++) for(let i=0;i<14;i++) {
    const a=(i+row*.5)*tau/14
    w.box([Math.sin(a)*.98,row*.29-.45,Math.cos(a)*.98],[.43,.28,.23],w.pick([0x706661,0x596465,0x847468]),a,'paint')
  }
  w.piece('disk',[0,7.11,0],[.885,.056,.885],0x132d30)
  for(const x of [-5.1,-2.6,2.6,5.1]) for(const z of [-5.1,0,5.1]) {
    if(Math.abs(x)<3 && (!z || (z>0 && x>0))) continue
    const dx=w.rng()*.8-.4, dz=w.rng()*.8-.4
    w.beam([x+dx,-1.7,z+dz],[x,7,z],.31,bark,true)
    for(const h of [1.25,1.41,5.72,5.93,6.06]) w.piece('disk',[x+dx*(7-h)/8.7,h,z+dz*(7-h)/8.7],[.32,.095,.32],h>5?brass:iron)
    if(z<5 || x<0) w.beam([x,4.65,z],[x-Math.sign(x)*1.75,6.82,z],.21,oak)
    if(z) w.beam([x,4.85,z],[x,6.78,z-Math.sign(z)*1.84],.24,oak)
  }
  for(const x of [-9,-6.4,7.7]) for(const z of [-3.1,3.1]) {
    w.beam([x+w.rng()-.5,-1,z+.5],[x,6.85,z],.27,oak,true)
    w.group=walls[0]
    w.beam([x,6.85,z],[x,8.85,z],.225,oak,true)
    w.group=foundation
    w.beam([x,4,z],[x-Math.sign(x)*2,6.84,z],.17,bark)
  }
  for(let i=-5;i<=3;i+=2) w.box([0,6.68,i],[11.4,.26,.29],bark)
  w.box([-3.15,6.68,5],[5.1,.26,.29],bark)
  w.group=floors[0]
  for(const rect of [[-5.5,-5.5,5.5,-3.5],[-5.5,-3.5,-3.5,3.5],[3.5,-3.5,5.5,3.5],
    [-5.5,3.5,-.6,5.5],[2.04,3.5,5.5,5.5],[-.6,3.5,2.04,4.18],[-9.5,-3.5,-5.5,3.5],
    [5.5,-4.5,7.5,-2.5],[5.5,1.5,7.5,4.5],[-4.5,5.5,4.5,7.5]]) {
    deck(rect[0],rect[1],rect[2],rect[3],7)
  }
  rail(-4.5,7.4,4.5,7.4,7)
  for(const x of [-4,-2,0,2,4]) w.beam([x,5.75,5.46],[x,6.83,7.28],.16,oak)
  w.box([0,6.74,7.28],[9.12,.25,.21],bark)
  w.box([.69,7.035,4.2],[2.74,.07,.12],brass)
  w.box([.69,7.035,5.42],[2.74,.07,.12],brass)
  deck(-.6,4.18,.27,5.5,7)
  w.group=walls[0]
  for(let i=0;i<6;i++) w.piece('box',[.423+i*.294,7.61,4.12],[.286,.09,1.18],oak,[1.71,0,0],'wood')
  w.group=floors[0]
  for(const x of [-4.45,4.45]) rail(x,5.5,x,7.4,7)
  xwall(0,-5.5,-5.5,5.5,[-2.7,'w'],[2,'w'])
  xwall(0,5.5,-5.5,5.5,[-3,'w'],[2.4,'d'])
  zwall(0,-5.5,-5.5,5.5,[0,'d'])
  zwall(0,5.5,-5.5,5.5,[-4,'d'],[-1,'d'],[3,'d'])
  zwall(0,-9.5,-3.5,3.5,[-2,'w'],[2,'w'])
  for(const z of [-3.5,3.5]) xwall(0,z,-9.5,-5.5)
  for(const [a,b] of [[-4.5,-2.5],[1.5,4.5]]) {
    zwall(0,7.5,a,b)
    for(const z of [a,b]) xwall(0,z,5.5,7.5)
  }
  w.group=floors[0]
  deck(5.5,-1.5,6.55,-.51,7)
  for(let i=0;i<16;i++){
    w.box([6,7.07+i*.125,-.45+i*.125],[.95,.105,.149],w.pick(planks))
    if(i%3===0) w.beam([6.48,7+i*.125,-.47+i*.129],[6.5,7.66+i*.125,-.47+i*.129],.07)
  }
  for(const x of [5.66,6.36]) w.beam([x,6.91,-.5],[x,8.9,1.5],.083,oak)
  w.beam([6.5,7.66,-.47],[6.5,9.68,1.55],.09)
  w.group=walls[1]
  for(let i=0;i<12;i++){
    const radius=.14+.35*Math.sin(Math.PI*(i+.5)/12)
    w.piece('log',[6.66,9.59+i*.113,1.13],[radius,.145,radius],i%2?0xbd935e:0xdebb85)
  }
  w.piece('round',[6.66,9.71,.89],[.079,.09,.086],bark)
  w.group=floors[0]
  w.beam([-4.5,7,-4.5],[-4.5,9.5,-4.5],.085,oak,true)
  for(let i=0;i<18;i++){
    const a=i*tau/20
    w.box([-4.5+Math.sin(a)*.45,7+i/9,-4.5+Math.cos(a)*.45],[.3,.089,.88],w.pick(planks),a)
  }
  w.group=floors[1]
  for(const [x,z,r,b] of [[-9.5,-7.5,-6.5,7.5],[-6.5,-6.5,-3.5,-5.5],[-6.5,-5.5,-5.5,-3.5],
    [-6.5,-3.5,-3.5,6.5],[-3.5,-7.5,1.5,6.5],[1.5,-6.5,8.5,-2.5],[1.5,-2.5,5.5,1.5],
    [.5,6.5,8.5,7.5],[5.5,1.5,8.5,6.5],[-6.5,6.5,-4.5,7.5],[1.5,1.5,5.5,6.5],
    [8.5,2.5,9.6,5.5],[-10.5,-.5,-9.5,2.5],[5.5,-7.5,7.5,-6.5],[8.5,-5.5,9.5,-3.5]]) deck(x,z,r,b,9)
  rail(9.5,2.5,9.5,5.5,9)
  rail(-10.45,-.5,-10.45,2.5,9)
  xwall(1,-7.5,-9.5,-6.5,[-8,'w'])
  xwall(1,-6.5,-6.5,-3.5)
  xwall(1,-7.5,-3.5,1.5,[-1,'w'])
  xwall(1,-6.5,1.5,8.5,[4,'w'],[6.5,'w'])
  xwall(1,-5.5,-5.5,-3.5)
  zwall(1,-5.5,-5.5,-2.5)
  zwall(1,-6.5,-7.5,-2.5)
  zwall(1,-9.5,-7.5,7.5,[-5,'w'],[1,'d'],[5,'g'])
  xwall(1,-2.5,-9.5,-5.5,[-8,'d'])
  xwall(1,-1.5,-9.5,-3.5,[-8,'d'])
  xwall(1,3.5,-9.5,-3.5,[-5,'d'])
  zwall(1,-3.5,-7.5,6.5,[-2,'d'],[6,'d'])
  xwall(1,-.5,-3.5,1.5,[1,'d'])
  zwall(1,1.5,-7.5,1.5,[-3,'d'])
  xwall(1,-2.5,1.5,8.5)
  zwall(1,8.5,-6.5,-2.5,[-4.5,'w'])
  zwall(1,5.5,-2.5,1.5)
  xwall(1,1.5,1.5,8.5,[3,'d'],[6,'d'])
  zwall(1,.5,-.5,5.5,[3,'d'])
  xwall(1,5.5,-3.5,.5)
  zwall(1,8.5,1.5,7.5,[4,'d'],[6.5,'w'])
  xwall(1,7.5,.5,8.5,[2,'w'],[4,'w'],[6.5,'w'])
  zwall(1,.5,6.5,7.5)
  xwall(1,6.5,-4.5,.5,[-1.5,'w'])
  zwall(1,-4.5,6.5,7.5)
  xwall(1,7.5,-9.5,-4.5,[-8,'g'],[-6,'g'])
  w.group=floors[1]
  for(let i=0;i<15;i++) w.box([-1.46-i*.134,9+i*2/15,-1.03],[.16,.1,.86],oak)
  w.group=floors[2]
  for(const [x,z,r,b] of [[-5.5,-4.5,3.5,-1.5],[-5.5,-1.5,-3.5,-.5],[-1.35,-1.5,3.5,-.5],
    [-5.5,-.5,3.5,3.5],[-2,3.5,0,4.6]]) deck(x,z,r,b,11)
  rail(-2,4.55,0,4.55,11)
  xwall(2,-4.5,-5.5,3.5,[-1.5,'w'])
  xwall(2,3.5,-5.5,3.5,[-3.7,'w'],[-1,'d'],[2,'w'])
  zwall(2,-5.5,-4.5,3.5,[-1,'w'])
  zwall(2,.5,-4.5,3.5,[-1,'d'])
  zwall(2,3.5,-4.5,3.5,[1,'w'])
  for(const f of [0,1,2]) {
    w.group=walls[f]
    const y=7+2*f, z=[5.5,7.5,3.5][f]
    for(const x of [[-5,5],[-9,-5,1,8],[-5,.34,3.15]][f]) {
      w.beam([x,y,z+.1],[x+(x<0?-.18:.18),y+(f===2?3.9:1.87),z+.17],.17)
      w.beam([x,y+1.12,z+.15],[x+(x<0?.76:-.76),y+1.84,z+.15],.125)
    }
  }
  // Interior soffits beneath the overhanging wings, separate from the cutaway decks.
  for(const [f,x,z,r,b] of [[1,-9.5,-7.5,-6.5,7.5],[1,-6.5,-6.5,-5.5,7.5],
    [1,-5.5,3.5,-4.5,7.5],[1,-4.5,3.5,.5,6.5],[1,-3.5,-7.5,1.5,-4.5],[1,-5.5,-6.5,-3.5,-4.5],
    [1,1.5,-6.5,3.5,-4.5],[1,3.5,-6.5,8.5,-2.5],[1,3.5,-2.5,5.5,1.5],
    [1,3.5,1.5,8.5,7.5],[1,.5,3.5,3.5,7.5],[2,-5.5,-4.5,3.5,3.5]]){
    w.group=ceilings[f]
    const y=f===1?10.94:14.91
    for(let j=z;j<b;j+=.25) w.box([(x+r)/2,y,j+.125],[r-x,.086,.249],w.pick(siding))
    for(let j=z+.4;j<b;j+=1.5) w.box([(x+r)/2,y-.084,j],[r-x,.13,.12],bark)
  }
  w.group=secret
  w.box([-6,9.69,-2.42],[.68,1.38,.11],0x386a6e)
  w.piece('ring',[-6,9.83,-2.33],[.31,1,.57],brass,[Math.PI/2,0,0])
  w.group=foundation
  let corner=0
  for(const x of [-5.35,5.35]) for(const z of [-5.3,5.35]){
    const points: Point[]=[]
    const anchor=anchors?.[corner++]
    for(let i=0;i<=20;i++) {
      const t=i/20
      const p:Point=anchor?[x+(anchor[0]-x)*t,8.4+(anchor[1]-8.4)*t-1.4*Math.sin(t*Math.PI),z+(anchor[2]-z)*t]
        :[x*(1+t*2.34),8.4-3*t-2.2*Math.sin(t*Math.PI),z*(1+t*1.66)]
      points.push(p)
      if(i>1&&i<19&&w.rng()>.28) {
        const cloth=w.pick([0xd47c54,0x77958b,0xcfad74,0x8d526e])
        const yaw=anchor?Math.atan2(z-anchor[2],anchor[0]-x):x*z>0?-.61:.61
        const length=.49+w.rng()*.48
        w.piece('box',[p[0],p[1]-length*.48,p[2]],[.49,length,.032],cloth,[.1,yaw,w.rng()*.2-.1])
        if(i%3===0) for(const s of [-1,1]){
          w.piece('box',[p[0]+s*.31*Math.cos(yaw),p[1]-.16,p[2]-s*.31*Math.sin(yaw)],[.21,.31,.041],cloth,[.1,yaw,s*.52])
        }
        w.box([p[0],p[1]-length*.76,p[2]],[.48,.057,.054],0xe3b676,yaw,'paint')
      }
    }
    w.path(points,.028,oak)
    if(anchor) continue
    const [a,h,b]=points[20]
    w.beam([a,-1,b],[a,h+.35,b],.145,bark,true)
    w.piece('stone',[a,h+.37,b],[.2,.15,.19],moss)
    w.piece('round',[a,h+.56,b],[.11,.14,.11],milk,undefined,'light')
  }
  function walkable(f:number,x:number,z:number) {
    const radius=.19
    for(const [a,b,c,d] of barriers[f]){
      if(x>a-radius && x<c+radius && z>b-radius && z<d+radius) return false
    }
    for(const dx of [-radius,radius]) for(const dz of [-radius,radius]){
      if(!decks[f].some(([a,b,c,d])=>x+dx>=a && x+dx<=c && z+dz>=b && z+dz<=d)) return false
    }
    return true
  }
  return {foundation,floors,walls,doors,ceilings,roof,secret,walkable}
}

export function trim(w: Workshop, levels: ReturnType<typeof house>) {
  function lantern(x:number,y:number,z:number,drop:number) {
    const h=y-drop
    w.beam([x,y,z],[x,h,z],.018,iron,true)
    w.piece('log',[x,h-.1,z],[.145,.135,.145],brass)
    w.piece('round',[x,h-.312,z],[.154,.208,.154],0xff812c,undefined,'light')
    w.piece('disk',[x,h-.508,z],[.11,.07,.11],brass)
    for(const dx of [-.137,.137]) w.beam([x+dx,h-.14,z],[x+dx*.75,h-.49,z],.016,iron,true)
  }
  w.group=levels.walls[1]
  for(const [left,right,z] of [[-9.47,-4.5,7.5],[-4.5,.5,6.5],[.5,8.48,7.5]]) {
    const count=Math.round((right-left)/2.5)
    for(let i=0;i<count;i++){
      const x=left+i*(right-left)/count, r=x+(right-left)/count
      w.beam([x,8.91,z+.04],[x-.17,10.84,z+.19],.163,bark)
      w.path([[x,10.28,z+.22],[x+.24,10.69,z+.23],[(x+r)*.5,10.85,z+.28],[r-.25,10.72,z+.23],[r,10.34,z+.22]],.067,0x9d693d)
      w.beam([x,9.23,z+.13],[x,9.23,z+.78],.126,bark)
      w.beam([x,9.46,z+.13],[x,9.27,z+.68],.063,oak)
      lantern(x,9.25,z+.69,.18+w.rng()*.3)
      if(i===0) continue
      w.box([(x+r)/2,9.43,z+.265],[1.47,.225,.34],0x694331)
      for(let j=0;j<18;j++){
        const a=x+(r-x)*.5+(w.rng()-.5)*1.34
        w.piece('stone',[a,9.58,z+.34],[.13,.14,.13],w.pick([0x5a9838,0x91ad44,0x387454]))
        if(j%2) w.piece('stone',[a,9.74,z+.39],[.078,.08,.072],w.pick([0xe3853d,0xf15474,0xffbbbb]))
        else w.piece('leaf',[a,9.36,z+.47],[.08,.36*w.rng()+.05,.065],0x579446)
      }
    }
  }
  w.group=levels.walls[2]
  for(const x of [-5.35,3.34]){
    const s=x<0?1:-1
    w.path([[x,11.14,3.67],[x+s*.54,13.23,3.69],[x+s*1.31,14.22,3.71],[x+s*3.05,14.87,3.74]],.127,bark)
    w.beam([x,12.98,3.62],[x+s*2.9,14.87,3.68],.075,oak)
  }
  w.group=levels.roof
  for(const [left,right,h,z] of [[-9.9,-5,10.97,8.13],[-4.55,1.42,10.91,7.14],[.14,9,10.92,8.18],[-6,4,14.96,4.24]]){
    w.beam([left,h,z],[right,h,z],.18,bark)
    for(let i=0;i<(right-left)*6;i++){
      const x=left+w.rng()*(right-left)
      const a=Math.sin(x*2.83)*.5+.5
      if(a<w.rng()*.82) continue
      const green=w.pick([0x718822,0x3a7041,0x539748])
      w.piece('stone',[x,h+.026,z+.045],[.24,.12,.18],green)
      for(let j=0;j<5;j++){
        w.piece('leaf',[x+.047*Math.sin(j),h-.095*j*a,z+.117],[.058,.146,.066],green,[.07,0,j%2?.51:-.48])
      }
    }
  }
  w.group=levels.foundation
  for(const x of [-4.12,-2.27,2.27,4.12]) {
    w.path([[x*1.22,4.65,5.09],[x*1.17,5.81,5.89],[x,6.46,6.83],[x,6.78,7.29]],.11,oak)
    lantern(x,6.71,7.21,.32)
  }
  for(const x of [-9,7.72]) for(const s of [-1,1]) {
    w.beam([x,4.81,3.1*s],[x,6.86,4.23*s],.19,bark,true)
    w.group=levels.walls[0]
    w.path([[x,6.86,4.23*s],[x,8.19,5.4*s],[x,8.84,6.62*s]],.19,bark)
    w.group=levels.foundation
  }
}
