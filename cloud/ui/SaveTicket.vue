<script setup>
import {ref} from 'vue'
const props=defineProps(['src','title','side','day'])
const dialog=ref(),preview=ref(''),hint=ref(''),filename=ref(''),pending=ref(false)
async function save(){
 if(pending.value)return
 pending.value=true
 preview.value=props.src
 filename.value=props.title.replace(/[\\/:*?"<>|]/g,'_').slice(0,55)+'-'+props.day+'-'+props.side+'.png'
 hint.value='长按票根，选择「存储图像」或「保存图片」。'
 try{
 if(navigator.share){
 const bytes=Uint8Array.from(atob(preview.value.split(',')[1]),ch=>ch.charCodeAt(0))
 const file=new File([bytes],filename.value,{type:'image/png'})
 const data={files:[file]}
 if(!navigator.canShare||navigator.canShare(data)){
 await navigator.share(data)
 return
 }
 }
 }catch(e){
 if(e.name!=='AbortError')hint.value='没有打开系统分享。请长按下方原图保存。'
 }finally{pending.value=false}
 if(!dialog.value.open)dialog.value.showModal()
}
</script>
<template>
<button :disabled="pending||!src" @click="save">存图片</button>
<dialog ref="dialog" class="photo-dialog ticket-photo">
 <img :src="preview||undefined" alt="票根原图"/>
 <p>{{hint}}</p>
 <button @click="dialog.close()">关闭</button>
 <a :href="preview" :download="filename" class="primary" @click="hint='若下载没有反应，请长按原图。下载的 PNG 也可能在「文件」中。'">下载 PNG</a>
</dialog>
</template>
<style scoped>
.ticket-photo img{width:auto;max-width:100%;max-height:52dvh;display:block;margin:auto;object-fit:contain;-webkit-touch-callout:default;user-select:auto}
</style>
