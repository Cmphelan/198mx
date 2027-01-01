// 198MX networking: riders find each other with a short code, then talk directly (WebRTC)
import {joinRoom} from '@trystero-p2p/nostr';
export function connect(code,max,cb,urls){
  const room=joinRoom({appId:'cmphelan-198mx',password:'198mx-'+code,maxUsers:max,identity:'none',relayConfig:urls?{urls,redundancy:urls.length}:{redundancy:10}},'race-'+code);
  const m=room.makeAction('m'),s=room.makeAction('s'),on=new Set,busy={};
  m.onMessage((d,c)=>on.has(c.peerId)&&cb.msg(d,c.peerId));s.onMessage((d,c)=>on.has(c.peerId)&&cb.state(d,c.peerId));
  room.onPeerJoin(({peerId:i})=>{if(on.has(i))return;on.add(i);cb.join(i)});
  room.onPeerLeave(({peerId:i})=>{if(on.delete(i))cb.leave(i)});
  room.onError(e=>cb.error(e.code));
  return{send:(d,i)=>{if(on.has(i))m.send(d,{target:i}).catch(()=>{})},state:(f,i)=>{if(!on.has(i)||busy[i]>2)return;busy[i]=(busy[i]||0)+1;s.send(f,{target:i}).catch(()=>{}).finally(()=>busy[i]--)},close:()=>{on.clear();return room.leave()}}}
