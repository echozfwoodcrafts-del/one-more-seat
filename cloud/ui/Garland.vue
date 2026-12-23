<script setup>
import {strand} from './lights.mjs'
import {member} from './family.js'
import {ref,watch,onMounted,onBeforeUnmount} from 'vue'
const p=defineProps(['messages','flash']),wire=ref()
let art
onMounted(()=>art=strand(wire.value))
watch(()=>p.messages.length,(n,old)=>{for(const m of p.messages.slice(old,n))art?.wave(member(m.who))})
watch(()=>p.flash,x=>{if(x!==false)art?.blink(3)})
onBeforeUnmount(()=>art?.destroy())
</script>
<template><svg class="strand" viewBox="0 0 360 80" aria-hidden="true" ref="wire" shape-rendering="crispEdges"/></template>
