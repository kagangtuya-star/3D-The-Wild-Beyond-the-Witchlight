export function setup({preview,safe}){
  const {renderer,rig,stages,load,filmFrame}=window.sandbox
  const $=s=>document.querySelector(s)
  const q=$('#quality')
  q.selectedIndex=3
  q.dispatchEvent(new Event('change'))
  renderer.setPixelRatio(1.25)
  const canvas=document.createElement('canvas')
  const w=canvas.width=innerWidth,h=canvas.height=innerHeight
  const c=canvas.getContext('2d',{alpha:false})
  const small=document.createElement('canvas')
  small.width=32;small.height=18
  const check=small.getContext('2d',{willReadFrequently:true})
  const shade=c.createRadialGradient(960,510,250,960,510,1190)
  shade.addColorStop(0,'#190e2700');shade.addColorStop(1,'#180b324a')
  const ease=t=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,t)))
  function text(str,x,y,size,italic=false,center=true){
    c.save()
    c.textAlign=center?'center':'left'
    c.font=`${italic?'italic ':''}${size}px Georgia, "Times New Roman", "SimSun", serif`
    c.shadowColor='#140620';c.shadowBlur=10;c.shadowOffsetY=3
    const gold=c.createLinearGradient(0,y-size,0,y+4)
    gold.addColorStop(0,'#fff9e0');gold.addColorStop(.57,'#ffedba');gold.addColorStop(1,'#e9b465')
    c.fillStyle=gold
    c.fillText(str,x,y)
    c.restore()
  }
  function star(x,y,r){
    c.beginPath()
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,d=i%2?r*.24:r
      c.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d*1.52)
    }
    c.fillStyle='#ffe4a4';c.fill()
  }
  let current=safe?'carnival':'prismeer',gm=false
  window.capture=async f=>{
    const {n,id,eye,look,fov,actions,player,fog,t}=f,s=n/60
    if((safe||player||n<2400)&&id!=='carnival') throw Error('Spoiler at '+n)
    if(id!==current){await load(id);current=id}
    if(safe&&(!$('#carnival')||stages.current.title!=='巫光嘉年华')) throw Error('Wrong stage')
    for(const a of actions){
      if(typeof a==='number') stages.current.setFloor(a)
      else if(a==='grid') $('[title="五尺网格"]').click()
      else if(a==='iso') rig.view('iso',{eye, target:look})
      else if(a==='orbit') rig.view('orbit')
      else if(a==='gm'){gm=!gm;$('#gm').click()}
      else $(`[title="${a}"]`).click()
    }
    if(id==='bavlorna'&&s<54.5){
      const tide=$('#tide')
      tide.value=String(.8*ease(t)-.4)
      tide.dispatchEvent(new Event('input',{bubbles:true}))
    }
    $('#weather').selectedIndex=id==='motherhorn'?2:0
    const cam=rig.camera
    cam.position.fromArray(eye)
    cam.lookAt(rig.controls.target.fromArray(look))
    if(cam.isPerspectiveCamera) cam.fov=fov
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
    filmFrame(n*1000/60,fog,gm)
    const gl=renderer.getContext()
    if(gl.isContextLost()||gl.getError()) throw Error('WebGL '+n)
    check.drawImage(renderer.domElement,0,0,32,18)
    const data=check.getImageData(0,0,32,18).data
    if(!data.some((v,i)=>i%4!==3&&v>42)) throw Error('Black '+n)
    c.drawImage(renderer.domElement,0,0,w,h)
    c.save()
    c.globalCompositeOperation='screen';c.globalAlpha=.068;c.filter=`blur(${w/180}px)`
    c.drawImage(renderer.domElement,0,0,w,h)
    c.restore()
    c.save();c.scale(w/1920,h/1080)
    c.fillStyle=shade;c.fillRect(0,0,1920,1080)
    if(gm){
      c.save()
      c.globalAlpha=ease((78.55-s)*4)
      for(const el of document.querySelectorAll('#cottage>span:not([hidden])')){
        const x=parseFloat(el.style.left)*19.2,y=parseFloat(el.style.top)*10.8
        c.fillStyle='#291532ce';c.beginPath();c.arc(x,y,22,0,Math.PI*2);c.fill()
        text(el.textContent,x,y+7,20)
      }
      c.restore()
    }
    if(id==='chasm'){
      if(n===4560) $('[title="平面测距"]').click()
      const line=$('#distance')
      if(!line.hidden){
        c.save();c.translate(parseFloat(line.style.left)*19.2,parseFloat(line.style.top)*10.8)
        const length=parseFloat(line.style.width)*1920/w
        c.rotate(parseFloat(line.style.transform.slice(7)))
        c.fillStyle='#ffdfa3';c.fillRect(0,0,length,3)
        star(0,0,8);star(length,0,8);text(line.textContent,length/2,-16,29)
        c.restore()
      }
    }
    for(const [a,b,label] of [[6,10,'巫光嘉年华 · Witchlight Carnival'],[40.5,45,'棱境 · Prismeer'],
      [47.3,50.8,'此境 · Hither'],[56.3,59,'彼境 · Thither'],[65.3,68.6,'他境 · Yon'],
      [73,78.8,'91 个入口  ·  80 张社区立体沙盘  ·  开箱即用跑团工具'],[79.4,82,'心愿宫 · Palace of Heart’s Desire']]){
      if(s<a||s>=b) continue
      c.save();c.globalAlpha=ease((s-a)*3)*ease((b-s)*3)
      const g=c.createLinearGradient(0,820,0,1080)
      g.addColorStop(0,'#16092300');g.addColorStop(1,'#160923b5')
      c.fillStyle=g;c.fillRect(0,820,1920,260)
      star(94,977,11);text(label,123,990,38,false,false);c.restore()
    }
    const warning=!player&&s>=36&&s<40,closing=player?s>=35:s>=86
    if(warning||closing||s<5){
      const alpha=warning?ease((s-36)*5)*ease((39.93-s)*4):closing?ease((s-(player?35:86))*1.1):ease(s*1.4)*ease(5-s)
      c.globalAlpha=alpha
      c.fillStyle=warning?'#110b27c8':closing?'#140c2a99':'#160d283d';c.fillRect(0,0,1920,1080)
      if(warning){
        text('前方进入棱境全境 · 含后续章节剧透',960,495,67)
        text('玩家请在此止步 ｜ 城主（DM）请穿过镜门',960,588,39)
        const x=660+600*Math.min(1,Math.max(0,(s-36.65)/3))
        c.fillStyle='#ffdf9160';c.fillRect(660,682,600,2)
        c.fillStyle='#ffe9a9';c.fillRect(660,681,x-660,3);star(x,682,13)
      }else{
        text('WitchlightAstra',960,494,109,true)
        c.fillStyle='#ffdc91';c.fillRect(718,543,213,1);c.fillRect(989,543,213,1);star(960,543,12)
        text(closing?(player?'巫光嘉年华 · 今夜，凭票入梦':'巫光之外的荒野 3D 交互式立体沙盘'):'巫光之外的荒野 · 3D 立体沙盘',960,631,49)
        if(closing) text(player?'巫光之外的荒野 · 玩家无剧透版':'纯静态 Web 实机渲染 ｜ 91 处三维场景 ｜ 桌面与移动端即开即用',960,714,32)
      }
    }
    c.restore()
    if(preview) return canvas.toDataURL('image/jpeg',.94).split(',')[1]
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.98))
    const result=await fetch('/frame/'+n,{method:'POST',body:blob})
    if(!result.ok||await result.text()!==String(n)) throw Error('Frame transfer '+n)
  }
}
