// A real motocross bike, played back at any revs. engine.bin is a recording of one bike pulling through its gears,
// with every bang of the engine marked. The player follows the recording and, at a bang, hops to another
// stretch recorded at the revs it needs, so it is never one short sound going round and round.
class Engine extends AudioWorkletProcessor{
  constructor(o){super();const b=o.processorOptions.data,h=new Uint32Array(b,0,2),n=h[1],m=new Uint32Array(b,8,n),u=new Int8Array(b,8+n*4);this.r=h[0]/sampleRate;
    this.y=new Float32Array(u.length);for(let i=0;i<u.length;i++){const v=u[i]/127;this.y[i]=Math.sign(v)*(Math.pow(256,Math.abs(v))-1)/255}
    this.p=new Float64Array(n);this.f=new Float32Array(n);this.k=new Uint8Array(n);for(let i=0;i<n;i++){this.p[i]=m[i]>>>2;this.k[i]=m[i]&3}
    for(let i=0;i<n;i++){let a=i,z=i;while(a>0&&this.k[a-1]&&i-a<3)a--;while(z<n-1&&this.k[z]&&z-i<3)z++;this.f[i]=z>a?(z-a)*h[0]/(this.p[z]-this.p[a]):100}
    this.hz=60;this.to=60;this.ld=0;this.lt=0;this.wob=0;this.v=[this.mk(2),this.mk(1)];this.port.onmessage=e=>{this.to=e.data[0];this.lt=e.data[1];this.s=e.data[2]};this.s=.72}
  mk(k){const v={k,a:{c:0,x:0},b:null,fade:0,left:0,last:[]};v.a=this.hop(v);return v}
  hop(v){const t=Math.log(this.hz),n=this.p.length,lo=this.hz<75?.13:.02;let best=9,c=-1,s=0;
    for(let i=0;i<n-2;i++)if(this.k[i]===v.k||v.k===1&&this.k[i]&&this.f[i]<104){let d=Math.abs(Math.log(this.f[i])-t);for(const q of v.last)if(Math.abs(q-i)<14)d+=.05;d=Math.max(d,lo);if(d<best-1e-6){best=d;c=i;s=1}else if(d<=best+1e-6&&Math.random()<1/++s)c=i}
    v.last.push(c);if(v.last.length>9)v.last.shift();v.left=10+Math.random()*26;return{c,x:this.p[c]}}
  rd(x){const i=x|0,y=this.y,f=x-i,a=y[i-1]||0,b=y[i]||0,c=y[i+1]||0,d=y[i+2]||0;return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))}
  process(_,out){const o=out[0][0],n=this.p.length;for(let i=0;i<o.length;i++){
      this.hz+=(this.to-this.hz)*.0012;this.ld+=(this.lt-this.ld)*.0009;this.wob+=(Math.random()-.5)*.00025-this.wob*.0004;const hz=this.hz*(1+this.wob)*this.s;let s=0;
      for(const v of this.v){const w=v.k===2?this.ld:1-this.ld;let y=0;const a=v.a;
        y=this.rd(a.x);a.x+=hz*(this.p[a.c+1]-this.p[a.c])/sampleRate;
        if(v.b){const b=v.b;y=y*(1-v.fade)+this.rd(b.x)*v.fade;b.x+=hz*(this.p[b.c+1]-this.p[b.c])/sampleRate;if(b.x>=this.p[b.c+1]&&b.c<n-2)b.c++;v.fade+=hz/sampleRate*.8;if(v.fade>=1){v.a=b;v.b=null}}
        else if(a.x>=this.p[a.c+1]){a.c++;v.left--;const q=Math.abs(Math.log(this.f[a.c]/this.hz));if(v.left<0||q>(this.hz<75?.17:.07)||!this.k[a.c]||a.c>n-4){v.b=this.hop(v);v.fade=0}}
        if(v.b&&a.x>=this.p[a.c+1]&&a.c<n-2)a.c++;
        s+=y*w}
      o[i]=s}return true}}
registerProcessor('engine',Engine);
