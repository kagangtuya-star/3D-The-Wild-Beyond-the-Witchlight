import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { preview } from 'vite'
import { checkCottage } from './check-cottage.mjs'
import { checkWorld } from './check-world.mjs'
import { checkCarnival } from './check-carnival.mjs'
import { checkHither } from './check-hither.mjs'
import { checkThither } from './check-thither.mjs'
import { checkYon } from './check-yon.mjs'
import { checkPalace } from './check-palace.mjs'
import { checkFinal } from './check-final.mjs'
import { checkTouch } from './check-touch.mjs'
import { checkCommunity } from './check-community.mjs'

const community=process.argv.includes('community')
const mobile = process.argv.includes('touch')
const basic = process.argv.includes('m0')
const world = process.argv.includes('m2')
const fair = process.argv.includes('m3a')
const swamp = process.argv.includes('m3b')
const forest = process.argv.includes('m3c')
const yon=process.argv.includes('m3d')
const palace=process.argv.includes('m3e')
const final=process.argv.includes('m4')
const dir = `artifacts/screenshots/${community&&mobile?'community-touch':community?'community':mobile?'mobile':final?'m4-encounters':palace?'m3e-palace':yon?'m3d-yon':basic ? 'm0' : world ? 'm2-world' : fair ? 'm3a-carnival' : swamp ? 'm3b-hither' : forest ? 'm3c-thither' : 'm1-bavlorna'}`
await mkdir(dir, {recursive: true})
const server = await preview({preview: {host: '127.0.0.1', port: 4180}})
const errors = []
const readings = {}
let browser
try {
  browser = await chromium.launch({args: ['--enable-unsafe-swiftshader']})
  const page = await browser.newPage(mobile?{isMobile:true,hasTouch:true,deviceScaleFactor:2,viewport:{width:390,height:844}}:{ viewport: { width: 1920, height: 1080 } })
  page.on('pageerror', e => errors.push(String(e)))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('response', r => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`) })
  page.on('requestfailed', r => errors.push(r.url()))
  await page.goto(`${server.resolvedUrls.local[0]}?check&step&stage=${basic ? 'm0' : world || fair || swamp || forest || yon || palace || final ? 'm2' : 'm1'}`)
  await page.waitForFunction(() => window.sandbox)
  async function sample() {
    return page.evaluate(() => {
      const { renderer, draw } = window.sandbox
      window.frameTime=(window.frameTime ?? 0)+360
      draw(window.frameTime)
      const gl = renderer.getContext()
      const debug = gl.getExtension('WEBGL_debug_renderer_info')
      const ctx = document.createElement('canvas').getContext('2d')
      ctx.drawImage(renderer.domElement, 0, 0, 96, 64)
      const pixels = [...ctx.getImageData(0, 0, 96, 64).data].filter((_, i) => i % 4 !== 3)
      const { calls, triangles } = renderer.info.render
      if(gl.getError()!==gl.NO_ERROR) throw Error('WebGL error')
      return {calls, triangles, ...renderer.info.memory, range: Math.max(...pixels) - Math.min(...pixels),
        sum: pixels.reduce((a,b) => a + b), gpu: debug && gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)}
    })
  }
  async function snap(name) {
    const info = await sample()
    assert(info.range > 50 && info.triangles > 0, `Empty canvas: ${name}`)
    readings[name] = info
    if(!process.argv.includes('smoke')) await page.screenshot({path: `${dir}/${name}.jpg`, quality: 91})
    console.log(name, info.calls, info.triangles, info.geometries, info.textures, info.range)
  }
  if(community){
    const prefix=process.argv.slice(2).find(arg=>!['community','touch','smoke'].includes(arg))??''
    const trips=await checkCommunity(page,sample,snap,mobile,prefix)
    assert.deepEqual(errors,[])
    const report=process.argv.includes('smoke')?'smoke':'report'
    await writeFile(`${dir}/${report}${prefix}.json`,JSON.stringify({readings,errors,trips},null,2))
  }else if(mobile){
    await checkTouch(page,sample,snap)
    assert.deepEqual(errors,[])
    if(!process.argv.includes('smoke')) await writeFile(`${dir}/report.json`,JSON.stringify({readings,errors},null,2))
  }else if(world||fair||swamp||forest||yon||palace||final){
    const trips=await (final?checkFinal:palace?checkPalace:yon?checkYon:forest?checkThither:swamp?checkHither:fair?checkCarnival:checkWorld)(page,sample,snap)
    assert.deepEqual(errors, [])
    if(!process.argv.includes('smoke')) await writeFile(`${dir}/report.json`,JSON.stringify({readings,errors,trips,retiredCollected:true},null,2))
  }else{
  if (basic) {
    await snap('orbit')
    await page.getByTitle('等距沙盘').click()
    await page.getByTitle('五尺网格').click()
    await snap('iso')
    assert.notEqual(readings.orbit.sum, readings.iso.sum)
  } else {
    const cuts = {first: 1, second: 2, attic: 3}
    for(const name of ['overview','close','shore','first','second','attic','flood','rear','workshop','dining','hoard']) {
      if (cuts[name]) {
        await page.getByRole('button',{name:`${cuts[name]}F`}).click()
        if(name==='first') {
          await page.getByTitle('环境与展示').click()
          await page.locator('#gm').check()
          await page.getByTitle('环境与展示').click()
        }
      }
      if(name==='flood') {
        await page.getByTitle('环境与展示').click()
        await page.locator('#gm').uncheck()
        await page.getByTitle('环境与展示').click()
        await sample()
        assert.equal(await page.locator('#cottage span:visible').count(),0)
        await page.getByTitle('完整外观').click()
      }
      await page.evaluate(name => {
        const change = (id, value) => {
          const control = document.getElementById(id)
          if (id==='gm') control.checked=value
          else control.value=value
          control.dispatchEvent(new Event('input',{bubbles:true}))
        }
        change('time', ['first','second','attic','close'].includes(name)?'白昼':'黄昏')
        change('tide', name==='flood' ? '.5' : '0')
        if(!['overview','first','second','attic'].includes(name)) window.pose(name)
      },name)
      await snap(name)
      const labels = await page.locator('#cottage span:visible').count()
      assert.equal(labels, ({first:6,second:11,attic:2})[name] ?? 0)
    }
  }
  await page.setViewportSize({width: 390, height: 844})
  if(!basic) await checkCottage(page, sample)
  await page.evaluate(()=>window.sandbox.load())
  async function toggleGrid(){
    await page.getByTitle('五尺网格').click()
    const gridInfo=await sample()
    await page.getByTitle('五尺网格').click()
    const info=await sample()
    assert.equal(gridInfo.calls,info.calls+1)
    return info
  }
  await toggleGrid()
  await snap('mobile')
  assert.notEqual((await sample()).sum, readings.mobile.sum)
  for (let i = 0; i < 4; i++) {
    await page.evaluate(() => {
      const {stages,load}=window.sandbox
      window.retired=[stages.current,stages.current.scene,stages.current.grid].map(o=>new WeakRef(o))
      return load()
    })
    const info = await toggleGrid()
    for (const key of ['geometries', 'textures']) assert.equal(info[key], readings.mobile[key], key)
    await page.requestGC()
    assert.deepEqual(await page.evaluate(()=>window.retired.map(ref=>!ref.deref())),[true,true,true])
  }
  assert.deepEqual(errors, [])
  if(!process.argv.includes('smoke')) await writeFile(`${dir}/report.json`, JSON.stringify({readings, errors, reloads: 4, retiredCollected: true}, null, 2))
  }
} finally {
  if (errors.length) console.error(errors)
  await browser?.close()
  server.httpServer.close()
}
