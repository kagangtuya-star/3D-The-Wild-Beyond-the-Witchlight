import assert from 'node:assert/strict'

export async function checkWorld(page,sample,snap){
  const trips=[]
  const wait=async id=>{
    await page.waitForFunction(id=>location.hash.startsWith(`#${id}?`) && !document.body.classList.contains('travelling'),id)
  }
  const retire=()=>page.evaluate(()=>{
    const s=window.sandbox.stages.current
    window.retired=[s,s.scene,s.grid].map(o=>new WeakRef(o))
  })
  async function measure(id){
    await wait(id)
    const {geometries,textures}=await sample()
    await page.requestGC()
    assert.deepEqual(await page.evaluate(()=>window.retired.map(ref=>!ref.deref())),[true,true,true])
    const result={id,geometries,textures}
    const baseline=trips.find(t=>t.id===id)
    if(baseline) assert.deepEqual(result,baseline)
    trips.push(result)
    console.log('Travel',id,geometries,textures)
  }
  const initial=await sample()
  assert.notEqual(initial.sum,(await sample()).sum)
  assert.equal(await page.locator('#pins button:visible').count(),6)
  const capture=!process.argv.includes('smoke')
  if(capture){
    await snap('overview')
    await page.keyboard.press('h')
    await page.evaluate(()=>window.sandbox.rig.view('orbit',{eye:[16,26,46],target:[0,1,0]}))
    await snap('oblique')
    await page.keyboard.press('Escape')
    await page.getByTitle('复位视角').click()
    await sample()
    await page.getByTitle('地点目录').click()
    await snap('directory')
    await page.getByTitle('关闭目录').click()
  }
  await page.setViewportSize({width:760,height:520})
  await sample()
  await retire()
  await page.locator('[data-place=bavlorna]').click()
  await measure('bavlorna')
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.getByRole('button',{name:'2F'}).click()
  await page.evaluate(()=>window.sandbox.saveView())
  const saved=page.url()
  assert(saved.includes('floor=2'))
  await retire()
  await page.getByTitle('返回全境').click()
  await measure('prismeer')
  await page.goBack()
  await wait('bavlorna')
  assert.equal(await page.getByRole('button',{name:'2F'}).getAttribute('aria-pressed'),'true')
  assert.equal(page.url(),saved)
  await page.goForward()
  await wait('prismeer')
  await page.getByTitle('地点目录').click()
  const search=page.getByLabel('搜索地点')
  await search.fill('巴甫洛娜')
  assert.equal(await page.locator('.places details>div').count(),1)
  await page.getByTitle('收藏 · 巴弗洛娜的小屋').click()
  await search.fill('')
  await page.getByTitle('只看收藏').click()
  assert.equal(await page.locator('.places details>div').count(),1)
  await search.fill('bavlorna')
  await retire()
  await page.locator('.places details>div button:first-child').click()
  await measure('bavlorna')
  await retire()
  await page.keyboard.press('Home')
  await measure('prismeer')
  for(let i=0;i<2;i++) for(const id of ['bavlorna','prismeer']){
    await retire()
    await page.evaluate(id=>window.sandbox.travel(id),id)
    await measure(id)
  }
  await page.reload()
  await page.waitForFunction(()=>window.sandbox)
  assert.equal(await page.getByTitle('收藏 · 巴弗洛娜的小屋').getAttribute('aria-pressed'),'true')
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.setViewportSize({width:1280,height:800})
  for(const [id,zh,count,dest] of [['hither','此境',23,'downfall'],['thither','彼境',23,'loomlurch'],['yon','他境',22,'motherhorn']]){
    await sample()
    await retire()
    await page.locator(`[data-place="${id}"]`).click()
    await wait(id)
    assert.equal(await page.locator('h1').innerText(),zh)
    await measure(id)
    assert.equal(await page.locator('#district button').count(),count)
    assert.equal(await page.locator('#pins button:visible').count(),id==='hither'?6:4)
    assert.equal(await page.locator('#pins [data-place=hither]').count(),0)
    assert(await page.locator(`#pins [data-place="${dest}"]`).isVisible())
    if(id==='hither'){
      await page.locator('[data-place=downfall]').click()
      await wait('downfall')
      await page.goBack()
      await wait('hither')
      await page.reload()
      await page.waitForFunction(()=>window.sandbox)
      await sample()
      assert.equal(await page.locator('h1').innerText(),zh)
      await page.locator('#district [data-site=camp]').click()
      await wait('camp')
      await page.getByTitle('返回此境').click()
      await wait('hither')
    }
    await page.getByTitle('返回全境').click()
    await wait('prismeer')
  }
  if(capture){
    await page.setViewportSize({width:1920,height:1080})
    for(const id of ['yon','thither','palace','hither','carnival']){
      if(id==='carnival'){
        await page.evaluate(()=>window.sandbox.travel('prismeer'))
        await page.evaluate(()=>window.sandbox.rig.view('orbit',{eye:[-7.16,8.48,23.66],target:[-8.6,2,15.2]}))
      }
      else await page.evaluate(id=>window.sandbox.travel(id),id)
      await snap(id)
    }
    await page.setViewportSize({width:390,height:844})
    await page.evaluate(()=>window.sandbox.travel('prismeer'))
    await snap('mobile')
    assert.equal(await page.locator('#pins button:visible').count(),6)
    await page.locator('[data-place=hither]').click()
    await wait('hither')
    await snap('mobile-hither')
    assert.equal(await page.locator('#pins button:visible').count(),6)
    await page.locator('#district summary').click()
    await snap('mobile-sites')
    await page.locator('#district [data-site=river]').click()
    await wait('river')
    await sample()
  }
  return trips
}
