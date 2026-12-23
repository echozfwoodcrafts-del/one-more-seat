<script setup>
import {computed,ref} from 'vue'
const props=defineProps(['library'])
defineEmits(['play'])
const series=ref(''),season=ref(null)
const groups=computed(()=>[...new Set(props.library.map(m=>m.series).filter(Boolean))])
const episodes=computed(()=>props.library.filter(m=>m.series===series.value).sort((a,b)=>a.season-b.season||a.episode-b.episode))
const seasons=computed(()=>[...new Set(episodes.value.map(m=>m.season))])
function position(id){
 try{return Number(localStorage.getItem('cinema:seek:'+id))||0}catch{return 0}
}
function label(m){
 const n=position(m.id)
 return n?'续看 '+Math.floor(n/60)+':'+String(n%60).padStart(2,'0'):'▷'
}
</script>
<template>
<template v-if="!series">
<button v-for="name in groups" :key="name" @click="series=name">{{name}}　›</button>
<button v-for="m in library.filter(x=>!x.series)" :key="m.id" @click="$emit('play',m)">{{m.title}}　{{label(m)}}</button>
</template>
<template v-else>
<button @click="season===null?series='':season=null">‹　{{series}}</button>
<template v-if="season===null"><button v-for="n in seasons" :key="n" @click="season=n">第 {{n}} 季　›</button></template>
<template v-else><button v-for="m in episodes.filter(x=>x.season===season)" :key="m.id" @click="$emit('play',m)">第 {{m.episode}} 集　{{label(m)}}</button></template>
</template>
</template>
