import {createServer} from 'node:http'
import {createRequire} from 'node:module'
import {readFileSync,writeFileSync} from 'node:fs'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {setup} from './camera.mjs'

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const out='artifacts/trailer',work=out+'/work'
const rails=JSON.parse(readFileSync(work+'/rails.json'))
const preview=!process.argv.includes('--final')
const errors=[]
let safe=true,encoder,previous,expected,number=0
const server=createServer(async(req,res)=>{
  try{
    if(req.method==='POST'){
      assert.equal(req.url,`/frame/${expected}`)
      const chunks=[]
      for await(const chunk of req) chunks.push(chunk)
      const jpeg=Buffer.concat(chunks)
      assert(jpeg.length>10000&&!previous?.equals(jpeg),`Frozen frame ${expected}`)
      previous=jpeg
      if(!encoder.stdin.write(jpeg)) await once(encoder.stdin,'drain')
      res.end(String(expected++))
      return
    }
    const path=new URL(req.url,'http://localhost').pathname
    assert(/^\/(assets\/[\w.-]+\.(js|css))?$/.test(path))
    res.setHeader('Content-Type',path==='/'?'text/html; charset=utf-8':path.endsWith('.css')?'text/css':'text/javascript')
    res.end(readFileSync((safe?work+'/player':'dist')+(path==='/'?'/index.html':path)))
  }catch(e){errors.push(String(e));res.writeHead(500).end()}
})
server.listen(0,'127.0.0.1')
await once(server,'listening')
let browser
try{
  for(const software of [false,true]){
    browser=await chromium.launch({channel:process.platform==='win32'?'chrome':undefined,
      args:software?['--use-angle=swiftshader','--enable-unsafe-swiftshader']:['--enable-gpu']})
    const probe=await browser.newPage()
    const gpu=await probe.evaluate(()=>{
      const gl=document.createElement('canvas').getContext('webgl2')
      if(!gl) return ''
      gl.clearColor(1,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT)
      const p=new Uint8Array(4)
      gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,p)
      return p[0]===255?gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL):''
    })
    await probe.close()
    console.log(gpu)
    if(gpu&&(software||!/swiftshader|llvmpipe/i.test(gpu))) break
    await browser.close()
    assert(!software)
  }
  const names=process.argv.slice(2).filter(a=>!a.startsWith('--'))
  for(const part of names.length?names:Object.keys(rails)){
    safe=part!=='world'
    const page=await browser.newPage({viewport:preview?{width:800,height:450}:{width:1920,height:1080}})
    page.on('pageerror',e=>errors.push(String(e)))
    page.on('console',m=>{if(m.type()==='error') errors.push(m.text())})
    page.on('response',r=>{if(r.status()>=400) errors.push(r.url())})
    page.on('requestfailed',r=>errors.push(`${r.url()} ${r.failure()?.errorText}`))
    await page.goto(`http://127.0.0.1:${server.address().port}/?check&step#${safe?'carnival':'prismeer'}`)
    await page.waitForFunction(()=>window.sandbox)
    await page.evaluate(setup,{preview,safe})
    if(['mirror','endings'].includes(part)) await page.evaluate(()=>{
      document.querySelector('[title="夜景"]').click()
      document.querySelector('[title="五尺网格"]').click()
    })
    const frames=rails[part]
    expected=frames[0].n
    if(!preview){
      encoder=spawn('ffmpeg',['-hide_banner','-v','error','-y','-f','image2pipe','-framerate','60','-vcodec','mjpeg','-i','-',
        '-an','-c:v','libx264','-profile:v','high','-preset','fast','-crf','16','-pix_fmt','yuv420p',`${work}/${part}.mp4`],
        {stdio:['pipe','ignore','inherit']})
    }
    for(const f of frames){
      const {n,start,end,actions}=f
      assert((!safe&&n>=2400)||f.id==='carnival')
      if(preview&&!actions.length&&![start*60,(start+end)*30,end*60-1,125,210,245,270,430,495,570,600,655,680,750,818,1079,2010,2390,3599,4259].includes(n)) continue
      const jpeg=await page.evaluate(f=>window.capture(f),f)
      if(n===4560){
        const {width,height}=page.viewportSize()
        for(const x of [.33,.67]) await page.mouse.click(width*x,height*.5)
      }
      assert.deepEqual(errors,[])
      if(preview){
        writeFileSync(`${work}/preview-${String(number++).padStart(3,'0')}.jpg`,Buffer.from(jpeg,'base64'))
        console.log(number,part,n,f.id)
      }else if((n+1)%300===0) console.log(new Date().toISOString(),part,n+1)
    }
    if(!preview){
      assert.equal(expected,frames.at(-1).n+1)
      encoder.stdin.end()
      assert.equal((await once(encoder,'close'))[0],0)
    }
    await page.close()
    assert.deepEqual(errors,[])
  }
  if(preview) execFileSync('ffmpeg',['-v','error','-y','-i',`${work}/preview-%03d.jpg`,'-vf',
    `trim=end_frame=${number},scale=224:126,tile=10x11:padding=2`,'-q:v','3',`${out}/preview-sheet-%02d.jpg`])
  console.log('OK',errors)
}finally{
  encoder?.stdin.end()
  await browser?.close()
  server.close()
}
