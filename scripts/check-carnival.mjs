import assert from 'node:assert/strict'

export async function checkCarnival(page,sample,snap){
  const trips=[]
  const wait=id=>page.waitForFunction(id=>location.hash.startsWith(`#${id}?`)&&!document.body.classList.contains('travelling'),id)
  const retire=()=>page.evaluate(()=>{
    const s=window.sandbox.stages.current
    window.retired=[s,s.scene,s.grid].map(o=>new WeakRef(o))
  })
  async function measure(id){
    await wait(id)
    const {geometries,textures,range}=await sample()
    assert(range>50)
    await page.requestGC()
    assert.deepEqual(await page.evaluate(()=>window.retired.map(ref=>!ref.deref())),[true,true,true])
    const result={id,geometries,textures}
    const old=trips.find(r=>r.id===id)
    if(old) assert.deepEqual(result,old)
    trips.push(result)
    console.log('Travel',id,geometries,textures)
  }
  await page.setViewportSize({width:760,height:520})
  await sample()
  await retire()
  await page.locator('[data-place=carnival]').click()
  await measure('carnival')
  await page.emulateMedia({reducedMotion:'reduce'})
  assert.deepEqual(await page.evaluate(()=>{
    const {stages,rig}=window.sandbox
    const outside=[]
    for(const id of ['ticket','big-top','teapot','carousel','swans','staff','mystery-mine','illusions','orchard',
      'stalls','dragonfly','snails','pixies','calliope','lost-property','silversong','carnival']){
      stages.current.focus(id)
      const [x,,z]=rig.surface.start().eye
      if(!rig.surface.allows(x,z)) outside.push(id)
    }
    return outside
  }),[])
  await page.evaluate(()=>{window.park=new WeakRef(window.sandbox.stages.current)})
  await page.getByTitle('地点目录').click()
  await page.getByLabel('搜索地点').fill('Carousel')
  await page.locator('.places details>div button:first-child').click()
  await wait('carousel')
  assert(await page.evaluate(()=>window.park.deref()===window.sandbox.stages.current))
  assert.notEqual((await sample()).sum,(await sample()).sum)
  await page.getByTitle('夜景').click()
  const night=await sample()
  await page.getByTitle('夜景').click()
  assert.notEqual(night.sum,(await sample()).sum)
  await page.goBack()
  await wait('carnival')
  for(let i=0;i<3;i++){
    await retire()
    await page.keyboard.press('Home')
    await measure('prismeer')
    await retire()
    await page.evaluate(()=>window.sandbox.travel('carnival'))
    await measure('carnival')
  }
  if(process.argv.includes('smoke')) return trips
  await page.setViewportSize({width:1920,height:1080})
  const pose=(id,shot)=>page.evaluate(({id,shot})=>{
    const {rig,stages}=window.sandbox
    rig.view('orbit',shot??stages.current.focus(id))
  },{id,shot})
  await page.getByTitle('复位视角').click()
  await snap('overview')
  await page.getByTitle('地面漫游').click()
  await snap('ground')
  const clearance=await page.evaluate(()=>{
    const {rig,stages}=window.sandbox
    const m=rig.camera.matrix.clone()
    const p=rig.camera.position.clone()
    let distance=Infinity
    stages.current.scene.traverse(o=>{
      if(!o.isInstancedMesh) return
      for(let i=0;i<o.count;i++){
        o.getMatrixAt(i,m)
        p.setFromMatrixPosition(m).applyMatrix4(o.matrixWorld)
        distance=Math.min(distance,p.distanceTo(rig.camera.position))
      }
    })
    return distance
  })
  assert(clearance>1,`Entrance obstructed: ${clearance}`)
  await page.getByTitle('轨道观察').click()
  await page.keyboard.press('h')
  for(const id of ['big-top','ticket','carousel','teapot','dragonfly','orchard','swans','illusions','lost-property',
    'calliope','pixies','stalls','silversong','snails','mystery-mine','staff']){
    await pose(id)
    await snap(id)
  }
  await page.keyboard.press('Escape')
  await page.getByTitle('隐去篷顶').click()
  await page.keyboard.press('h')
  await pose('',{eye:[-31,46,-5],target:[-48,2,-31]})
  await snap('arena')
  await pose('',{eye:[-89,5,33],target:[-91,2.6,7]})
  await snap('mirrors')
  await page.keyboard.press('Escape')
  await page.getByTitle('隐去篷顶').click()
  await page.getByTitle('夜景').click()
  await pose('',{eye:[29,40,54],target:[-23,4,-35]})
  await snap('night')
  await page.setViewportSize({width:390,height:844})
  await page.evaluate(()=>window.sandbox.travel('big-top'))
  await snap('mobile')
  assert.notEqual((await sample()).sum,(await sample()).sum)
  return trips
}
