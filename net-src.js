// 198MX networking: two players find each other with a short code, then talk directly (WebRTC)
import {joinRoom} from '@trystero-p2p/nostr';
export function connect(code,cb,urls){
  const room=joinRoom({appId:'cmphelan-198mx',password:'198mx-'+code,maxUsers:2,identity:'none',relayConfig:urls?{urls,redundancy:urls.length}:{redundancy:10}},'race-'+code);
  const m=room.makeAction('m'),s=room.makeAction('s');let id=null,busy=0;
  m.onMessage((d,c)=>{if(c.peerId===id)cb.msg(d)});s.onMessage((d,c)=>{if(c.peerId===id)cb.state(d)});
  room.onPeerJoin(({peerId})=>{if(id)return;id=peerId;cb.join()});
  room.onPeerLeave(({peerId})=>{if(peerId!==id)return;id=null;cb.leave()});
  room.onError(e=>cb.error(e.code));
  return{send:d=>{if(id)m.send(d,{target:id}).catch(()=>{})},state:f=>{if(!id||busy>2)return;busy++;s.send(f,{target:id}).catch(()=>{}).finally(()=>busy--)},close:()=>{id=null;room.leave()}}}
