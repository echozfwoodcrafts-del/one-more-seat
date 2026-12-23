<script setup>
import {ref,onMounted,onBeforeUnmount} from 'vue'
import {signal} from './signal.mjs'
const props=defineProps(['part','paused'])
const root=ref()
const positions=[[95,212],[324,257],[546,257],[767,212]]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let frame,ctx
const order=[0,2,1,3,1,0,3,2]
function draw(t){
 if(props.part==='stars'){
 const k=Math.floor(t/1.37),phase=t%1.37
 for(let i=0;i<4;i++){
 const strength=i===order[k%8]&&phase<.78?Math.sin(Math.PI*phase/.78)**2:0
 root.value.children[i].style.opacity=strength
 }
 }else{
 const phase=t%5.4
 ctx.clearRect(0,0,120,88)
 if(phase<1.34){
 signal(ctx,phase/1.34)
 }else if(phase>5.1){
 signal(ctx,0)
 root.value.style.opacity=String((phase-5.1)/.3)
 }else{
 ctx.fillStyle='#fffc'
 for(let i=0;i<23;i++)ctx.fillRect((i*37+Math.floor(t*3))%120,(i*53+Math.floor(t*(5+i%4)))%88,1,1)
 }
 if(phase<=5.1)root.value.style.opacity='1'
 }
}
onMounted(()=>{
 if(props.part==='screen')ctx=root.value.getContext('2d')
 let prev=-100,start=performance.now()
 function tick(now){
 frame=requestAnimationFrame(tick)
 if(document.hidden||props.paused||now-prev<40)return
 prev=now
 if(reduced.matches){
 if(ctx)ctx.clearRect(0,0,120,88)
 else draw(0)
 return
 }
 draw((now-start)/1000)
 }
 tick(start)
})
onBeforeUnmount(()=>cancelAnimationFrame(frame))
</script>
<template>
<svg v-if="part==='stars'" ref="root" class="motion" viewBox="0 127 863 234" aria-hidden="true">
 <g v-for="([x,y],i) in positions" :key="i" :transform="'translate('+x+' '+y+')'" opacity="0">
 <path d="M0-14L5-5 14-3 7 4 9 13 0 9 -9 13 -7 4 -14-3 -5-5Z"/>
 <path d="M-25 0h6m38 0h6M0 19v6M-17-17l4 4m26 0 4-4" stroke="black" stroke-width="3"/>
 </g>
</svg>
<canvas v-else ref="root" class="glass" width="120" height="88" aria-hidden="true"/>
</template>
<style scoped>
svg.motion{overflow:visible}
.motion,.glass{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.glass{left:20.833%;top:20.755%;width:47.222%;height:46.792%;border-radius:11.2% / 15.33%;image-rendering:pixelated}
</style>