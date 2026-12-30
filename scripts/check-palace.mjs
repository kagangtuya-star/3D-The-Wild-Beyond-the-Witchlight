import assert from 'node:assert/strict'
import { journey } from './check-yon.mjs'

export async function checkPalace(page,sample,snap){
  const {trips,capture,take,go,click,pose}=await journey(page,sample,snap)
  await go('palace')
  await go('prismeer')
  await go('palace')
  if(capture){
    await page.setViewportSize({width:1920,height:1080})
    await click('复位视角')
    await take('palace')
    await pose([-41,41,148],[0,21,27])
    await take('garden')
    await click('地面漫游')
    await take('gate')
    await pose([98,49,52],[26,23,0])
    await take('vine')
    await pose([8,46,-36],[0,14,-4])
    await take('spire')
  }
  await click('环境与展示')
  await page.locator('#gm').check()
  await click('环境与展示')
  for(const [name,count] of [['G',10],['1F',25],['2F',31],['3F',1],['4F',1],['藤',1]]){
    await page.getByRole('button',{name,exact:true}).click()
    await sample()
    await take(name==='藤'?'bean':name)
    const visible=await page.locator('#cottage span:visible').count()
    console.log(name,visible)
    assert.equal(visible,count)
  }
  for(const code of ['P5','P18','P22','P31','P33','P40c','P45','P50']){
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
  await page.setViewportSize({width:390,height:844})
  await go('prismeer')
  await go('palace')
  await take('mobile')
  assert.notEqual((await sample()).sum,(await sample()).sum)
  return trips
}
