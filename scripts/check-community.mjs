import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

export async function checkCommunity(page,sample,snap,mobile,prefix){
  const {locations,maps}=JSON.parse(readFileSync('data/locations.json','utf8'))
  const sites=locations.filter(p=>p.sheet).sort((a,b)=>a.sheet.localeCompare(b.sheet))
  const trips=[]
  await page.emulateMedia({reducedMotion:'reduce'})
  const activate=locator=>mobile?locator.tap():locator.click()
  const catalogue=page.getByRole('button',{name:'社区地图 · 80'})
  await activate(page.getByTitle('地点目录'))
  await activate(catalogue)
  assert.deepEqual(await page.locator('[data-sheet]').evaluateAll(rows=>rows.map(b=>b.dataset.sheet)),sites.map(p=>p.sheet))
  await activate(page.getByTitle('关闭目录'))
  const selected=sites.filter(p=>prefix.split(',').some(code=>p.sheet.startsWith(code)))
  assert(selected.length)
  for(const p of selected){
    const {id,sheet}=p
    assert.equal(p.maps.filter(path=>maps[path].locationId===id).length,1)
    await page.evaluate(()=>{
      const s=window.sandbox.stages.current
      window.retired=[s,s.scene,s.grid].map(o=>new WeakRef(o))
    })
    await activate(page.getByTitle('地点目录'))
    if(mobile){
      await activate(catalogue)
      await page.locator(`[data-sheet="${sheet}"]`).tap()
    }else{
      await page.getByLabel('搜索地点').fill(sheet)
      await page.locator('.places details>div button:first-child').click()
    }
    await page.waitForFunction(id=>location.hash.startsWith(`#${id}?`)&&!document.body.classList.contains('travelling'),id)
    assert.equal(await page.locator('h1').innerText(),p.zh)
    if(mobile){
      const covered=await page.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>{
        const r=b.getBoundingClientRect()
        if(!r.width||!r.height||getComputedStyle(b).visibility==='hidden') return false
        return !b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
      }).map(b=>b.title||b.textContent))
      assert.deepEqual(covered,[],`Covered controls ${sheet}: ${covered}`)
      assert.equal(await page.locator('header small').innerText(),p.en)
    }
    const state=await page.evaluate(()=>{
      const {rig,stages}=window.sandbox
      const [x,,z]=rig.surface.start().eye
      const s=stages.current
      return {allowed:rig.surface.allows(x,z),reuse:window.retired[0].deref()===s,
        floor:s.floor?.(),effect:document.querySelector('#effect')?.ariaPressed,
        tide:document.querySelector('#tide')?.value,gush:document.querySelector('#gush')?.checked}
    })
    assert(state.allowed,`Blocked entry ${sheet} ${id}`)
    if(id.endsWith('-night')||id==='blighted') assert.equal(state.effect,'true')
    if(id==='silver-key') assert.equal(state.floor,1)
    if(id.endsWith('-well')) assert(!state.gush&&(id==='dry-well'?state.tide<0:state.tide>0))
    const {geometries,textures,range}=await sample()
    assert(range>50)
    if(!state.reuse){
      await page.requestGC()
      assert(await page.evaluate(()=>window.retired.every(ref=>!ref.deref())),`Retained ${sheet}`)
    }else assert.equal(p.chapter,1)
    trips.push({sheet,id,geometries,textures,...state})
    if(mobile){
      await snap(sheet)
      await page.getByTitle('地面漫游').tap()
      assert(await page.locator('#stick').isVisible())
      await snap(sheet+'-walk')
      continue
    }
    await page.keyboard.press('h')
    await snap(sheet)
    if(p.templateFeetPerCell&&!p.scene || ['stump','silver-key','obud'].includes(id)){
      await page.evaluate(()=>window.sandbox.rig.view('walk'))
      await snap(sheet+'-walk')
    }
    await page.keyboard.press('Escape')
  }
  return trips
}
