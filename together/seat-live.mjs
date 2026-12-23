import net from 'node:net'
import fs from 'node:fs'
import {randomUUID} from 'node:crypto'
// One foreground viewer, one invitation, one screening. Never replay earlier screenings.
export function seat(socket,read,save){
 let server,peer,offer,room,token,expiry,offline,ending
 const outstanding=new Map()
 const online=()=>!!peer&&peer.writable&&!peer.destroyed
 const available=()=>online()&&!room&&Date.now()<expiry
 const send=data=>{if(online())peer.write(JSON.stringify(data)+'\n')}
 function drop(id){
  if(room!==id)return
  clearTimeout(offline);clearTimeout(ending)
  room=offer=token=null;outstanding.clear()
  peer?.end();peer=null
 }
 function publish(o,data){
  if(o.id!==room||!o.guests?.includes('guest'))return
  if(o.end&&data.type!=='end')return
  const packet={...data,session:room}
  if(data.seq){
   if(data.type==='end'){
    outstanding.clear()
    ending=setTimeout(()=>drop(o.id),150000);ending.unref()
   }
   outstanding.set(data.seq,packet)
   while(outstanding.size>8)outstanding.delete(outstanding.keys().next().value)
  }
  send(packet)
 }
 if(socket){
 if(fs.existsSync(socket))throw Error("Guest socket in use")
 server=net.createServer(s=>{
  s.on('error',()=>s.destroy())
  if(online())return s.end('{"error":"occupied"}\n')
  if(!room){
   peer=s;offer=randomUUID();expiry=Date.now()+600000
   send({type:'waiting'})
  }else s.write('{"type":"resume_required"}\n')
  s.setEncoding('utf8');s.setTimeout(10000,()=>s.destroy())
  if(peer===s)s.setTimeout(600000)
  s.on('close',()=>{
   if(peer!==s)return
   peer=null;offer=null
   if(room){const id=room;offline=setTimeout(()=>drop(id),90000);offline.unref()}
  })
  let buf=''
  s.on('data',chunk=>{
   buf+=chunk
   if(buf.length>16000)return s.destroy()
   while(buf.includes('\n')){
    const pos=buf.indexOf('\n'),line=buf.slice(0,pos);buf=buf.slice(pos+1)
    try{
     const q=JSON.parse(line)
     if(peer!==s){
      if(online()||!room||!token||q.type!=='resume'||q.key!==token||q.session!==room)return s.destroy()
      clearTimeout(offline);peer=s;s.setTimeout(600000)
      send({type:'resumed',session:room})
      for(const event of outstanding.values())send(event)
      continue
     }
     if(q.type==='ping'){send({type:'pong'});continue}
     if(!room||room!==q.session||!['say','review','skip'].includes(q.type)||!outstanding.has(q.seq))throw Error()
     const packet=outstanding.get(q.seq)
     if(q.type==='skip'){outstanding.delete(q.seq);send({type:'ack',seq:q.seq});continue}
     if(typeof q.text!=='string'||!q.text.trim()||q.text.length>500)throw Error()
     const o=read(room)
     if(!o.guests?.includes('guest')||o.wiped||Boolean(o.end)!==(q.type==='review'))throw Error()
     if(o.end)o.catReview=q.text.trim()
     else o.chat.push({who:'guest',text:q.text.trim(),at:packet.second})
     save(o);outstanding.delete(q.seq);send({type:'ack',seq:q.seq})
     if(o.end)drop(o.id)
    }catch{s.write('{"error":"invalid or stale reply"}\n')}
   }
  })
 }).listen(socket,()=>fs.chmodSync(socket,0o600))
 }
 return {
  close:()=>server?.close(),
  offer:()=>available()?offer:null,
  reserve(o,key){
   if(!key)return
   if(!available()||key!==offer)throw Error()
   room=o.id;token=randomUUID();o.guests=['partner','guest'];offer=null
   publish(o,{type:'start',title:o.title,key:token})
  },
  active:id=>online()&&room===id,
  publish,drop
 }
}
