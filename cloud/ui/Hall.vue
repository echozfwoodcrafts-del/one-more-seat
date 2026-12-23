<script setup>
import {seats,saveSeats,familyURL} from './family.js'
import {icons} from './lights.mjs'
import Shelf from './Shelf.vue'
import RoomMotion from './RoomMotion.vue'
import {ref,onMounted,onBeforeUnmount,watch} from 'vue'
import {strand} from './lights.mjs'
import {date} from './ticket.js'
import Avatar from './Avatar.vue'
import {playMusic} from './music.js'
const p=defineProps(['bridged','offer','fresh','tickets','library','video','type','opened','interval','title'])
const emit=defineEmits(['refresh','choose','blinked','resume','play','local','open','subs','rename','speed','clear','opened'])
const invited=ref(null)
const lights=ref(),panel=ref(''),music=ref(false),name=ref('')
let art,off,checking
watch(panel,page=>{
 clearInterval(checking)
 if(page==='邀请一起看')checking=setInterval(()=>emit('refresh'),3500)
})
watch(()=>p.offer,key=>{if(invited.value!==key)invited.value=null})
function close(){invited.value=null;emit('choose',null);panel.value=''}
function enter(){if(p.video)emit('resume');else {invited.value=null;emit('choose',null);emit('refresh');panel.value='邀请一起看'}}
function changeTitle(){name.value=p.title||p.tickets[0]?.title||'';panel.value='改片名'}
function toggle(){if(off){off();off=null}else off=playMusic();music.value=!!off}
onMounted(()=>{art=strand(lights.value,true);emit('opened')})
onBeforeUnmount(()=>{clearInterval(checking);art?.destroy();off?.()})
</script>
<template>
<div class="lobby">
<div class="interior">
<div class="stockings" ><strong>ONE MORE SEAT</strong><small>多留一个座位</small><RoomMotion part="stars" :paused="!!panel"/></div>
<button class="tele" @click="enter" aria-label="电视"><svg viewBox="0 0 360 265">
<rect x="54" y="28" width="252" height="171" rx="21" fill="white" stroke="black" stroke-width="4"/>
<rect x="70" y="50" width="180" height="134" rx="22" stroke="black" stroke-width="3" fill="white"/>
<rect x="75" y="55" width="170" height="124" rx="19"/>
<path fill="white" d="M131 73a17 17 0 1 0 17 21q-24 1-17-21 M80 165Q145 165 172 154T239 157L232 176H89Z"/>
<path id="fir" fill="white" d="M193 95l-13 20h7l-13 14h9l-15 15h22v15h6v-15h22l-15-15h9l-13-14h7Z"/>
<use href="#fir" transform="translate(4 70) scale(.6)"/>
<path d="M95 90h3m68-16h3m40 13h4m-100 33h3m42 12h3m69-22h3" stroke="white" stroke-width="3"/>
<g stroke="black" stroke-width="4" fill="white"><circle cx="277" cy="90" r="15"/><circle cx="277" cy="134" r="15"/><path d="M267 100l20-20m-20 64 20-20m-23 31h26m-26 7h26m-26 7h26"/>
<path d="M52 207v27h256v-27M80 210v14h200v-14"/><rect x="42" y="199" width="276" height="12" rx="4"/></g>
<path d="M63 235h19v6H63zm216 0h19v6h-19zM114 214h53v10h-53zm75 0h53v10h-53z"/>
<path d="M125 219h30m45 0h30" stroke="white" stroke-width="3"/>
<defs><pattern id="checkers" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 0h3v3H0ZM3 3h3v3H3Z" fill="#999"/></pattern></defs><ellipse cx="180" cy="243" rx="138" ry="4" fill="url(#checkers)"/><g transform="translate(0 -11)" ref="lights"/></svg><RoomMotion part="screen" :paused="!!panel"/>
</button>
<button class="sofa" aria-label="放映设置" @click="panel='放映设置'"><img alt="" :src="familyURL(true)"></button>
<button class="together" @click="enter">▶　{{video?'继续看':'一起看'}}</button>
<div class="links"><button @click="panel='片库'"><svg viewBox="0 0 32 32"><circle cx="14" cy="15" r="12"/><path d="M14 27h12l4 3"/><g fill="black"><circle v-for="i in 5" :transform="'rotate('+i*72+' 14 15)'" cx="14" cy="8.5" r="1.6"/></g></svg>片库</button><button @click="panel='票根'"><svg viewBox="0 0 32 32"><path d="M2 6H30V12Q24 16 30 20V26H2V20Q8 16 2 12Z"/><path d="M16 12l1 3h3l-3 2 1 3-2-2-3 2 1-3-2-2h3Z" fill="black"/></svg>票根</button></div>
</div>
 <div class="rail"><button aria-label="返回" @click="video?emit('resume'):historyBack()">‹</button><button class="options" aria-label="更多" @click="panel='放映设置'">···</button><button aria-label="铃儿响叮当" :aria-pressed="music" @click="toggle"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 9h4l6-5v16l-6-5H3Z"/><path :d="music?'M16 8q4 4 0 8m3-11q6 7 0 14':'m16 10 6 6m0-6-6 6'"/></svg></button></div>
 <Transition name="unbox"><div v-if="panel" class="shade" @click.self="close">
 <section class="tvpanel"><header><b>{{panel}}</b><button @click="close">×</button></header>
 <template v-if="panel==='邀请一起看'">
 <div class="guests"><span><Avatar :n="1"/>{{seats[1].name}}</span><span><Avatar :n="0"/>{{seats[0].name}}</span><button class="cat" :aria-pressed="!!invited" :disabled="!offer" @click="invited=invited?null:offer"><Avatar :n="2"/>{{seats[2].name}} · {{invited?'已选':offer?'邀请':'未入座'}}</button></div>
 <p class="seat-note">{{invited?'将向第三席同步分镜、字幕和本场聊天。':offer?'点第三席邀请伙伴。':'可直接开始放映。'}}</p>
 <p class="seat-note">{{bridged?"陪看程序已接入，将收到分镜、字幕和聊天。":"未接入陪看程序，可在本机记录观影笔记。"}}</p>
 <button @click="panel='开演'">选择影片　›</button></template>
 <p v-if="panel==='开演'">{{invited?'三席放映':'今晚放映'}} · {{seats[1].name}}</p>
 <template v-if="panel==='票根'"><p v-if="!tickets.length">散场后，第一张票会留在这里。</p>
 <button v-for="(item,i) in tickets" :key="item.id" @click="emit('open',i,true)">{{date(item.start)}}　{{item.title}}</button></template>
 <template v-if="panel==='开演'||panel==='本地放映'||panel==='片库'"><label class="local">选择本地视频<input type="file" accept="video/*" @change="emit('choose',invited);emit('local',$event);close()"></label><div class="browse"><label>浏览文件<input type="file" @change="emit('choose',invited);emit('local',$event);close()"></label></div></template>
 <template v-if="panel==='片库'||panel==='开演'"><Shelf :library="library" @play="m=>{emit('choose',invited);emit('play',m);close()}"/><p v-if="!library.length">可直接选择本地视频</p></template>
 <template v-if="panel==='改片名'"><input v-model="name" maxlength="80" placeholder="请输入片名"><button :disabled="!name.trim()" @click="emit('rename',name.trim());close()">保存</button></template>
 <template v-if="panel==='放映设置'">
 <button @click="panel='座位与昵称'">座位与昵称</button>
 <button v-if="video||tickets.length" @click="changeTitle">改片名</button><button @click="panel='圣诞寄语'">圣诞寄语</button>
 <p>分镜间隔　<select :value="interval" @change="emit('speed',+$event.target.value)"><option :value="0">智能陪看</option><option v-for="n in [18,27,45,90]" :value="n">{{n}} 秒</option></select></p>
 <p v-if="interval===0" style="font-size:13px;line-height:1.6">通常每 60 秒送一组分镜，画面变化小时最长间隔 120 秒。暂停时只在你发言或点「这里这里」时送图。</p>
 <label>选择字幕文件<input type="file" accept=".srt,.vtt" @change="emit('subs',$event);close()"></label>
 <p v-for="item in tickets" :key="item.id" class="wipe-row">
 <span>{{item.title}}<small>{{date(item.start)}}　{{new Date(item.start).toLocaleTimeString('zh-CN',{timeZone:'Asia/Shanghai',hour:'2-digit',minute:'2-digit'})}}</small></span>
 <button :disabled="item.hasShots===false" @click="emit('clear',item)">{{item.wiped?'已清除':item.hasShots===false?'无截图':'清除截图'}}</button></p>
 </template>
 <template v-if="panel==='座位与昵称'"><p class="seat-note">点击头像切换造型。昵称只保存在此浏览器，旧票重绘时也使用当前昵称。</p><p class="seat" v-for="(seat,i) in seats" :key="i"><button @click="seat.avatar=(seat.avatar+1)%icons.length;saveSeats()"><Avatar :n="i"/></button>{{['陪看','自己','第三席'][i]}} <input maxlength="10" v-model="seat.name" @change="saveSeats"></p><button @click="saveSeats();close()">完成</button></template>
 <p v-if="panel==='圣诞寄语'">挑一部你喜欢的电影，留一个座位给想一起看的人。圣诞快乐！</p>
 </section></div></Transition>
</div>
</template>
<script>
function historyBack(){if(history.length>1)history.back();else location.reload()}
export default {methods:{historyBack}}
</script>
<style>
main.home{max-width:none;padding:0;background:#080808}.lobby{position:relative;height:100dvh;overflow:hidden;background:linear-gradient(#080809 70%,#ebe4dc 93%,#c2bbb3)}
.lobby canvas,.lobby .shade{-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.rail{position:absolute;inset:env(safe-area-inset-top) 9px auto;display:flex;justify-content:space-between;pointer-events:none}
.rail button{pointer-events:auto;width:46px;height:54px;font:32px/1 Georgia;color:#fff9eb;display:grid;place-items:center}
.shade{position:fixed;inset:0;background:transparent;display:grid;place-items:center;z-index:9}
.shade section{width:min(86vw,360px);max-height:68dvh;overflow:auto;background:#161513ee;color:#fffcf1;padding:9px 20px 22px;border:1px solid #fff4;border-radius:18px;box-shadow:0 10px 28px #0005}
.shade .tvpanel{background:#fff7e9;color:#382c1c;border:5px solid #e6d7be}
.shade header{margin-bottom:10px}.shade header button{font-size:24px}.shade .local{background:#453931;color:white}.shade .browse label{color:#49331e}.shade input:not([type=file]){width:100%;background:#ffffff20;padding:10px;border-radius:5px}
.unbox-enter-active,.unbox-leave-active{transition:opacity .28s}
.unbox-enter-active section,.unbox-leave-active section{transition:transform .28s}
.unbox-enter-from,.unbox-leave-to{opacity:0}
.unbox-enter-from section,.unbox-leave-to section{transform:translateY(12px) scale(.98)}

main.home,.lobby{background:white;color:#090909}
.lobby{display:grid;place-items:center;overflow:auto;min-height:510px;font:16px MoviePixel,MovieExtra,sans-serif}
.lobby *{-webkit-tap-highlight-color:transparent}
.interior{width:min(100%,52dvh);min-width:265px;height:min(100%,210vw);min-height:510px;display:flex;align-items:center;flex-direction:column;justify-content:center;gap:1.4%;position:relative}
.tele,.stockings,.sofa{position:relative;padding:0}
.stockings{display:grid;place-content:center;text-align:center;letter-spacing:3px}.stockings strong{z-index:1;font:900 clamp(20px,3.6vh,32px) monospace}.stockings small{z-index:1;color:#a71d34;margin-top:7px;font-size:12px}.sofa img{display:block;margin:auto;width:80%;height:100%}.seat{display:flex;align-items:center;gap:8px}.seat input{min-width:0;flex:1}
.stockings{width:100%;aspect-ratio:863/234;background-position:50% 8%;margin:5% 0 4%}
.sofa{width:100%;aspect-ratio:863/405;background-position:50% 59%;margin-top:-4%}
.tele{width:62%;padding:0}.tele svg{display:block;shape-rendering:crispEdges}
.lobby .together{background:#000;color:#fff;border-radius:40px;padding:12px 29px;margin-top:5%;font-size:18px}
.links{display:flex;gap:38px;margin-top:2%}.links button{display:flex;align-items:center;gap:7px}.links svg{width:31px;height:31px;fill:white;stroke:black;stroke-width:2}
.rail button{color:black}.rail .options{margin-left:auto;font:20px monospace}
.shade .tvpanel{background:white;color:black;border:2px solid black}.shade .local{background:black}.shade .browse label{color:black}
.shade input:not([type=file]){border:1px solid #888}
.shade section>button{display:block;text-align:left;overflow-wrap:anywhere;padding:11px 0}
.guests,.guests span{display:flex;align-items:center;justify-content:space-around;gap:6px;font-size:13px}.guests span{flex-direction:column}
.wipe-row{display:flex;align-items:center;gap:8px;border-top:1px dashed #bbb;padding-top:10px}
.wipe-row span{flex:1;overflow-wrap:anywhere;min-width:0}
.wipe-row small{display:block;color:#666;margin-top:5px}
.wipe-row button{border:1px solid;border-radius:16px;font-size:14px;flex:none;padding:9px}
.guests button{display:grid;justify-items:center;border:1px solid #999;border-radius:10px;gap:6px}.guests button[aria-pressed=true]{color:white;background:black}
.seat-note{font-size:13px;line-height:1.65;color:#555}
.guests .cat{padding:10px 14px}
</style>