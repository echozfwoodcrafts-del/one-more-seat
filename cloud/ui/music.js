// Jingle Bells – J. Pierpont, 1857
export function playMusic(){
 const ac=new AudioContext(),gain=ac.createGain();gain.gain.value=.13;gain.connect(ac.destination)
 const verse='76 76 76:2 76 76 76:2 76 79 72 74 76:4 77 77 77 77 77 76 76 76 '
 const song=(verse+'76 74 74 76 74:2 79:2 '+verse+'79 79 77 74 72:4').split(' ')
 let n=0,next=ac.currentTime
 function tick(){
 next=Math.max(next,ac.currentTime)
 while(next<ac.currentTime+.6){
 const [note,d=1]=song[n++%song.length].split(':').map(Number)
 for(const [k,v] of [[1,.48],[2,.12],[3.01,.04],[5.3,.015]]){
 const o=ac.createOscillator(),a=ac.createGain()
 o.frequency.value=440*2**((note-69)/12)*k
 a.gain.setValueAtTime(0,next);a.gain.linearRampToValueAtTime(v,next+.008);a.gain.exponentialRampToValueAtTime(.0001,next+2.1/Math.sqrt(k))
 o.connect(a).connect(gain);o.start(next);o.stop(next+2.2)
 }
 next+=d*.252
 }
 }
 tick();let timer=setInterval(tick,200)
 return ()=>{clearInterval(timer);gain.gain.setTargetAtTime(0,ac.currentTime,.025);setTimeout(()=>ac.close(),180)}
}
