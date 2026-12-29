import assert from 'node:assert/strict'

export async function checkHither(page,sample,snap){
  const trips=[]
  const capture=!process.argv.includes('smoke')
  const wait=id=>page.waitForFunction(id=>location.hash.startsWith(`#${id}?`)&&!document.body.classList.contains('travelling'),id)
  const pose=(eye,target)=>page.evaluate(shot=>window.sandbox.rig.view('orbit',shot),{eye,target})
  const floor=n=>page.getByRole('button',{name:`${n}F`}).click()
  async function go(id,action){
    await page.evaluate(()=>{
      const s=window.sandbox.stages.current
      window.retired=[s,s.scene,s.grid].map(o=>new WeakRef(o))
    })
    if(action) await action()
    else await page.evaluate(id=>window.sandbox.travel(id),id)
    await wait(id)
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
  await page.setViewportSize({width:760,height:520})
  await sample()
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.getByTitle('地点目录').click()
  await page.getByLabel('搜索地点').fill('倾圮镇')
  await go('downfall',()=>page.locator('.places details>div button:first-child').click())
  await page.getByTitle('环境与展示').click()
  assert.equal(await page.locator('#tide').isVisible(),false)
  await page.locator('#gm').check()
  await page.getByTitle('环境与展示').click()
  await sample()
  assert.equal(await page.locator('#cottage span:visible').count(),19)
  await page.keyboard.press('h')
  await sample()
  assert.equal(await page.locator('#cottage span:not([hidden])').count(),0)
  await page.keyboard.press('Escape')
  await go('bavlorna',()=>page.getByTitle('进入巴弗洛娜的小屋').click())
  await go('prismeer')
  await go('downfall')
  await go('inn')
  await floor(2)
  await page.evaluate(()=>window.sandbox.saveView())
  await go('downfall')
  await page.goBack()
  await wait('inn')
  assert.equal(await page.evaluate(()=>window.sandbox.stages.current.floor()),2)
  await go('prismeer')
  if(capture) await page.setViewportSize({width:1920,height:1080})
  await go('downfall')
  if(capture){
    await snap('downfall')
    await page.getByTitle('地面漫游').click()
    await snap('bridge')
    await page.getByTitle('轨道观察').click()
    await pose([-20,9,4],[-33,3.85,-8])
    await snap('balloon')
    await pose([20,12,55],[32,3.8,40])
    await snap('huts')
    await pose([12,8,45],[0,14,0])
    await snap('lake')
    await pose([17,9,6],[32,7,-15])
    await snap('palace')
    await floor(2)
    await snap('atrium')
    await floor(1)
    await snap('sunken')
  }
  for(const id of ['queens-way','tower','telemy','tollway','well','battlefield','inn']){
    await go(id)
    if(capture) await snap(id)
    if(id==='queens-way'){
      await page.getByTitle('地面漫游').click()
      await sample()
      assert(await page.evaluate(()=>{
        const {camera}=window.sandbox.rig
        return Math.abs(camera.position.y-32.13)<.01&&camera.getWorldDirection(camera.position.clone()).y<0
      }))
      if(capture) await snap('viaduct')
      await page.getByTitle('轨道观察').click()
      await page.getByTitle('环境与展示').click()
      await page.locator('#time').selectOption('白昼')
      await page.locator('#tide').press('Home')
      await page.getByTitle('环境与展示').click()
      assert.equal(await page.locator('#tide').inputValue(),'-0.76')
      if(capture){
        await pose([-6,6,16],[-13,5,0])
        await snap('low')
      }
    }
    if(id==='tollway'&&capture){
      await pose([6,18,16],[0,9,0])
      await snap('camp')
    }
    if(id==='telemy'||id==='inn'){
      const closed=await sample()
      await page.getByTitle('隐藏屋顶').click()
      assert((await sample()).triangles<closed.triangles)
      for(let n=1;n<=(id==='inn'?3:1);n++){
        await floor(n)
        if(capture) await snap(`${id}-${n}`)
        assert.equal(await page.evaluate(()=>window.sandbox.stages.current.floor()),n)
      }
    }
  }
  await page.setViewportSize({width:390,height:844})
  await go('downfall')
  const black=await page.evaluate(()=>{
    const {renderer,draw}=window.sandbox
    draw(window.frameTime+=300)
    const ctx=document.createElement('canvas').getContext('2d')
    ctx.drawImage(renderer.domElement,0,0,64,128)
    const pixels=ctx.getImageData(0,0,64,128).data
    let empty=0
    for(let i=0;i<pixels.length;i+=4) if(pixels[i]+pixels[i+1]+pixels[i+2]<12) empty++
    return empty/pixels.length*4
  })
  assert(black<.01,`Dark clipping in portrait: ${black}`)
  if(capture) await snap('mobile')
  assert.notEqual((await sample()).sum,(await sample()).sum)
  return trips
}
