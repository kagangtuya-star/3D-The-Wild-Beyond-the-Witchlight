import {build} from 'vite'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

// The player build never ships the atlas, tour tracks or later scene chunks.
const fair = JSON.parse(readFileSync('data/locations.json')).locations
  .filter(p=>p.id==='carnival' && p.chapter===1).map(({id,zh,en,chapter})=>({id,zh,en,chapter}))
assert.equal(fair.length,1)
await build({
  build:{outDir:'artifacts/trailer/work/player'},
  define:{__PLACES__:JSON.stringify(fair)},
  plugins:[{
    name:'carnival-only',enforce:'pre',
    transform(code,id){
      if(id.endsWith('/src/tour.ts')) return 'export const reel=[],frame=()=>0'
      if(id.endsWith('/src/atlas.ts')) return `
        export const places=__PLACES__,atlas=()=>undefined,isRegion=()=>false,focusShot=()=>null,
          encounters=new Set(),forestSites=new Set(),hitherSites=new Set(),yonSites=new Set()`
      if(id.endsWith('/src/main.ts')){
        const start=code.indexOf('const stage = await stages.load(')
        const end=code.indexOf('if (!stage) return',start)
        assert(start>0 && end>start)
        return code.slice(0,start)+`
          if(id!=='carnival') throw Error('Spoiler guard: '+id)
          const stage=await stages.load(async()=> (await import('./carnival')).create(renderer))
        `+code.slice(end)
      }
    },
  }],
})
