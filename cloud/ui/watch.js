export function capture(v,w=960){
 const c=document.createElement('canvas');c.width=Math.min(w,v.videoWidth);c.height=Math.round(c.width*v.videoHeight/v.videoWidth)
 c.getContext('2d').drawImage(v,0,0,c.width,c.height)
 return c
}
export const jpeg=c=>c.toDataURL('image/jpeg',.85)
export function sheet(frames,compact=false){
 const c=document.createElement('canvas'),w=compact?240:300,h=compact?Math.round(frames[0].c.height*w/frames[0].c.width):frames[0].c.height
 c.width=3*w;c.height=h*3
 const g=c.getContext('2d');g.fillStyle='black';g.fillRect(0,0,c.width,c.height)
 frames.forEach(({at,c},i)=>{let x=i%3*w,y=Math.floor(i/3)*h;g.drawImage(c,x,y,w,h);g.fillStyle='#000b';g.fillRect(x,y+h-22,78,22);g.fillStyle='white';g.font='15px monospace';g.fillText(at.toFixed(1)+'s',x+5,y+h-5)})
 return compact?c.toDataURL('image/jpeg',.70):jpeg(c)
}
export function subtitles(raw){
 const num=s=>s.replace(',','.').split(':').reduce((a,b)=>a*60+Number(b),0)
 return raw.replaceAll('\r','').split(/\n\s*\n/).flatMap(block=>{
 const lines=block.split('\n'),i=lines.findIndex(l=>l.includes('-->'));if(i<0)return []
 const [s,e]=lines[i].trim().split(/\s*-->\s*/)
 const start=num(s),end=num(e.split(' ')[0]),text=lines.slice(i+1).join('\n').replace(/<[^>]*>/g,'')
 return end>start&&text?[{start,end,text}]:[]
 })
}
