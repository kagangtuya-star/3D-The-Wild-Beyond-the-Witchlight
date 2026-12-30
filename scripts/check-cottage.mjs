import assert from 'node:assert/strict'

// Only local file inputs; do not capture frames containing the private map.
export async function checkCottage(page, sample) {
  const plan = () => page.evaluate(() => window.sandbox.stages.current.scene.getObjectByName('local-plan').visible)
  await page.getByTitle('隐藏屋顶').click()
  await sample()
  assert.equal(await page.locator('#toggle-roof').getAttribute('aria-pressed'),'true')
  await page.getByTitle('隐藏屋顶').click()
  await page.getByTitle('环境与展示').click()
  await page.locator('#gm').check()
  await sample()
  await page.locator('#cottage summary').click()
  const file=page.getByLabel('本地参考图')
  await file.setInputFiles({name:'bad.jpg',mimeType:'image/jpeg',buffer:Buffer.from('not an image')})
  await page.waitForFunction(()=>document.querySelector('details [role=status]').textContent.length>0)
  await file.setInputFiles('Reference/maps/free_Hither_Bavlornas_Cottage(42x57).jpg')
  for(const n of [1,2,3,1]) {
    await page.getByRole('button',{name:`${n}F`}).click()
    await page.waitForFunction(()=>{
      const {stages,rig}=window.sandbox
      stages.current.update(8,rig.camera,false)
      return stages.current.scene.getObjectByName('local-plan').visible
    })
    await sample()
    const dims=await page.evaluate(()=>window.sandbox.stages.current.scene.getObjectByName('local-plan').scale.toArray())
    assert.deepEqual(dims,[24*1.524,1,[0,15,16,10][n]*1.524])
  }
  await page.getByTitle('导出画面').click()
  assert.equal(await plan(),false)
  await sample()
  assert.equal(await plan(),true)
  await page.getByTitle('隐藏界面').click()
  await sample()
  assert.equal(await plan(),false)
  await page.keyboard.press('Escape')
  await page.getByTitle('地面漫游').click()
  await sample()
  assert.equal(await plan(),false)
  const advance = () => page.evaluate(()=>{
    const {rig}=window.sandbox
    for(let i=0;i<12;i++) rig.tick(.1)
    return rig.camera.position.x/1.524
  })
  await page.evaluate(()=>{
    const {camera}=window.sandbox.rig
    camera.rotation.set(0,Math.PI/2,0)
  })
  await page.keyboard.down('w')
  const blocked=await advance()
  assert(blocked > -5.5 && blocked < -5.2)
  await page.keyboard.up('w')
  await page.locator('#ghost').check()
  await page.keyboard.down('w')
  assert(await advance() < -6)
  await page.keyboard.up('w')
  await page.locator('#gm').uncheck()
  assert.equal(await page.locator('#ghost').isChecked(),false)
  await page.evaluate(()=>{
    const {camera}=window.sandbox.rig
    camera.position.set(-4.9*1.524,8.08*1.524,0)
  })
  await page.keyboard.down('w')
  assert(await advance() < -6)
  await page.keyboard.up('w')
  await page.getByTitle('轨道观察').click()
  await sample()
  assert.equal(await plan(),false)
  console.log('Cottage: local plan, clean view, export, walls, door and GM reset passed')
}
