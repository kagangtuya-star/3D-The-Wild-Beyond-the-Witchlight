import * as T from 'three'
import { display } from '../diorama'
import { Mason } from '../masonry'
import { motherhorn } from './motherhorn'
import { storm } from './ridge'
import { henge, mine, beacons } from './wilds'

const builders:Record<string,(w:Mason)=>void>={motherhorn,henge,mine,beacons}
export function create(renderer:T.WebGLRenderer,id:string){
  const scene=new T.Scene(),w=new Mason(new T.Group())
  w.group=w.root
  builders[id](w)
  return display(renderer,id,w,scene,storm(scene,w),true)
}
