import * as T from 'three'
import { Workshop, bark, brass, iron, milk, oak, sage, tau } from './workshop'

export function furnish(w:Workshop,floors:T.Group[]) {
  let y=7
  const fabric=[0xa73749,0x366275,0x993965,0xce763b,0x759247]
  const bottles=[0xa7cd78,0xa14956,0x4fa497,0xffbc52,0xeabc96]
  function candle(x:number,z:number,h:number) {
    w.piece('disk',[x,y+h+.084,z],[.044,.17,.044],milk)
    w.piece('leaf',[x,y+h+.21,z],[.035,.084,.035],0xffab32,undefined,'light')
  }
  function light(x:number,z:number,h:number,power:number,color=0xff9d45){
    const lamp=new T.PointLight(color,power,6,1.65)
    lamp.position.set(x,y+h,z)
    w.group.add(lamp)
  }
  function plate(x:number,z:number,h:number) {
    w.piece('disk',[x,y+h,z],[.135,.035,.135],0xffe7bc)
    w.piece('ring',[x,y+h+.02,z],[.1,.23,.1],sage)
  }
  function jar(x:number,z:number,h:number,r=.093){
    w.piece('round',[x,y+h+r,z],[r,r*1.22,r],w.pick(bottles))
    w.piece('disk',[x,y+h+r*2.13,z],[r*.58,r*.53,r*.58],brass)
  }
  function table(x:number,z:number,width:number,depth:number,loaded=true){
    w.box([x,y+.51,z],[width,.115,depth],0xb06a39)
    for(const i of [-1,1]) for(const j of [-1,1]) {
      w.box([x+i*(width/2-.075),y+.235,z+j*(depth/2-.075)],[.1,.47,.1],bark)
    }
    if(loaded) for(let i=0;i<width*3;i++){
      const u=x+(w.rng()-.5)*(width-.3),b=z+(w.rng()-.5)*(depth-.25)
      if(i%2) jar(u,b,.57)
      else plate(u,b,.585)
    }
  }
  function shelf(x:number,z:number,width:number,side=false,rows=4) {
    for(const s of [-1,1]) {
      const a=(width/2-.05)*s
      w.box([x+(side?0:a),y+rows*.185,z+(side?a:0)],side?[.49,rows*.37,.1]:[.1,rows*.37,.49],bark)
    }
    for(let i=0;i<rows;i++) {
      const h=.11+.37*i
      w.box([x,y+h,z],side?[.44,.067,width]:[width,.067,.44],oak)
      for(let a=-width/2+.22;a<width/2-.12;a+=.248) jar(x+(side?0:a),z+(side?a:0),h+.04,.08+w.rng()*.046)
    }
  }
  function cage(x:number,z:number,h:number,r:number) {
    for(const u of [0,1.6,1.86]) w.piece('ring',[x,y+h+r*u,z],[r,r,r],brass)
    for(let i=0;i<12;i++) {
      const a=i*tau/12, X=x+r*Math.cos(a),Z=z+r*Math.sin(a)
      w.beam([X,y+h,Z],[X,y+h+1.86*r,Z],r*.054,iron,true)
      w.beam([X,y+h+1.86*r,Z],[x,y+h+2.36*r,z],r*.054,iron,true)
    }
    w.piece('disk',[x,y+h,z],[r,.063,r],iron)
  }
  function rug(x:number,z:number,width:number,depth:number,color:number) {
    for(const [i,c] of [color,brass,color].entries())
      w.box([x,y+.015+i*.009,z],[width-i*.14,.02,depth-i*.14],c,.05,'paint')
    for(let i=-1;i<=1;i++) w.box([x+i*width*.24,y+.045,z],[.39,.012,.39],brass,.8,'paint')
  }
  function bed(x:number,z:number,color:number){
    w.box([x,y+.25,z],[1.15,.47,2.14],oak)
    w.box([x,y+.54,z],[1.05,.22,2.04],0xd7ad60)
    w.box([x,y+.68,z+.33],[1.12,.14,1.32],color,.04,'paint')
    w.piece('round',[x,y+.72,z-.64],[.44,.16,.25],milk)
    w.box([x,y+.59,z-1],[1.2,1.13,.14],bark)
    for(const dx of [-.54,.54]) w.piece('round',[x+dx,y+1.21,z-1],[.095,.095,.095],brass)
  }
  function chest(x:number,z:number,c=oak) {
    w.box([x,y+.32,z],[1.12,.62,.69],c)
    for(const d of [-.41,.41]) w.box([x+d,y+.34,z],[.072,.67,.72],iron)
    w.box([x,y+.42,z+.357],[.19,.17,.046],brass)
  }
  function pot(x:number,z:number,r:number,color:number) {
    w.piece('round',[x,y+r*.87,z],[r,r*.84,r],iron)
    w.piece('disk',[x,y+1.51*r,z],[r*.71,.064,r*.71],color,undefined,'light')
    w.piece('ring',[x,y+1.54*r,z],[r*.78,r,r*.78],brass)
    for(const dx of [-1,1]) w.piece('ring',[x+dx*r,y+r,z],[.154,.35,.154],brass,[Math.PI/2,0,0])
  }
  w.group=floors[0]
  w.box([0,y-.36,0],[7,.15,7],0x30675c)
  w.box([0,y-.152,0],[6.87,.04,6.87],0x266455,0,'paint')
  for(let i=0;i<28;i++) for(const s of [-1,1]){
    const a=-3.375+.25*i
    w.box([a,y-.1,3.49*s],[.245,.36,.136],0x8e835b)
    w.box([3.49*s,y-.1,a],[.136,.36,.245],0x8f7956)
  }
  for(let i=0;i<5;i++) w.box([3-i*.15,y-i*.046,3-i*.15],[1,.084,.21],oak,Math.PI*.25)
  for(let i=0;i<3;i++) w.piece('ring',[0,y-.117+i*.007,0],[1.24+i*.22,.046,1.24+i*.22],0x357865)
  w.piece('disk',[-1.69,y-.106,2.24],[.77,.044,.77],0x739935)
  for(let i=0;i<11;i++){
    const a=i*tau/11
    w.beam([-1.69,6.92,2.24],[-1.69+Math.cos(a)*.66,6.92,2.24+Math.sin(a)*.66],.017,0x527d2c)
  }
  for(let i=0;i<55;i++){
    const x=w.rng()*6.36-3.18,z=w.rng()*6.36-3.18
    if(Math.hypot(x,z)>1.86) w.piece('disk',[x,6.881,z],[.08,.014,.063],w.pick([0x467653,0x4c8b60,0x95a448]))
  }
  w.piece('ring',[2.28,y+.78,-2.48],[.46,1,.84],brass,[Math.PI/2,-.67,0])
  w.piece('round',[2.28,y+.78,-2.48],[.45,.82,.054],0x93c7cc,[0,-.67,0])
  for(let i=0;i<7;i++) {
    const x=2.74+(i%4)*.55,z=-5+Math.floor(i/4)*.62,h=i<4?.89:.66
    w.beam([x,y,z],[x,y+h,z],.046,oak)
    w.piece('round',[x,y+h,z],[.24,.33,.16],w.pick(fabric))
    w.piece('stone',[x,y+h+.4,z],[.14,.17,.14],0xb47442)
  }
  table(-2.37,4.98,2.1,.66)
  table(4.11,4.98,1.87,.66)
  table(-1.26,-5,2.6,.75)
  candle(-1.26,-5,.57)
  table(-7.65,1.96,2.26,.95,false)
  rug(-7.45,.79,2.38,2.63,0x60534a)
  table(-7.02,-2.91,2.07,.79)
  // B2: woven armature facing the east door, with a stitched leather muzzle.
  const hx=-7.73
  w.piece('disk',[hx,7.065,0],[.48,.11,.48],oak)
  for(let i=0;i<10;i++){
    const a=i*tau/10,dx=Math.cos(a),dz=Math.sin(a)
    w.path([[hx+.31*dx,7.1,.31*dz],[hx+.39*dx,7.69,.39*dz],[hx+.17*dx,8.07,.17*dz]],.022,0xb68548)
    const r=i<6?.305+i*.014:.39-(i-6)*.045
    w.piece('ring',[hx,7.12+i*.093,0],[r,.28,r],i%3?0xba8346:iron)
  }
  w.piece('round',[hx+.096,8.17,0],[.312,.38,.226],0x975433,[0,0,-.44])
  w.piece('round',[hx+.35,8.065,0],[.378,.185,.171],0xc47c48,[0,0,-.47])
  w.piece('round',[hx+.61,7.96,0],[.175,.137,.19],0x633737)
  w.piece('round',[hx+.482,7.88,0],[.244,.081,.179],0x311d29)
  w.piece('round',[hx+.442,7.802,0],[.256,.057,.156],0x7c4435,[0,0,-.096])
  for(const s of [-1,1]){
    w.piece('leaf',[hx-.035,8.55,s*.152],[.088,.174,.083],oak,[s*.25,0,.35])
    w.piece('round',[hx+.208,8.259,s*.197],[.072,.076,.044],0x161526)
    w.piece('round',[hx+.24,8.283,s*.23],[.021,.022,.018],milk,undefined,'light')
    w.piece('round',[hx+.741,8.007,s*.089],[.027,.038,.032],bark)
    for(let i=0;i<5;i++) w.piece('leaf',[hx+.374+i*.056,7.878,s*.156],[.028,.046,.025],milk)
    w.beam([hx-.137,8.23,s*.17],[hx+.46,7.962,s*.17],.034,bark)
  }
  for(let i=0;i<8;i++) w.piece('leaf',[hx-.15-i*.021,8.43-i*.074,0],[.096,.178,.16],bark,[0,0,.74])
  chest(-6.69,-.95)
  w.box([-8.36,7.698,1.82],[.51,.26,.37],oak)
  for(let i=0;i<2;i++){
    w.box([-8.36,7.64+.129*i,2.018],[.456,.099,.036],bark)
    w.piece('round',[-8.36,7.64+.129*i,2.049],[.036,.036,.036],brass)
  }
  for(let i=0;i<3;i++){
    const x=-7.99+i*.155
    w.piece('disk',[x,7.67,1.671],[.06,.18,.06],fabric[i])
    for(const h of [7.584,7.761]) w.piece('disk',[x,h,1.671],[.073,.023,.073],brass)
  }
  w.box([-7.72,7.593,2.14],[.71,.036,.141],0x92afbb,0,'paint')
  for(let i=0;i<13;i++) w.box([-8.04+i*.053,7.594,2.212],[.04,.029,.042],0xc5d3cc,.79,'paint')
  w.piece('ring',[-7.29,7.606,2.131],[.14,.44,.091],bark)
  for(let i=0;i<3;i++){
    const z=1.66+i*.126
    w.box([-7.189,7.6,z],[.268,.025,.049],0xc5d3cc,.1,'paint')
    w.box([-6.92,7.6,z-.026],[.24,.06,.06],oak,.1)
  }
  for(let i=0;i<3;i++) {
    const x=-4.81+i*.34
    w.box([x,7.23,-2.93],[.35,.46,.63],oak,.09)
    for(let j=0;j<6;j++) plate(x,-2.91,.49+.036*j)
  }
  for(let i=0;i<7;i++) {
    const z=-2.21+i*.73
    if(Math.abs(z+1)<.62) continue
    w.piece('disk',[4.91,7.29,z],[.27,.53,.27],0x8e613a)
    jar(4.91,z,.57,.149)
  }
  shelf(-9.13,0,2.42,true)
  chest(-8.41,-2.83)
  for(let i=0;i<14;i++) w.piece('round',[5.94+w.rng()*1.12,7.21+w.rng()*.39,-4.1+w.rng()*1.24],[.24,.23,.28],w.pick(fabric))
  w.box([7.01,7.84,3],[.677,1.65,2.1],bark)
  for(const s of [-1,1]){
    w.box([6.64,7.84,3+.51*s],[.102,1.56,.975],0x905031)
    for(const y of [7.44,8.24]) w.piece('ring',[6.575,y,3+.51*s],[.31,.39,.34],brass,[0,0,Math.PI/2])
    w.beam([6.498,7.646,3+.122*s],[6.498,8.034,3-.122*s],.032,0xd4e4e6)
    w.box([6.498,7.84+.194*s,3],[.045,.036,.282],0xd4e4e6)
  }
  w.piece('disk',[6.564,7.84,3],[.301,.086,.301],0x27212c,[0,0,Math.PI/2])
  cage(6.18,1.96,.7,.28)
  for(let i=0;i<82;i++){
    const x=w.rng()*8.3-4.15,z=5.82+w.rng()*1.34
    const skin=w.pick([0x659240,0x6d8527,0xa7b738])
    w.piece('stone',[x,y+.08,z],[.12,.087,.12],skin)
    for(const s of [-1,1]) {
      w.piece('stone',[x+s*.092,y+.045,z-.034],[.061,.053,.088],skin)
      w.piece('stone',[x+s*.056,y+.147,z+.052],[.025,.025,.025],iron)
    }
  }
  light(0,0,1.45,3,0x77ffd9)
  light(-7,1,1.39,8)
  y=9
  w.group=floors[1]
  bed(-8,-6.16,0x954449)
  for(let i=0;i<6;i++) {
    const x=-9+i*.9
    w.box([x,10,-1.61],[.49,.66,.06],brass)
    w.box([x,10,-1.65],[.423,.59,.055],w.pick(fabric))
  }
  rug(-1,-4,3.51,3.34,0x9b3644)
  table(-1,-4,1.23,.85)
  for(const z of [-5.21,-2.85]){
    w.box([-1,9.31,z],[1.6,.47,.75],sage)
    w.box([-1,9.63,z+Math.sign(z+4)*.36],[1.61,.85,.21],0x325658)
  }
  shelf(-3.16,-5.83,1.75,true)
  for(const [x,z] of [[2.3,-5.6],[3.6,-5.82],[5,-5.82],[6.46,-5.7],[7.54,-4.5],[6.83,-3.37],[3,-3.37]]){
    w.piece('log',[x,9.36,z],[.163,.72,.163],oak)
    cage(x,z,.73,.37)
    w.piece('stone',[x,9.98,z],[.15,.18,.15],milk)
  }
  chest(3.54,-.53,0x98cad5)
  for(let i=0;i<5;i++) w.piece('stone',[1.85,9.96,-2+i*.67],[.221,.49,.23],0x95404d)
  table(4.38,4.49,3.14,.91,false)
  w.box([4.38,9.6,4.49],[.65,.04,.38],iron,.32)
  w.box([4.84,9.63,4.29],[.48,.092,.103],bark,.32)
  for(let i=0;i<9;i++) jar(3.1+w.rng()*.78,4.26+w.rng()*.48,.57,.076)
  table(3.59,1.99,2.73,.61)
  for(let i=0;i<6;i++) for(let j=0;j<5;j++) plate(2.6+i*.41,2,.58+.039*j)
  for(let i=0;i<5;i++){
    const x=-2.45+i*.53,z=1.39+.34*Math.sin(i*3.8)
    w.piece('disk',[x,9.27,z],[.24,.54,.24],0xb17543)
    w.piece('ring',[x,9.43,z],[.25,.42,.25],iron)
    jar(x,z,.55,.149)
  }
  table(-1.45,3.82,1.74,.62)
  for(let i=0;i<3;i++) w.piece('round',[7.79,9.27,5.53+i*.5],[.28,.27,.29],0xbd6439)
  shelf(7,7.12,2.13)
  w.box([1.12,9.61,6.88],[1.17,1.21,.83],0x73473c)
  w.box([1.12,9.45,6.43],[.85,.73,.08],0x331c29)
  for(let i=0;i<6;i++) w.piece('leaf',[.87+i*.1,9.33,6.34],[.1,.21+w.rng()*.19,.1],0xff6823,undefined,'light')
  pot(2.24,6.23,.56,0x91c953)
  for(let i=0;i<3;i++){
    const z=2.79+1.24*i, x=10.52
    w.beam([9.28,9,z],[9.28,11.35,z],.1)
    w.beam([9.28,11.24,z],[x,11.24,z],.105)
    w.beam([x,11.24,z],[x,9.47,z],.035,iron,true)
    cage(x,z,-.84,.56)
  }
  shelf(-3.17,2.56,4.9,true)
  for(const z of [-.12,5.14]) shelf(-1.46,z,3.14)
  rug(-6.56,1,4.62,3.15,0x4e4e70)
  table(-6.56,1,3.83,.97,false)
  w.box([-6.56,9.577,1],[3.89,.016,.321],0x993449,0,'paint')
  for(const x of [-7.83,-6.56,-5.29]) for(const s of [-1,1]){
    plate(x,1+s*.32,.592)
    const cloth=w.pick([0x44726c,0x81394c,0x445473])
    for(const dx of [-.214,.214]){
      w.box([x+dx,9.19,1+s*.75],[.065,.38,.065],oak)
      w.box([x+dx,9.54,1+s*1.19],[.073,1.08,.073],oak)
      w.piece('round',[x+dx,10.09,1+s*1.19],[.06,.076,.06],brass)
    }
    w.box([x,9.397,1+s*.953],[.54,.073,.55],oak)
    w.piece('round',[x,9.439,1+s*.953],[.269,.083,.262],cloth)
    w.box([x,9.832,1+s*1.19],[.414,.424,.066],cloth,0,'paint')
    w.box([x,10.04,1+s*1.19],[.48,.067,.089],bark)
    w.box([x,9.841,1+s*1.19],[.128,.128,.087],brass,0,'paint')
    for(const dx of [-.174,.174]) w.box([x+dx,9.582,1+s*.32],[.019,.029,.22],brass,0,'paint')
    w.piece('log',[x+.284,9.699,1+s*.248],[.063,.143,.063],brass)
    w.piece('disk',[x+.284,9.606,1+s*.248],[.023,.068,.023],brass)
    w.piece('disk',[x+.284,9.581,1+s*.248],[.051,.021,.051],brass)
  }
  for(const x of [-7.3,-6,-5.7]) candle(x,1,.59)
  for(let i=0;i<14;i++) w.piece('round',[-6.72+w.rng()*.411,9.64+w.rng()*.086,.957+w.rng()*.13],[.074,.076,.077],w.pick([0x9a2331,0xe89a39,0x739831]))
  shelf(-3.9,1,2.5,true)
  w.piece('ring',[-6.56,10.402,1],[.54,.85,.54],brass)
  for(let i=0;i<6;i++){
    const x=-6.56+Math.cos(i*tau/6)*.54,z=1+Math.sin(i*tau/6)*.54
    candle(x,z,1.437)
    if(i%2) w.beam([x,10.4,z],[-6.56,10.91,1],.019,iron,true)
    w.piece('leaf',[x,10.302,z],[.048,.085,.048],0x53ac92)
  }
  w.piece('round',[-7.59,9.68,5.39],[.78,.79,.78],0xb35324)
  for(let i=0;i<12;i++){
    const a=i*tau/12,x=-7.59+Math.sin(a)*1.21,z=5.39+Math.cos(a)*1.21
    w.piece('disk',[x,9.41,z],[.152,.82,.152],brass)
    w.path([[-7.59,10.43,5.39],[x,10.16,z],[x,9.81,z]],.055,0xcd7422)
  }
  for(let i=0;i<6;i++){
    const x=-5.65+(i%2)*.62,z=5.26+.66*Math.floor(i/2)
    w.piece('disk',[x,9.35,z],[.31,.7,.31],oak)
    for(const h of [.15,.57]) w.piece('ring',[x,9+h,z],[.31,.47,.31],iron)
  }
  light(-6.56,1,1.57,11)
  light(2.26,5.8,1.35,10)
  light(-1,-4,1.56,7)
  y=11
  w.group=floors[2]
  rug(-1.76,1.3,3.2,2.69,0x9e3553)
  bed(-4.31,1.92,0xac7537)
  chest(-.25,2.92)
  table(-1.91,-3.92,2.5,.71)
  shelf(3.1,-1.2,4.3,true)
  for(let i=0;i<8;i++){
    const x=1.02+i%4*.51,z=-4.06+Math.floor(i/4)*.497
    if(i===3||i===6){
      pot(x,z,.245,0xba7938)
      continue
    }
    const n=2+Math.floor(w.rng()*6)
    for(let j=0;j<n;j++){
      const angle=w.rng()*.49-.23,color=w.pick(fabric),h=11.02+j*.092
      w.box([x,h,z],[.44,.092,.31],color,angle,'paint')
      w.box([x,h+.001,z+.023],[.416,.056,.297],milk,angle,'paint')
    }
  }
  for(let i=0;i<8;i++) jar(2.32+w.rng()*.35,-2.86+i*.31,0,.102+w.rng()*.056)
  // B19: a stag skull above the statue, and the wooden helmet stand.
  const bone=0xe9d2a2
  w.box([1.03,12.09,3.36],[.491,.79,.1],bark)
  w.piece('round',[1.03,12.123,3.27],[.206,.229,.165],bone)
  w.piece('log',[1.03,11.934,3.158],[.106,.32,.094],bone,[.36,0,0])
  for(const s of [-1,1]){
    const x=1.03+s*.27
    w.piece('round',[1.03+s*.126,12.114,3.146],[.064,.077,.061],bark)
    w.path([[1.03,12.143,3.23],[x,12.382,3.23],[x+s*.147,12.62,3.11],[x+s*.093,12.88,3.052]],.049,bone,.73)
    w.path([[x,12.382,3.23],[x-.066*s,12.554,3.2],[x-.04*s,12.741,3.18]],.031,bone,.62)
  }
  const mx=3.014
  w.piece('disk',[mx,11.064,2.806],[.29,.122,.29],oak)
  w.beam([mx,11.12,2.806],[mx,12.173,2.806],.066,oak,true)
  w.piece('round',[mx,11.69,2.806],[.211,.339,.149],0xb87b45)
  w.piece('round',[mx,12.098,2.806],[.139,.189,.153],oak)
  w.piece('round',[mx,12.206,2.806],[.17,.146,.17],iron)
  w.piece('ring',[mx,12.18,2.806],[.176,.424,.176],brass)
  w.piece('leaf',[mx,12.263,2.644],[.038,.141,.05],0x74dcce,undefined,'light')
  for(const s of [-1,1]) w.path([[mx,11.903,2.806],[mx+s*.26,11.821,2.806],[mx+s*.277,11.41,2.674]],.062,oak)
  const bronze=0xa96a32
  w.piece('disk',[2,11.069,2.31],[.824,.137,.803],0x38685a)
  w.piece('ring',[2,11.118,2.31],[.806,.49,.79],brass)
  w.piece('round',[2,11.51,2.381],[.538,.418,.561],bronze)
  w.piece('round',[2,11.813,2.158],[.62,.339,.414],bronze)
  w.piece('round',[2,11.72,1.786],[.515,.232,.128],0x190d29)
  w.piece('ring',[2,11.718,1.742],[.51,.52,.239],brass,[Math.PI/2,0,0])
  for(const s of [-1,1]){
    const x=2+.344*s
    w.piece('round',[x,12.059,2.019],[.196,.185,.175],bronze)
    w.piece('round',[x,12.072,1.929],[.14,.142,.135],brass)
    w.piece('round',[x,12.092,1.813],[.105,.044,.038],iron)
    w.piece('round',[x-.04,12.11,1.781],[.019,.021,.019],milk,undefined,'light')
    w.piece('round',[2+s*.498,11.378,2.444],[.232,.225,.337],bronze,[.09,s*.32,.12])
    w.path([[x,11.639,2.16],[x+s*.17,11.351,2.063],[x,11.218,1.92]],.081,0x9c6f3e)
    for(let i=-1;i<=1;i++) w.beam([x,11.202,1.92],[x+i*.089,11.164,1.768],.028,brass,true)
  }
  for(let i=0;i<4;i++) {
    const x=-4.87+i*.64,z=-3.8+w.rng()*.65
    w.piece('log',[x,11.21,z],[.19,.42,.19],0xb65338,[0,0,.38])
    for(let s=-1;s<=1;s++) w.path([[x,11.27,z],[x+s*.13,11.69,z-.15],[x+s*.28,11.83,z-.23]],.027,bark,.67)
  }
  for(let i=0;i<12;i++) plate(-3.3+w.rng()*2.3,-2.05+w.rng()*.51,.073)
  chest(1.74,-2.53,0x497674)
  table(2.826,.52,.81,.95,false)
  w.piece('round',[2.811,11.781,.54],[.184,.224,.184],0xfff5ed)
  w.piece('disk',[2.811,12.008,.54],[.086,.175,.086],0xfff5ed)
  for(const [h,r] of [[11.605,.133],[11.817,.183],[12.096,.093]])
    w.piece('ring',[2.811,h,.54],[r,.226,r],0x3875a2)
  for(const s of [-1,1]) w.piece('ring',[2.811+s*.126,11.96,.54],[.071,.227,.081],milk,[Math.PI/2,0,0])
  candle(3.017,.797,.57)
  light(1.821,1.33,1.93,7,0xffc479)
  light(-2,1,1.65,11,0x89dfff)
}
