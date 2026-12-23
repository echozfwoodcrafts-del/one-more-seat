import {familyURL,member,label} from './family.js'
export const date=t=>new Date(t).toLocaleDateString('sv-SE',{timeZone:'Asia/Shanghai'}).replaceAll('-','.')
const clock=t=>new Date(t).toLocaleTimeString('en-GB',{timeZone:'Asia/Shanghai',hour:'2-digit',minute:'2-digit'})
async function load(src){
 const im=new Image();im.src=src
 try{await Promise.race([im.decode(),new Promise((_,fail)=>setTimeout(fail,4000))]);return im}catch{return null}
}
export async function drawTicket(o,back=false,stamp=true){
 const c=document.createElement('canvas');c.width=900;c.height=1600
 const g=c.getContext('2d')
 await Promise.all(['MoviePixel','MovieExtra'].map(f=>document.fonts.load('40px '+f).catch(()=>{})))
 const box=(x,y,w,h,color='#080808')=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
 const dot=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 function text(s,y,size,max=755,x=450){
 g.fillStyle='#090909';g.textAlign='center';g.font='bold '+size+'px MoviePixel,MovieExtra,monospace'
 g.fillText(s,x,y,max)
 }
 let seed=parseInt(o.id.slice(0,8),16)
 const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
 box(0,0,900,1600,'white')
 for(let i=0;i<29000;i++)box(rand()*900,rand()*1600,2,2,'#1111')
 g.lineWidth=3;g.beginPath();g.roundRect(36,54,828,1492,24);g.stroke()
 text('☆ ONE MORE SEAT ☆',153,62)
 function film(im,y,h){
 box(72,y,756,h)
 for(let i=0;i<7;i++)for(const x of [84,787])box(x,y+16+i*(h-62)/6,28,28,'white')
 if(!im)return
 const r=Math.max(648/im.width,(h-16)/im.height)
 g.save();g.beginPath();g.rect(126,y+8,648,h-16);g.clip()
 g.drawImage(im,450-im.width*r/2,y+h/2-im.height*r/2,im.width*r,im.height*r);g.restore()
 }
 const fs=o.frames,three=o.chat.some(m=>member(m.who)===2)||o.guests?.includes('guest')
 const hero=fs.slice().reverse().find(f=>f.mark)||fs[o.pick]||fs[Math.floor(fs.length/2)]
 if(!back){
 film(hero&&await load(hero.img),197,382)
 text(o.title,675,52)
 box(80,720,574,3);box(80,837,574,3)
 text(date(o.start)+'  '+clock(o.start),795,39,564,366)
 if(stamp){
 g.save();g.translate(745,773);g.rotate(-.24);g.strokeStyle='#aa1936';g.lineWidth=7
 for(const r of [84,73]){g.beginPath();g.arc(0,0,r,0,7);g.stroke()}
 for(let i=0;i<6;i++){
 g.rotate(Math.PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,58);g.moveTo(-14,43);g.lineTo(0,30);g.lineTo(14,43);g.stroke()
 }
 g.restore()
 }
 const portrait=await load(familyURL(three))
 if(portrait)g.drawImage(portrait,111,913,678,375)
 text((three?['viewer','partner','guest']:['viewer','partner']).map(label).join(' · '),1348,44)
 for(let x=104;x<795;){const w=3+Math.floor(rand()*9);box(x,1395,w,103);x+=w+4+Math.floor(rand()*7)}
 }else{
 text(o.title,240,48)
 const selected=fs.length?[fs[0],hero,fs.at(-1)]:[]
 const pics=await Promise.all(selected.map(f=>load(f.img)))
 pics.forEach((im,i)=>{if(im)g.drawImage(im,70+i*255,307,245,160)})
 text(date(o.start)+'  '+clock(o.start)+' – '+clock(o.end),554,38)
 const lines=['viewer','partner','guest'].map((who,i)=>o.chat[o.quotes?.[i]]?.who===who?o.chat[o.quotes[i]]:o.chat.find(q=>q.who===who))
 lines.forEach((m,i)=>{if(m)text(label(m.who)+'  '+m.text.slice(0,30),650+i*85,32)})
 text('散 场',1020,46)
 const review=Array.from(o.review||'')
 for(let j=0;j<5;j++)text(review.slice(j*20,(j+1)*20).join(''),1110+60*j,34)
 }
 for(let i=54;i<850;i+=18)box(i,891,8,4)
 g.globalCompositeOperation='destination-out'
 for(let x=0;x<=900;x+=75){dot(x,0,22);dot(x,1600,22)}
 dot(0,893,33);dot(900,893,33)
 return c.toDataURL()
}
