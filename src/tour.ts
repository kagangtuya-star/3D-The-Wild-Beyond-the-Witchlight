import * as T from 'three'
import type { Rig } from './camera'
import type { Point } from './scene'

type Track={id:string,from:Point,to:Point,look:Point,end?:Point,effect?:string}
export const reel:Track[]=[
  {id:'prismeer',from:[-12,39,47],to:[9,25,42],look:[0,1,2]},
  {id:'big-top',from:[19,37,51],to:[-12,18,17],look:[-43,12,-26],effect:'夜景'},
  {id:'carousel',from:[64,9,-50],to:[52,7,-55],look:[47,6.6,-79]},
  {id:'bavlorna',from:[26,26,58],to:[-10,18,51],look:[0,17.6,1]},
  {id:'mushrooms',from:[-7,7,10],to:[-2,5,6],look:[5,2,-3]},
  {id:'loomlurch',from:[98,42,33],to:[71,24,1],look:[0,9,-12]},
  {id:'camp',from:[5,4.6,9],to:[.7,2.4,6],look:[1.4,1,0],effect:'夜宿与篝火'},
  {id:'motherhorn',from:[108,47,86],to:[83,31,55],look:[11,11,1]},
  {id:'beacons',from:[106,112,126],to:[64,82,110],look:[0,26,0],effect:'点燃八座烽火台'},
  {id:'palace',from:[71,73,175],to:[-26,40,147],look:[0,16,10],end:[0,23,24]},
]

export function frame(rig:Rig,index:number,t:number){
  const {from,to,look,end=look}=reel[index]
  const u=t*.54+.46*t*t*(3-2*t)
  const target=rig.controls.target.fromArray(look).lerp(new T.Vector3(...end),u)
  const eye=rig.camera.position.fromArray(from).lerp(new T.Vector3(...to),u)
  eye.y+=Math.sin(t*Math.PI)*.044*eye.distanceTo(target)
  eye.sub(target).multiplyScalar(Math.max(1,innerHeight/innerWidth)).add(target)
  rig.camera.lookAt(target)
  return Math.max(0,1-Math.min(t,1-t)*7)
}
