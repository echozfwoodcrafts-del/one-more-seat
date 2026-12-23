const white='#fff',black='#080808'
export const icons=[
['000010000','000111000','000111000','111111111','011010110','001111100','011111110','011000110','010000010'],
['000111000','001111100','011111110','110111011','111111111','011000110','001111100','011111110','110000011'],
['001111100','011111110','110101011','111111111','100111001','111111111','001111100','011111110','111111111'],
['001000100','011101110','111111111','101111101','111111111','011010110','001111100','000111000','000010000']]
export function pixels(icon){return icon.map((s,i)=>[...s].map((c,j)=>c==='1'?'<rect x="'+j+'" y="'+i+'" width="1" height="1"/>':'').join('')).join('')}
const star="M0 -8L2 -3 8 -2 4 2 5 7 0 4 -5 7 -4 2 -8 -2 -2 -3Z"
export function strand(svg,home=false){
 const ink=home?black:white
 const height=x=>home?18+14*(1-((x-180)/140)**2):6+26*(1-((x-180)/180)**2)
 const xs=home?[53,115,180,245,307]:[28,122,238,332]
 const y0=home?40:0
 let html='<path d="M'+y0+' '+height(y0)+'Q180 '+(home?46:58)+' '+(360-y0)+' '+height(y0)+'" fill="none" stroke="'+ink+'" stroke-width="2"/>'
 xs.forEach((x,i)=>{
 let y=Math.round(height(x))
 html+='<g transform="translate('+x+' '+y+')"><path d="M0 0v8" stroke="'+ink+'" stroke-width="2"/><g transform="translate(0 15)"><path d="'+star+'" fill="'+(home?'white':'black')+'" stroke="'+ink+'" stroke-width="2"/><g class="glint" fill="'+ink+'"><path d="'+star+'"/><path d="M-14 0h3m22 0h3M0 -14v3M0 11v3" stroke="'+ink+'" stroke-width="2"/></g></g></g>'
 })
 if(!home)[73,180,287].forEach((x,i)=>{
 html+='<g transform="translate('+x+' '+Math.round(height(x))+')"><g class="sock"><g transform="rotate('+(i-1)*9+')"><path d="M-3 6V-2Q0 -7 3 -2V6 M-10 11V24L-19 29Q-26 38 -15 41H-7L10 34V11Z" fill="black" stroke="white" stroke-width="2"/><path d="M-18 29Q-9 32 -10 41H-17Q-25 38 -18 29 M3 36Q1 29 10 28V34Z" fill="white"/><rect x="-13" y="4" width="26" height="9" rx="3" fill="white"/><g fill="white" transform="translate(-7 15) scale(1.55)">'+pixels(icons[i])+'</g></g></g></g>'
 })
 svg.innerHTML=html
 const stars=[...svg.querySelectorAll('.glint')],socks=svg.querySelectorAll('.sock')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let timers=[],alive=true
 function later(f,t){let id=setTimeout(()=>{timers=timers.filter(n=>n!==id);if(alive)f()},t);timers.push(id)}
 const ease='cubic-bezier(.77,0,.175,1)'
 function blink(i){
 if(reduced.matches)return
 stars[i].animate([{opacity:home?1:0},{opacity:home?0:1},{opacity:home?1:0}],{duration:480,easing:ease})
 }
 function wave(i){
 const s=socks[i]
 if(!s||reduced.matches||s.getAnimations().length)return
 s.animate([0,13,-8,4,0].map(a=>({transform:'rotate('+a+'deg)',easing:'ease-in-out'})),{duration:900})
 }
 stars.forEach((s,i)=>{
 s.style.opacity=home?1:0
 if(home&&!reduced.matches)s.animate([{opacity:0},{opacity:1}],{delay:300+i*260,duration:240,easing:'ease-out',fill:'backwards'})
 })
 let prev=-1
 function randomBlink(){
 let i=Math.floor(Math.random()*stars.length)
 if(i===prev)i=(i+1)%stars.length
 prev=i;blink(i);later(randomBlink,1600+Math.random()*1900)
 }
 later(randomBlink,home?2400:1800)
 return {wave,blink,destroy(){alive=false;timers.forEach(clearTimeout)}}
}
