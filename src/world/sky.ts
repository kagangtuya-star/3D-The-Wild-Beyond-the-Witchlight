import * as T from 'three'
import { random } from '../scene'
import type { regions } from './terrain'

export const cloud=`
float hash(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 v){
  vec2 a=floor(v), f=fract(v); f=f*f*(3.-2.*f);
  return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);
}
float silk(vec2 p){
  float f=.0, s=.54;
  for(int i=0;i<5;i++){
    f+=s*noise(p);
    p=mat2(1.71,.99,-.99,1.71)*p+vec2(1.,8.);
    s*=.48;
  }
  return f;
}`
export function sky(scene:T.Scene,clock:{value:number},region?:typeof regions[keyof typeof regions]){
  const vertexShader=`varying vec3 p;void main(){
    p=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`
  const uniforms={clock}
  const background=new T.Mesh(new T.SphereGeometry(300,32,16),new T.ShaderMaterial({
    uniforms,vertexShader,depthWrite:false,side:T.BackSide,
    fragmentShader:`varying vec3 p;uniform float clock;${cloud}
    void main(){
      vec3 d=normalize(p-cameraPosition);
      vec2 uv=d.xz/(.58+abs(d.y))+.34*d.y;
      float f=silk(uv*3.+clock*.009);
      vec3 c=mix(vec3(.127,.154,.323),vec3(.369,.298,.518),f);
      c=mix(c,vec3(.94,.651,.604),smoothstep(-.52,.05,d.y)*.81);
      c+=.18*smoothstep(.48,.86,silk(uv*5.+f))*(1.-smoothstep(-.35,-.08,d.y));
      gl_FragColor=vec4(c,1.);
    }`,
  }))
  scene.add(background)
  const [cx,cz,rx,rz,tilt]=region??[]
  for(const level of [-1.62,.53,1.18]){
    const mist=new T.Mesh(new T.PlaneGeometry(90,84).rotateX(-Math.PI/2),new T.ShaderMaterial({
      uniforms,vertexShader,transparent:true,depthWrite:false,side:T.DoubleSide,
      fragmentShader:`varying vec3 p;uniform float clock;${cloud}
      void main(){
        vec2 q=p.xz;
        float n=silk(q*.271+clock*.024+p.y*2.);
        float f=silk(q*.591+n*1.3-clock*.035);
        float d=length((q+vec2(0.,-1.))*vec2(.78,1.));
        float edges=1.-smoothstep(17.,27.,d+7.*(f-.51));
        float r=min(min(abs(length(vec2((q.x-15.-.24*(q.y+.6))*1.57,q.y+.6))-14.6),
          abs(length(vec2((q.x+15.+.25*(q.y+1.))*1.73,q.y+1.))-14.4)),
          abs(length(vec2((q.x+1.)*1.08,q.y-9.3))-10.1));
        ${region?`vec2 local=q-vec2(${cx},${cz});
          local.x-=${tilt}*local.y;
          float radius=length(local/vec2(${rx},${rz}));
          edges=1.-smoothstep(1.1,1.75,radius+.32*(f-.51));
          r=abs(radius-1.)*12.;`:''}
        float bank=1.-smoothstep(.1,3.7,r+3.*(n-.5));
        float foam=smoothstep(.2,.71,n*.58+f*.42);
        vec3 color=mix(vec3(.49,.59,.83),vec3(1.,.94,.949),foam);
        float alpha=p.y<0.?edges*.96:bank*foam*.47;
        gl_FragColor=vec4(color,alpha);
      }`,
    }))
    mist.position.y=level
    mist.renderOrder=level+3
    scene.add(mist)
  }
  const rng=random(930), positions=[]
  for(let i=0;i<1700;i++) positions.push((rng()-.5)*102,rng()**3*12-2,(rng()-.5)*75)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  const stars=new T.Points(geo,new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`uniform float clock;varying float k;
      void main(){
        k=.53+.47*sin(clock*1.82+position.x*20.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_PointSize=2.+k*6.;
      }`,
    fragmentShader:`varying float k;void main(){
      vec2 r=abs(gl_PointCoord-.5);
      gl_FragColor=vec4(1.,.91,.63,k*(1.-smoothstep(.0,.32,length(r)+min(r.x,r.y)*3.)));
    }`,
  }))
  stars.renderOrder=6
  scene.add(stars)
}

export function mirror(clock:{value:number}){
  const portal=new T.Mesh(new T.CircleGeometry(1,48),new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{clock},
    vertexShader:`varying vec2 q;void main(){
      q=position.xy;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader:`varying vec2 q;uniform float clock;${cloud}
      void main(){
        float r=length(q);
        float a=clock*.32+r*3.;
        vec2 u=mat2(cos(a),-sin(a),sin(a),cos(a))*q;
        float s=silk(u*3.4+vec2(0.,clock*.173));
        vec3 c=mix(vec3(.37,.094,.49),vec3(.98,.44,.62),s);
        c+=vec3(.71,.64,.64)*smoothstep(.43,.85,s+.42*r*r);
        c+=.42*pow(1.-r,3.);
        gl_FragColor=vec4(c,1.);
      }`,
  }))
  portal.scale.set(.99,1.48,1)
  portal.rotation.x=-.24
  return portal
}

export function veil(){
  const opacity={value:0},film={value:0}
  const scene=new T.Scene(),camera=new T.Camera()
  const sheet=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{opacity,film},transparent:true,depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`uniform float opacity,film;varying vec2 coord;${cloud}
      void main(){
        vec2 q=coord-.5;
        vec3 c=vec3(0.);float a=0.;
        if(opacity>0.){
          float f=silk(q*(7.-opacity*4.)+opacity*1.2);
          float n=silk(q*7.+f*2.);
          a=smoothstep(.14,1.22,opacity*1.95+length(q)*.62+n*.56-.59);
          c=mix(vec3(.53,.68,.85),vec3(1.,.963,.878),n*.67+f*.53);
        }
        if(film>0.){
          vec2 p=q*vec2(19.,11.)+vec2(sin(film*.37)*.33,-film*.32);
          float seed=hash(floor(p));
          vec2 star=abs(fract(p)-.25-vec2(seed,hash(floor(p)+31.))*.5);
          float blink=pow(.5+.5*sin(seed*93.+film*2.1),3.);
          float glow=(1.-smoothstep(.0,.11,length(star)+min(star.x,star.y)*5.))+.23*(1.-smoothstep(.0,.17,length(star)));
          float k=min(1.,glow*blink)*smoothstep(.06,.46,length(q));
          c=mix(c,vec3(1.,.92,.63),k/max(.001,a+k));a=max(k,a);
        }
        gl_FragColor=vec4(c,a);
      }`,
  }))
  sheet.frustumCulled=false
  scene.add(sheet)
  return {
    draw(renderer:T.WebGLRenderer,fraction:number,seconds=0){
      opacity.value=fraction
      film.value=seconds
      const {autoClear}=renderer,reset=renderer.info.autoReset
      renderer.autoClear=renderer.info.autoReset=false
      try{renderer.render(scene,camera)}finally{
        renderer.autoClear=autoClear
        renderer.info.autoReset=reset
      }
    },
    dispose(){sheet.geometry.dispose();sheet.material.dispose()},
  }
}
