// ---- how men behave in a gunfight. cover, flanks, nerve, and somebody deciding who goes
const BRAIN={next:0,T:0,quiet:0,loud:0,helpT:0,fl:null,stats:{cover:0,flank:0,flee:0,yield:0,hunt:0,help:0},
 reset(){Object.assign(this,{next:0,T:0,quiet:0,loud:0,helpT:0,fl:null})},
 eye:()=>P.low?.4:P.crouch?.95:1.45,
 // somewhere a crouching man cannot be hit but a standing one can shoot from, or a corner to lean out of
 find(f){const px=P.x,pz=P.z,ey=1.45;let best=null,bs=1e9;for(let i=0;i<34;i++){const a=Math.random()*6.283,r=.6+Math.random()*7,x=f.x+Math.sin(a)*r,z=f.z+Math.cos(a)*r,n=ix(cl(Math.round(x/CS),1,GW-2),cl(Math.round(z/CS),1,GH-2));if(!L.node[n]||L.stair[n])continue;const X=n%GW*CS,Z=(n/GW|0)*CS,dp=Math.hypot(X-px,Z-pz);if(dp<3.2||dp>17)continue;if(G.foes.some(o=>o!==f&&!o.dead&&(Math.hypot(o.x-X,o.z-Z)<1||o.cv&&Math.hypot(o.cv.x-X,o.cv.z-Z)<1.1)))continue;
   let s=r+Math.abs(dp-7.5)*.35;if(s>=bs||los(px,ey,pz,X,.92,Z))continue;let c=null;if(los(px,ey,pz,X,1.45,Z))c={x:X,z:Z,low:1};else{const ux=(Z-pz)/dp,uz=-(X-px)/dp;for(const k of[.55,-.55,.85,-.85]){const ox=X+ux*k,oz=Z+uz*k;if(walkable(X,Z,ox,oz)&&los(px,ey,pz,ox,1.4,oz)){c={x:X,z:Z,low:0,ox,oz};s+=1.2;break}}}if(!c)continue;bs=s;best=c}
  return best},
 // called for every man with a gun and a fight on his hands. null: he does what he always did
 step(f,dt,d,follow){const now=G.t;f.sup=Math.max(0,(f.sup||0)-dt*.55);
  if(f.fl){const q=f.fl;q.t-=dt;if(q.t<=0||f.sees&&d<4||f.hp<30||!follow(4.4)){f.fl=null;f.cvT=now+.15;f.path=null;return null}return{hold:!(f.sees&&d<7),run:1}}
  if(f.sees&&d<2.7){f.cv=null;f.cvT=now+1.2;return null}
  let c=f.cv;
  if(!c){if(now<(f.cvT||0)||now<this.next||f.lost>3)return null;this.next=now+.09;c=this.find(f);if(!c||!f.go(c.x,c.z)||f.path.length>26){f.cvT=now+1.4+Math.random();return null}f.cv=c;c.st='go';c.t=4;c.n=0;this.stats.cover++}
  c.t-=dt;
  if(c.st=='go'){if(c.t<=0){f.cv=null;f.cvT=now+1.5;return null}if(Math.hypot(f.x-c.x,f.z-c.z)<.3||!follow(f.rl>0?3.6:4.3)){if(Math.hypot(f.x-c.x,f.z-c.z)>.7){f.cv=null;f.cvT=now+1;return null}c.st='in';c.t=.35+Math.random()*.8;c.bad=0;SND.cloth(f.x,f.z)}return{hold:1,run:1}}
  // is it still cover, or has he walked round it?
  c.chk=(c.chk||0)-dt;if(c.chk<=0){c.chk=.25;c.bad=los(P.x,this.eye(),P.z,c.x,.92,c.z)?c.bad+1:0;if(c.bad>2&&c.st=='in'){f.cv=null;f.cvT=now+.1;return null}}
  const to=(x,z,sp)=>{const a=x-f.x,b=z-f.z,l=Math.hypot(a,b);return l<.07?null:[a/l*sp*Math.min(1,l/.2+.3),b/l*sp*Math.min(1,l/.2+.3)]};
  if(c.st=='in'){if(c.t<=0&&f.rl<=0&&f.sup<.95&&!(f.grab&&f.grab.t>0)){if(f.lost>2.6){f.cv=null;f.cvT=now+3.5;return null}c.st='out';c.t=1.1+Math.random()*1.2;f.sight=Math.max(f.sight||0,.1);f.fire=Math.max(f.fire,.22)}return{hold:1,cr:c.low,mv:to(c.x,c.z,2.4),still:1}}
  if(c.t<=0||f.sup>1.15||f.rl>0){c.st='in';c.t=.6+Math.random()*1.2+f.sup*.7;c.n++;f.burst=0;if(c.n>2+(f.v0||0)){f.cv=null;f.cvT=now+.6+Math.random()*2}return{hold:1,cr:c.low,still:1}}
  return{cr:0,mv:c.low?null:to(c.ox,c.oz,2.6),still:1}},
 // what it does to a man to watch it happen to somebody else
 death(v,o={}){const ug=o.gore||o.head||o.how=='STOMP'||o.how=='TAKEDOWN'||o.how=='RIPOSTE'?1:0;for(const f of G.foes){if(f===v||f.dead||f.boss||f.prop)continue;const d=Math.hypot(f.x-v.x,f.z-v.z);if(d>13||!(d<4||los(f.x,1.5,f.z,v.x,1,v.z)))continue;f.nv=(f.nv??.6+Math.random()*.5+(f.armor?.25:0))-(ug?.34:.17)-(G.cb&&G.cb.n>2?.1:0)}},
 nerve(f,d){if(f.boss||f.broke||f.crawl||f.nv===undefined||f.nv>0)return false;let near=0;for(const o of G.foes)if(o!==f&&!o.dead&&!o.crawl&&o.st=='fight'&&Math.hypot(o.x-f.x,o.z-f.z)<9)near++;if(near>1)return false;f.broke=1;f.cv=f.fl=f.atk=null;f.grd=0;
  if(f.sees&&d<7.5&&Math.random()<.5){f.gaveUp=1;f.stag=0;f.freeze();this.stats.yield++;return true}
  let b=null,bd=0;for(let i=0;i<14;i++){const p=L.free(L.rooms[Math.random()*L.rooms.length|0]);if(!p)continue;const q=Math.hypot(p.x-P.x,p.z-P.z);if(q>bd&&q<34&&q>8&&f.go(p.x,p.z)&&f.path.length<110){const s=f.path[Math.min(3,f.path.length-1)];if((s[0]-f.x)*(P.x-f.x)+(s[1]-f.z)*(P.z-f.z)>0&&d<5)continue;bd=q;b=p}}
  if(!b||!f.go(b.x,b.z)){f.nv=.25;return false}f.st='flee';f.flT=16;f.crouch=0;f.det=0;this.stats.flee++;f.say('hurt',1)||f.grunt('pain');if(Math.random()<.3&&f.gun!='fists')f.disarm();return true},
 near(b,t){const h=G.foes;for(const f of h)if(!f.dead&&f.st=='fight'&&!f.boss&&hitBody(b,b.x,b.y,b.z,t,f.x,f.z,0,2.3,1.05))f.sup=Math.min(1.6,(f.sup||0)+(b.w&&b.w.boom>1.5?.5:.3))},
 tick(dt){if(P.dead)return;this.loud=Math.max(0,this.loud-dt*.25);this.T-=dt;const F=G.foes;if(this.T>0)return;this.T=.6;const fi=F.filter(f=>!f.dead&&f.st=='fight'&&!f.crawl&&f.down<=0),sh=fi.filter(f=>!f.melee&&!f.boss);
  // one man goes round the side while the others keep him looking the wrong way
  if(this.fl&&(this.fl.dead||!this.fl.fl))this.fl=null;if(!this.fl&&fi.length>1&&sh.length&&G.t>(this.flT||0)){this.flT=G.t+4+Math.random()*4;const pin=fi.find(f=>f.sees);const c=sh.filter(f=>f!==pin&&(!f.cv||f.cv.st!='out')&&f.hp>50)[0];if(pin&&c){const a0=Math.atan2(pin.x-P.x,pin.z-P.z);let b=null,bs=1e9;for(let i=0;i<40;i++){const a=a0+(Math.random()<.5?1:-1)*(1.25+Math.random()*1.7),r=4+Math.random()*6,n=nearNode(P.x+Math.sin(a)*r,P.z+Math.cos(a)*r);if(n<0)continue;const X=n%GW*CS,Z=(n/GW|0)*CS;if(Math.hypot(X-P.x,Z-P.z)<3||!los(P.x,1.4,P.z,X,1.4,Z)||Math.abs(wrap(Math.atan2(X-P.x,Z-P.z)-a0))<1.1)continue;const s=Math.hypot(X-c.x,Z-c.z);if(s<bs){bs=s;b=[X,Z]}}if(b&&c.go(b[0],b[1])&&c.path.length<46){c.fl={t:8};c.cv=null;c.crouch=0;this.fl=c;this.stats.flank++}}}
  // noise carries. when it goes on long enough, more of them come
  if(fi.length&&fi.length<3&&this.loud>3&&G.t>this.helpT){this.helpT=G.t+26;const o=F.filter(f=>!f.dead&&!f.boss&&!f.broke&&(f.st=='idle'||f.st=='patrol')).map(f=>[Math.hypot(f.x-P.x,f.z-P.z),f]).filter(a=>a[0]<36).sort((a,b)=>a[0]-b[0]).slice(0,1+(G.fi>2?1:0)+(G.fi>5?1:0));o.forEach((a,i)=>{setTimeout(()=>{if(!a[1].dead&&!P.dead)a[1].sus(P.x+rs(2),P.z+rs(2),1)},i*900)});this.stats.help+=o.length}
  // and when it is quiet too long, two of them take a walk his way
  this.quiet=F.some(f=>!f.dead&&f.st!='idle'&&f.st!='patrol')?0:this.quiet+.6;if(this.quiet>70&&G.fi>0&&!L.stair[ix(P.x/CS|0,P.z/CS|0)]){this.quiet=0;const o=F.filter(f=>!f.dead&&!f.boss&&!f.broke&&f.st!='held').map(f=>[Math.hypot(f.x-P.x,f.z-P.z),f]).filter(a=>a[0]>8&&a[0]<45).sort((a,b)=>a[0]-b[0]).slice(0,2);for(const[,f]of o)f.sus(P.x+rs(5),P.z+rs(5),0);this.stats.hunt+=o.length}}};
// ---- weight. where he puts his feet, what sticks to them, and a camera held by somebody
const FEEL={off(f){const d=camDir();return(f.x-CAM.position.x)*d.x+(f.z-CAM.position.z)*d.z<0},wet:[],t:0,b:0,bA:0,ro:0,px:0,
 reset(){this.wet.length=0;if(P)P.wet=0;this.src=null},
 blood(x,z,r){this.wet.push([x,z,r*r]);if(this.wet.length>260)this.wet.shift()},
 room(x,z){return L.rooms[L.rid[ix(cl(x/CS|0,0,GW-1),cl(z/CS|0,0,GH-1))]]},
 surf(x,z){if(flightAt(x,z))return'C';const q=this.room(x,z);return q&&q.fm?q.fm.slice(5):'C'},
 // glass still on the floor under a broken window
 glass(x,z){for(const w of L.windows)if(!w.ok&&Math.abs(w.x-x)<1.9&&Math.abs(w.z-z)<1.9)return true;return false},
 step(o,v,yaw,me){const x=o.x,z=o.z;SND.foot(this.surf(x,z),v,me?undefined:x,z,o.ft=!o.ft,!!flightAt(x,z));if(!me&&(x-P.x)**2+(z-P.z)**2>200)return;if(this.glass(x,z)){SND.crunch(me?undefined:x,z,Math.min(1,.35+v));if(me&&v>.1)noise(x,z,6,'noise')}
  for(let i=this.wet.length-1;i>=0;i--){const w=this.wet[i];if((w[0]-x)**2+(w[1]-z)**2<w[2]){o.wet=1;if(v>.08)SND.wet(x,z,.12+v*.2);break}}
  if(o.wet>.1&&!flightAt(x,z)){const s=o.ft?.1:-.1;DEC.print(x+Math.cos(yaw)*s,z-Math.sin(yaw)*s,yaw,o.wet,o.ft);o.wet*=.83}},
 hit(sx,sz,k){this.src={x:sx,z:sz,t:1.25,k:cl(k/22,.35,1)};const a=wrap(Math.atan2(sx-P.x,sz-P.z)-G.yaw);G.rollK=(G.rollK||0)+Math.sin(a)*.05*this.src.k;G.kickP=(G.kickP||0)+Math.cos(a)*.018*this.src.k;this.yawK=(this.yawK||0)-Math.sin(a)*.03*this.src.k;this.rumble(.7*this.src.k,160)},
 rumble(k,ms){try{const p=navigator.getGamepads&&[...navigator.getGamepads()].find(Boolean);p&&p.vibrationActuator&&p.vibrationActuator.playEffect('dual-rumble',{duration:ms,strongMagnitude:cl(k),weakMagnitude:cl(k*.7)})}catch{}},
 n:(t,s)=>Math.sin(t*1.13+s)*.5+Math.sin(t*2.37+s*2.1)*.3+Math.sin(t*4.1+s*.7)*.2,
 cam(dt){if(P.exec||G.kc||P.dead)return;this.t+=dt*(1+(SND.heat>1?.5:0));const run=run_(),mv=cl(P.spd/5.7),aim=G.aim?.3:1,t=this.t;
  // breath, nerves, and the weight of each step
  const br=(.0016+(1-P.hp/P.max)*.0035+(1-P.sta/100)*.0035)*aim;this.bA=damp(this.bA,P.air||P.low||P.roll||P.slide?0:mv,7,dt);this.b+=P.spd*dt*Math.PI/(run?1.2:.85);const st=this.bA*aim*(P.crouch?.6:1),s=Math.sin(this.b);
  CAM.position.y+=(-Math.abs(s)*.018+.007)*st*(run?1.35:.8);CAM.rotation.x+=this.n(t,1)*br+Math.abs(Math.cos(this.b))*.0035*st;CAM.rotation.y+=this.n(t*.83,4)*br*1.1+s*.001*st*(run?1.6:1)+(this.yawK||0);
  // he leans into a change of direction and it follows
  const rs_=-P.vx*Math.cos(G.yaw)+P.vz*Math.sin(G.yaw);this.ro=damp(this.ro,P.air||P.low?0:-rs_*.0052*aim,5,dt);CAM.rotation.z+=this.ro+this.n(t*.6,8)*br*.6+s*.0013*st*(run?1.5:.7);this.yawK=damp(this.yawK||0,0,10,dt)},
 hud(dt){let e=this.el;if(!e){e=this.el=document.createElement('div');e.style.cssText='position:absolute;left:50%;top:50%;width:min(62vh,62vw);height:min(62vh,62vw);margin:calc(min(62vh,62vw)/-2);pointer-events:none;opacity:0;background:radial-gradient(ellipse 34% 7.5% at 50% 4.5%,rgba(150,8,4,.95),rgba(120,4,2,.55) 45%,transparent 72%)';$('hud').append(e)}const s=this.src;if(!s||P.dead){if(e.style.opacity!=='0')e.style.opacity='0';return}s.t-=dt;if(s.t<=0){this.src=null;return}const a=wrap(G.yaw-Math.atan2(s.x-P.x,s.z-P.z));e.style.opacity=(Math.min(1,s.t*1.6)*(.55+.45*s.k)).toFixed(2);e.style.transform=`rotate(${(a*57.3).toFixed(1)}deg)`}};
