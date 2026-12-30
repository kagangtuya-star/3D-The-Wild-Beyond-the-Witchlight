import * as T from 'three'

// Grade the resolved screen, including custom skies, after the scene's tone mapping.
export function dreamPass(renderer:T.WebGLRenderer){
  const scene=new T.Scene(),camera=new T.Camera()
  const frame={value:null as T.FramebufferTexture|null}
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{frame},depthTest:false,depthWrite:false,toneMapped:false,
    vertexShader:`varying vec2 coord;
      void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`uniform sampler2D frame;
      varying vec2 coord;
      vec3 grade(vec3 x){
        vec3 c=mix(vec3(.069,.037,.156),vec3(.212,.167,.275),min(x/.18,1.));
        c=mix(c,vec3(.522,.472,.558),clamp((x-.18)/.29,0.,1.));
        c=mix(c,vec3(.833,.777,.782),clamp((x-.47)/.28,0.,1.));
        c=mix(c,vec3(.997,.971,.943),clamp((x-.75)/.25,0.,1.));
        return vec3(dot(c,vec3(1.02,-.066,.046)),dot(c,vec3(.016,1.006,-.022)),
          dot(c,vec3(-.055,.105,.95)));
      }
      void main(){
        vec3 c=grade(texture2D(frame,coord).rgb);
        vec2 d=vec2(3.)/vec2(textureSize(frame,0));
        vec3 glow=texture2D(frame,coord+d).rgb+texture2D(frame,coord-d).rgb
          +texture2D(frame,coord+vec2(d.x,-d.y)).rgb+texture2D(frame,coord+vec2(-d.x,d.y)).rgb;
        c+=.09*(1.-c)*smoothstep(vec3(.37,.44,.39),vec3(1.),glow*.25);
        gl_FragColor=vec4(c,1.);
      }`,
  }))
  quad.frustumCulled=false
  scene.add(quad)
  return {
    draw(){
      const {width,height}=renderer.domElement
      if(!frame.value||frame.value.image.width!==width||frame.value.image.height!==height){
        frame.value?.dispose()
        frame.value=new T.FramebufferTexture(width,height)
      }
      renderer.copyFramebufferToTexture(frame.value)
      const reset=renderer.info.autoReset
      renderer.info.autoReset=false
      try{renderer.render(scene,camera)}finally{renderer.info.autoReset=reset}
    },
    dispose(){
      frame.value?.dispose()
      quad.geometry.dispose()
      quad.material.dispose()
    },
  }
}
