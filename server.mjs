import {seat} from './together/seat-live.mjs'
import http from 'node:http'
import fs from 'node:fs'
import {Readable} from 'node:stream'
import {randomUUID} from 'node:crypto'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
const exec=promisify(execFile)
process.umask(0o077)
const state='state/',jf=process.env.JELLYFIN_URL,headers={'X-Emby-Token':process.env.JELLYFIN_TOKEN||''}
fs.mkdirSync(state,{recursive:true})
const port=Number(process.env.CINEMA_PORT||18497),base='127.0.0.1:'+port
const valid=s=>/^[a-f0-9-]{36}$/.test(s)
const file=id=>state+id+'.json'
function read(id){if(typeof id!=='string'||!valid(id))throw Error();return JSON.parse(fs.readFileSync(file(id)))}
function save(o){fs.writeFileSync(file(o.id)+'.tmp',JSON.stringify(o));fs.renameSync(file(o.id)+'.tmp',file(o.id))}
function store(o,p){
 if(typeof p!=='string'||!p.startsWith('data:image/jpeg;base64,/9j/'))throw Error()
 const name=o.id+'_'+randomUUID()+'.jpg'
 fs.writeFileSync(state+name,Buffer.from(p.split(',')[1],'base64'))
 return 'still/'+name
}
const list=()=>fs.readdirSync(state).filter(s=>s.endsWith('.json')).map(n=>read(n.slice(0,-5))).sort((a,b)=>b.start-a.start)
// Only clean stale sockets. A second instance must never disconnect the first.
for (const file of ['partner.sock','guest.sock']) {
 const dest=path.resolve(state,file)
 if (!fs.existsSync(dest))continue
 const prior=fs.lstatSync(dest)
 if (!prior.isSocket())throw Error('Unexpected file at '+dest)
 await new Promise((ok,fail)=>{
   const probe=net.connect(dest)
   probe.once('connect',()=>{probe.destroy();fail(Error('Cinema already running'))})
   probe.once('error',e=>e.code==='ECONNREFUSED'?ok():fail(e))
 })
 if(fs.lstatSync(dest).ino===prior.ino)fs.unlinkSync(dest)
}
const cat=seat(process.env.CINEMA_GUEST==='1'?state+'guest.sock':null,read,save)
async function deliver(o,e){
 const packet={prefix:'【电影院】',session:o.id,title:o.title,second:e.at,caption:e.cues,comment:e.text,image:e.img?path.resolve(state,e.img.split('/').pop()):null,type:e.type,frame:o.frames.length-1,marked:o.marks,lines:o.chat.length}
 cat.publish(o,{...packet,seq:e.seq})
 if(o.guests?.includes('guest')){
   packet.guests=o.guests
   packet.cinemaReplies=o.chat.filter(m=>m.who==='guest').slice(-2).map(({at,text})=>({at,text,who:'guest'}))
 }
 if(!process.env.CINEMA_BRIDGE)return
 const packetPath=state+o.id+'_'+e.seq+'.packet'
 fs.writeFileSync(packetPath,JSON.stringify(packet))
 if(process.env.CINEMA_BRIDGE){
   fs.writeFileSync(packetPath+'.pending','')
   drain()
 }
}
let sending=false
async function drain(){
 if(sending||!process.env.CINEMA_BRIDGE)return
 sending=true
 try{
 const pending=fs.readdirSync(state).filter(n=>n.endsWith('.packet.pending')).sort((a,b)=>fs.statSync(state+a).mtimeMs-fs.statSync(state+b).mtimeMs)
 for(const n of pending){
  const marker=state+n,packet=marker.slice(0,-8)
  if(!fs.existsSync(marker))continue
  if(Date.now()-fs.statSync(marker).mtimeMs>120000){fs.renameSync(marker,packet+'.expired');continue}
  await exec(process.env.CINEMA_BRIDGE,[path.resolve(packet)],{timeout:12000})
  fs.rmSync(marker,{force:true});fs.rmSync(packet,{force:true})
 }
 }catch{console.warn('Cinema delivery pending')}
 finally{sending=false}
}
if(process.env.CINEMA_BRIDGE)setInterval(drain,5000)
import net from 'node:net'
import path from 'node:path'
const socket=path.resolve(state,'partner.sock')

const partner=net.createServer(s=>{
 s.setTimeout(6000,()=>s.destroy());s.on('error',()=>{})
 let input=''
 s.setEncoding('utf8')
 s.on('data',chunk=>{
 input+=chunk
 if(input.length>12000)return s.destroy()
 if(!input.includes('\n'))return
 s.pause()
 try{
 const q=JSON.parse(input)
 if(q.read){
 if(!/^[a-f0-9-]{36}_\d+\.packet$/.test(q.read))throw Error()
 const pkt=JSON.parse(fs.readFileSync(state+q.read))
 if(pkt.image){
 const name=path.basename(pkt.image)
 if(!name.startsWith(pkt.session+'_')||!name.endsWith('.jpg'))throw Error()
 pkt.image=path.join(path.dirname(socket),name)
 if(pkt.image!==path.resolve(state+name)){fs.copyFileSync(state+name,pkt.image);fs.chmodSync(pkt.image,0o640)}
 }
 return s.end(JSON.stringify(pkt)+'\n')
 }
 const o=q.id==='latest'?list().find(x=>!x.end):read(q.id)
 if(!o||typeof q.text!=='string'||!q.text.trim())throw Error()
 if(q.action==='review')o.review=q.text
 else if(q.action==='pick'){if(!o.frames[+q.text])throw Error();o.pick=+q.text}
 else if(q.action==='quotes'){o.quotes=[+q.text,+q.other]}
 else if(q.action==='say')o.chat.push({who:'partner',text:q.text,at:o.position,img:o.frames.at(-1)?.img})
 else throw Error()
 save(o);if(q.action==='say')cat.publish(o,{type:'other',who:'partner',text:q.text,second:o.position});s.end('{"ok":true}\n')
 }catch{s.end('{"error":"场次不存在或参数无效"}\n')}
 })
}).listen(socket,()=>fs.chmodSync(socket,0o600))
const site=http.createServer(async(q,r)=>{
 r.setHeader('Cache-Control','no-store')
 const json=v=>{r.setHeader('Content-Type','application/json');r.end(JSON.stringify(v))}
 try{
 if(q.headers.host!==base||q.headers.origin&&q.headers.origin!=='http://'+base||q.headers['sec-fetch-site']==='cross-site'){r.writeHead(403);return r.end()}
 const u=new URL(q.url,'http://'+base),p=u.pathname
 if(p==='/library'){
 const movies=!jf?[]:await fetch(jf+'/Items?Recursive=true&IncludeItemTypes=Movie',{headers,redirect:'error',signal:AbortSignal.timeout(5000)}).then(a=>a.json()).then(d=>d.Items.map(x=>({id:x.Id,title:x.Name,year:x.ProductionYear,duration:x.RunTimeTicks/1e7}))).catch(()=>[])
 return json(movies)
 }
 if(/^\/video\/[a-f0-9]{32}$/.test(p)){
 if(!jf)throw Error()
 const abort=new AbortController()
 r.on('close',()=>abort.abort())
 const a=await fetch(jf+'/Videos/'+p.slice(7)+'/stream?static=true',{
   redirect:'error',signal:abort.signal,headers:{...headers,...q.headers.range?{range:q.headers.range}:{}}
 })
 if(q.method==='HEAD')await a.body?.cancel()
 for(const h of ['content-type','content-range','content-length','accept-ranges'])if(a.headers.get(h))r.setHeader(h,a.headers.get(h))
 r.writeHead(a.status);if(q.method==='HEAD'||!a.body)return r.end();const stream=Readable.fromWeb(a.body);stream.on('error',()=>r.destroy());r.on('close',()=>stream.destroy());return stream.pipe(r)
 }
 if(p==='/tickets')return json(list().filter(o=>o.end).map(({id,title,year,start,front,frames,chat,wiped})=>({id,title,year,start,front,hasShots:!!(frames.length||chat.some(m=>m.img)||front),wiped:!!wiped})))
 if(p==='/event'){
 if(q.method!=='POST'||q.headers['content-type']!=='application/json')throw Error()
 let data='';q.setEncoding('utf8');for await(const c of q){data+=c;if(data.length>7000000)throw Error()}
 const e=JSON.parse(data)
 delete e.img
 if(e.type==='seats')return json({offer:cat.offer(),bridge:!!process.env.CINEMA_BRIDGE})
 if(!['wipe','rename','start','get','poll','clear','ticket','end','grid','mark','chat'].includes(e.type))throw Error()
 if(e.text!=null&&(typeof e.text!=='string'||e.text.length>2000))throw Error()
 if(e.type==='start'&&(typeof e.title!=='string'||e.title.length>512))throw Error()
 if(e.type==='start'&&e.year!=null&&!Number.isInteger(e.year))throw Error()
 if(e.type==='start'){
 const o={id:randomUUID(),title:e.title,year:e.year,start:Date.now(),chat:[],frames:[],marks:0,position:0,watched:0,seq:0};cat.reserve(o,e.offer);save(o);return json(o)
 }
 const o=read(e.id)
 if(e.type==='get')return json(o)
 if(e.type==='poll')return json({catOnline:cat.active(o.id),catReview:o.catReview,chat:o.chat,review:o.review,pick:o.pick,quotes:o.quotes,delayed:fs.readdirSync(state).some(n=>n.startsWith(o.id+'_')&&(n.endsWith('.expired')||n.endsWith('.pending')&&Date.now()-fs.statSync(state+n).mtimeMs>12000))})
 if(e.type==='rename'){
 if(typeof e.title!=='string'||!e.title.trim()||e.title.length>80)throw Error()
 o.title=e.title.trim();save(o);return json(o)
 }
 if(e.type==='clear'||e.type==='wipe'){
 if(e.type==='wipe'&&!o.end)throw Error()
 cat.drop(o.id)
 const wipe=e.type==='wipe'
 for(const n of fs.readdirSync(state))if(e.type==='wipe'?n.startsWith(o.id+'_'):n.startsWith(o.id+'_')||n===o.id+'.json')fs.unlinkSync(state+n)

 if(wipe){
   o.frames=[];delete o.pick;delete o.front
   for(const msg of o.chat)delete msg.img
   o.wiped=true;save(o)
 }
 return json({ok:true})
 }
 if(e.type==='ticket'){if(o.wiped)return json({ok:true});o.front=store(o,e.image);save(o);return json({ok:true})}
 if(o.end&&e.type==='end')return json(o)
 if(o.end)throw Error()
 o.position=e.at;o.watched=e.watched;e.seq=++o.seq
 if(e.type==='end')o.end=Date.now()
 if(e.image){
 e.img=store(o,e.image)
 const img=e.still?store(o,e.still):e.img
 o.frames.push({img,at:e.at,mark:e.type==='mark'})
 if(e.type==='mark')o.marks++
 }
 if(e.text)o.chat.push({who:'viewer',text:e.text,at:e.at,img:e.img})
 save(o)
 if(e.type==='end'){
   json(o)
   deliver(o,e).catch(()=>console.warn('End delivery pending'))
   return
 }
 await deliver(o,e);return json(e.type==='grid'?{ok:true}:read(o.id))
 }
 const still=/^\/still\/[a-f0-9-]{36}_[a-f0-9-]{36}\.jpg$/.test(p)
 if(!still&&p!=='/'&&!/^\/assets\/[\w.-]+$/.test(p)){r.writeHead(404);return r.end()}
 const name=still?state+p.slice(7):'app/dist'+(p==='/'?'/index.html':p)
 r.setHeader('Content-Type',still?'image/jpeg':p.endsWith('js')?'application/javascript':p.endsWith('css')?'text/css':p.endsWith('.woff')?'font/woff':p.endsWith('.woff2')?'font/woff2':'text/html')
 r.end(fs.readFileSync(name))
 }catch{if(!r.headersSent)r.writeHead(400);r.end()}
}).listen(port,'127.0.0.1',()=>console.log('One More Seat · http://'+base))
function shutdown(){
 site.close()
 partner.close()
 cat.close()
 process.exit(0)
}
for (const sig of ['SIGINT','SIGTERM']) process.once(sig,shutdown)
