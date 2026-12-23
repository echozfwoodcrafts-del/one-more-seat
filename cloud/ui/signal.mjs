export function signal(g,t){
 const w=g.canvas.width,h=g.canvas.height
 if(t>=1)return
 g.save()
 g.globalAlpha=Math.min(1,(1-t)*3.8)
 let seed=392+Math.floor(t*14)
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let y=0;y<h;y++){
 const strip=Math.exp(-(((y/h-t*1.3+.15)*13)**2))
 for(let x=0;x<w;){
 const v=Math.floor(10+rand()**2*151+strip*56)
 g.fillStyle='rgb('+v+','+v+','+v+')'
 const len=1+Math.floor(rand()**6*(3+strip*16))
 g.fillRect(x,y,len,1);x+=len
 }
 }
 g.globalAlpha*=.65
 g.font='bold 9px monospace';g.fillStyle='black';g.fillRect(6,6,61,13);g.fillStyle='white';g.fillText('NO SIGNAL',11,16)
 g.restore()
}
