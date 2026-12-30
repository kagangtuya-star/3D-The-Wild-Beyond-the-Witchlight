import { spawnSync } from 'node:child_process'
import { mkdirSync,writeFileSync } from 'node:fs'

const passed=[]
for(const stage of ['m0','m1','m2','m3a','m3b','m3c','m3d','m3e','m4']){
  console.log('Smoke:',stage)
  const child=spawnSync(process.execPath,['scripts/screenshots.mjs',stage,'smoke'],{stdio:'inherit'})
  if(child.status!==0) process.exit(child.status??1)
  passed.push(stage)
}
mkdirSync('artifacts/screenshots',{recursive:true})
writeFileSync('artifacts/screenshots/smoke.json',JSON.stringify({passed},null,2))
