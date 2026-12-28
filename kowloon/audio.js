// every sound is synthesised
const SND={ctx:null,ts:1,heat:0,vol:.8,
init(){if(this.ctx){this.ctx.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;const c=this.ctx=new A();
 this.lp=c.createBiquadFilter();this.lp.type='lowpass';this.lp.frequency.value=16000;this.comp=c.createDynamicsCompressor();this.out=c.createGain();this.out.gain.value=this.vol;this.lp.connect(this.comp);this.comp.connect(this.out);this.out.connect(c.destination);
 const n=c.sampleRate*2,b=this.nb=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
 const rv=c.createBuffer(2,c.sampleRate*1.1,c.sampleRate);for(let k=0;k<2;k++){const r=rv.getChannelData(k);for(let i=0;i<r.length;i++)r[i]=(Math.random()*2-1)*Math.pow(1-i/r.length,3.2)}
 this.rev=c.createConvolver();this.rev.buffer=rv;const rg=c.createGain();rg.gain.value=.5;this.rev.connect(rg);rg.connect(this.lp);
 // ambience: building hum + distant drone
 const am=c.createGain();am.gain.value=.05;am.connect(this.lp);for(const[f,g]of[[50,.5],[100.4,.25],[37,.8]]){const o=c.createOscillator(),q=c.createGain();o.type=f>99?'sawtooth':'sine';o.frequency.value=f;q.gain.value=g;o.connect(q);q.connect(am);o.start()}
 const w=c.createBufferSource();w.buffer=b;w.loop=true;const wf=c.createBiquadFilter();wf.type='lowpass';wf.frequency.value=240;const wg=c.createGain();wg.gain.value=.06;w.connect(wf);wf.connect(wg);wg.connect(this.lp);w.start();
 this.score()},
place(x,z){if(x===undefined||!window.CAM)return[1,0,false];const dx=x-CAM.position.x,dz=z-CAM.position.z,d=Math.hypot(dx,dz),r=(dx*Math.cos(G.yaw)-dz*Math.sin(G.yaw))/(d+.5);return[1/(1+d*d*.035),Math.max(-.8,Math.min(.8,-r)),L&&P&&!los(P.x,1.4,P.z,x,1.4,z)]},
n(o){const c=this.ctx;if(!c)return;const[g0,pan,occ]=this.place(o.x,o.z),t=c.currentTime,k=this.ts<.7?2.1:1,s=c.createBufferSource();s.buffer=this.nb;s.playbackRate.value=(o.r||1)/k;const f=c.createBiquadFilter();f.type=o.t||'lowpass';f.frequency.setValueAtTime(o.f*(occ?.4:1),t);if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,t+o.d*k);f.Q.value=o.q||.7;const g=c.createGain(),v=o.v*g0*(occ?.6:1);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0005,t+o.d*k);const p=c.createStereoPanner?c.createStereoPanner():c.createGain();if(p.pan)p.pan.value=pan;s.connect(f);f.connect(g);g.connect(p);p.connect(this.lp);if(o.w){const q=c.createGain();q.gain.value=o.w;p.connect(q);q.connect(this.rev)}s.start(t,Math.random());s.stop(t+o.d*k+.02)},
o(o){const c=this.ctx;if(!c)return;const[g0,pan]=this.place(o.x,o.z),t=c.currentTime,k=this.ts<.7?2:1,s=c.createOscillator();s.type=o.t||'sine';s.frequency.setValueAtTime(o.f/k**.5,t);s.frequency.exponentialRampToValueAtTime((o.f2||o.f)/k**.5,t+o.d*k);const g=c.createGain();g.gain.setValueAtTime(o.v*g0,t);g.gain.exponentialRampToValueAtTime(.0005,t+o.d*k);const p=c.createStereoPanner?c.createStereoPanner():c.createGain();if(p.pan)p.pan.value=pan;s.connect(g);g.connect(p);p.connect(this.lp);if(o.w){const q=c.createGain();q.gain.value=o.w;p.connect(q);q.connect(this.rev)}s.start(t);s.stop(t+o.d*k+.02)},
shot(w,sup,x,z){if(sup){this.n({f:2600,f2:500,d:.09,v:.35,x,z,w:.2});this.n({t:'highpass',f:4000,d:.04,v:.15,x,z});return}const b=w.boom||1;this.n({f:5200,f2:260,d:.2+.14*b,v:.95,x,z,w:.9});this.n({t:'bandpass',f:1500,q:1,d:.07,v:.8,x,z});this.o({f:150+50/b,f2:38,d:.16*b+.05,v:.95,x,z,w:.4})},
boom(x,z){this.n({f:1900,f2:60,d:1.5,v:1.6,x,z,w:1.2});this.o({f:90,f2:22,d:1,v:1.5,x,z})},
step_(x,z,v){this.n({f:700+Math.random()*300,f2:120,d:.09,v,x,z,w:.25})},
click(v=.25){this.n({t:'bandpass',f:2600,q:3,d:.04,v})},
hit(x,z){this.n({f:900,f2:150,d:.14,v:.8,x,z});this.o({f:120,f2:50,d:.1,v:.6,x,z})},
spark(x,z){this.n({t:'highpass',f:5200,d:.13,v:.4,x,z});this.o({t:'square',f:100,f2:97,d:.09,v:.1,x,z})},
glass(x,z){for(let i=0;i<5;i++)this.o({t:'triangle',f:2300+Math.random()*3600,d:.1+Math.random()*.25,v:.12,x,z,w:.5});this.n({t:'highpass',f:3500,d:.35,v:.6,x,z,w:.5})},
door(x,z){this.o({t:'sawtooth',f:210,f2:320,d:.28,v:.05,x,z,w:.6});this.n({f:500,d:.12,v:.4,x,z,w:.5})},
knock(x,z){for(let i=0;i<2;i++)setTimeout(()=>{this.n({f:900,f2:200,d:.07,v:.8,x,z,w:.7});this.o({f:190,f2:140,d:.07,v:.5,x,z})},i*170)},
swing(x,z){this.n({t:'bandpass',f:900,f2:300,q:1,d:.16,v:.3,x,z})},
slow(on){if(!this.ctx)return;this.lp.frequency.setTargetAtTime(on?1500:16000,this.ctx.currentTime,.06);if(on){this.n({f:500,f2:60,d:.9,v:.35,w:.8});this.o({f:62,f2:27,d:.9,v:.4})}},
heart(){this.o({f:58,f2:36,d:.14,v:.7});setTimeout(()=>this.o({f:52,f2:34,d:.16,v:.5}),190)},
pa(){for(const[i,f]of[[0,660],[1,520]])setTimeout(()=>this.o({t:'triangle',f,d:.7,v:.12,w:.9}),i*330)},
// The score is three recorded stems of the same 80 seconds, always running together: the building, the search, the fight.
// Each mp3 holds half a second of its own other end on both sides, so looping the middle has no seam.
stems:null,
score(){const c=this.ctx,m=this.mus=c.createGain();m.gain.value=0;m.connect(this.lp);Promise.all(['calm','sus','fight'].map(k=>fetch(PICS+k+'.mp3').then(r=>{if(!r.ok)throw Error(k);return r.arrayBuffer()}).then(b=>c.decodeAudioData(b)))).then(B=>{const at=c.currentTime+.1;this.stems=B.map(b=>{const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.loop=true;s.loopStart=.25;s.loopEnd=80.25;g.gain.value=0;s.connect(g);g.connect(m);s.start(at,.25);return{s,g,v:0}});this.mood()}).catch(e=>console.warn('score',e));setInterval(()=>this.mood(),150);
 document.addEventListener('visibilitychange',()=>document.hidden?c.suspend():c.resume())},
mood(){const c=this.ctx,S=this.stems;if(!S)return;const t=c.currentTime,st=G.state,h=st=='play'?this.heat:0,dead=st=='dead'||P&&P.dead&&st=='play';this.mus.gain.setTargetAtTime((OPT.mus??.8)*(st=='pause'||st=='inv'?.45:1)*(this.ts<.7?.8:1)*1.5,t,.4);
 // danger arrives quickly and leaves slowly
 [h>=2?.55:dead?.7:1,h>=2?.5:h>=1?1:0,h>=2&&!dead?1:0].forEach((v,i)=>{const q=S[i];if(q.v!==v){q.g.gain.cancelScheduledValues(t);q.g.gain.setTargetAtTime(v,t,v>q.v?(i==2?.35:i?1.1:1.5):(i==2?3.2:2.6));q.v=v}});const r=this.ts<.7?.84:1;if(this.rt!==r){this.rt=r;for(const q of S)q.s.playbackRate.setTargetAtTime(r,t,.12)}}
};
