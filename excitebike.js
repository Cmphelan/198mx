// Excitebike: the retro side-view mode. Everything here (pixel art, font, music, tracks) is made in code for this game.
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
const F5={A:'ehhvhhh',B:'uhhuhhu',C:'ehggghe',D:'uhhhhhu',E:'vgguggv',F:'vgguggg',G:'ehgnhhf',H:'hhhvhhh',I:'e44444e',J:'72222ic',K:'hikokih',L:'ggggggv',M:'hrllhhh',N:'hpljhhh',O:'ehhhhhe',P:'uhhuggg',Q:'ehhhlid',R:'uhhukih',S:'fgge11u',T:'v444444',U:'hhhhhhe',V:'hhhhha4',W:'hhhllrh',X:'hha4ahh',Y:'hha4444',Z:'v1248gv',0:'ehjlphe',1:'4c4444e',2:'eh1248v',3:'v2421he',4:'26aiv22',5:'vgu11he',6:'68guhhe',7:'v124888',8:'ehhehhe',9:'ehhf12c','.':'00000cc',':':'0cc0cc0','!':'4444404','-':'000v000','/':'01248g0',$:'4fke5u4',"'":'4480000','>':'8421248','<':'248g842','+':'044v440','?':'eh12404',',':'0000c48'};
const TH=[
 {sky:['#241452','#4a1f78','#8f2f86','#d9506a','#f88c4a'],grass:['#3f7f34','#2f6428'],dirt:['#f0a060','#cf7438','#9c4a20'],face:['#7c3412','#5e240a'],stand:'#39265e'},
 {sky:['#3a86e0','#58a4ee','#7cc0f8','#a8dcfc','#d4f0fc'],grass:['#58b030','#3f8c20'],dirt:['#f0b878','#d08a4a','#a05c28'],face:['#84481a','#64320e'],stand:'#3c5c9c'},
 {sky:['#04040f','#080a20','#0c1234','#141c4c','#1c2860'],grass:['#1c5a44','#12402f'],dirt:['#d88850','#b05c34','#803818'],face:['#642c14','#481c0a'],stand:'#1c2048'}];
// track pieces: [name, length, height at u, flag: 1 mud on the top lanes, 2 mud on the bottom lanes, 4 cooling strip]
const tri=(u,a,h,d)=>u<0?0:u<a?h*u/a:u<a+d?h*(a+d-u)/d:0,tab=(u,a,t,d,h)=>u<0?0:u<a?h*u/a:u<a+t?h:u<a+t+d?h*(a+t+d-u)/d:0;
const PC={f:['FLAT',64,()=>0],a:['BUMP',56,u=>tri(u,26,14,28)],b:['RAMP',100,u=>tri(u,46,38,48)],g:['LAUNCH',150,u=>tri(u,66,58,80)],c:['TABLE',160,u=>tab(u,42,70,46,32)],
 d:['DOUBLE',180,u=>Math.max(tri(u,38,28,22),tri(u-96,26,28,50))],e:['RHYTHM',216,u=>tri(u%54,24,18,28)],i:['BIG RHYTHM',260,u=>Math.max(tri(u,30,16,30),tri(u-64,40,30,40),tri(u-152,30,16,30),tri(u-212,20,12,26))],
 s:['STEPS',190,u=>u<20?u*.7:u<52?14:u<72?14+(u-52)*.7:u<104?28:u<124?28+(u-104)*.7:u<146?42:Math.max(0,42-(u-146)*1)],h:['WHOOPS',168,u=>tri(u%24,11,8,12)],k:['DROP',190,u=>tri(u,44,40,140)],
 m:['MUD TOP',110,()=>0,1],n:['MUD LOW',110,()=>0,2],r:['COOLER',60,()=>0,4]};
const PK=Object.keys(PC);
const TRK=[{n:'TACO VALLEY',th:0,d:'ffaffbffcfmfafbfrfefffdfnfcffgfrfafaffbfhf'},{n:'PINE RUSH',th:1,d:'fefbfmfcfsfrfdfeffhfnfgffkfaafrfiffcfbf'},{n:'NIGHT STADIUM',th:2,d:'feifcfrfsfhfefmfdfgfrfbbfnfifkfeffcfhf'},{n:'DUST DEVIL',th:0,d:'fbfmfbfnfdfrfgfefsfkfmnfrfcfcfbifhfrfgf'},{n:'BURITTO CUP',th:1,d:'fgfdfefrfifsfmfbfbfnfrfkfhfefgfrfdfcfif'}];
const PAL=[['#f86010','#f8f8f8','#2848d8'],['#18a038','#f8d838','#f8f8f8'],['#d81890','#f8f8f8','#301860'],['#2890f8','#f8f8f8','#d82020'],['#f0c020','#202020','#202020'],['#9030d8','#58e0d0','#58e0d0'],['#e82020','#f8f8f8','#f8f8f8'],['#20b8b0','#202020','#f86010']];
export function make(C){
  const{S,save,K,tch,$,riv,isTouch,edit}=C,X=S.xb||={tracks:[],best:{}};X.tracks||=[];X.best||={};
  const cv=document.createElement('canvas');cv.id='xb';document.body.insertBefore(cv,$('touch'));const g=cv.getContext('2d');
  let W=320,H=220,sc=2,on=false,scr='title',sel=0,hits=[],t=0,last=0,T=null,me=null,rs=[],cam=0,camZ=0,cnt=0,time=0,LAPS=2,solo=false,trk=null,msg='',msgT=0,bcur=0,bslot=0,bback=false,res=null,paused=false,prs=null;
  const size=()=>{const d=Math.min(3,devicePixelRatio||1),w=document.body.clientWidth*d,h=document.body.clientHeight*d;sc=Math.max(1,Math.floor(Math.min(h/212,w/320)));W=Math.ceil(w/sc);H=Math.ceil(h/sc);cv.width=W;cv.height=H;cv.style.width=W*sc/d+'px';cv.style.height=H*sc/d+'px'};
  addEventListener('resize',()=>on&&size());
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w|0,h|0)};
  function text(s,x,y,c='#fff',k=1,al=0,sh='#000'){s=String(s).toUpperCase();const w=s.length*6*k-k;x=Math.round(al===1?x-w/2:al===2?x-w:x);y=Math.round(y);for(const[o,col]of sh?[[k,sh],[0,c]]:[[0,c]]){g.fillStyle=col;let X0=x+o;for(const ch of s){const q=F5[ch];if(q)for(let r=0;r<7;r++){const b=parseInt(q[r],32);for(let i=0;i<5;i++)if(b>>4-i&1)g.fillRect(X0+i*k,y+o+r*k,k,k)}X0+=6*k}}return w}
  /* sound: four simple voices */
  let A=null,mg,eo,e2,e3,eg,rv,ro,nb,step=0,nx=0,rpm=.2;
  // two tunes of our own: A title theme and a menu groove. One character per eighth or sixteenth, dots rest.
  const fq=n=>440*2**((n-69)/12),SC={c:60,C:61,d:62,D:63,e:64,f:65,F:66,g:67,G:68,a:69,A:70,b:71,1:72,2:74,3:76,4:77,5:79,6:81};
  const SONG={title:{bpm:150,lead:'g.g.1.3.5..3.1.3a.a.1.4.6..4.1.4g.b.2.5.5.4.2.b.3...1...5.3.1.g.g.g.1.3.5..3.1.3a.a.1.4.6.5.4.3.2.2.3.4.5.4.2.b.1.1...1.1.......',bass:'ccCeggag'.replace('C','c')+'ffcfaa1a'+'ggdgbb2b'+'cceg1gec'+'ccceggag'+'ffcfaa1a'+'ggdgbb2b'+'ccg1c...',ch:[[60,64,67],[65,69,72],[67,71,74],[60,64,67],[60,64,67],[65,69,72],[67,71,74],[60,64,67]]},
   menu:{bpm:128,lead:'a...1.a.3...2.1.g...b.g.2...1.b.f...a.f.1...b.a.G...b.G.e...G.b.a..a1..a3..32.1.g..gb..g2..21.b.f..fa..f1.a.f.a.e.G.b.3.2.b.G.e.',bass:'aaa1aaa3'+'gggbggg2'+'fffafff1'+'eeeGeeeb'+'aaa1aaa3'+'gggbggg2'+'fffafff1'+'eGb3eGbe',ch:[[57,60,64],[55,59,62],[53,57,60],[52,56,59],[57,60,64],[55,59,62],[53,57,60],[52,56,59]]}};
  const au=()=>{const c=C.audio();if(!c||A===c)return;A=c;mg=A.createGain();mg.gain.value=S.mute?0:.6;mg.connect(A.destination);nb=A.createBuffer(1,A.sampleRate,A.sampleRate);const d=nb.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){if(i%6===0)v=Math.random()<.5?-1:1;d[i]=v}
    // the bike: a square wave for the exhaust note, a second one an octave down, and a fast putter that opens and closes them
    eg=A.createGain();eg.gain.value=0;const lp=A.createBiquadFilter(),pt=A.createGain();lp.type='lowpass';lp.frequency.value=2600;pt.gain.value=.6;eo=A.createOscillator();eo.type='square';e2=A.createOscillator();e2.type='sawtooth';e3=A.createOscillator();e3.type='square';const pg=A.createGain();pg.gain.value=.4;e3.connect(pg).connect(pt.gain);const g2=A.createGain();g2.gain.value=.8;eo.connect(pt);e2.connect(g2).connect(pt);pt.connect(lp).connect(eg).connect(mg);eo.start();e2.start();e3.start();
    // the pack around you
    rv=A.createGain();rv.gain.value=0;ro=A.createOscillator();ro.type='square';ro.frequency.value=90;ro.connect(rv).connect(mg);ro.start()};
  const tone=(f,d,v=.1,ty='square',f2=0,at=0)=>{if(!A||A.state==='closed')return;const o=A.createOscillator(),q=A.createGain(),n=A.currentTime+at;o.type=ty;o.frequency.setValueAtTime(f,n);if(f2)o.frequency.linearRampToValueAtTime(f2,n+d);q.gain.setValueAtTime(v,n);q.gain.setValueAtTime(v*.7,n+d*.6);q.gain.linearRampToValueAtTime(0,n+d);o.connect(q).connect(mg);o.start(n);o.stop(n+d)},
   noise=(d,v=.15,at=0)=>{if(!A||A.state==='closed')return;const s=A.createBufferSource(),q=A.createGain(),n=A.currentTime+at;s.buffer=nb;q.gain.setValueAtTime(v,n);q.gain.linearRampToValueAtTime(0,n+d);s.connect(q).connect(mg);s.start(n);s.stop(n+d)};
  let tune='';
  function music(){if(!A||A.state!=='running'||S.mute||scr==='race'&&!paused){nx=0;return}const nm=scr==='title'||scr==='help'||scr==='result'?'title':'menu',T0=SONG[nm];if(tune!==nm){tune=nm;step=0;nx=0}const n=A.currentTime,q=60/T0.bpm/4;if(nx<n)nx=n+.04;
    while(nx<n+.2){const a=nx-n,i=step%128,l=T0.lead[i],bs=T0.bass[(i>>1)%64],c=T0.ch[i>>4];if(SC[l]){let d=1;while(d<4&&T0.lead[(i+d)%128]==='.')d++;tone(fq(SC[l]),q*d*.92,.1,'square',0,a);tone(fq(SC[l])*1.005,q*d*.8,.035,'square',0,a+q*1.5)}
      tone(fq(c[i%3]+12),q*.5,.028,'square',0,a);if(i%2===0&&SC[bs])tone(fq(SC[bs]-24),q*1.7,.24,'triangle',0,a);
      if(i%8===0)tone(150,.09,.26,'triangle',40,a);if(i%8===4)noise(.1,.09,a);else if(i%2===0)noise(.025,.04,a);if(i%64>59)noise(.06,.08,a);step++;nx+=q}}
  const ok=()=>tone(660,.07,.08),say=(m,s=1.3)=>{msg=m;msgT=s};
  /* sprites: drawn from lines at 32 angles, no smoothing */
  const SP={};
  function spr(ci,a,pose){const q=((Math.round(a/Math.PI*16)%32)+32)%32,k=ci+'_'+q+pose;if(SP[k])return SP[k];const c=document.createElement('canvas');c.width=c.height=56;const x=c.getContext('2d'),an=q*Math.PI/16,co=Math.cos(an),si=Math.sin(an),[m,j,h]=PAL[ci%PAL.length];
    const P=(u,v)=>{v-=8;return[28+u*co-v*si,28-(u*si+v*co)]},dot=(u,v,s,col)=>{const p=P(u,v);x.fillStyle=col;x.fillRect(Math.round(p[0]-s/2),Math.round(p[1]-s/2),s,s)},ln=(u,v,u2,v2,s,col)=>{const n=Math.ceil(Math.hypot(u2-u,v2-v)*1.5);for(let i=0;i<=n;i++)dot(u+(u2-u)*i/n,v+(v2-v)*i/n,s,col)},
     ring=(u,v,r,s,col)=>{for(let i=0;i<40;i++)dot(u+Math.cos(i*.157)*r,v+Math.sin(i*.157)*r,s,col)};
    const o='#181018',pa='#e8e8f0';
    if(pose!=='r'){for(const u of[-10,11]){ring(u,5.5,4.6,2,o);ring(u,5.5,2.6,1,'#b8b8c8');dot(u,5.5,2,'#d8d8e0')}
      ln(-10,5.5,0,7,2,'#9898a8');ln(-3,5,3,5,3,'#585868');ln(-3,8,4,8,3,'#8888a0');ln(-12,8,-4,9,2,'#c8c8d8');ln(11,5.5,7,15,2,'#d0d0e0');ln(-15,14,-9,13,2,m);ln(-10,13,0,13,2,o);ln(0,12,6,12,4,m);ln(8,12,15,10,2,m);dot(9,15,3,'#f8f8f8');ln(5,17,8,17,1,o)}
    if(pose!=='n'){const b=pose==='b'?-4:pose==='w'?3:0;
      if(pose==='k'){ln(-3,13,3,6,3,pa);ln(3,6,8,-1,3,pa);ln(8,-2,11,-2,3,o)}else{ln(-4+b*.3,14,3,12,3,pa);ln(3,12,0,6,3,pa);ln(-1,5,3,5,3,o)}
      ln(-4+b,14,0+b,21,5,j);ln(0+b,20,5,17,2,j);dot(6,17,2,o);ring(3+b,25.5,1.6,3,h);dot(3+b,25.5,4,h);ln(5+b,25,6.5+b,25,2,o);ln(4+b,28.5,9+b,28,1,h)}
    return SP[k]=c}
  function crowd(th){const k='cr'+TH.indexOf(th);if(SP[k])return SP[k];return SP[k]=[0,1].map(f=>{const c=document.createElement('canvas');c.width=128;c.height=40;const x=c.getContext('2d');x.fillStyle=th.stand;x.fillRect(0,0,128,40);let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;for(let y=0;y<5;y++){x.fillStyle='#0003';x.fillRect(0,y*8+7,128,1);for(let i=0;i<21;i++){const X0=i*6+(y%2)*3,u=f&&r()<.5?1:0;if(!f)r();if(r()<.12)continue;x.fillStyle=['#f8c8a0','#c88858','#884820'][r()*3|0];x.fillRect(X0+1,y*8+1-u,3,3);x.fillStyle=['#f86010','#f8f8f8','#2848d8','#f0c020','#18a038','#d81890'][r()*6|0];x.fillRect(X0,y*8+4-u,5,3+u);if(u){x.fillRect(X0-1,y*8,1,3);x.fillRect(X0+5,y*8,1,3)}}}return c})}
  const BN=['198MX','TACO TIRES','BURITTO OIL','FULL SEND','GO 198'];
  /* track: one height per pixel */
  function mk(d,th){const l=[];let n=200;for(const c of d)if(PC[c]){l.push([c,n]);n+=PC[c][1]}n+=140;const h=new Float32Array(n),f=new Uint8Array(n);for(const[c,a]of l){const p=PC[c];for(let u=0;u<p[1];u++){h[a+u]=Math.max(0,p[2](u));f[a+u]=p[3]||0}}return{n,h,f,l,th:TH[th]}}
  const mod=x=>((x%T.n)+T.n)%T.n,ht=x=>{x=mod(x);const i=x|0,a=T.h[i];return a+(T.h[(i+1)%T.n]-a)*(x-i)},sl=x=>clamp((ht(x+7)-ht(x-7))/14,-1.2,1.2);
  const LH=17;// lane height
  function world(top,clipB=H){const th=T.th,cx=Math.floor(cam),z=Math.round(camZ);top+=z;
    th.sky.forEach((c,i)=>box(0,i*Math.max(12,(top-44)/5),W,H,c));
    if(th===TH[0]){const X0=W*.72|0,Y=top-62;for(let y=0;y<30;y++){const r=Math.sqrt(Math.max(0,256-(y-16)**2))|0;if(y<18||y%4<2)box(X0-r,Y+y-8,r*2,1,'#f8d060')}}else if(th===TH[2]){for(let i=0;i<60;i++)box((i*97-cx*.05%W+W*4)%W,(i*53)%Math.max(20,top-50),1,1,i%3?'#fff8':'#fff')}
    g.fillStyle=th===TH[2]?'#101a3c':th===TH[0]?'#5c2468':'#4c8c6c';for(let x=0;x<W;x+=4){const u=(x+(cx*.2|0))/4|0,m=14+Math.round(7*Math.sin(u*.09)+5*Math.sin(u*.23+1)+2*(u%3));g.fillRect(x-(cx*.2|0)%4,top-46-m,4,m+6)}
    {const q=crowd(th)[(t*2.6|0)%2],o=-((((cx*.6|0)%128)+128)%128);for(let x=o-128;x<W;x+=128)g.drawImage(q,x,top-50);}
    box(0,top-12,W,12,'#f8f8f8');for(let i=0,o=-(((cx%560)+560)%560);i<Math.ceil(W/112)+6;i++){const k=(i%5+5)%5,x=o+i*112;box(x,top-11,111,10,['#f86010','#2848d8','#181018','#18a038','#d81890'][k]);text(BN[k],x+56,top-10,'#fff',1,1,0)}
    // dirt, in runs of equal height
    const B=LH*4;box(0,top+B,W,H,th.grass[0]);for(let x=-(cx%24);x<W;x+=24)box(x,top+B+10,12,H,th.grass[1]);
    let x=0;while(x<W){const a=mod(cx+x),h=Math.round(T.h[a]),f=T.f[a],s=T.h[(a+1)%T.n]-T.h[a],q=s>.05?0:s<-.05?2:1;let e=x+1;const mx=h?W:x+8-(a%8);while(e<W&&e<mx){const b=mod(cx+e),s2=T.h[(b+1)%T.n]-T.h[b];if(Math.round(T.h[b])!==h||T.f[b]!==f||(s2>.05?0:s2<-.05?2:1)!==q||b%8===0&&!h)break;e++}
      const y=top-h,w=e-x;box(x,y,w,B,th.dirt[q]);if(h)box(x,y+B,w,h,th.face[(a>>3)%2]);
      box(x,y,w,2,'#f8f8f8');box(x,y+B-2,w,2,'#f8f8f8');if((a>>3)%2)for(let i=1;i<4;i++)box(x,y+LH*i,w,1,'#fff9');
      if(f&3){const yy=y+(f&2?LH*2:0)+2;box(x,yy,w,LH*2-3,'#4c2810');if((a*7>>3)%3)box(x,yy+6+((a>>3)*11)%20,w,2,'#7c4c24')}
      if(f&4)for(const i of[0,2]){const u=a%20;box(x,y+LH*i+2,w,LH-3,'#28b8f8');if(u<10)box(x,y+LH*i+LH/2-u*.6,w,Math.max(1,u*1.2),'#f8f8f8')}
      x=e}
    {const a=Math.round(mod(160-cx));for(const X0 of[a,a-T.n])if(X0>-8&&X0<W)for(let i=0;i<LH*4;i+=4)for(let k=0;k<2;k++)box(X0+k*4,top+i,4,4,(i/4+k)%2?'#181018':'#f8f8f8')}
    return top}
  const sx=r=>{let d=mod(r.x)-mod(cam);if(d>T.n/2)d-=T.n;if(d<-T.n/2)d+=T.n;return Math.round(d)};
  function racer(r,top){let x=sx(r);if(x<-60||x>W+60)return;const ly=top+LH*r.lane+LH-3,gy=ly-ht(r.x),y=ly-r.z,wa=r.a-(r.air?0:Math.atan(sl(r.x))),lift=r.air?0:5.5-Math.min(8-10*Math.sin(wa)-2.5*Math.cos(wa),8+11*Math.sin(wa)-2.5*Math.cos(wa));
    g.fillStyle='#0006';g.fillRect(x-12,Math.round(gy)-1,25,3);
    if(r.crash>0){const u=1.7-r.crash;g.drawImage(spr(r.ci,-u*5,'n'),x-28-Math.min(30,u*40)|0,y-36-Math.max(0,26*Math.sin(Math.min(1,u*1.3)*3.14))|0);g.drawImage(spr(r.ci,-Math.min(u*9,9.4),'r'),x-20+Math.min(46,u*55)|0,y-34-Math.max(0,34*Math.sin(Math.min(1,u*1.1)*3.14))|0);return}
    g.drawImage(spr(r.ci,r.a,r.kick>0?'k':r.in.lean<0?'b':r.in.lean>0&&r.air?'w':''),x-28,Math.round(y-36-lift));
    if(!r.air&&r.v>40&&(t*20+r.ci|0)%3<2)for(let i=0;i<3;i++)box(x-18-i*5-Math.random()*4,gy-2-Math.random()*(3+i*2),2,2,T.th.dirt[0]);if(r.hot>0)for(let i=0;i<4;i++)box(x-4+Math.random()*10,y-20-Math.random()*18,3,3,'#e8e8f0')}
  /* riding */
  const racerNew=(i,ci,lane)=>({i,ci,x:i<0?150:150,v:0,lane,tl:lane,z:0,vz:0,a:0,av:0,air:false,crash:0,hot:0,temp:.3,kick:0,kcd:0,lap:0,fin:0,in:{gas:0,turbo:0,lean:0,dy:0},sk:1,th:0,nm:i<0?(S.name||'PLAYER 1'):riv[i],safe:0,d0:0});
  function crash(r,m){if(r.crash>0||r.safe>0)return;r.crash=1.7;r.air=false;r.z=ht(r.x);r.v=0;if(r===me){say(m||'CRASH!');noise(.4,.3);tone(300,.5,.1,'square',60)}}
  function stepR(r,dt){const I=r.in;r.safe=Math.max(0,r.safe-dt);r.kick=Math.max(0,r.kick-dt);r.kcd=Math.max(0,r.kcd-dt);
    if(r.crash>0){r.crash-=dt;r.z=ht(r.x);if(r.crash<=0){r.a=Math.atan(sl(r.x));r.wl=0;r.safe=1.2;r.temp=Math.min(r.temp,.5)}return}
    if(r.hot>0){r.hot-=dt;r.v=Math.max(0,r.v-160*dt);if(r.hot<=0)r.temp=.35}
    const fl=T.f[mod(r.x)|0],mud=!r.air&&((fl&1&&r.lane<1.6)||(fl&2&&r.lane>1.4)),go=r.hot<=0&&(I.gas||I.turbo);
    if(!r.air){const s=sl(r.x);let vm=(I.turbo?232:172)*r.sk;if(mud)vm=70;if(go)r.v+=(r.v<vm?(I.turbo?190:130):-90)*dt;else r.v-=(70+(mud?160:0))*dt;if(mud&&r.v>vm)r.v-=420*dt;r.v=Math.max(0,r.v-s*52*dt);
      if(r===me){const tg=I.turbo?1.25:I.gas?.48:.2;r.temp+=(tg-r.temp)*dt*(I.turbo?.17:.35);if(fl&4&&(r.lane<.6||Math.abs(r.lane-2)<.6)&&r.temp>.3){r.temp=Math.max(.25,r.temp-2*dt);if(Math.random()<.2)tone(1200,.04,.04)}if(r.temp>=1&&r.hot<=0){r.hot=2.6;say('TOO HOT!',1.8);noise(.6,.2)}}
      r.lane=clamp(r.lane+I.dy*3.4*dt*(r.v>20?1:0),0,3);if(!I.dy)r.lane+=(Math.round(r.lane)-r.lane)*Math.min(1,dt*10);
      // wheelie: hold back too long and it goes over
      r.wl=r.wl||0;if(I.lean<0&&r.v>30)r.wl+=(1.15+r.wl*.9)*dt;else r.wl=Math.max(0,r.wl-(I.lean>0?4:2.2)*dt);if(r.wl>1.25&&r===me){crash(r,'LOOPED OUT!');return}
      r.x+=r.v*dt;const g0=ht(r.x),vz=s*r.v;r.vz=r.vz||0;
      // leave the ground when it drops away faster than gravity can follow
      const zz=r.z+(r.pv||0)*dt-210*dt*dt;if((r.pv||0)>34&&zz>g0+.4){r.air=true;r.vz=Math.min(235,r.pv*(I.lean<0?1.1:1));r.z=zz;r.a+=r.wl;r.wl=0;r.at=0;r.fx=r.x;if(r===me)tone(220,.25,.06,'square',520)}else{r.z=g0;r.pv=(r.pv||0)+(vz-(r.pv||0))*Math.min(1,dt*22);r.a=Math.atan(s)+r.wl}}
    else{r.at+=dt;r.x+=r.v*dt;r.vz-=430*dt;r.z+=r.vz*dt;const s=sl(r.x);r.av+=((I.lean<0?3.4:I.lean>0?-3.4:-.35)-r.av)*Math.min(1,dt*9);r.a+=r.av*dt;if(r!==me)r.a+=(clamp(r.vz/260,-.6,.6)-r.a)*Math.min(1,dt*6);const g0=ht(r.x);
      if(r.z<=g0){r.z=g0;r.air=false;const d=Math.abs(r.a-Math.atan(s)),up=s>.25;r.pv=Math.max(0,s*r.v);r.wl=0;r.av=0;if(r===me){if(d>.95){crash(r,r.a>Math.atan(s)?'LOOPED OUT!':'NOSE DIVE!');return}if(d>.5||up&&r.vz<-150){r.v*=.62;say('ROUGH LANDING',.8);noise(.2,.2)}else{if(r.at>.75){r.v=Math.min(250,r.v+22);say(r.at>1.15?'HUGE AIR!':'NICE LANDING!',.8);tone(880,.08,.07);tone(1320,.12,.07,'square',0,.08)}noise(.07,.1)}}r.a=Math.atan(s)}}}
  function kick(){if(me.kcd>0||me.crash>0)return;me.kick=.3;me.kcd=.45;noise(.08,.12);let b=null,bd=99;for(const r of rs)if(r!==me&&!r.crash&&!r.safe){const d=Math.abs(r.x-me.x),l=Math.abs(r.lane-me.lane);if(d<36&&l<1.5&&Math.abs(r.z-me.z)<26&&d+l*10<bd){bd=d+l*10;b=r}}if(b){crash(b);me.ko++;say('KICKED OFF!',.9);noise(.2,.3);tone(160,.2,.14,'square',60)}}
  function ai(r,dt){const I=r.in,i=rs.indexOf(r);r.th-=dt;const off=[22,-34,58,-62,98,-96,38][r.i%7]*(1-.4*Math.sin(t*.35+r.i)),e=me.x+off-r.x;r.sk=clamp(.97+e/260,.6,1.2)+(me.crash>0?-.15:0);if(me.fin)r.sk=.95;I.gas=1;I.turbo=e>110?1:0;
    if(r.th<=0){r.th=.5+Math.random()*1.3;const near=Math.abs(r.x-me.x)<70;r.tl=near&&Math.random()<.7?clamp(Math.round(me.lane)+(Math.random()<.5?-1:1),0,3):Math.random()*4|0}
    const ah=T.f[mod(r.x+70)|0];if(ah&1&&r.tl<2)r.tl=2+(i%2);if(ah&2&&r.tl>1)r.tl=i%2;
    for(const o of rs)if(o!==r&&!o.crash&&Math.abs(o.lane-r.lane)<.7&&o.x-r.x>0&&o.x-r.x<46&&r.v>o.v-4){r.tl=clamp(Math.round(r.lane)+(r.lane<1.5?1:-1),0,3);r.v-=60*dt}
    I.dy=Math.abs(r.tl-r.lane)>.12?Math.sign(r.tl-r.lane):0}
  function begin(tr,s,b){trk=tr;solo=s;bback=b;T=mk(tr.d,tr.th||0);rs=[];me=racerNew(-1,0,2);me.ko=0;if(!s)for(let i=0;i<7;i++){const r=racerNew(i,i+1,(i+(i>1))%4);r.x-=i<3?0:26+(i>6?26:0);rs.push(r)}rs.push(me);me.x=150;rs.forEach(r=>r.d0=r.x);cam=me.x-W*.3;camZ=0;cnt=3.2;time=0;paused=false;res=null;scr='race';hits=[];say('READY?',1);layT()}
  function layT(){requestAnimationFrame(()=>C.lay())}
  const rank=()=>[...rs].sort((a,b)=>a.fin&&b.fin?a.fin-b.fin:a.fin?-1:b.fin?1:b.x-a.x),fm=s=>`${s/60|0}:${String((s%60).toFixed(2)).padStart(5,'0')}`,od=n=>n+(['','ST','ND','RD'][n]||'TH');
  let kp=0;
  function input(){const I=me.in,d=c=>K[c]?1:0;I.gas=d('ShiftLeft')||d('ShiftRight')||tch.gas?1:0;I.turbo=d('Space')||tch.brk?1:0;const x=clamp(d('ArrowRight')+d('KeyD')-d('ArrowLeft')-d('KeyA')+tch.x,-1,1),y=clamp(d('ArrowDown')+d('KeyS')-d('ArrowUp')-d('KeyW')+tch.ln,-1,1);I.lean=Math.abs(x)>.4?Math.sign(x):0;I.dy=Math.abs(y)>.35&&Math.abs(y)>=Math.abs(x)*.6?Math.sign(y):0;const k=d('KeyF')||tch.kick;if(k&&!kp&&cnt<=0)kick();kp=k}
  function play(dt){if(cnt>0){const a=Math.ceil(cnt);cnt-=dt;if(Math.ceil(cnt)!==a){if(cnt>0)tone(440,.12,.12);else{tone(880,.35,.12);say('GO!',.8)}}input();return}
    time+=dt;if(!me.fin)input();else{me.in={gas:0,turbo:0,lean:0,dy:0}}for(const r of rs)if(r!==me)ai(r,dt);const n=Math.ceil(dt*120);for(let i=0;i<n;i++)for(const r of rs)stepR(r,dt/n);
    for(const a of rs)for(const b of rs)if(a!==b&&!a.crash&&!b.crash&&!a.safe&&!b.safe&&Math.abs(a.lane-b.lane)<.55&&Math.abs(a.z-b.z)<14){const d=b.x-a.x;if(d>0&&d<25){// a runs into b's back wheel
        const dv=a.v-b.v;if(a===me){if(dv>48)crash(a,'HIT A WHEEL!');else a.v=Math.min(a.v,b.v-2)}else if(b===me){if(dv>34){crash(a);say('THEY HIT YOUR WHEEL!',1)}else a.v=Math.min(a.v,b.v-4)}else a.v=Math.min(a.v,b.v-3)}}
    for(const r of rs){const l=Math.floor((r.x-160)/T.n);if(l>r.lap){r.lap=l;if(r===me&&l<LAPS){say(l===LAPS-1?'FINAL LAP':'LAP '+(l+1),1.2);tone(660,.1,.1);tone(990,.15,.1,'square',0,.1)}}if(!r.fin&&r.lap>=LAPS){r.fin=time;if(r===me){const p=rank().indexOf(me)+1;say(solo?'FINISH!':p===1?'WINNER!':od(p)+' PLACE',2.4);[523,659,784,1047].forEach((f,i)=>tone(f,.16,.12,'square',0,i*.13));me.endT=2.4}}}
    if(me.endT&&(me.endT-=dt)<=0){const o=rank(),p=o.indexOf(me)+1,key=trk.id||trk.n,old=X.best[key],nb=!old||me.fin<old;if(nb)X.best[key]=+me.fin.toFixed(2);const cash=solo?0:([300,200,140,100,80,60,50,40][p-1]+me.ko*10);S.cash+=cash;save();for(const r of rs)if(!r.fin)r.fin=time+(T.n*LAPS+160-r.x)/185;res={o:rank(),p,cash,nb,old};scr='result';sel=0}
  }
  /* screens */
  const btn=(s,x,y,w,h,fn,o={})=>{const i=hits.length,a=o.on||(!o.still&&i===sel&&scr!=='build');box(x+2,y+2,w,h,'#000');box(x,y,w,h,a?'#f8f8f8':'#f86010');box(x+2,y+2,w-4,h-4,a?'#f86010':o.c||'#181038');const k=o.k||(h>24&&s.length*12+10<w?2:1);text(s,x+w/2,y+h/2-3.5*k,'#f8f8f8',k,1);hits.push({x,y,w,h,fn})};
  const back=()=>{g.fillStyle='#0a0620';g.fillRect(0,0,W,H)},dim=()=>{g.fillStyle='#0a0620d8';g.fillRect(0,0,W,H)};
  function bgRide(){if(!T||T.demo!==1){T=mk(TRK[0].d,0);T.demo=1;const r=racerNew(0,0,1);rs=[r,racerNew(1,3,2),racerNew(2,1,0),racerNew(3,2,3)];rs.forEach((q,i)=>{q.x=200-i*50;q.in.gas=1;q.sk=1});me=null;cam=0}}
  function title(dt){bgRide();for(const r of rs){r.in.gas=1;r.sk=.95+.06*Math.sin(t*.4+r.i*2);const n=2;for(let i=0;i<n;i++)stepR(r,dt/n)}cam+=(rs[0].x-W*.5-cam)*Math.min(1,dt*3);camZ=0;const top=world(H-LH*4-14);[...rs].sort((a,b)=>a.lane-b.lane).forEach(r=>racer(r,top));
    const k=Math.min(6,Math.floor((W-20)/62)),y=Math.max(6,H*.05|0);if(scr==='title'){text('198MX PRESENTS',W/2,y,'#f8d060',1,1);logo('EXCITEBIKE',W/2,y+13,k)}return y+13+k*8+6}
  function logo(s,x,y,k){const w=s.length*6*k-k,x0=Math.round(x-w/2);text(s,x+k,y+k,'#181018',k,1,0);['#f8f8f8','#f8e070','#f8b030','#f86010','#e03010','#b01828','#801038'].forEach((c,r)=>{g.save();g.beginPath();g.rect(x0,y+r*k,w,k);g.clip();text(s,x,y,c,k,1,0);g.restore()})}
  const list=(l,y,rows=1)=>{const n=Math.ceil(l.length/rows),gp=6,bw=Math.min(172,(W-20-(n-1)*gp)/n|0),h=Math.min(32,((H-y-8)/rows|0)-gp),x0=(W-(bw*n+gp*(n-1)))/2;l.forEach(([s,fn,o],i)=>btn(s,x0+(i%n)*(bw+gp)|0,y+(i/n|0)*(h+gp),bw,h,fn,o))};
  const go=s=>{scr=s;sel=0;ok()};
  const mine=()=>X.tracks.map((q,i)=>q&&{n:q.n,d:q.d,th:q.th,id:'m'+i}).filter(Boolean);
  let pick=false;
  function draw(dt){hits=[];const nh=[];
    if(scr==='title'){const y=title(dt);list([['RACE',()=>{pick=false;go('pick')}],['SOLO RIDE',()=>{pick=true;go('pick')}],['TRACK BUILDER',()=>go('slots')],['SOUND '+(S.mute?'OFF':'ON'),()=>{mute();ok()}],['HOW TO PLAY',()=>go('help')],['BACK TO 3D',()=>close()]],y+2,2)}
    else if(scr==='pick'){title(dt);dim();text(pick?'SOLO RIDE: PICK A TRACK':'RACE: PICK A TRACK',W/2,10,'#f8d060',W>420?2:1,1);const l=[...TRK,...mine()],rows=Math.ceil((l.length+1)/3);list([...l.map(q=>{const b=X.best[q.id||q.n];return[q.n,()=>{ok();begin(q,pick)},{sub:b}]}),['BACK',()=>go('title'),{c:'#601020'}]],32,rows);hits.forEach((h,i)=>{const b=l[i]&&X.best[l[i].id||l[i].n];if(b&&h.h>24)text('BEST '+fm(b),h.x+h.w/2,h.y+h.h-10,'#f8d060',1,1)})}
    else if(scr==='slots'){title(dt);dim();text('TRACK BUILDER',W/2,10,'#f8d060',2,1);text('PICK A SLOT TO BUILD IN',W/2,30,'#f8f8f8',1,1);list([0,1,2,3,4].map(i=>[X.tracks[i]?X.tracks[i].n:'EMPTY '+(i+1),()=>{ok();bslot=i;X.tracks[i]||={n:'MY TRACK '+(i+1),th:i%3,d:'fbfcfefrfgf'};for(let k=0;k<i;k++)X.tracks[k]||=null;save();openB()}]).concat([['BACK',()=>go('title'),{c:'#601020'}]]),48,2)}
    else if(scr==='help'){title(dt);dim();text('HOW TO PLAY',W/2,8,'#f8d060',2,1);const tt=C.touch(),l=tt?['STICK UP OR DOWN: CHANGE LANE','STICK LEFT: LEAN BACK, WHEELIE','STICK RIGHT: LEAN FORWARD','GAS: GO   TURBO: FASTER BUT HEATS UP','KICK: KNOCK OFF A RIDER BESIDE YOU']:['UP, DOWN: CHANGE LANE','LEFT: LEAN BACK, WHEELIE','RIGHT: LEAN FORWARD','SHIFT: GAS   SPACE: TURBO, HEATS UP','F: KICK A RIDER BESIDE YOU'];[...l,'BLUE ARROWS COOL YOUR ENGINE','MATCH THE SLOPE WHEN YOU LAND','DO NOT RUN INTO A BACK WHEEL'].forEach((s,i)=>text(s,W/2,32+i*15,i>4?'#f8b030':'#f8f8f8',1,1));list([['BACK',()=>go('title')]],158)}
    else if(scr==='build')build();
    else if(scr==='race'){if(!paused)play(dt);if(scr!=='race'){return}cam+=(me.x+(me.v*.12)-W*.34-cam)*Math.min(1,dt*9);camZ+=(Math.max(0,me.z-34)-camZ)*Math.min(1,dt*8);const top=world(Math.round(H*.47));[...rs].sort((a,b)=>a.lane-b.lane).forEach(r=>racer(r,top));
      box(0,0,W,20,'#181038');box(0,20,W,2,'#f86010');const o=rank(),p=o.indexOf(me)+1,l=`LAP ${clamp(me.lap+1,1,LAPS)}/${LAPS}`;let x=10+C.inset();if(!solo)x+=text(od(p),x,3,'#f8d060',2)+14;x+=text(l,x,7)+14;x+=text(fm(me.fin||time),x,7)+14;text('TEMP',x,7,me.temp>.8&&t*8%2<1?'#f82020':'#fff');x+=28;box(x-1,5,62,10,'#f8f8f8');box(x,6,60,8,'#181018');box(x,6,clamp(me.temp)*60,8,me.temp>.8?'#f82020':me.temp>.6?'#f8b030':'#38c838');
      if(msgT>0){msgT-=dt;const k=msg.length*18<W-20?3:2;text(msg,W/2,H*.2,'#f8f8f8',k,1,'#181018')}if(cnt>0&&cnt<=3)text(Math.ceil(cnt),W/2,H*.3,'#f86010',6,1);
      if(paused){hits=[];dim();text('PAUSED',W/2,16,'#f8d060',3,1);list([['KEEP RIDING',()=>{paused=false;ok()}],['RESTART',()=>begin(trk,solo,bback)],['SOUND '+(S.mute?'OFF':'ON'),()=>{mute();ok()}],...(C.touch()?[['MOVE CONTROLS',()=>edit(true)]]:[]),[bback?'EDIT TRACK':'QUIT',()=>{if(bback)openB();else{T=null;go('title')}},{c:'#601020'}]],52,2)}}
    else if(scr==='result'){cam+=40*dt;const top=world(Math.round(H*.47));dim();text(solo?'FINISH!':res.p===1?'WINNER!':od(res.p)+' PLACE',W/2,8,'#f8d060',3,1);let y=34;if(solo){text('TIME '+fm(me.fin),W/2,52,'#fff',2,1);text(res.nb?'NEW BEST TIME!':'BEST '+fm(res.old),W/2,76,'#f8b030',1,1);y=100}else{res.o.forEach((r,i)=>{const c=r===me?'#f86010':'#f8f8f8';text(`${i+1} ${r.nm}`,W/2-110,y,c);text(fm(r.fin),W/2+110,y,c,1,2);y+=11});text(`PRIZE $${res.cash}   KICKS ${me.ko}${res.nb?'   NEW BEST TIME!':''}`,W/2,y+4,'#f8b030',1,1);y+=18}list([['AGAIN',()=>begin(trk,solo,bback)],[bback?'EDIT TRACK':'TRACKS',()=>{if(bback)openB();else{T=null;go('pick')}}],['MENU',()=>{T=null;go('title')}]],y+2)}
    if(t*1e3<350){const q=t/.35;for(let i=0;i<H;i+=8)box(0,i,W*(1-q),4,i%16?'#f86010':'#f8f8f8')}}
  /* builder: a row of pieces with a cursor */
  function openB(){scr='build';paused=false;sel=-1;me=null;rs=[];remk();bcur=clamp(bcur,0,X.tracks[bslot].d.length);cam=pos()-W/2;bdel=0}
  let bdel=0;const bt=()=>X.tracks[bslot],remk=()=>{T=mk(bt().d,bt().th);save()},pos=()=>bcur<T.l.length?T.l[bcur][1]:T.l.length?T.l.at(-1)[1]+PC[T.l.at(-1)[0]][1]:200;
  function build(){const q=bt(),th=Math.min(30,H*.14|0);camZ=0;cam+=(pos()-W/2-cam)*.2;const nr=W>560?1:2,tw=W/(PK.length/nr)|0,ph=nr===1?50:40,pt=H-nr*ph-2;const top=world(pt-LH*4-16);{const x=sx({x:pos()});if(bcur<T.l.length){const w=PC[T.l[bcur][0]][1];box(x,top-64,w,2,'#f8f8f8');box(x,top+LH*4+2,w,2,'#f8f8f8')}for(let i=0;i<LH*4+70;i+=6)box(x-1,top-66+i,3,4,t*4%2<1?'#f86010':'#f8f8f8');text('ADD HERE',x,top-76>th+4?top-76:th+4,'#f8f8f8',1,1)}
    box(0,pt-2,W,H,'#181038');box(0,pt-2,W,2,'#f86010');
    const l=C.inset(),bw=(W-l*2-8)/7|0,tb=[['<',()=>{bcur=Math.max(0,bcur-1);ok()}],['>',()=>{bcur=Math.min(q.d.length,bcur+1);ok()}],['ERASE',()=>{if(!q.d)return;const i=bcur<q.d.length?bcur:bcur-1;q.d=q.d.slice(0,i)+q.d.slice(i+1);bcur=Math.min(bcur,q.d.length);remk();tone(200,.1,.1)}],[['DUSK','DAY','NIGHT'][q.th],()=>{q.th=(q.th+1)%3;remk();ok()}],[bdel?'SURE?':'CLEAR',()=>{if(!bdel){bdel=1;ok();return}q.d='';bcur=0;bdel=0;remk();tone(200,.1,.1)}],['RIDE',()=>{if(q.d.length<3){say('ADD MORE PIECES',1.5);return}ok();begin({...q,id:'m'+bslot},false,true)},{c:'#106028'}],['DONE',()=>go('slots'),{c:'#601020'}]];
    tb.forEach(([s,fn,o],i)=>btn(s,l+4+i*bw,3,bw-4,th-4,()=>{if(i!==4)bdel=0;fn()},{still:1,...o,k:s.length<2?2:1}));
    PK.forEach((k,i)=>{const r=nr===1?0:i/7|0,x=(nr===1?i:i%7)*tw+((W-tw*(PK.length/nr))/2|0),y=pt+r*ph+1,p=PC[k],s=Math.min(.42,(tw-8)/p[1]);box(x+1,y,tw-2,ph-3,'#f86010');box(x+2,y+1,tw-4,ph-5,'#2a1c58');for(let u=0;u<tw-8;u++){const v=u/s;if(v<p[1]){const h=p[2](v)*.4;box(x+4+u,y+ph-15-h,1,h+2,p[3]===4?'#28b8f8':p[3]?'#8c5428':'#f0a060')}}text(p[0].length*6>tw-2?p[0].replace('BIG RHYTHM','BIG RHY').slice(0,(tw-2)/6|0):p[0],x+tw/2,y+ph-12,'#fff',1,1,0);hits.push({x,y,w:tw,h:ph,fn:()=>{if(q.d.length>=70){say('TRACK IS FULL',1.2);return}q.d=q.d.slice(0,bcur)+k+q.d.slice(bcur);bcur++;remk();tone(520+i*30,.07,.08)}})});
    text(`${q.n}  ${q.d.length} PIECES`,l+8,th+6,'#f8d060');if(msgT>0){msgT-=1/60;text(msg,W/2,th+20,'#f8f8f8',2,1)}}
  const mute=()=>{C.mute();if(mg)mg.gain.value=S.mute?0:.6};
  cv.addEventListener('pointerdown',e=>{e.preventDefault();au();const b=cv.getBoundingClientRect(),x=(e.clientX-b.left)*W/b.width,y=(e.clientY-b.top)*H/b.height;const i=hits.findIndex(h=>x>=h.x-2&&x<h.x+h.w+2&&y>=h.y-2&&y<h.y+h.h+2);if(i>=0){if(scr!=='build')sel=i;prs={i,x,y}}else prs=null});
  cv.addEventListener('pointerup',()=>{if(prs){const h=hits[prs.i];prs=null;au();h&&h.fn()}});
  addEventListener('keydown',e=>{if(!on||C.editing())return;au();const c=e.code,menu=scr!=='race'||paused;if(c==='KeyM'){mute();return}if(scr==='race'&&(c==='KeyP'||c==='Escape')){paused=!paused;sel=0;return}if(!menu||e.repeat&&scr!=='build')return;
    if(scr==='build'){if(c==='ArrowLeft')hits[0].fn();if(c==='ArrowRight')hits[1].fn();if(c==='Backspace'||c==='Delete')hits[2].fn();if(c==='Escape')go('slots');return}
    const h=hits[sel]||hits[0];if(!h)return;if(c==='Enter'||c==='Space'){h.fn();return}if(c==='Escape'&&scr!=='title'&&scr!=='result'){go('title');return}const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[c];if(!d)return;let b=-1,bd=1e9;hits.forEach((q,i)=>{const a=(q.x+q.w/2-h.x-h.w/2)*d[0]+(q.y+q.h/2-h.y-h.h/2)*d[1],o=Math.abs((q.x+q.w/2-h.x-h.w/2)*d[1])+Math.abs((q.y+q.h/2-h.y-h.h/2)*d[0]);if(a>4&&a+o*2<bd){bd=a+o*2;b=i}});if(b>=0){sel=b;tone(440,.04,.06)}});
  function loop(now){if(!on)return;requestAnimationFrame(loop);const dt=clamp((now-last)/1000,.001,.05);last=now;tickR(dt)}
  function tickR(dt){t+=dt;const r=scr==='race'&&!paused,ed=C.editing();$('touch').hidden=!(C.touch()&&r&&!me?.fin||ed);$('top').hidden=!r||ed;draw(dt);music();if(A&&eg){const n=A.currentTime,v=r&&me&&!me.crash&&me.hot<=0;if(me){const go=me.in.gas||me.in.turbo,gr=[0,55,100,145,190,260];let k=1;while(k<5&&me.v>gr[k])k++;const f=(me.v-gr[k-1])/(gr[k]-gr[k-1]),t0=cnt>0?(go?.75:.12):me.air?(go?1.05:.5):go?.42+.5*clamp(f):.18+.25*clamp(me.v/200);rpm+=(t0+(me.in.turbo?.14:0)-rpm)*Math.min(1,dt*9);const hz=52+rpm*150;eo.frequency.setTargetAtTime(hz,n,.012);e2.frequency.setTargetAtTime(hz/2,n,.012);e3.frequency.setTargetAtTime(9+rpm*26,n,.02);eg.gain.setTargetAtTime(v?(go?.17:.1):0,n,.03);
      let d=999;for(const q of rs)if(q!==me&&!q.crash)d=Math.min(d,Math.abs(q.x-me.x));rv.gain.setTargetAtTime(r&&cnt<=0?.045*clamp(1-d/170):0,n,.08);ro.frequency.setTargetAtTime(118+18*Math.sin(t*7)+22*Math.sin(t*2.3),n,.02)}else{eg.gain.setTargetAtTime(0,n,.03);rv.gain.setTargetAtTime(0,n,.03)}}}
  function open(){on=true;t=0;scr='title';sel=0;T=null;paused=false;au();document.body.classList.add('xb');cv.style.display='block';size();last=performance.now();requestAnimationFrame(loop);tone(523,.08,.1);tone(784,.08,.1,'square',0,.08);tone(1047,.2,.1,'square',0,.16)}
  function close(){on=false;if(A&&eg){const n=A.currentTime;eg.gain.setTargetAtTime(0,n,.02);rv.gain.setTargetAtTime(0,n,.02)}cv.style.display='none';document.body.classList.remove('xb');C.exit()}
  return{open,pause(){if(scr==='race'){paused=!paused;sel=0}},hide(){if(scr==='race')paused=true},dbg:{get out(){return mg},get s(){return{scr,me,rs,T,cnt,time,paused,hits,W,H}},tickR,begin,TRK,stop(){on=false}}}}
