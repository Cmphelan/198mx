// A real four-stroke dirt bike, played back at any revs. engine.bin holds one bike running steadily at eight different revs,
// with every bang of the engine marked, and the clean stretches, where it runs evenly, marked too. The player follows
// a clean stretch and now and then blends over to another one recorded at about the revs it needs, so it is never
// one short sound going round and round.
class Engine extends AudioWorkletProcessor{
  constructor(o){super();const b=o.processorOptions.data,h=new Uint32Array(b,0,2),n=h[1],m=new Uint32Array(b,8,n),u=new Int8Array(b,8+n*4);
    this.y=new Float32Array(u.length);for(let i=0;i<u.length;i++){const v=u[i]/127;this.y[i]=Math.sign(v)*(Math.pow(256,Math.abs(v))-1)/255}
    this.p=new Float64Array(n);this.f=new Float32Array(n);this.g=new Uint8Array(n);for(let i=0;i<n;i++){this.p[i]=m[i]>>>2;this.g[i]=(m[i]&3)===2?1:0}
    for(let i=0;i<n;i++){const a=Math.max(0,i-3),z=Math.min(n-1,i+3);this.f[i]=(z-a)*h[0]/(this.p[z]-this.p[a])}
    this.hz=20;this.to=20;this.s=1;this.wob=0;this.last=[];this.port.onmessage=e=>{this.to=e.data[0];this.s=e.data[1]};this.a=this.hop();this.b=null;this.fade=0}
  // a place to go on from: about the right revs, at least six clean bangs ahead, not used just now
  hop(){const t=Math.log(Math.min(54,Math.max(19,this.hz))),n=this.p.length,lo=.1;let best=9,c=0,s=0;
    for(let i=0;i<n-8;i++)if(this.g[i]&&this.g[i+5]&&this.g[i+2]){let d=Math.max(lo,Math.abs(Math.log(this.f[i])-t));for(const q of this.last)if(Math.abs(q-i)<12)d+=.06;if(d<best-1e-6){best=d;c=i;s=1}else if(d<=best+1e-6&&Math.random()<1/++s)c=i}
    this.last.push(c);if(this.last.length>6)this.last.shift();this.left=30+Math.random()*50;return{c,x:this.p[c]}}
  rd(x){const i=x|0,y=this.y,f=x-i,a=y[i-1]||0,b=y[i]||0,c=y[i+1]||0,d=y[i+2]||0;return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))}
  // move on by one sample; true when a new bang starts
  go(v,hz){const p=this.p;v.x+=hz*(p[v.c+1]-p[v.c])/sampleRate;if(v.x<p[v.c+1]||v.c>p.length-3)return false;v.c++;return true}
  process(_,out){const o=out[0][0];for(let i=0;i<o.length;i++){
      this.hz+=(this.to-this.hz)*.0006;this.wob+=(Math.random()-.5)*.00012-this.wob*.0004;const hz=this.hz*(1+this.wob)*this.s,a=this.a;let y=this.rd(a.x);
      const t=this.go(a,hz);
      if(this.b){const b=this.b,k=Math.min(1,this.fade);y=y*Math.max(0,Math.cos(k*1.5708))**1.5+this.rd(b.x)*Math.sin(k*1.5708)**1.5;this.go(b,hz);this.fade+=hz/sampleRate*.3;if(this.fade>=1){this.a=b;this.b=null}}
      else if(t){this.left--;if(this.left<0||!this.g[a.c+3]||a.c>this.p.length-9||Math.abs(Math.log(this.f[a.c]/Math.min(54,Math.max(19,this.hz))))>.3){this.b=this.hop();this.fade=0}}
      o[i]=y}return true}}
registerProcessor('engine',Engine);
