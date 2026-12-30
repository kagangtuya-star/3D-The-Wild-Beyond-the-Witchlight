import book from 'lucide-static/icons/book-open.svg?raw'
import globe from 'lucide-static/icons/globe.svg?raw'
import star from 'lucide-static/icons/star.svg?raw'
import close from 'lucide-static/icons/x.svg?raw'
import { points } from './world/landmarks'
import type { Point, Shot } from './scene'

interface Place {id:string;chapter:number;zh:string;en:string;alias?:string}
declare const __PLACES__: Place[]
export const places=__PLACES__
export const hitherSites=new Set(['downfall','queens-way','tower','telemy','tollway','inn','well','battlefield'])
export const forestSites=new Set(['loomlurch','ring','oak','pool','nib','grandfather'])
export const yonSites=new Set(['motherhorn','henge','mine','beacons'])
export const encounters=new Set(['river','camp','mushrooms','chasm'])
const chapters=['prismeer','carnival','hither','thither','yon','palace']
export function anchor(id:string){
  const place=places.find(p=>p.id===id)
  return place && points[id] ? id : chapters[place?.chapter??0]
}
export function focusShot(id:string):Shot{
  const key=anchor(id), target=points[key]
  const distance=['yon','hither','thither'].includes(key)?23:key==='palace'?16:9
  const eye:Point=[target[0]+distance*.16,target[1]+distance*.72,target[2]+distance*.94]
  return {eye,target}
}
export function atlas(go:(id:string)=>void) {
  const panel=document.createElement('section')
  panel.id='atlas'
  panel.innerHTML=`<div class="atlas-tools"><button title="地点目录">${book}</button>
    <button title="返回全境">${globe}</button></div>
    <div class="directory" hidden>
      <div class="search"><input type="search" placeholder="搜索地点" aria-label="搜索地点">
        <button title="只看收藏" aria-pressed="false">${star}</button><button title="关闭目录">${close}</button>
      </div><div class="places"></div>
    </div>`
  document.body.append(panel)
  const [open,home,filter,dismiss]=panel.querySelectorAll('button')
  const menu=panel.querySelector<HTMLElement>('.directory')!
  const list=panel.querySelector<HTMLElement>('.places')!
  const query=panel.querySelector('input')!
  const saved=new Set<string>()
  try{
    for(const id of JSON.parse(localStorage.getItem('witchlight-stars')??'[]')) saved.add(id)
  }catch{ /* Storage may be disabled for a local presentation. */ }
  function toggle(show:boolean){
    open.ariaExpanded=String(show)
    menu.hidden=!show
    if(show) query.focus()
  }
  open.onclick=()=>toggle(menu.hidden===true)
  home.onclick=()=>{toggle(false);go('prismeer')}
  dismiss.onclick=()=>toggle(false)
  function populate(){
    list.replaceChildren()
    const term=query.value.toLowerCase().replace(/[’']/g,'').trim()
    for(let i=1;i<=5;i++){
      const group=document.createElement('details')
      group.open=true
      const heading=document.createElement('summary')
      heading.textContent=`${i} · ${places.find(p=>p.id===chapters[i])!.zh}`
      group.append(heading)
      for(const p of places.filter(p=>p.chapter===i)){
        if(filter.ariaPressed==='true'&&!saved.has(p.id)) continue
        if(![p.zh,p.en,p.alias??''].join(' ').toLowerCase().replace(/[’']/g,'').includes(term)) continue
        const row=document.createElement('div')
        const place=document.createElement('button'),fav=document.createElement('button')
        const type=encounters.has(p.id)?'遭遇沙盘':p.id==='bavlorna'||p.id==='carnival'||p.id==='palace'||hitherSites.has(p.id)||forestSites.has(p.id)||yonSites.has(p.id)?'立体沙盘':p.chapter===1?'园内设施':p.id==='prismeer'?'全境':points[p.id]?'缩景定位':'区域定位'
        place.innerHTML=`<span>${p.zh}<small>${p.en}</small></span><em>${type}</em>`
        place.onclick=()=>{toggle(false);go(p.id)}
        fav.innerHTML=star
        fav.title=`收藏 · ${p.zh}`
        fav.ariaPressed=String(saved.has(p.id))
        fav.onclick=()=>{
          if(saved.has(p.id)) saved.delete(p.id)
          else saved.add(p.id)
          try{localStorage.setItem('witchlight-stars',JSON.stringify([...saved]))}catch{ /* Session only. */ }
          fav.ariaPressed=String(saved.has(p.id))
          if(filter.ariaPressed==='true') populate()
        }
        row.append(place,fav)
        group.append(row)
      }
      if(group.childElementCount>1) list.append(group)
    }
    if(!list.childElementCount) list.textContent=term?'没有匹配地点':'暂无收藏'
  }
  populate()
  filter.onclick=()=>{filter.ariaPressed=String(filter.ariaPressed!=='true');populate()}
  query.oninput=populate
  return {close:()=>toggle(false),dispose:()=>panel.remove()}
}
