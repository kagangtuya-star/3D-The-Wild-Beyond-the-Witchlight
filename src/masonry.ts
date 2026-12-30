import { Model } from './diorama'
import { at, brass, cos, hypot, sin, tau, type Point } from './hither/craft'

export type XY=[number,number]
export const circle=(x:number,z:number,r:number,n=24):XY[]=>Array.from({length:n},(_,i)=>[x+r*sin(i*tau/n),z+r*cos(i*tau/n)])
export const rect=(x:number,z:number,a:number,b:number):XY[]=>[[x-a,z-b],[x+a,z-b],[x+a,z+b],[x-a,z+b]]
export function inside(points:XY[],x:number,z:number){
  let odd=false
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const [a,b]=points[i],[c,d]=points[j]
    if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a) odd=!odd
  }
  return odd
}
type Plan={outline:XY[],h:number,open:boolean}
export class Mason extends Model{
  colors=[0x676080,0x787290,0x746789,0x565675]
  edge=0x373453
  trim=brass
  paving=[0x9b8c97,0x887e92,0x96879a]
  glass=0xff482e
  lancets=false
  plans:Plan[]=[]
  doors:XY[]=[]
  hall(outline:XY[],h=6.096,open=false){
    this.plans.push({outline,h,open})
    this.deck.ground.push((x,z)=>inside(outline,x,z))
  }
  link(path:XY[],width=2.85,h=4.6,open=false){
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[u,d]=path[i],l=hypot(x-u,z-d)
      const a=(d-z)/l*width/2,b=(x-u)/l*width/2
      this.hall([[x+a,z+b],[u+a,d+b],[u-a,d-b],[x-a,z-b]],h,open)
    }
  }
  // Intersect the individual convex room footprints. Shared spans become openings,
  // including curved passages; the remaining spans are also the walk barriers.
  build(){
    const {y,base,high,walls}=this.deck
    for(const [index,room] of this.plans.entries()){
      const {outline,h,open}=room
      const [cx,cz]=outline.reduce(([x,z],[a,b])=>[x+a/outline.length,z+b/outline.length],[0,0])
      const d=index*.0014
      const stone=this.pick(this.paving)
      this.group=base
      this.profile(2,outline.length,(i,j)=>j===2?[cx,y+d,cz]:[outline[i][0],y+d-(j?0:.53),outline[i][1]],
        (_,j)=>j?stone:this.edge)
      if(!open){
        this.group=high
        this.profile(1,outline.length,(i,j)=>j?[cx,y+h-.08-d,cz]:[outline[i][0],y+h-.08-d,outline[i][1]],()=>this.edge)
      }
      for(let i=0;i<outline.length;i++){
        const [x,z]=outline[i],[u,v]=outline[(i+1)%outline.length]
        const len=hypot(u-x,v-z),a=Math.atan2(z-v,u-x),n=Math.ceil(len/.26)
        const dx=(u-x)/len,dz=(v-z)/len
        const point=(t:number,b:number,s=0):Point=>[x+dx*t-dz*s,y+b,z+dz*t+dx*s]
        let begin=0
        for(let k=0;k<=n;k++){
          const t=len*k/n,[p,,q]=point(t+len/n/2,0)
          if(k<n&&!this.doors.some(([a,b])=>hypot(a-p,b-q)<1.18)&&
            !this.plans.some(other=>room!==other&&inside(other.outline,p,q))) continue
          if(k>begin){
            const start=len*begin/n,l=t-start,c=start+l/2
            const [ax,,az]=point(start,0)
            walls.push((x,z)=>Math.abs((x-ax)*dz-(z-az)*dx)<.36&&Math.abs((x-ax)*dx+(z-az)*dz-l/2)<l/2+.19)
            this.group=base
            this.box(point(c,.47),[l+.08,.98,.5],this.pick(this.colors),a,'paint')
            for(const b of [.11,.99]) this.box(point(c,b),[l+.12,.14,.61],this.edge,a,'paint')
            if(h<1.2){begin=k+1;continue}
            this.group=high
            const sections=Math.ceil(l/2.7)
            for(let s=0;s<sections;s++){
              const width=l/sections,m=start+(s+.5)*width
              this.box(point(m,(h+1)/2),[width+.035,h-1,.47],this.pick(this.colors),a,'paint')
              this.box(point(m,h-.38),[width+.08,.37,.67],this.edge,a,'paint')
              this.box(point(m,h-.53),[width+.1,.067,.71],this.trim,a,'paint')
              if(width<1.15||h<3.2) continue
              if(this.lancets&&h>5&&(s+i)%3!==0){
                const crest=h*.7
                for(const k of [-1,0,1]){
                  const b=crest-.89*Math.abs(k)
                  this.box(point(m+k*.36,(b+1.46)/2),[.34,b-1.46,.59],
                    [0xff847a,0x77bada,0xf7b656][(i+s+k+1)%3],a,'light')
                  this.piece('leaf',point(m+k*.36,b),[.23,.84,.48],this.trim,[0,a,0])
                }
                for(const k of [-1,1]) this.box(point(m+k*.63,crest/2+.39),[.12,crest-1,.73],this.trim,a,'paint')
                for(const b of [1.42,crest*.64,crest-.87]) this.box(point(m,b),[1.46,.13,.73],this.edge,a,'paint')
              }else if((s+i)%3===1){
                this.box(point(m,2.09),[.89,1.96,.54],this.edge,a,'paint')
                this.box(point(m,2.08),[.62,1.62,.57],this.glass,a,'light')
                this.piece('leaf',point(m,2.83),[.51,.69,.47],this.glass,[0,a,0],'light')
                this.box(point(m,2.23),[.071,2.22,.63],this.trim,a,'paint')
                this.box(point(m,2.41),[.91,.09,.6],this.edge,a,'paint')
              }else{
                this.box(point(m,(h+1)/2),[.35,h-1,.81],this.edge,a,'paint')
                this.piece('leaf',point(m,h-.85),[.32,.78,.63],this.trim,[0,a,0])
              }
            }
          }
          begin=k+1
        }
      }
    }
    this.plans=[]
    this.doors=[]
    this.group=base
  }
  spire(x:number,z:number,y:number,r:number,h:number,lean:number,colors:number[]){
    const rows=9,n=22
    const p=(i:number,j:number)=>{
      const t=(Math.floor(j/2)+(j%2)*.99)/rows,a=i*tau/n
      const rad=r*(.04+.96*(1-t)**1.7)*(1+.042*cos(8*a)+(j%2?-.11:0))
      return at(x+lean*t*t,z+.12*r*sin(t*4),a,rad,y+t*h+.06*r*sin(a*3+t))
    }
    const lastRow=2*rows-1
    this.profile(lastRow,n,p,(i,j)=>j%2?this.edge:colors[(Math.floor(j/2)+Math.floor(i/3))%colors.length])
    for(let i=0;i<n;i+=3){
      for(let j=0;j<rows;j++) this.beam(p(i,j*2),p(i,Math.min(lastRow,j*2+2)),r*.017,this.trim,true)
      this.piece('leaf',p(i,0),[r*.078,.18*r,r*.078],this.trim)
    }
    const [a,b,c]=p(0,lastRow)
    this.piece('round',[a,b,c],[r*.081,r*.081,r*.081],this.trim)
    this.piece('leaf',[a,b+r*.27,c],[.043*r,r*.33,.043*r],this.trim)
  }
  spiral(x:number,z:number,r:number,bottom:number,top:number,turns:number,phase=0){
    const n=Math.ceil((top-bottom)/.19)
    for(let i=0;i<n;i++){
      const a=phase+i*tau*turns/n,b=phase+(i+1)*tau*turns/n,y=bottom+(i+1)*(top-bottom)/n
      this.box(at(x,z,a,r,y-.11),[r*tau*turns/n*1.48,.23,1.42],this.pick(this.paving),a,'paint')
      if(i%3===0) this.beam(at(x,z,a,r+.63,y),at(x,z,a,r+.63,y+1),.045,this.edge,true)
      this.beam(at(x,z,a,r+.63,y+.91),at(x,z,b,r+.63,y+1.1),.058,this.trim,true)
    }
  }
}
