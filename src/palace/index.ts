import * as T from 'three'
import { display } from '../diorama'
import { Mason, circle, rect } from '../masonry'
import { at, brass, cos, shot, sin, tau, type Point } from '../hither/craft'
import { cloud } from '../world/sky'
import { garden,h,ink,ivory,berry,teal,vine } from './garden'
import { lower,upper,crown } from './interiors'

const tiles=[0x286c86,0x306d99,0x2f5c87,0x368994]
const stairs=[[-21.34,19.81],[21.34,19.81],[-12.19,-32],[12.19,-32]]
// The main wings have party walls, unlike the open connections on the tower.
function divide(w:Mason,partitions:number[][]){
  const {base,high,walls,y}=w.deck
  for(const [x,z,u,d] of partitions){
    const a=Math.atan2(z-d,u-x),len=Math.hypot(x-u,z-d),half=len/2
    for(const s of [-1,1]){
      const l=half-1.21
      if(l<=0) continue
      const m=(x+u)/2+s*(l/2+1.21)*cos(a),n=(z+d)/2-s*(l/2+1.21)*sin(a)
      w.group=base
      w.box([m,y+.55,n],[l,1.16,.43],ivory,a,'paint')
      w.box([m,y+1.18,n],[l,.13,.53],w.edge,a,'paint')
      w.group=high
      w.box([m,y+5.12,n],[l,7.91,.43],ivory,a,'paint')
      walls.push((p,q)=>Math.abs((p-m)*cos(a)-(q-n)*sin(a))<l/2+.12&&Math.abs((q-n)*cos(a)+(p-m)*sin(a))<.36)
    }
    w.box([(x+u)/2,y+6.3,(z+d)/2],[2.44,5.57,.44],ivory,a,'paint')
    w.group=base
    for(const s of [-1,1]) w.lamp([(x+u)/2+s*1.43*cos(a),y+1.24,(z+d)/2-s*1.43*sin(a)],1.08)
  }
}
function tower(w:Mason,above:boolean){
  w.hall(circle(0,0,h,32),h)
  for(let i=0;i<7;i++){
    const a=(i>3?i+1:i)*tau/8,x=12.8*sin(a),z=12.8*cos(a)
    w.hall(circle(x,z,3.37,16),h)
    w.link([[x,z],[x*.59,z*.59]],2.54,h)
    if(above){
      w.mark('P48'+'abcdefg'[i],x,z,10)
      if(i!==3&&i!==6){
        w.piece('log',[x,h+.64,z],[.57,1.21,.57],w.pick([ivory,ink,teal]))
        w.box([x,h+1.41,z],[.86,.61,.74],[0x3b74e4,ivory,berry,0,teal,ink][i],0,'paint')
        w.piece('leaf',[x,h+1.91,z],[.23,.36,.23],0xffd154,undefined,'light')
      }
    }
  }
  for(const [i,[x,z]] of stairs.entries()){
    w.hall(circle(x,z,4.58),h)
    w.mark('P14'+'abcdefgh'[i+Number(above)*4],x,z,14)
    if(!above) w.spiral(x,z,1.14,0,h,2)
    else w.piece('ring',[x,h+.16,z],[1.9,1.46,1.9],brass)
  }
  w.doors.push([0,-9.14])
}
function lowerPlan(w:Mason){
  w.level('1F',0,shot([0,146,1],[0,0,-20]),shot([0,1.65,20],[11,1.5,20]))
  tower(w,false)
  for(const [x,z,a,b] of [
    [-29,12.4,9.64,9.1],[0,19.8,17.22,1.66],[29.1,12.4,9.4,9.1],[29.5,-4.6,9.2,10.2],
    [30.52,-27.43,7.71,15.24],[41.4,-27.43,3.24,9.14],[30.52,-54.86,7.71,9.14],
    [15.2,-37.96,7.91,4.72],[0,-41.15,7.69,10.89],[0,-57.91,7.69,6.3],
    [-15.22,-55,7.78,9.12],[13.68,-55,6.28,9.12],[-32,-51.8,9.28,12.35],
    [-30.48,-36.54,7.76,3.2],[-30.48,-22.86,7.76,10.82],[-13.72,-37.96,6.28,4.72],
    [-22.86,-4.57,3.21,7.81],
  ]) w.hall(rect(x,z,a,b),x===30.52&&z===-27.43?2*h:h,x===41.4)
  w.hall(circle(0,-62.48,7.64),h)
  w.hall(circle(-35,0,h),2*h)
  w.hall(circle(35,0,h),1,true)
  for(const s of [-1,1]){
    w.link([[s*21.34,-45],[s*21.34,-10]],3.1,h)
    w.link([[s*29,-44.2],[s*6,-44.2]],3.17,h)
    w.link([[s*21.34,-32],[s*5,-32]],3.18,h)
    w.link([[s*21.34,19.8],[s*30,19.8]],3.17,h)
  }
  w.doors.push([0,21.43],[0,-30.5],[-41,-52],[-41,-54],[38.3,-27],[33.6,21.34],[-25.8,-4])
  w.build()
  divide(w,[[-23,-64,-23,-40],[-7.62,-64,-7.62,-44],[7.62,-64,7.62,-44],[-7.62,-52,7.62,-52],
    [-38,-40,-23,-40],[-38,-33.5,-23,-33.5],[-38,-12,-23,-12],[23,-43,38,-43],[23,-12,38,-12],
    [-7.62,-43,-7.62,-33],[7.62,-43,7.62,-33],[20,3,38,3],[-25,3,-20,3]])
  for(const [code,x,z,r] of [
    ['11',-30,13,24],['12',0,20,32],['13',0,-19,56],['15',29,13,23],['16',24,-6,18],['17',35,0,24],
    ['18',30,-27,40],['19',42,-27,26],['20',30,-55,25],['21',17,-38,14],['22',0,-41,26],['23',0,-62,23],
    ['24a',-15,-56,22],['24b',14,-56,22],['25',-32,-52,28],['26',-30,-36,17],['27',-14,-38,14],
    ['28',-30,-23,25],['29',-23,-4,18],['30',-35,0,36],['31',0,0,33],
  ] as const) w.mark('P'+code,x,z,r)
  const bridges=w.layer()
  w.through.push({group:bridges,level:2,also:3})
  for(const s of [-1,1]) for(const d of [-1,1]){
    const x=s*20,z=d>0?19:-19
    for(let j=0;j<47;j++){
      const t=j/46,b=t*h
      w.box([x*(1-t)+s*10*t,b-.19,z*(1-t)+d*10*t],[1.82,.39,.38],ivory,-s*d*.84,'paint')
      if(!(j%6)) w.lamp([x*(1-t)+s*10*t+.72,b,z*(1-t)+d*10*t-.65],1.23)
    }
    w.beam([x,-.61,z],[s*10,h-.61,d*10],.89,brass)
  }
  w.group=w.deck.interior
  lower(w)
  w.group=w.deck.base
}
function upperPlan(w:Mason){
  w.level('2F',h,shot([0,158,1],[0,h,-20]),shot([0,1.65,-57],[0,2,-34]))
  tower(w,true)
  for(const [x,z,a,b] of [
    [24.42,-27.43,1.6,15.24],[22,-53.34,16.62,10.77],[15.23,-39.6,7.81,6.24],
    [21.92,-3.04,2.28,6.14],[29,7.66,9.41,4.71],[30.48,16.8,7.77,4.64],
    [-30.54,12.13,7.7,9.27],[-22.1,0,3.14,3.06],[-34.29,-12,3.89,6.4],
    [-23.61,-10.68,3.91,7.73],[-34.29,-25.92,3.89,7.75],[-23.61,-24.3,3.91,6.17],
    [-34.3,-41,3.87,7.69],[-34.3,-57.88,3.87,6.21],[-19,-57.88,11.61,6.21],
    [-17.5,-41,9.98,7.74],[0,-50.33,7.71,13.92],[0,-33.52,7.68,3.12],
  ]) w.hall(rect(x,z,a,b),x===24.42?1:h,x===24.42)
  w.hall(circle(0,-62.48,7.64),h)
  w.link([[-21.34,0],[-21.34,19.81],[21.34,19.81],[21.34,-31.8],[12.2,-31.8]],3.06,h)
  w.link([[-29,-8],[-29,-50.3],[-5,-50.3]],3.16,h)
  w.link([[-29,-32],[-11,-32]],3.13,h)
  w.build()
  divide(w,[[-30.5,-64,-30.5,-7],[-27.43,-49,-27.43,-4],[-7.62,-64,-7.62,-36],[7.62,-64,7.62,-36],
    [-38,-51.8,-7.6,-51.8],[-38,-48.7,-7.6,-48.7],[-38,-33.5,-30.5,-33.5],[-38,-18,-30.5,-18],
    [-27.4,-18,-20,-18],[-7.62,-36.5,7.62,-36.5],[23,12,38,12],[20,3,25,3]])
  for(const [code,x,z,r] of [
    ['32',24,-27,20],['33',24,-55,33],['34',22,-4,16],['35',0,20,33],['36',30,8,20],['37',31,17,18],
    ['38',-31,12,22],['39',-22,0,13],['40a',-34,-12,17],['40b',-24,-11,18],['40c',-34,-26,18],
    ['40d',-24,-24,16],['40e',-34,-41,18],['41',-29,-48,12],['42',-34,-58,16],['43',-19,-58,21],
    ['44',-18,-41,20],['45',0,-54,42],['46',0,-33,15],['47',0,0,23],
  ] as const) w.mark('P'+code,x,z,r)
  w.group=w.deck.interior
  upper(w)
  w.group=w.deck.base
}
function exterior(w:Mason){
  w.group=w.roof
  for(const s of [-1,1]){
    for(let j=0;j<21;j++){
      const z=-63+j*3.1
      w.box([s*38.23,18.66,z],[.63,.91,3.16],ivory,0,'paint')
      w.box([s*38.23,19.24,z],[.89,.23,3.18],brass,0,'paint')
      w.piece('leaf',[s*38.23,19.87,z],[.39,1.18,.39],ivory)
    }
    for(let j=0;j<8;j++){
      const x=s*(2.41+j*4.66)
      w.box([x,18.53,-64],[4.7,.94,.71],ivory,0,'paint')
      w.piece('leaf',[x,19.32,-64],[.41,1.48,.41],brass)
    }
  }
  for(const [x,z,y,r,b] of [[0,0,4*h,10.54,29],[-35,0,2*h,10.43,19],[35,0,11*h/3,10.3,18],[0,-62.48,2*h,9,22],
    [-30,-55,2*h,9,15],[30,-55,2*h,9,15],...stairs.map(([x,z])=>[x,z,2*h,5.41,14])]){
    w.spire(x,z,y,r,b,x*.046,tiles)
    for(let i=0;i<16;i++){
      const a=i*tau/16
      w.piece('leaf',at(x,z,a,r*.9,y+.78),[.38,2.17,.44],brass)
    }
  }
  for(let i=0;i<7;i++){
    const a=(i>3?i+1:i)*tau/8
    w.spire(12.8*sin(a),12.8*cos(a),2*h,4.12,15+cos(i*5)*3,sin(a)*1.17,tiles)
  }
  for(const s of [-1,1]) for(let j=0;j<6;j++){
    const x=s*(38-j*3.68),z=21.31
    w.piece('disk',[x,17.33,z],[1.26,4.1,1.26],ivory)
    w.spire(x,z,19.31,1.71,5+sin(j*2)*1.7,0,tiles)
  }
  for(let j=0;j<15;j++){
    const x=j*2.18-15.26
    if(!x) continue
    w.piece('disk',[x,9.01,21.61],[.38,18.31,.38],ivory)
    for(const y of [1,8.74,10,17.61]) w.piece('disk',[x,y,21.61],[.52,.34,.52],brass)
    w.piece('leaf',[x,19.1,21.61],[.61,2.31,.65],ivory)
  }
  w.group=w.scenery
  for(let i=0;i<72;i++){
    const a=i*tau/72,x=39*sin(a),z=53*cos(a)-15
    const p:Point=[x,-16,z]
    p[1]=z>12?-25:-22
    w.piece('stone',p,[9+w.rng()*6,15+w.rng()*4,10+w.rng()*5],w.pick([0x776588,0x93859d,0x7a7594]))
  }
  w.box([0,-4,23],[65,7.1,13],ivory,0,'paint')
  for(let i=0;i<19;i++){
    const x=(i-9)*3.44
    w.box([x,-3.36,29.66],[.83,6.91,.72],ivory,0,'paint')
    w.box([x,-.39,29.76],[1.27,.41,.96],brass)
    w.lamp([x,.04,29.71],1.61)
    if(Math.abs(x)>4) vine(w,Array.from({length:10},(_,j)=>[x+sin(j*.7)*.59,-j*.67,30.15]),.38)
  }
  for(const s of [-1,1]){
    w.box([s*8.21,.12,24],[11,.18,4],0xa54560,0,'paint')
    for(let i=0;i<9;i++) w.piece('leaf',[s*(3.7+i*1.15),.26,24],[.42,.06,.91],brass)
    vine(w,Array.from({length:24},(_,j)=>[s*(3.1+sin(j*.69)*.82),.74*j,22.7]),.51)
    w.piece('disk',[s*2.31,5.04,22.61],[.37,10,.37],brass)
    w.piece('leaf',[s*2.3,10.57,22.61],[.58,1.54,.55],brass)
  }
  for(let j=0;j<17;j++){
    const a=Math.PI*j/16
    w.piece('stone',[2.31*cos(a),8.51+2.31*sin(a),22.61],[.41,.51,.43],brass)
  }
  w.piece('ring',[0,13.34,22.5],[2.15,2.25,2.15],brass,[1.57,0,0])
  for(let j=0;j<12;j++) w.piece('leaf',[sin(j*.524),13.34+cos(j*.524),22.5],[.22,.96,.27],0xf48a80,[0,0,-j*.524],'light')
  const sideEdges=[23.5,30,34,40.5],backEdges=[39.5,49,57,66.5]
  for(let j=0;j<3;j++){
    for(const s of [-1,1]){
      const x=s*(sideEdges[j]+sideEdges[j+1])/2
      w.box([x,-4,-21],[sideEdges[j+1]-sideEdges[j],7.8,84],w.pick(w.colors),0,'paint')
    }
    w.box([0,-4,-(backEdges[j]+backEdges[j+1])/2],[63,7.82,backEdges[j+1]-backEdges[j]],w.pick(w.colors),0,'paint')
  }
  for(let j=0;j<6;j++) vine(w,Array.from({length:29},(_,i)=>at(35,0,j*tau/6+i*.19,2.26+2.36*cos(i*.23),i*.91-.62)),1.42)
  for(const s of [-1,1]) for(let i=0;i<7;i++) vine(w,Array.from({length:24},(_,j)=>[s*(39+2*sin(j*.42+i)),j*1.34-14,-53+i*11+3*cos(j*.51)]),.86)
}
function atmosphere(scene:T.Scene,w:Mason){
  const fog=scene.fog=new T.FogExp2(0xffc9bd,.0023)
  const sun=new T.DirectionalLight(0xffdfa5,2.05)
  sun.position.set(-75,116,69)
  sun.castShadow=true
  sun.shadow.mapSize.set(2048,2048)
  sun.shadow.normalBias=.052
  sun.shadow.bias=-.00021
  Object.assign(sun.shadow.camera,{left:-94,right:94,top:94,bottom:-94,near:.2,far:346})
  sun.shadow.camera.updateProjectionMatrix()
  const sky=new T.HemisphereLight(0xfff6ed,0xc195c8,1.73)
  const rim=new T.DirectionalLight(0xff96b7,1.52)
  rim.position.set(14,23,-38)
  const dome=new T.Mesh(new T.SphereGeometry(487,32,16),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 p;${cloud}
    void main(){vec3 d=normalize(p);vec2 q=d.xz/(.42+abs(d.y));
      float f=silk(q*3.),n=silk(q*6.+f);
      vec3 c=mix(vec3(.49,.36,.74),vec3(1.,.63,.49),exp(-abs(d.y)*5.));
      gl_FragColor=vec4(mix(c,vec3(1.,.9,.9),smoothstep(.21,.89,n)*.8),1.);}`,
  }))
  scene.add(dome,sun,sky,rim)
  for(const b of [-9,-16,-24]){
    const bank=new T.Mesh(new T.PlaneGeometry(390,390).rotateX(-Math.PI/2),new T.ShaderMaterial({
      side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{clock:w.clock},
      vertexShader:`varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 p;uniform float clock;${cloud}
      void main(){float n=silk(p*.038+clock*.009),f=silk(p*.075-n+clock*.006),r=length(p);
        float alpha=smoothstep(.16,.72,n*.65+f*.35)*(1.-smoothstep(92.,188.,r));
        gl_FragColor=vec4(mix(vec3(.74,.61,.89),vec3(1.,.92,.88),n),alpha*.88);}`,
    }))
    bank.position.set(b+12,b,8)
    w.scenery.add(bank)
  }
  const vortex=new T.Mesh(new T.PlaneGeometry(42,52).rotateX(-Math.PI/2),new T.ShaderMaterial({
    uniforms:{clock:w.clock},side:T.DoubleSide,transparent:true,depthWrite:false,
    vertexShader:`varying vec2 p;void main(){p=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float clock;varying vec2 p;${cloud}
      void main(){float r=length(p*vec2(1.06,1.02)),a=clock*.36+r*12.;
      float n=silk(mat2(cos(a),sin(a),-sin(a),cos(a))*p*8.+2.);
      float edge=1.-smoothstep(.41,.5,max(abs(p.x),abs(p.y)));
      vec3 col=mix(vec3(.068,.062,.21),vec3(.54,.68,.98),smoothstep(.18,.84,n));
      gl_FragColor=vec4(col,edge);}`,
  }))
  vortex.position.set(0,-6,-6)
  scene.add(vortex)
  const dust=new T.BufferGeometry(),points:number[]=[]
  for(let i=0;i<3800;i++) points.push((w.rng()-.5)*135,w.rng()**2*59-6,w.rng()*173-81)
  dust.setAttribute('position',new T.Float32BufferAttribute(points,3))
  w.scenery.add(new T.Points(dust,new T.PointsMaterial({color:0xffeca2,size:.139,transparent:true,opacity:.87})))
  return (camera:T.Camera,cut:number,density:number)=>{
    dome.position.copy(camera.position)
    fog.density=density*Math.min(1,132/Math.max(1,camera.position.length()))*(cut?.36:1)
    vortex.visible=!cut||cut===2||cut===3
  }
}
export function create(renderer:T.WebGLRenderer){
  const scene=new T.Scene(),w=new Mason(new T.Group())
  w.home=shot([87,85,169],[0,8,4])
  w.extent=103;w.fog=.0025
  w.colors=[0xeedbc5,0xe8ced1,0xdcd3e1,0xf1e1d7]
  w.edge=0x96738b;w.trim=brass;w.glass=0xffb348;w.lancets=true
  w.paving=[0xd3c1bc,0xd9c7c9,0xe2d4c7]
  garden(w);lowerPlan(w);upperPlan(w);crown(w);exterior(w)
  return display(renderer,'palace',w,scene,atmosphere(scene,w))
}
