import assert from 'node:assert/strict'

export async function journey(page,sample,snap){
  const trips=[]
  const capture=!process.argv.includes('smoke')
  const take=async name=>{if(capture) await snap(name)}
  const pose=(eye,target)=>page.evaluate(shot=>window.sandbox.rig.view('orbit',shot),{eye,target})
  const click=title=>page.getByTitle(title,{exact:true}).click()
  async function go(id){
    await page.evaluate(id=>{
      const s=window.sandbox.stages.current
      window.retired=[s,s.scene,s.grid].map(o=>new WeakRef(o))
      return window.sandbox.travel(id)
    },id)
    await page.waitForFunction(id=>location.hash.startsWith(`#${id}?`)&&!document.body.classList.contains('travelling'),id)
    const {geometries,textures,range}=await sample()
    assert(range>50)
    await page.requestGC()
    assert.deepEqual(await page.evaluate(()=>window.retired.map(ref=>!ref.deref())),[true,true,true])
    const result={id,geometries,textures}
    const old=trips.find(t=>t.id===id)
    if(old) assert.deepEqual(result,old)
    trips.push(result)
    console.log('Travel',id,geometries,textures)
    if(id!=='prismeer') assert(await page.evaluate(()=>{
      const {surface}=window.sandbox.rig
      const [x,,z]=surface.start().eye
      return surface.allows(x,z)
    }),`Blocked entry: ${id}`)
  }
  await page.setViewportSize({width:860,height:540})
  await page.emulateMedia({reducedMotion:'reduce'})
  await sample()
  return {trips,capture,take,go,click,pose}
}

export async function checkYon(page,sample,snap){
  const {trips,capture,take,go,click,pose}=await journey(page,sample,snap)
  await go('motherhorn')
  await go('prismeer')
  await go('motherhorn')
  if(capture){
    await page.setViewportSize({width:1920,height:1080})
    await click('复位视角')
    await take('motherhorn')
    await pose([71,28,29],[30,5,0])
    await take('stage')
    await click('地面漫游')
    await take('audience')
    await click('轨道观察')
    await page.evaluate(()=>window.frameTime=6.4e3*4+2700-360)
    await take('storm')
  }
  await click('环境与展示')
  await page.locator('#gm').check()
  await click('环境与展示')
  for(const [name,count] of [['B1',3],['1F',11],['2F',6],['3F',4]]){
    await page.getByRole('button',{name,exact:true}).click()
    await sample()
    await take(name)
    assert.equal(await page.locator('#cottage span:visible').count(),count)
  }
  for(const code of ['M7','M10','M14','M22']){
    await click('环境与展示')
    await page.locator('#room').selectOption({label:code})
    await click('环境与展示')
    await page.keyboard.press('h')
    await take(code)
    await page.keyboard.press('Escape')
  }
  await click('环境与展示')
  await page.locator('#gm').uncheck()
  await click('环境与展示')
  await sample()
  assert.equal(await page.locator('#cottage span:visible').count(),0)
  for(const id of ['henge','mine','beacons']){
    await go(id)
    await take(id)
    if(id==='beacons'){
      const before=await sample()
      await click('点燃八座烽火台')
      await sample()
      const after=await sample()
      assert(after.triangles>before.triangles)
      await take('lit')
      await pose([19,76,77],[0,57,59])
      await take('flame')
    }else{
      await click('地面漫游')
      await take(id+'-walk')
    }
  }
  await page.setViewportSize({width:390,height:844})
  await go('prismeer')
  await go('motherhorn')
  await take('mobile')
  assert.notEqual((await sample()).sum,(await sample()).sum)
  return trips
}
