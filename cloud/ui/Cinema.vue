<script setup>
import Garland from './Garland.vue'
import Avatar from './Avatar.vue'
import {member,label} from './family.js'
import {signal} from './signal.mjs'
const noise=ref(),tuning=ref(false)
let raf
function openShow(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 tuning.value=true
 nextTick(()=>{
 const g=noise.value?.getContext('2d')
 if(!g)return
 const start=performance.now()
 function frame(now){
 const t=(now-start)/860
 if(t>=1||!noise.value){tuning.value=false;return}
 g.clearRect(0,0,192,108);signal(g,t)
 raf=requestAnimationFrame(frame)
 }
 frame(start)
 })
}
import SaveTicket from './SaveTicket.vue'
import {sampler} from './sampling.mjs'
const detector=sampler()
let firstGrid=true
function initialSpeed(){
 try{
 const value=Number(localStorage.getItem('cinema-interval-v2'))
 return [18,27,45,90].includes(value)?value:0
 }catch{return 0}
}
function changeSpeed(value){
 speed.value=value
 try{localStorage.setItem('cinema-interval-v2',String(value))}catch{}
 detector.reset();firstGrid=true;frames=[]
 if(v.value)next=v.value.currentTime+(value||60)/9
}
import Hall from "./Hall.vue"
import {ref,onMounted,onBeforeUnmount,nextTick} from 'vue'
import {drawTicket,date} from './ticket.js'
import {capture,jpeg,sheet,subtitles} from './watch.js'
import {formatTime} from './time.ts'
const baseTicket=ref(''),v=ref(),library=ref([]),tickets=ref([]),scene=ref('home'),show=ref(),src=ref(''),note=ref(''),error=ref(''),drawer=ref(false),subtitle=ref(''),chat=ref(),front=ref(''),back=ref(''),flip=ref(false),more=ref(false),original=ref(false),book=ref(false),idx=ref(0),busy=ref(false)
const bridged=ref(false),offer=ref(null),picked=ref(null),catOnline=ref(false)
let refreshID=0
async function refresh(){
 const id=++refreshID
 const data=await api({type:'seats'}).catch(()=>({}))
 if(id===refreshID){offer.value=data.offer||null;bridged.value=!!data.bridge}
}
const entered=ref(false),lobby=ref(false),speed=ref(initialSpeed()),flash=ref(false)
const model=Number(new URLSearchParams(location.search).get('tv'))||3
let pending=[],spark
async function launch(m,file){
 if(lobby.value){if(!confirm('先结束正在放映的电影？'))return;if(!await finish())return;clearInterval(timer);lobby.value=false}
 await play(m,file)
}
function showTicket(i,book){
 if(lobby.value){error.value='请先散场再打开旧票';setTimeout(()=>error.value='',1800);return}
 open(i,book)
}
async function rename(title){
 const id=lobby.value?show.value.id:tickets.value[0]?.id
 if(!id)return
 const o=await api({type:'rename',id,title})
 if(lobby.value){show.value.title=title;return}
 await display(o);await saveFront(o)
}
async function saveFront(o){
 const img=new Image();img.src=front.value;await img.decode()
 const c=document.createElement('canvas');c.width=450;c.height=800;c.getContext('2d').drawImage(img,0,0,450,800)
 await api({type:'ticket',id:o.id,image:jpeg(c)})
}
const confirmBox=ref(),selected=ref(),removing=ref(false),wipeStatus=ref(''),wiped=ref(false)
function wipe(item){
 selected.value=item;wipeStatus.value='';wiped.value=false
 confirmBox.value.showModal()
}
async function confirmWipe(){
 if(removing.value||wiped.value)return
 const item=selected.value
 removing.value=true;wipeStatus.value=''
 try{
 const result=await api({type:'wipe',id:item.id})
 if(!result.ok)throw Error('未收到清除确认')
 item.wiped=true;item.hasShots=false;delete item.front
 if(show.value?.id===item.id){
 show.value=null;front.value=back.value=baseTicket.value=''
 }
 wiped.value=true
 }catch(e){wipeStatus.value='未确认清除 · '+e.message+'，可重试'}
 finally{removing.value=false}
}
let cueCursor=0,cues=[],last=0,next=0,frames=[],watched=0,sequence=Promise.resolve(),timer,wall=0
const issuing=ref(false),newId=ref(''),hasSubs=ref(false)
async function api(data){
 const abort=new AbortController(),alarm=setTimeout(()=>abort.abort(),15000)
 try{
 const body=JSON.stringify(data)
 if(new Blob([body]).size>6900000)throw Error('图片太大')
 const r=await fetch('./event',{method:'POST',headers:{'Content-Type':'application/json'},body,signal:abort.signal})
 if(!r.ok)throw Error(({401:'登录已过期',403:'登录已过期',413:'图片太大',503:'影院暂时无法连接'})[r.status]||'请求失败 '+r.status)
 return await r.json()
 }catch(e){
 if(e.name==='AbortError')throw Error('网络超时')
 if(e instanceof TypeError)throw Error('网络连接中断')
 throw e
 }finally{clearTimeout(alarm)}
}
function queue(data){
 const p={id:show.value.id,at:v.value?.currentTime||0,watched,...data}
 const task=sequence.then(()=>api(p))
 sequence=task.catch(e=>{error.value=e.message})
 return task
}
async function home(){
 clearInterval(timer);book.value=false;error.value=''
 tickets.value=await (await fetch('./tickets')).json()
 scene.value='home'
 library.value=await (await fetch('./library')).json()
}
onMounted(()=>home().catch(()=>error.value='片库暂时无法连接'))
onBeforeUnmount(()=>{clearInterval(timer);cancelAnimationFrame(raf);clearTimeout(spark)})
function reset(){detector.reset();firstGrid=true;cueCursor=last=v.value.currentTime;next=last+(speed.value?0:60/9);frames=[];subtitle.value='';wall=performance.now()}
async function chooseLocal(event){
 const input=event.currentTarget,file=input.files?.[0]
 if(!file)return
 input.value=''
 if(!file.type.startsWith('video/')&&!/\.(mp4|m4v|mkv|webm|mov|avi|3gp|ts|ogv)$/i.test(file.name)){
  error.value='请选择视频文件，例如 MP4 或 WebM'
  return
 }
 try{await launch({title:file.name.replace(/\.[^.]+$/,'')||file.name},file)}
 catch{error.value='暂时无法开场，请刷新页面重试'}
}
let seekKey='',saved=-1
function restore(){
 if(!seekKey)return
 try{
  const sec=Number(localStorage.getItem(seekKey))
  if(sec>=5&&sec<v.value.duration-5)v.value.currentTime=sec
 }catch{}
}
function remember(){
 const el=v.value
 if(!seekKey||!el||!Number.isFinite(el.duration)||el.seeking)return
 const sec=Math.floor(el.currentTime)
 if(sec===saved)return
 saved=sec
 try{
  if(el.ended||sec>=el.duration-5)localStorage.removeItem(seekKey)
  else if(sec>=5)localStorage.setItem(seekKey,String(sec))
 }catch{}
}
async function play(m,file){
 if(busy.value)return
 busy.value=true
 const key=picked.value
 try{
 try{show.value=await api({type:'start',title:m.title,year:m.year,offer:key})}
 catch(e){error.value=key?'第三席的座位已过期，请重新邀请':e.message;return}
 finally{picked.value=null;offer.value=null}
 catOnline.value=!!show.value.guests;error.value=''
 seekKey=file?'':'cinema:seek:'+m.id;saved=-1
 src.value=file?URL.createObjectURL(file):'./video/'+m.id
 detector.reset();firstGrid=true;cueCursor=watched=last=0;next=speed.value?0:60/9;wall=performance.now();frames=[];cues=pending;hasSubs.value=!!cues.length;pending=[];subtitle.value=note.value=error.value='';drawer.value=false;scene.value='watch';openShow()
 await nextTick();v.value.play().catch(()=>{})
 timer=setInterval(poll,1500)
 }finally{busy.value=false}
}
async function poll(){
 const o=show.value,id=o.id
 const data=await api({type:'poll',id}).catch(()=>null)
 if(!data||show.value.id!==id||scene.value!=='watch')return
 catOnline.value=!!data.catOnline; if(issuing.value)return
 if(error.value.includes('请再点票根'))return
 if(data.delayed)error.value='陪看消息延迟，影片可继续播放';else if(error.value.startsWith('陪看消息'))error.value=''
 if(data.chat.length>o.chat.length){o.chat=data.chat;scrollChat()}
}
async function scrollChat(){await nextTick();if(chat.value)chat.value.scrollTop=chat.value.scrollHeight}
function captions(from,to){return cues.filter(q=>q.end>from&&q.start<=to).map(q=>({second:q.start,line:q.text}))}
function step(){
 const el=v.value,t=el.currentTime
 if(el.seeking||el.paused||el.readyState<2||busy.value)return
 const now=performance.now()
 if(t<last||t-last>4)reset()
 watched+=Math.max(0,Math.min((t-last)/el.playbackRate,(now-wall)/1000+.1));last=t;wall=now
 subtitle.value=captions(t,t).map(q=>q.line).join(' ')
 if(t+1e-6<next)return
 const c=capture(el,300)
 const smart=speed.value===0
 if(smart)detector.observe(c)
 frames.push({at:t,c})
 if(frames.length>9)frames.shift()
 next=Math.max(next+(speed.value||60)/9,t+.1)
 if(frames.length===9&&(!smart||detector.due(t-cueCursor+1e-6,firstGrid))){
 firstGrid=false
 if(smart)next=t+60/9
 const data={type:'grid',image:sheet(frames,true),still:jpeg(capture(el)),cues:captions(cueCursor,t)}
 cueCursor=t;frames=[];queue(data).catch(()=>{})
 }
}
async function send(mark){
 const el=v.value,text=note.value.trim()
 if(busy.value||el.readyState<2||el.seeking||(!mark&&!text))return
 const at=el.currentTime;note.value=''
 if(mark&&document.querySelector('.strand')?.getBoundingClientRect().width){const box=document.querySelector('.strand').getBoundingClientRect()
 const button=document.querySelector('#mark').getBoundingClientRect()
 flash.value=(button.left+button.width/2-box.left)/box.width*390;clearTimeout(spark);spark=setTimeout(()=>flash.value=false,500)}
 try{
 const o=await queue({type:mark?'mark':'chat',text,image:jpeg(capture(el)),cues:captions(at,at)})
 show.value=o;scrollChat()
 }catch{note.value=text}
}
async function attach(e){if(!e.target.files.length)return;cues=subtitles(await e.target.files[0].text());hasSubs.value=!!cues.length;error.value=cues.length?'':'请选用 SRT 或 VTT 字幕';if(!v.value)pending=cues;else step()}
async function display(o){
 show.value=o;flip.value=more.value=original.value=false
 ;[front.value,back.value,baseTicket.value]=await Promise.all([drawTicket(o),drawTicket(o,true),drawTicket(o,false,false)])
 scene.value='ticket'
}
async function finish(){
 if(busy.value||scene.value!=='watch')return
 issuing.value=busy.value=true;error.value='';lobby.value=false
 const el=v.value
 remember();el.pause();clearInterval(timer)
 try{
 let data={type:'end'}
 try{
 if(el.readyState>=2&&el.videoWidth){
 const still=jpeg(capture(el))
 const image=frames.length?sheet(frames):still
 if([image,still].every(s=>s.startsWith('data:image/jpeg;base64,/9j/')))data={type:'end',image,still,cues:captions(cueCursor,el.currentTime)}
 }
 }catch{/* A missing final frame must not block issuing a ticket. */}
 const o=await queue(data).catch(e=>{
 if(data.image&&['图片太大','请求失败 400'].includes(e.message))return queue({type:'end'})
 throw e
 })
 error.value=''
 await display(o)
 newId.value=o.id
 if(src.value.startsWith('blob:'))URL.revokeObjectURL(src.value)
 saveFront(o).catch(()=>error.value='票已存好，封面暂未同步')
 let count=0
 timer=setInterval(async()=>{
  if(scene.value!=='ticket'||show.value.id!==o.id||++count>90){clearInterval(timer);return}
  const update=await api({type:'poll',id:o.id}).catch(()=>null)
  if(!update||scene.value!=='ticket'||show.value.id!==o.id)return
  const newer=JSON.stringify([update.catReview,update.review,update.pick,update.quotes,update.chat.length])
  if(newer===JSON.stringify([o.catReview,o.review,o.pick,o.quotes,o.chat.length]))return
  Object.assign(o,update);show.value={...o}
  back.value=await drawTicket(o,true)
  if(o.marks===0&&o.pick!=null){
    front.value=await drawTicket(o);baseTicket.value=await drawTicket(o,false,false)
    await saveFront(o).catch(()=>{})
  }
 },3000)
 return true
 }catch(e){
 error.value=(show.value?.end?'票面生成失败':'散场未确认')+' · '+e.message+'，请再点票根重试'
 timer=setInterval(poll,1500)
 return false
 }finally{busy.value=issuing.value=false}
}
async function open(i,asBook=true){
 idx.value=i;book.value=asBook
 await display(await api({type:'get',id:tickets.value[i].id}))
}
async function clear(){if(confirm('清除这场的票、对话和全部截图？')){await api({type:'clear',id:show.value.id});home()}}
</script>
<template>
<main :class="scene">
<Hall :bridged="bridged" :offer="offer" @choose="picked=$event" @refresh="refresh" :fresh="newId" @blinked="newId=''" v-if="scene==='home'||lobby" :tickets="tickets" :library="library" :video="lobby?v:null" :type="model" :opened="entered" :interval="speed" :title="show?.title" @opened="entered=true" @resume="lobby=false" @play="launch" @local="chooseLocal" @open="showTicket" @speed="changeSpeed" @subs="attach" @clear="wipe" @rename="rename"/>
<template v-if="scene==='watch'">
 <header><button aria-label="回到大厅" :disabled="busy" @click="lobby=true">‹</button><strong>{{show.title}}</strong><label class="tool" :class="{active:hasSubs}" aria-label="字幕"><svg viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M6 11h12M6 15h8"/></svg><input type="file" accept=".srt,.vtt" @change="attach"></label>
 <button class="tool active" :disabled="busy" aria-label="散场" @click="finish"><span role="status" v-if="issuing">出票中…</span><svg v-else viewBox="0 0 24 24"><path d="M2 6h20v4a2 2 0 0 0 0 4v4H2v-4a2 2 0 0 0 0-4Z M15 7v1m0 3v2m0 3v1"/></svg></button></header>
 <div class="screen"><video ref="v" :src="src" controls playsinline crossorigin @loadedmetadata="restore" @pause="remember" @timeupdate="remember();step()" @seeking="reset" @seeked="reset" @ended="finish" @error="error='浏览器无法播放此文件'"></video><Garland :messages="show.chat" :flash="flash"/>
 <canvas v-if="tuning" class="noise" ref="noise" width="192" height="108" aria-hidden="true"></canvas>
 <div class="caption">{{subtitle}}</div></div>
 <button id="toggle" @click="drawer=!drawer">{{drawer?'收起':'聊天'}}</button>
 <aside :class="{open:drawer}">
 <div class="bar"><span>{{show.guests?(catOnline?"三人一起看":"第三席已离席"):"一起看"}}</span> <small>{{formatTime(watched)}}　·　已留 {{show.marks}} 帧</small></div>
 <div ref="chat" class="chat"><p :class="{mine:q.who==='viewer'}" v-for="(q,i) in show.chat"  :key="i"><Avatar :n="member(q.who)"/><span><small>{{label(q.who)}} · {{formatTime(q.at)}}</small>{{q.text}}</span></p></div>
 <form @submit.prevent="send(false)"><input v-model="note" placeholder="说句话…" maxlength="500"><button :disabled="!note.trim()">发送</button><button type="button" id="mark" @click="send(true)">这里这里</button></form>
 </aside>
</template>
<template v-else-if="scene==='ticket'">
 <header><button @click="home">‹ 电影院</button><span>{{book?'票根夹':date(show.start)}}</span><SaveTicket :src="flip?back:front" :title="show.title" :side="flip?'背面':'正面'" :day="date(show.start)"/></header>
 <div class="center" :class="{album:book}"><div class="ticketwrap" :key="show.id">
 <button class="face" :class="{flip}" @click="flip=!flip;more=original=false"><img :src="baseTicket"><img class="stamp" :src="front"><img class="rear" :src="back"></button>
 <button v-if="flip" class="night" @click="more=!more">那天晚上 ›</button>
 </div><nav v-if="book"><button :disabled="idx===0" @click="open(idx-1)">‹</button>{{idx+1}} / {{tickets.length}}<button :disabled="idx+1===tickets.length" @click="open(idx+1)">›</button></nav><small v-else>轻点票面翻转</small>
 <article v-if="more"><p>一起看了 {{formatTime(show.watched)}}　·　这里这里 × {{show.marks}}</p><p v-if="show.catReview">{{label("guest")}} · {{show.catReview}}</p><p v-if="show.memory">{{show.memory}}</p><button @click="original=!original">那晚的对话</button>　<button @click="clear">清除这一场</button><div v-if="original"><p v-for="q in show.chat">{{label(q.who)}}　{{q.text}}<img v-if="q.img" :src="q.img"></p></div></article>
 </div>
</template>
<dialog ref="confirmBox" class="photo-dialog" @cancel="removing&&$event.preventDefault()">
 <template v-if="selected">
 <strong>{{wiped?'截图已清除':'清除这场的截图？'}}</strong>
 <p>{{selected.title}} · {{date(selected.start)}} {{new Date(selected.start).toLocaleTimeString('zh-CN',{timeZone:'Asia/Shanghai'})}}</p>
 <p>{{wiped?'票根和文字已保留。':'会移除电影截图、票面剧照和对话配图，保留票根和文字。清除后无法恢复。'}}</p>
 <p role="status" v-if="wipeStatus">{{wipeStatus}}</p>
 <button :disabled="removing" @click="confirmBox.close()">{{wiped?'完成':'取消'}}</button>
 <button v-if="!wiped" class="primary" :disabled="removing" @click="confirmWipe">{{removing?'清除中…':'确认清除'}}</button>
 </template>
</dialog>
<p v-if="error" role="alert">{{error}}</p>
</main>
</template>
<style>
*{box-sizing:border-box}body{font:15px system-ui;color:#eee}main{max-width:880px;margin:auto;padding:18px;min-height:100dvh}button,input,label,a{font:inherit;color:inherit;background:none;border:none;cursor:pointer;text-decoration:none}button{padding:6px}button:disabled{opacity:.4}input[type=file]{display:none}header,.bar,form,nav{display:flex;align-items:center;justify-content:space-between;gap:12px}header{min-height:52px;font-size:14px}h1{font-size:28px}h3{font-size:17px}small{font-size:12px;color:#aaa}img,video{display:block;width:100%}.movie{display:flex;width:100%;padding:0;align-items:center;gap:16px;text-align:left;margin-bottom:18px}.movie video{width:38%;border-radius:5px}.movie span,header strong{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.movie small,.chat small{display:block;margin:6px 0}.shelf{display:flex;overflow:auto;padding:8px 0 20px}.shelf button{flex:none;width:74%;padding:0;margin-right:-36%;position:relative;filter:drop-shadow(3px 0 5px #000)}.shelf button:first-child{z-index:5}.shelf button:last-child{margin:0}.shelf p{color:#aaa}
.watch,.ticket{padding:0;display:flex;flex-direction:column;height:100dvh;min-height:0}.watch header,.ticket header,.bar{padding:0 16px}.screen{position:relative;background:black}.screen video{aspect-ratio:16/9;max-height:54dvh}.caption{position:absolute;bottom:29%;width:100%;text-align:center;white-space:pre-line;text-shadow:1px 1px 3px black,-1px -1px 2px black;color:white;pointer-events:none}aside{min-height:0;flex:1;display:flex;flex-direction:column}.bar{margin:18px 0 0}.chat{flex:1;overflow:auto;padding:0 16px;overflow-wrap:anywhere}.chat p{margin:20px 0}form{gap:4px;padding:12px 10px calc(14px + env(safe-area-inset-bottom));background:#1b1d20;font-size:14px}form input{min-width:0;flex:1;padding:11px;background:#292a2e;border-radius:6px}#mark{background:#eee;color:#171717;border-radius:6px;padding:10px}#toggle{display:none}
.ticket{background:#060606}.center{flex:1;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:25px;padding:10px;perspective:1200px}.ticketwrap{width:100%;position:relative;animation:issue 1.1s ease-out}.face{padding:0;width:100%;display:block;transform-style:preserve-3d;transition:transform .55s}.face img{backface-visibility:hidden}.rear{position:absolute;inset:0;transform:rotateY(180deg)}.flip{transform:rotateY(180deg)}.night{position:absolute;right:4%;bottom:8%;font-size:clamp(10px,2vw,16px);color:#333;border-bottom:1px solid #999;padding:0}.album{background:#121212;border:1px solid #333;margin:8px;border-radius:8px}.album nav{gap:20px}article{width:100%;font-size:13px;padding:8px}article button{border:1px solid #555;border-radius:6px}[role=alert]{position:fixed;top:65px;background:black;padding:10px}
.stamp{position:absolute;inset:0;clip-path:inset(22% 24% 24% 60%);transform-origin:68% 48%;animation:press .38s 1.02s both}
@keyframes press{0%{opacity:0;transform:scale(1.6)}65%{opacity:1;transform:scale(.97)}100%{opacity:1;transform:none}}
@keyframes issue{from{transform:translateY(50vh);opacity:0}to{transform:none}}
@media(orientation:landscape) and (max-height:550px){.watch{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:37px 1fr;max-width:none}.watch header{min-height:0;padding-right:75px;grid-column:1/-1}.screen video{height:calc(100dvh - 37px);max-height:none;aspect-ratio:auto}.watch aside{display:none}.watch aside.open{display:flex;width:300px}#toggle{display:block;position:absolute;top:2px;right:10px}.ticket header{min-height:36px}.center{gap:6px}.ticketwrap{max-width:calc((100dvh - 110px)*2.34375)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}

.local,.browse label{position:relative;overflow:hidden}
.local{display:flex;gap:13px;align-items:center;padding:16px;border-radius:10px;background:#f1f1f0;color:#191a1b}
.local span{margin-left:auto;font-size:23px;line-height:1}
.browse{font-size:13px;color:#aaa;margin:0 0 17px}
.browse label{display:inline-block;vertical-align:middle;color:white;padding:12px 5px;text-decoration:underline;text-underline-offset:4px}
.local input[type=file],.browse input[type=file]{display:block;position:absolute;inset:0;width:100%;height:100%;opacity:0;margin:0;padding:0}
.local:focus-within,.browse label:focus-within{outline:2px solid #999;outline-offset:2px}

.watch{background:#101010}.watch .lobby{position:fixed;z-index:10;inset:0}
.watch .bar{margin-top:43px}.chat p,.chat small,form input{font:13px/1.7 MoviePixel,MovieExtra,sans-serif}
.chat small{color:#b7a990;font-size:11px}.chat p{margin:17px 0;max-width:85%}.chat .mine{text-align:right;margin-left:auto}
.watch aside{position:relative;isolation:isolate;background:linear-gradient(180deg,#17171b,#101012 46%,#131315)}
.watch aside>*:not(svg){position:relative}
.watch .bar{margin-top:69px;gap:14px;font-size:14px}
.watch .bar:before{content:'';order:1;flex:1;height:1px;background:linear-gradient(90deg,#fff0,#fff3,#fff0)}
.watch .bar span:before{content:'❄';margin-right:7px;color:#d9dae2;font-size:14px}
.watch .bar small{order:2;color:#aaaab2}
.watch .chat small{color:#aaaab2}
.watch form{border-top:1px solid #fff1;background:#16161a}
.watch #mark{background:linear-gradient(170deg,#f8f8f9,#d6d6db)}
@media(orientation:landscape) and (max-height:550px){.watch .bar{margin-top:8px}}

.watch header .tool{display:grid;place-items:center;min-width:44px;min-height:36px;color:#aaa8a2;cursor:pointer;font-size:13px;padding:0}
.watch header .active{color:#fff7e6}
.tool svg{width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
.watch .chat p{max-width:min(78vw,100%);line-height:1.95;text-align:left;margin-right:auto}
.watch .chat .mine{margin-left:auto;margin-right:0;text-align:right}
[role=alert]{z-index:15;left:50%;transform:translateX(-50%);width:max-content;max-width:90vw;border-radius:12px}

body,main.watch,main.ticket,.watch aside,.watch form,.album{background:#000;color:#fff;font-family:MoviePixel,MovieExtra,sans-serif}
main.watch,main.ticket{margin:auto}
.watch header .tool,.watch header .active{color:#fff}.watch header .tool:not(.active){opacity:.62}
.watch .bar,.watch .bar small,.watch .chat small{color:#eee}
.noise{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;z-index:5;pointer-events:none}
.strand{width:100%;height:min(22vw,88px);position:absolute;left:0;top:100%;z-index:2;pointer-events:none}
.watch .bar{margin-top:min(22vw,88px)}
.watch .chat p{display:flex;gap:10px;align-items:flex-start;margin:12px 0;max-width:78%}
.watch .chat svg{flex:none;margin-top:8px}.chat p span{min-width:0}
.watch .chat .mine{flex-direction:row-reverse}.watch form input{background:black;border:1px solid white;border-radius:10px}
.watch #mark{background:white;border-radius:24px;color:black;padding:11px 15px}
.ticket .ticketwrap{width:min(92vw,calc((100dvh - 134px)*.5625),480px);flex:none}
.ticket .center{gap:10px;min-height:0;overflow:auto;justify-content:safe center;overflow-x:hidden}
.ticket .album{border:none;margin:0}
.ticket .stamp{clip-path:inset(41% 3% 43% 69%);transform-origin:83% 48%}
.ticket .night{bottom:6%;right:9%;font-size:14px}
.ticket article{flex:none;overflow-wrap:anywhere}
@media(orientation:landscape) and (max-height:550px){
.watch .strand{display:none}.watch .bar{margin-top:4px}.ticket .ticketwrap{width:210px;max-width:none}
}
@media(prefers-reduced-motion:reduce){.ticketwrap,.stamp{animation:none}.face{transition:none}}
.photo-dialog{width:min(88vw,360px);border:2px solid black;border-radius:18px;padding:20px;color:#111;background:white;font:15px/1.55 MoviePixel,MovieExtra,sans-serif;overflow-wrap:anywhere;text-align:center}
.photo-dialog::backdrop{background:#0009}
.photo-dialog button,.photo-dialog a{display:inline-block;padding:9px 14px;border-radius:24px;margin:4px}
.photo-dialog .primary{background:#111;color:white}
</style>