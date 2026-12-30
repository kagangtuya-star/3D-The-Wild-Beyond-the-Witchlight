import * as T from 'three'
import { display } from '../diorama'
import { Mason } from '../masonry'
import { motherhorn } from './motherhorn'
import { storm } from './ridge'
import { henge, mine, beacons } from './wilds'

const builders:Record<string,(w:Mason)=>void>={motherhorn,henge,mine,beacons}
export function create(renderer:T.WebGLRenderer,id:string,site=id){
  const scene=new T.Scene(),w=new Mason(new T.Group())
  w.group=w.root
  builders[id](w)
  if(site==='obud'){
    w.home={eye:[18,3.3,6.6],target:[23,2,0]}
    w.entry={eye:[17.7,1.65,.9],target:[23,2.1,0]}
  }
  return display(renderer,id,w,scene,storm(scene,w),true)
}
