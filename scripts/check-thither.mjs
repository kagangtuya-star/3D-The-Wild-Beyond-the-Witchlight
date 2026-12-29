import assert from 'node:assert/strict'

export async function checkThither(page,sample,snap){
  const trips=[]
  const capture=!process.argv.includes('smoke')
  const take=async name=>{if(capture) await snap(name)}
  const pose=(eye,target)=>page.evaluate(shot=>window.sandbox.rig.view('orbit',shot),{eye,target})
  const click=title=>page.getByTitle(title,{exact:true}).click()
  const floor=n=>page.getByRole('button',{name:`${n}F`}).click()
  async function go(id,menu=false){
    await page.evaluate(()=>{
      const s=window.sandbox.stages.current
      window.retired=[s,s.scene,s.grid].map(o=>new WeakRef(o))
    })
    if(menu){
      await click('地点目录')
      await page.getByLabel('搜索地点').fill('织暗树屋')
      await page.locator('.places details>div button:first-child').click()
    }else await page.evaluate(id=>window.sandbox.travel(id),id)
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
  // Oak shingles initialize Three's shared physical-material lookup texture.
  await go('oak')
  await go('loomlurch',true)
  await go('prismeer')
  await go('loomlurch')
  if(capture){
    await page.setViewportSize({width:1920,height:1080})
    await click('复位视角')
    await take('loomlurch')
    await click('地面漫游')
    await take('market')
    await click('轨道观察')
    await pose([-43,23,19],[-6,4,-10])
    await take('garden')
  }
  await click('环境与展示')
  await page.locator('#gm').check()
  await click('环境与展示')
  for(const n of [1,2]){
    await floor(n)
    await sample()
    await take(`floor-${n}`)
    assert.equal(await page.locator('#cottage span:visible').count(),n===1?13:4)
  }
  for(const [number,name] of [[4,'workshop'],[8,'dormitory'],[12,'mill'],[13,'kitchen'],[16,'bedroom']]){
    await click('环境与展示')
    await page.locator('#room').selectOption(String(number-1))
    await click('环境与展示')
    assert.equal(await page.evaluate(()=>window.sandbox.stages.current.floor()),[4,13].includes(number)?1:2)
    if(capture){
      await page.keyboard.press('h')
      await take(name)
      await page.keyboard.press('Escape')
    }
  }
  await click('环境与展示')
  await page.locator('#gm').uncheck()
  await click('环境与展示')
  await sample()
  assert.equal(await page.locator('#cottage span:visible').count(),0)
  for(const id of ['ring','oak','grandfather','nib','pool']){
    await go(id)
    await take(id)
    if(id==='ring'||id==='pool'){
      const before=await sample()
      await click(id==='ring'?'腐化状态':'点燃铁碗')
      await sample() // Let the one-shot shadow redraw finish before comparing geometry.
      const after=await sample()
      assert(after.triangles>before.triangles)
      assert.notEqual(before.sum,after.sum)
      if(id==='pool') await pose([9,14,13],[0,7,0])
      await take(id==='ring'?'corrupted':'beacon')
      await click(id==='ring'?'腐化状态':'点燃铁碗')
      if(id==='pool') await click('复位视角')
      await sample()
      assert.equal((await sample()).triangles,before.triangles)
    }else if(id!=='grandfather'){
      await floor(1)
      await take(`${id}-inside`)
    }
  }
  await page.setViewportSize({width:390,height:844})
  await go('prismeer')
  await go('loomlurch')
  await take('mobile')
  assert.notEqual((await sample()).sum,(await sample()).sum)
  return trips
}
