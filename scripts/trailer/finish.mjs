import assert from 'node:assert/strict'
import {execFileSync,spawnSync} from 'node:child_process'
import {writeFileSync,renameSync} from 'node:fs'
import {witchlight} from './witchlight.mjs'

const out='artifacts/trailer',work=out+'/work'
const run=(...args)=>execFileSync('ffmpeg',['-v','error','-xerror','-y',...args],{encoding:'utf8'})
for(const [name,seconds,parts] of [
  ['SpoilerFree',40,['common','endings']],
  ['Full',90,['common','mirror','world']],
]){
  if(process.argv[2]&&process.argv[2]!==name) continue
  const file=`${work}/${name}-graded.mp4`
  const target=`${out}/WitchlightAstra-Trailer-${name}.mp4`
  const list=`${work}/${name}.ffconcat`
  writeFileSync(list,parts.map(p=>`file '${p}.mp4'\n`).join(''))
  run('-f','concat','-i',list,'-i',`${work}/${name}.m4a`,'-map','0:v','-map','1:a',
    '-filter_threads','6','-vf',witchlight,
    '-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
    '-c:v','libx264','-preset','fast','-crf','15','-profile:v','high','-c:a','copy','-movflags','+faststart',file)
  const {streams}=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',file]))
  const [v,a]=streams
  assert.equal(streams.length,2)
  assert.deepEqual([v.width,v.height,v.codec_name,v.profile,v.pix_fmt,v.r_frame_rate,v.avg_frame_rate,Number(v.nb_frames)],
    [1920,1080,'h264','High','yuv420p','60/1','60/1',seconds*60])
  assert.equal(+v.duration,seconds)
  assert.deepEqual([a.codec_name,a.channels,a.sample_rate],['aac',2,'48000'])
  assert(Math.abs(+a.duration-seconds)<.1)
  const hashes=run('-i',file,'-map','0:v','-fps_mode','passthrough','-f','framemd5','-')
    .trim().split('\n').filter(row=>!row.startsWith('#')).map(row=>row.split(',').at(-1).trim())
  assert.equal(hashes.length,seconds*60)
  for(let i=1;i<hashes.length;i++) assert.notEqual(hashes[i],hashes[i-1],`Frozen at ${i}`)
  const audio=spawnSync('ffmpeg',['-hide_banner','-xerror','-i',file,'-vn','-af',
    'loudnorm=I=-14:TP=-1:print_format=json','-f','null','-'],{encoding:'utf8'})
  assert.equal(audio.status,0)
  const m=JSON.parse(audio.stderr.slice(audio.stderr.lastIndexOf('{')))
  assert(Math.abs(+m.input_i+14)<.1&&+m.input_tp<=-1)
  run('-i',file,'-vf',`select=not(mod(n\\,120)),scale=400:225,tile=5x${seconds/10}:padding=2`,
    '-frames:v','1','-q:v','3',`${out}/final-sheet-${name}.jpg`)
  renameSync(file,target)
  const report={file:target,grade:'witchlight',frames:hashes.length,fps:v.avg_frame_rate,profile:v.profile,video:v.duration,audio:a.duration,
    bitrate:a.bit_rate,lufs:m.input_i,truePeak:m.input_tp}
  writeFileSync(`${work}/${name}-qc.json`,JSON.stringify(report,null,2))
  console.log(report)
}
