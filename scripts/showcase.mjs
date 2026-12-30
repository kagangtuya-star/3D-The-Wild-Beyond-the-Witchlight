import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdir, rename } from 'node:fs/promises'
import { pipeline } from 'node:stream/promises'
import { chromium } from 'playwright'
import { preview } from 'vite'

const fps = 24
const viewport = {width: 1280, height: 720}
const output = 'artifacts/WitchlightAstra'
const seconds = [4, 4, 3, 4, 3, 4, 3, 4, 3, 5]
const frameCount = seconds.reduce((sum, duration) => sum + duration * fps, 0)
const errors = []

function verify(path) {
  const {streams} = JSON.parse(execFileSync('ffprobe', [
    '-v', 'error', '-count_frames', '-show_entries',
    'stream=codec_name,width,height,pix_fmt,avg_frame_rate,nb_read_frames', '-of', 'json', path
  ], {encoding: 'utf8'}))
  assert.equal(streams.length, 1, 'Expected a silent film')
  const video = streams[0]
  assert.equal(video.codec_name, 'h264')
  assert.equal(video.pix_fmt, 'yuv420p')
  assert.equal(video.width, viewport.width)
  assert.equal(video.height, viewport.height)
  assert.equal(video.avg_frame_rate, `${fps}/1`)
  assert.equal(Number(video.nb_read_frames), frameCount)
}

// The browser paints each frame at its film time, independent of GPU speed.
function setup({width, height}) {
  document.body.classList.add('clean')
  const {renderer, compose, draw} = window.sandbox
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d', {alpha: false})
  const wash = ctx.createRadialGradient(640, 345, 160, 640, 345, 760)
  wash.addColorStop(0, 'rgba(25,8,47,0)')
  wash.addColorStop(1, 'rgba(25,8,47,.28)')

  function title(text, y, alpha) {
    ctx.save()
    ctx.globalAlpha = alpha
    ctx.translate(width / 2, y + 8 * (1 - alpha))
    ctx.textAlign = 'center'
    ctx.font = 'italic 52px "FreeSerif", "Liberation Serif", serif'
    ctx.shadowColor = '#291337'
    ctx.shadowBlur = 12
    ctx.shadowOffsetY = 2
    ctx.fillStyle = '#fff6ce'
    ctx.fillText(text, 0, 0)
    const edge = ctx.measureText(text).width / 2 + 26
    for (const sign of [-1, 1]) {
      ctx.save()
      ctx.scale(sign, 1)
      ctx.translate(edge, -15)
      ctx.fillRect(9, 0, 67, 1)
      ctx.beginPath()
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4
        const r = i % 2 ? 2.7 : 9
        ctx.lineTo(r * Math.cos(a), r * Math.sin(a) * 1.5)
      }
      ctx.fill()
      ctx.restore()
    }
    ctx.restore()
  }

  window.exposeFrame = ({index, t, ms, last}) => {
    compose(index, t)
    draw(ms)
    const gl = renderer.getContext()
    if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw Error(`WebGL at ${ms} ms`)
    ctx.drawImage(renderer.domElement, 0, 0, width, height)
    ctx.save()
    ctx.globalCompositeOperation = 'screen'
    ctx.filter = 'blur(10px)'
    ctx.globalAlpha = .105
    ctx.drawImage(renderer.domElement, 0, 0, width, height)
    ctx.restore()
    ctx.fillStyle = wash
    ctx.fillRect(0, 0, width, height)
    const ease = x => (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, x)))) / 2
    if (!index) title('Witchlight Astra', 652, ease((t - .07) * 5) * ease((.78 - t) * 5))
    if (last) title('Palace of Heart’s Desire', 647, ease((t - .2) * 5) * ease((.88 - t) * 5))
    return canvas.toDataURL('image/jpeg', .96).split(',')[1]
  }
}

async function* film(page) {
  const ids = await page.evaluate(() => window.sandbox.reel.map(shot => shot.id))
  assert.equal(ids.length, seconds.length)
  let frame = 0
  for (const [index, id] of ids.entries()) {
    await page.evaluate(i => window.sandbox.prepare(i), index)
    const count = seconds[index] * fps
    let previous
    for (let j = 0; j < count; j++) {
      const data = await page.evaluate(options => window.exposeFrame(options), {
        index, t: j / (count - 1), ms: 1000 + frame * 1000 / fps, last: index === ids.length - 1
      })
      assert.deepEqual(errors, [])
      assert(data && data !== previous, `Blank or frozen frame ${frame}`)
      previous = data
      yield Buffer.from(data, 'base64')
      frame++
      if ((j + 1) % fps === 0) console.log(id, frame, `${frame / fps}s`)
    }
  }
}

if (process.argv.includes('--verify')) {
  verify(`${output}.mp4`)
  console.log(`Verified ${frameCount} frames at ${fps} fps, ${viewport.width}x${viewport.height}, silent H.264`)
  process.exit(0)
}

await mkdir('artifacts', {recursive: true})
const server = await preview({preview: {host: '127.0.0.1', port: 4190}})
let browser
try {
  browser = await chromium.launch({args: ['--enable-unsafe-swiftshader']})
  const page = await browser.newPage({viewport})
  page.on('pageerror', e => errors.push(String(e)))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('response', r => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`) })
  page.on('requestfailed', r => errors.push(r.url()))
  await page.goto(`${server.resolvedUrls.local[0]}?check&step`)
  await page.waitForFunction(() => window.sandbox)
  await page.evaluate(setup, viewport)
  const encoder = spawn('ffmpeg', [
    '-hide_banner', '-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps),
    '-vcodec', 'mjpeg', '-i', 'pipe:0', '-an', '-c:v', 'libx264', '-crf', '16',
    '-preset', 'fast', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', `${output}.partial.mp4`
  ], {stdio: ['pipe', 'ignore', 'inherit']})
  const [[code]] = await Promise.all([once(encoder, 'close'), pipeline(film(page), encoder.stdin)])
  assert.equal(code, 0)
  assert.deepEqual(errors, [])
  verify(`${output}.partial.mp4`)
  await rename(`${output}.partial.mp4`, `${output}.mp4`)
  console.log(`${output}.mp4: ${frameCount} frames, no browser errors`)
} finally {
  await browser?.close()
  server.httpServer.close()
}
