/* it is only paint, until there is a light. every pixel knows which way it faces. */
function RELIEF(M,dir){
const W=M.W||480,H=M.H,N=W*H,nn=new Uint16Array(N),kk=new Uint8Array(N),zz=new Uint8Array(N),mm=new Uint8Array(N);
const NX=new Float32Array(1024),NY=new Float32Array(1024),NZ=new Float32Array(1024),UP=new Float32Array(1024);
for(let i=0;i<1024;i++){const x=(i>>5)/15.5-1,y=(i&31)/15.5-1,z=Math.sqrt(Math.max(0,1-x*x-y*y)),l=Math.hypot(x,y,z)||1;NX[i]=x/l;NY[i]=y/l;NZ[i]=z/l;UP[i]=.55+.45*Math.min(1,Math.max(0,-.6*NY[i]+.5*NZ[i]+.2))}
/* 14 shades of bone, 6 of green. nobody had more than that */
const st=[[0,3,4,4],[.14,14,19,18],[.32,37,45,40],[.52,80,86,70],[.72,139,138,108],[.88,196,189,152],[1,236,230,200]],PAL=new Uint32Array(20),RGB=[];
for(let i=0;i<14;i++){const v=i/13;let a=0;while(a<5&&v>st[a+1][0])a++;const f=(v-st[a][0])/(st[a+1][0]-st[a][0]),c=[1,2,3].map(q=>Math.round(st[a][q]+(st[a+1][q]-st[a][q])*f));RGB.push(c)}
RGB.push([4,14,5],[10,40,14],[22,78,26],[42,124,40],[84,186,62],[150,240,104]);RGB.forEach((c,i)=>PAL[i]=(255<<24|c[2]<<16|c[1]<<8|c[0])>>>0);
const BAY=new Uint8Array([0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]),POW=new Uint8Array(1025);for(let i=0;i<1025;i++)POW[i]=Math.min(208,Math.round(Math.pow(i/1024,.8)*208));
const G=[.08,.95,0,.35,.6,.3,.12,.05,0,.04,1.25],EX=[14,60,70,30,40,18,14,14,10,10,34],SP=EX.map(e=>{const a=new Float32Array(257);for(let i=0;i<257;i++)a[i]=Math.pow(i/256,e);return a});
const ZP=new Float32Array(256);for(let i=0;i<256;i++)ZP[i]=((i-1)/254*2.3-1)*200;
const ATT=new Float32Array(4096);for(let i=0;i<4096;i++){const r=Math.sqrt(i*64)/200;ATT[i]=1/(1+Math.pow(r*1.5,2.6))}
const base={},V={},have=[],inn=[];
function unpack(im,y0,h,into){const c=document.createElement('canvas');c.width=W;c.height=h*2;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const d=x.getImageData(0,0,W,h*2).data,o=W*h*4,n=W*h,off=into?0:y0*W,A=into||{nn,kk,zz,mm};
 for(let i=0,p=0;i<n;i++,p+=4){const m=(d[o+p+1]+8)>>4,q=off+i;A.nn[q]=(Math.min(31,(d[p]+4)>>3)<<5)|Math.min(31,(d[p+1]+4)>>3);A.zz[q]=d[o+p];A.mm[q]=m;A.kk[q]=m===2?d[o+p+2]:Math.round(Math.min(1,d[p+2]/240)*Math.min(255,d[o+p+2]*1.1))}}
const pic=(n,k=0)=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>k<2?setTimeout(()=>pic(n,k+1).then(ok,no),600):no(n);i.src=dir+n+'.webp'+(M.v?'?v='+M.v:'')});
async function chunk(c){if(c<0||c>=M.n||have[c])return have[c];return have[c]=pic('b'+c).then(im=>{unpack(im,c*M.CH,Math.min(M.CH,H-c*M.CH));inn[c]=1;for(const b in base)if(!base[b].ok)grab(b)})}
function grab(k){const b=base[k];for(let c=Math.floor(b.y/M.CH);c<=Math.floor((b.y+b.h-1)/M.CH);c++)if(!inn[c])return;(()=>{if(b.ok)return;for(let c=Math.floor(b.y/M.CH);c<=Math.floor((b.y+b.h-1)/M.CH);c++)if(!inn[c])return;const s=b.y*W,e=s+b.h*W;Object.assign(b,{nn:nn.slice(s,e),kk:kk.slice(s,e),zz:zz.slice(s,e),mm:mm.slice(s,e),ok:true})})()}
async function variant(n,group){if(V[n])return V[n].p;const[y,h]=M.var[n];V[n]={y,h,group};if(!base[group])base[group]={y,h};const cs=[];grab(group);for(let c=Math.floor(y/M.CH);c<=Math.floor((y+h-1)/M.CH);c++)cs.push(chunk(c));
 return V[n].p=Promise.all([pic(n),...cs]).then(([im])=>{const A={nn:new Uint16Array(W*h),kk:new Uint8Array(W*h),zz:new Uint8Array(W*h),mm:new Uint8Array(W*h)};unpack(im,0,h,A);grab(group);Object.assign(V[n],A,{ok:true})})}
/* swap part of the body for another part of the body */
function blit(n,group,x0,y0,w,h){const b=base[group],v=n&&V[n];if(!b||!b.ok||n&&!(v&&v.ok))return false;x0=Math.max(0,x0);w=Math.min(W-x0,w);
 for(let y=Math.max(y0,b.y);y<Math.min(y0+h,b.y+b.h);y++)for(let x=x0,i=y*W+x0,j=(y-b.y)*W+x0;x<x0+w;x++,i++,j++){const s=v&&v.mm[j]!==15?v:b;nn[i]=s.nn[j];kk[i]=s.kk[j];zz[i]=s.zz[j];mm[i]=s.mm[j]}return true}
let E=[];
function eyes(T){E=T.map((e,i)=>({x:e[0],y:e[1],r:e[2],ir:e[3],sl:e[4],lid:e[5],ph:e[6],gx:0,gy:0,gz:1,c:e[5],n:3+((i*2.37)%6),ci:Math.cos(e[3]),cl:Math.cos(e[3]*.85),cp:Math.cos(e[3]*.42)}))}
eyes(M.eyes||[]);
/* s = {out,w,h,x0,y0,t,L:{x,y,z,p},amb,wake,warp(y,t),glow,dim,tx,ty,awake} */
const WF=new Float32Array(W);for(let i=0;i<W;i++){const d=Math.abs(i-W/2);WF[i]=W!==480?1:d<158?1:d>215?0:1-(d-158)/57}
function draw(s){const LM=s.lamps||[];const{out,w,h,x0,y0,t,L,dim}=s,lx=L.x,ly=L.y,lz=L.z,p=L.p*dim,R2=360*360;
 for(const e of E){if(!e.r||e.y+e.r<y0||e.y-e.r>y0+h)continue;const sac=Math.sin(t*.7+e.ph*40)>.93?1:0;let dx=s.tx-e.x+sac*90,dy=s.ty-e.y-sac*50,l=Math.hypot(dx,dy),z=Math.max(70,e.r*1.7);const q=1/Math.hypot(dx,dy,z),f=.22+.2*e.ph;e.gx+=(dx*q-e.gx)*f;e.gy+=(dy*q-e.gy)*f;e.gz+=(z*q-e.gz)*f;const n=1/Math.hypot(e.gx,e.gy,e.gz);e.gx*=n;e.gy*=n;e.gz*=n;
  const b=((t+e.ph*17)%e.n)/.26;e.c=s.awake?.04:Math.max(e.lid*(l<e.r*2?1.5:1),b<1?1-Math.abs(b*2-1)*.7:0);if(e.lid>=.9&&!s.awake)e.c=Math.max(b<1?.9:0,Math.min(1,Math.max(.08,(l-60)/70)))}
 let o=0;
 for(let y=0;y<h;y++){const wy=y0+y;let ry=s.rmap?s.rmap(wy)|0:wy;if(ry<0)ry=0;else if(ry>=H)ry=H-1;const sh=s.shift?s.shift(wy,t):0,LR=LM.length?LM.filter(l=>Math.abs(l.y-wy)<l.r):LM;if(wy<0||wy>=H){for(let x=0;x<w;x++)out[o++]=PAL[0];continue}
  const sc=s.warp?s.warp(wy,t):1,amb=(s.lit||s.amb*(.75+.75*Math.pow(.5+.5*Math.sin(wy*.0085-t*.9),4)))*dim,dy=ly-wy,row=ry*W,by=(wy&3)<<2,dy2=dy*dy,near=dy2<R2;
  for(let x=0;x<w;x++,o++){let sx=x0+x;if(sc!==1||sh){if(sx<0||sx>=W){out[o]=PAL[0];continue}const d=((sx-W/2)*(sc-1)+sh)*WF[sx];if(d>210||d<-900||(sc>1.3||sc<0)&&Math.abs(sx+d-W/2)>205){out[o]=PAL[0];continue}sx=(sx+.5+d)|0}if(sx<0)sx=0;else if(sx>=W)sx=W-1;
   const i=row+sx,zi=zz[i];if(!zi){out[o]=PAL[0];continue}
   const m=mm[i],n=nn[i];let a=m===2?.9:kk[i]*.0039216,X=NX[n],Y=NY[n],Z=NZ[n],pal=0,k=a,mul=1,e;
   if(m===2){e=E[kk[i]];if(e&&e.r){X=(sx-e.x)/e.r;Y=(ry-e.y)/e.r;const q=X*X+Y*Y;if(q>1){const l=1/Math.sqrt(q);X*=l;Y*=l;Z=0}else Z=Math.sqrt(1-q);
     k=.35+.65*Math.min(1,Z*1.6);
     if(Y<-1+2*e.c){const g=(-1+2*e.c)-Y;k*=g<.09?.12:.52*(1-.25*(((Y*14)|0)&1))}
     else if(Y>1-.5*Math.min(.4,e.lid))k*=.4;
     else{const d=X*e.gx+Y*e.gy+Z*e.gz;if(d>e.ci){pal=14;if(d<e.cl)mul=.12;else{const rx=e.gz,rz=-e.gx,u=(X*rx+Z*rz)/Math.sqrt(rx*rx+rz*rz),vv=Y-e.gy*d;if(e.sl?Math.abs(u)<e.ir*.2*(1-Math.abs(vv)/Math.sin(e.ir)*.9):d>e.cp){mul=0}else if(e.r>20){const th=Math.atan2(vv,u);mul=.75+.45*Math.sin(th*19)*Math.sin(th*7+1)-.25*(((d*60)|0)&1)}else mul=.95}}
      else if(e.r>20){const u=X-e.gx*d,v2=Y-e.gy*d,th=Math.atan2(v2,u),f=Math.sin(th*11+Math.sin(d*14+th*2)*.9);if(f>.975-.1*(1-d)*.4)mul=.5}}}}
   if(m===10)pal=14;
   let v=k*amb*(.55+.45*Math.min(1,Math.max(0,-.6*Y+.5*Z+.2)));
   if(near){const dx=lx-sx,zp=ZP[zi],dz=lz-zp,r2=dx*dx+dy2+dz*dz;if(r2<R2){const inv=1/Math.sqrt(r2),at=ATT[r2>>6]*p,nd=(X*dx+Y*dy+Z*dz)*inv;let sh=1;
     if(nd>0&&m!==7){for(let q=1;q<6;q++){const f=q*q*2.2*inv,px=(sx+dx*f)|0,py=(wy+dy*f)|0;if(px<0||px>=W||py<0||py>=H)break;const zq=zz[py*W+px];if(zq&&ZP[zq]>zp+dz*f+7+q){sh=.22;break}}}
     if(nd>0)v+=k*nd*at*sh;
     const lzz=dz*inv,nh=(X*dx*inv+Y*dy*inv+Z*(lzz+1))/Math.sqrt(2+2*lzz);if(nh>.7){const g=m===2?.6:G[m]*Math.min(1,.35+a);v=v*mul+g*SP[m][(Math.min(1,nh)*256)|0]*at*(sh<1?.3:1);if(m===2&&nh>.985||m===10&&nh>.955)pal=0;mul=1}}}
   v*=mul;for(const l of LR){const dx=l.x-sx,dz=70,q=dx*dx+(l.y-wy)*(l.y-wy);if(q<l.r*l.r){const f=1-q/(l.r*l.r),d=Math.max(0,(X*dx+Y*(l.y-wy)+Z*dz)/Math.sqrt(q+4900)),a=k*f*f*l.p*(.25+d);v+=a;if(l.g&&a>v*.66)pal=14}}if(m===7)v+=s.glow*a*.95*dim;
   const lv=POW[v>=1?1024:(v*1024)|0];
   out[o]=pal?PAL[14+Math.min(5,((lv*.5+BAY[by|(sx&3)]*2)/21)|0)]:PAL[(lv+BAY[by|(sx&3)])>>4]}}}
return{W,H,nn,in:inn,ok:n=>!!(V[n]&&V[n].ok&&base[V[n].group]&&base[V[n].group].ok),draw,chunk,variant,blit,eyes,PAL,RGB,mm,kk,zz,have,get E(){return E}}}
/* voices. every one of them is standing in the same pipe */
function VOICES(){let c=null,out,wet,dry;const o={on:false};
o.start=()=>{if(!c){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;c=new A();out=c.createGain();out.gain.value=.75;const cp=c.createDynamicsCompressor();out.connect(cp);cp.connect(c.destination);
  const n=c.sampleRate*4.2|0,ir=c.createBuffer(2,n,c.sampleRate);for(let q=0;q<2;q++){const d=ir.getChannelData(q);let l=0;for(let i=0;i<n;i++){const f=i/n;l+=(Math.random()*2-1-l)*(.5-.42*f);d[i]=l*Math.pow(1-f,2.6)}}
  const cv=c.createConvolver();cv.buffer=ir;wet=c.createGain();wet.gain.value=1.5;dry=c.createGain();dry.gain.value=.4;wet.connect(cv);cv.connect(out);dry.connect(out);o.c=c}
 c.resume();o.on=true;out.gain.setTargetAtTime(.75,c.currentTime,.2)};
o.stop=()=>{o.on=false;if(c)out.gain.setTargetAtTime(0,c.currentTime,.15)};
o.sing=(f,at,dur,g=.2,v=0,pan=0)=>{if(!c)return;const t=Math.max(c.currentTime+.02,at||0),e=c.createGain(),mix=c.createGain();e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+.45);e.gain.setValueAtTime(g,Math.max(t+.46,t+dur-.9));e.gain.linearRampToValueAtTime(0,t+dur);
 const F=[[[640,7,1],[1080,9,.55],[2600,10,.16]],[[330,6,1.2],[820,9,.4],[2300,10,.08]],[[480,7,1.1],[1500,10,.35],[2500,10,.14]]][v%3];for(const[q,Q,a]of F){const b=c.createBiquadFilter();b.type='bandpass';b.frequency.value=q;b.Q.value=Q;const z=c.createGain();z.gain.value=a*2.2;mix.connect(b);b.connect(z);z.connect(e)}
 const lf=c.createOscillator(),lg=c.createGain();lf.frequency.value=4.6+v*.23;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(13,t+1.6);lf.connect(lg);lf.start(t);lf.stop(t+dur+.1);
 for(const d of[-8,0,7]){const s=c.createOscillator();s.type='sawtooth';s.frequency.value=f;s.detune.setValueAtTime(d-70,t);s.detune.linearRampToValueAtTime(d,t+.4);lg.connect(s.detune);const z=c.createGain();z.gain.value=.33;s.connect(z);z.connect(mix);s.start(t);s.stop(t+dur+.1)}
 let to=e;if(c.createStereoPanner){const P=c.createStereoPanner();P.pan.value=pan;e.connect(P);to=P}to.connect(wet);to.connect(dry);return e};
o.under=()=>{if(!c||o.u)return;o.u=1;const g=c.createGain();g.gain.value=0;g.gain.setTargetAtTime(.5,c.currentTime,2);g.connect(out);for(const[f,a]of[[36.7,.3],[55.1,.16],[73.9,.07]]){const s=c.createOscillator(),z=c.createGain();s.type='triangle';s.frequency.value=f;z.gain.value=a;s.connect(z);z.connect(g);s.start()}
 const n=c.sampleRate*3,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;const s=c.createBufferSource();s.buffer=b;s.loop=true;const lp=c.createBiquadFilter();lp.type='bandpass';lp.frequency.value=380;lp.Q.value=.8;const z=c.createGain();z.gain.value=.05;const l=c.createOscillator(),q=c.createGain();l.frequency.value=.143;q.gain.value=.045;l.connect(q);q.connect(z.gain);l.start();s.connect(lp);lp.connect(z);z.connect(g);s.start();
 o.noise=b};
o.thump=(a=.5)=>{if(!c||!o.on)return;const t=c.currentTime;for(const d of[0,.27]){const s=c.createOscillator(),g=c.createGain();s.frequency.setValueAtTime(62,t+d);s.frequency.exponentialRampToValueAtTime(30,t+d+.16);g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(a*(d?.6:1),t+d+.015);g.gain.exponentialRampToValueAtTime(.001,t+d+.3);s.connect(g);g.connect(out);s.start(t+d);s.stop(t+d+.35)}};
o.blip=(a,b,d=.12,g=.3,type='sine')=>{if(!c||!o.on)return;const t=c.currentTime,s=c.createOscillator(),z=c.createGain();s.type=type;s.frequency.setValueAtTime(a,t);s.frequency.exponentialRampToValueAtTime(b,t+d);z.gain.setValueAtTime(g,t);z.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(z);z.connect(out);z.connect(wet);s.start(t);s.stop(t+d+.02)};
/* its voice. one noise to a letter, so it always says the same thing the same way */
o.talk=s=>{if(!c||!o.on)return;let t=c.currentTime+.03;const m=c.createGain();m.gain.value=.5;m.connect(out);m.connect(wet);for(const ch of s.slice(0,30)){const k=ch.charCodeAt(0)-97;if(!(k>=0&&k<26)){t+=.09;continue}const v='aeiou'.indexOf(ch),d=v>=0?.095:.06,f=62+(k*7%13)*7,a=c.createOscillator(),b=c.createBiquadFilter(),b2=c.createBiquadFilter(),g=c.createGain();a.type='sawtooth';a.frequency.setValueAtTime(f*1.25,t);a.frequency.exponentialRampToValueAtTime(f,t+d);b.type=b2.type='bandpass';b.frequency.value=[730,420,300,460,320][v>=0?v:k%5];b2.frequency.value=[1150,2050,2500,860,700][v>=0?v:(k*3)%5];b.Q.value=b2.Q.value=6;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v>=0?1.5:.9,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+d*1.15);a.connect(b);a.connect(b2);b.connect(g);b2.connect(g);g.connect(m);a.start(t);a.stop(t+d*1.2);t+=d*.82}};
o.hiss=(dur=.7,g=.12)=>{if(!c||!o.noise||!o.on)return;const t=c.currentTime,s=c.createBufferSource(),z=c.createGain(),b=c.createBiquadFilter();s.buffer=o.noise;b.type='highpass';b.frequency.value=900;z.gain.setValueAtTime(g,t);z.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(b);b.connect(z);z.connect(out);z.connect(wet);s.start(t,Math.random()*2);s.stop(t+dur)};
/* the song is twelve seconds long and it is the same twelve seconds everywhere */
o.at=T=>c.currentTime+(T-Date.now()/1000);
return o}
const SONG={len:12,step:1.2,end:10.2,f:[146.83,220,329.63,493.88,369.99],v:[1,0,2,1,0],pan:[-.6,.6,-.35,.35,0],g:[.26,.2,.15,.1,.2]};
