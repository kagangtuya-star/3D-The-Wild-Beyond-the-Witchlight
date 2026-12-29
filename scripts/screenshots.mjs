import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { preview } from 'vite'

const dir = 'artifacts/screenshots/m0'
await mkdir(dir, {recursive: true})
const server = await preview({preview: {host: '127.0.0.1', port: 4180}})
const errors = []
const readings = {}
let browser
try {
  browser = await chromium.launch({args: ['--enable-unsafe-swiftshader']})
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
  page.on('pageerror', e => errors.push(String(e)))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('response', r => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`) })
  page.on('requestfailed', r => errors.push(r.url()))
  await page.goto(`${server.resolvedUrls.local[0]}?check`)
  await page.waitForFunction(() => window.sandbox)
  async function sample() {
    return page.evaluate(() => {
      const { renderer, rig, stages } = window.sandbox
      renderer.render(stages.current.scene, rig.camera)
      const gl = renderer.getContext()
      const debug = gl.getExtension('WEBGL_debug_renderer_info')
      const ctx = document.createElement('canvas').getContext('2d')
      ctx.drawImage(renderer.domElement, 0, 0, 96, 64)
      const pixels = [...ctx.getImageData(0, 0, 96, 64).data].filter((_, i) => i % 4 !== 3)
      const { calls, triangles } = renderer.info.render
      return {calls, triangles, ...renderer.info.memory, range: Math.max(...pixels) - Math.min(...pixels),
        sum: pixels.reduce((a,b) => a + b), gpu: debug && gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)}
    })
  }
  async function snap(name) {
    const info = await sample()
    assert(info.range > 50 && info.triangles > 0, `Empty canvas: ${name}`)
    readings[name] = info
    await page.screenshot({path: `${dir}/${name}.jpg`, quality: 91})
    console.log(name, info)
  }
  await snap('orbit')
  await page.getByTitle('等距沙盘').click()
  await page.getByTitle('五尺网格').click()
  await snap('iso')
  assert.notEqual(readings.orbit.sum, readings.iso.sum)
  await page.setViewportSize({width: 390, height: 844})
  await page.getByTitle('复位视角').click()
  await page.getByTitle('五尺网格').click()
  await snap('mobile')
  assert.notEqual((await sample()).sum, readings.mobile.sum)
  for (let i = 0; i < 4; i++) {
    await page.evaluate(() => window.sandbox.load())
    await page.getByTitle('五尺网格').click()
    assert.equal((await sample()).calls, readings.mobile.calls + 1)
    await page.getByTitle('五尺网格').click()
    const info = await sample()
    for (const key of ['geometries', 'textures']) assert.equal(info[key], readings.mobile[key], key)
  }
  assert.deepEqual(errors, [])
  await writeFile(`${dir}/report.json`, JSON.stringify({readings, errors, reloads: 4}, null, 2))
} finally {
  if (errors.length) console.error(errors)
  await browser?.close()
  server.httpServer.close()
}
