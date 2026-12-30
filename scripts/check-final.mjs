import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { journey } from './check-yon.mjs'

async function exportCheck(page){
  const [file]=await Promise.all([page.waitForEvent('download'),page.getByTitle('导出 GLB').click()])
  const bytes=await readFile(await file.path())
  assert.equal(bytes.toString('ascii',0,4),'glTF')
  assert.equal(bytes.readUInt32LE(8),bytes.length)
  const json=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)))
  assert(!json.images&&!json.textures&&!JSON.stringify(json).includes('local-plan'))
  const gltf=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
  let instances=0
  gltf.scene.traverse(o=>{
    if(o.isInstancedMesh&&o.instanceColor) instances+=o.count
    assert(o.matrixWorld.elements.every(Number.isFinite))
  })
  assert(instances>100)
  console.log('GLB round trip:',file.suggestedFilename(),bytes.length,instances)
  await page.waitForSelector('#studio',{state:'hidden'})
}

export async function checkFinal(page,sample,snap){
  const {trips,take,go,click,pose}=await journey(page,sample,snap)
  await page.setViewportSize({width:1920,height:1080})
  for(const id of ['river','camp','mushrooms','chasm']){
    await go(id)
    await take(id)
    await click('地面漫游')
    await take(id+'-walk')
    if(id==='camp'){
      const day=await sample()
      await click('夜宿与篝火')
      const night=await sample()
      assert(night.sum<day.sum&&night.triangles>day.triangles)
      await take('fire')
      await pose([6,8,12],[1,.6,0])
      await take('night')
    }
    if(id==='chasm'){
      assert(await page.evaluate(()=>{
        const s=window.sandbox.rig.surface
        for(let x=-8;x<=5;x+=.1) if(!s.allows(x,-2.6-.08*x)) return false
        return !s.allows(-1,4)
      }))
      await pose([-8,4,13],[-1,-1,-2.6])
      await page.evaluate(()=>window.frameTime=6400*10+2700-360)
      await take('storm')
    }
    if(id==='mushrooms'){
      await pose([-5,6,9],[5,2,-3])
      await take('caps')
    }
    if(id==='river'){
      await click('等距沙盘')
      await click('五尺网格')
      await take('grid')
      await click('平面测距')
      await page.mouse.click(854,518)
      await page.mouse.click(1094,518)
      await sample()
      const meters=Number.parseFloat(await page.locator('#distance').innerText())
      const expected=await page.evaluate(()=>window.sandbox.rig.camera.right*480/innerWidth)
      assert(Math.abs(meters-expected)<.01)
      await take('ruler')
      await page.keyboard.press('Escape')
      assert(await page.locator('#distance').isHidden())
      await click('场景工具')
      await exportCheck(page)
    }
  }
  await page.setViewportSize({width:390,height:844})
  await go('camp')
  await take('mobile')
  await click('场景工具')
  const baseTextures=await page.evaluate(()=>window.sandbox.renderer.info.memory.textures)
  for(const [index,ratio] of [.7,1,1,1.45].entries()){
    await page.selectOption('#quality',{index})
    await sample()
    const [actual,enabled,size,textures]=await page.evaluate(()=>{
      const {renderer,stages}=window.sandbox
      return [renderer.getPixelRatio(),renderer.shadowMap.enabled,stages.current.scene.children.find(o=>o.castShadow).shadow.map.width,renderer.info.memory.textures]
    })
    assert.deepEqual([actual,enabled,size,textures],[ratio,true,[512,1024,2048,3072][index],baseTextures])
  }
  await page.selectOption('#quality','高')
  await take('tools')
  await page.setViewportSize({width:1920,height:1080})
  await click('复位视角')
  const light=[]
  for(const label of ['日出','正午','黄昏','夜晚']){
    await page.selectOption('#period',label)
    light.push((await sample()).sum)
  }
  assert.equal(new Set(light).size,4)
  assert(light[1]>light[3])
  await page.selectOption('#period','日出')
  await page.selectOption('#weather','降雨')
  await take('rain')
  await page.selectOption('#weather','雷阵雨')
  await sample()
  await page.selectOption('#period','原景')
  await page.selectOption('#weather','原景')
  await click('场景工具')
  await go('prismeer')
  await go('bavlorna')
  await page.getByRole('button',{name:'1F'}).click()
  await sample()
  await click('场景工具')
  await exportCheck(page)
  await page.setViewportSize({width:860,height:540})
  await click('场景工具')
  await click('电影导览')
  await page.waitForSelector('#pins',{state:'attached'})
  await page.keyboard.press('Escape')
  await page.waitForFunction(()=>!document.body.classList.contains('travelling'))
  assert(await page.evaluate(()=>window.sandbox.rig.controls.enabled))
  await page.setViewportSize({width:1920,height:1080})
  await page.keyboard.press('h')
  const count=await page.evaluate(()=>window.sandbox.reel.length)
  for(let i=0;i<count;i++){
    await page.evaluate(async i=>{
      const s=window.sandbox
      await s.prepare(i)
      s.compose(i,.5)
    },i)
    await take('tour-'+i)
    const a=await sample()
    await page.evaluate(i=>window.sandbox.compose(i,.73),i)
    const b=await sample()
    assert(a.range>50&&b.range>50&&a.sum!==b.sum)
  }
  return trips
}
