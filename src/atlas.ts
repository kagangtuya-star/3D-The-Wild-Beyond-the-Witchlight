import book from 'lucide-static/icons/book-open.svg?raw'
import globe from 'lucide-static/icons/globe.svg?raw'
import star from 'lucide-static/icons/star.svg?raw'
import close from 'lucide-static/icons/x.svg?raw'
import back from 'lucide-static/icons/arrow-left.svg?raw'
import { points } from './world/landmarks'
import type { Point, Shot } from './scene'

interface Place {id:string;chapter:number;zh:string;en:string;alias?:string;sheet?:string;scene?:string;encounter?:boolean}
declare const __PLACES__: Place[]
export const places=__PLACES__
export const hitherSites=new Set(['downfall','queens-way','tower','telemy','tollway','inn','well','battlefield'])
export const forestSites=new Set(['loomlurch','ring','oak','pool','nib','grandfather'])
export const yonSites=new Set(['motherhorn','henge','mine','beacons'])
export const encounters=new Set(places.filter(p=>p.encounter).map(p=>p.id))
const chapters=['prismeer','carnival','hither','thither','yon','palace']
export type Region='hither'|'thither'|'yon'
export function isRegion(id:string):id is Region{
  return id==='hither'||id==='thither'||id==='yon'
}
function parentOf(p:Place){
  return p.id==='prismeer'||p.id===chapters[p.chapter]?'prismeer':chapters[p.chapter]
}
export function anchor(id:string){
  const place=places.find(p=>p.id===id)
  const key=place?.scene??id
  return place && points[key] ? key : chapters[place?.chapter??0]
}
export function focusShot(id:string):Shot{
  const key=anchor(id), target=points[key]
  const distance=isRegion(key)?23:key==='palace'?16:9
  const eye:Point=[target[0]+distance*.16,target[1]+distance*.72,target[2]+distance*.94]
  return {eye,target}
}
export function atlas(go:(id:string)=>void) {
  const panel=document.createElement('section')
  panel.id='atlas'
  panel.innerHTML=`<div class="atlas-tools"><button title="地点目录">${book}地点目录</button>
    <button title="返回全境">${globe}</button><button hidden>${back}</button></div>
    <details id="district" hidden><summary></summary><div></div></details>
    <div class="directory" hidden>
      <div class="search"><input type="search" placeholder="地点或图号" aria-label="搜索地点">
        <button title="只看收藏" aria-pressed="false">${star}</button><button title="关闭目录">${close}</button>
      </div><div class="catalogues"><button aria-pressed="true">全部地点</button><button aria-pressed="false">社区地图 · ${places.filter(p=>p.sheet).length}</button></div><div class="places"></div>
    </div>`
  document.body.append(panel)
  const [open,home,up,filter,dismiss]=panel.querySelectorAll('button')
  const district=panel.querySelector<HTMLDetailsElement>('#district')!
  const sites=district.querySelector('div')!
  let chapter=0
  const menu=panel.querySelector<HTMLElement>('.directory')!
  const list=panel.querySelector<HTMLElement>('.places')!
  const query=panel.querySelector('input')!
  const [all,maps]=panel.querySelectorAll<HTMLButtonElement>('.catalogues button')
  function catalogue(sheets:boolean){
    all.ariaPressed=String(!sheets)
    maps.ariaPressed=String(sheets)
    populate()
    list.scrollTop=0
  }
  all.onclick=()=>catalogue(false)
  maps.onclick=()=>catalogue(true)
  const saved=new Set<string>()
  try{
    for(const id of JSON.parse(localStorage.getItem('witchlight-stars')??'[]')) saved.add(id)
  }catch{ /* Storage may be disabled for a local presentation. */ }
  function toggle(show:boolean){
    open.ariaExpanded=String(show)
    menu.hidden=!show
    if(show){
      query.value=''
      filter.ariaPressed='false'
      catalogue(false)
      if(!matchMedia('(pointer:coarse)').matches) query.focus()
    }
  }
  open.onclick=()=>toggle(menu.hidden===true)
  home.onclick=()=>{toggle(false);go('prismeer')}
  dismiss.onclick=()=>toggle(false)
  function populate(){
    list.replaceChildren()
    const term=query.value.toLowerCase().replace(/[’']/g,'').trim()
    const sheets=maps.ariaPressed==='true'
    for(let i=1;i<=5;i++){
      const group=document.createElement('details')
      group.open=sheets||!!term||filter.ariaPressed==='true'||chapter===i
      const heading=document.createElement('summary')
      heading.textContent=`${i} · ${places.find(p=>p.id===chapters[i])!.zh}`
      group.append(heading)
      const rows=places.filter(p=>p.chapter===i&&(!sheets||p.sheet))
      if(sheets) rows.sort((a,b)=>a.sheet!.localeCompare(b.sheet!))
      for(const p of rows){
        if(filter.ariaPressed==='true'&&!saved.has(p.id)) continue
        if(![p.zh,p.en,p.alias,p.sheet].join(' ').toLowerCase().replace(/[’']/g,'').includes(term)) continue
        const row=document.createElement('div')
        const place=document.createElement('button'),fav=document.createElement('button')
        const type=encounters.has(p.id)?'遭遇沙盘':isRegion(p.id)?'区域地图':p.id==='prismeer'?'全境':p.chapter===1&&p.id!=='carnival'?'园内设施':'立体沙盘'
        place.innerHTML=`<span>${p.zh}<small>${p.en}</small></span><em>${p.sheet??type}</em>`
        place.dataset.site=p.id
        if(p.sheet) place.dataset.sheet=p.sheet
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
      if(group.childElementCount>1){
        heading.append(` (${group.childElementCount-1})`)
        list.append(group)
      }
    }
    if(!list.childElementCount) list.textContent=term?'没有匹配地点':'暂无收藏'
  }
  populate()
  filter.onclick=()=>{filter.ariaPressed=String(filter.ariaPressed!=='true');populate()}
  query.oninput=populate
  function locate(id:string){
    const current=places.find(p=>p.id===id)!
    chapter=id==='prismeer'?0:current.chapter
    const parent=parentOf(current)
    up.hidden=parent==='prismeer'
    up.title=up.hidden?'':`返回${places.find(p=>p.id===parent)!.zh}`
    up.onclick=()=>go(parent)
    sites.replaceChildren()
    district.hidden=!isRegion(id)
    if(district.hidden) return
    const children=places.filter(p=>parentOf(p)===id)
    district.querySelector('summary')!.textContent=`${current.zh}地点 · ${children.length}`
    district.open=innerWidth>=960&&innerHeight>=640
    for(const p of children){
      const button=document.createElement('button')
      button.dataset.site=p.id
      button.title=p.en
      button.textContent=p.zh
      if(p.sheet) button.append(Object.assign(document.createElement('em'),{textContent:p.sheet}))
      button.onclick=()=>go(p.id)
      sites.append(button)
    }
  }
  return {locate,close:()=>toggle(false),dispose:()=>panel.remove()}
}
