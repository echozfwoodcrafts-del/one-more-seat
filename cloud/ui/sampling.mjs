// Only the small local fingerprint is used to classify changes. Never uploaded.
export function sampler(){
 let previous,changed,probe
 function reset(){previous=null;changed=false}
 function observe(canvas){
  if(!probe){
   const thumb=document.createElement('canvas')
   thumb.width=24;thumb.height=14
   probe=thumb.getContext('2d',{willReadFrequently:true})
  }
  probe.drawImage(canvas,0,0,24,14)
  const pixels=probe.getImageData(0,0,24,14).data
  if(previous){
   let diff=0
   for(let i=0;i<pixels.length;i+=4){
    diff+=Math.abs(pixels[i]-previous[i])+Math.abs(pixels[i+1]-previous[i+1])+Math.abs(pixels[i+2]-previous[i+2])
   }
   if(diff>24*14*3*8)changed=true
  }
  previous=pixels
 }
 function due(elapsed,first){
  if(elapsed<60||(!first&&!changed&&elapsed<120))return false
  changed=false
  return true
 }
 return {observe,due,reset}
}
