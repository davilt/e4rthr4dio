// ================= fighting. every move is a captured performance with a window in which it can hurt
// c clip, r recovery clip, from/to seconds, hit window, can = when the next one may start, d = metres carried, m = damage, st = stamina, kd = floors him
const M={
 jab:{c:'jab',from:.08,to:.7,hit:[.2,.36],can:.42,d:.4,m:.7,st:7,cue:.16},
 cross:{c:'cross',from:.1,to:.85,hit:[.24,.42],can:.5,d:.5,m:1,st:9,cue:.2},
 hook:{c:'hook',r:'hookr',from:0,to:.47,hit:[.18,.32],can:.46,d:.7,m:1.9,st:13,kd:1,cue:.14},
 a1:{c:'swA',r:'swAr',from:0,to:.43,hit:[.16,.31],can:.35,d:.65,m:1,st:11,cue:.12},
 a2:{c:'swB',r:'swBr',from:0,to:.53,hit:[.16,.32],can:.42,d:.55,m:1.05,st:11,cue:.12},
 a3:{c:'swC',from:.1,to:1.3,hit:[.5,.76],can:.95,d:.95,m:1.8,st:18,kd:1,cue:.44},
 lunge:{c:'dash',from:.04,to:1.1,hit:[.1,.42],can:.6,d:2,m:1.5,st:16,kd:1,cue:.06},
 b1:{c:'swing1',from:.12,to:1.05,hit:[.34,.5],can:.7,d:.75,m:1,st:16,cue:.28},
 chg:{c:'chop',from:.5,to:.95,hit:[9,9],can:9,d:.1,m:0,st:0,cue:9},
 hvy:{c:'chop',from:0,to:.85,hit:[.05,.22],can:.5,d:1.2,m:2.1,st:24,kd:1,brk:1,cue:.01}};
// an empty hand is still a hand: never let 'nothing held' mean 'no weapon data'
const NOGUN={k:'fists',att:{}};
const Player=()=>({x:0,z:0,y:0,yaw:0,hp:100,max:100,adr:.5,sta:100,staT:0,pills:1,bottles:1,frags:0,ck:0,heal:0,tw:0,load:0,rch:null,slot:0,guns:[{k:'hammer',att:{}},null,null,null],am:{'9MM':0,'.45':0,'.357':0,'12GA':0,'7.62':0,'5.56':0,'40MM':0},stash:[],crouch:0,low:0,prone:0,air:0,airY:0,vis:0,spd:0,vx:0,vz:0,fireT:0,rl:0,kick:0,aimT:0,flashOn:1,shoulder:1,hold:0,last:0,lie:0,dead:0,stepT:0,expose:0,getup:0,throwT:0,dmgT:0,
 mv:null,combo:0,comT:0,buf:0,guard:0,gT:-9,roll:0,slide:0,stag:0,kk:0,thr:0,px:0,pz:0,near:0,pumpT:0,lagY:0,lagP:0,ly:0,lp:0,cH:0,
 get gun(){return this.guns[this.slot]||NOGUN},get w(){return W[this.gun.k]},cap(g){const w=W[g.k];return g.att.ext?w.ext:w.mag},
 get busy(){return this.mv||this.load||this.roll||this.slide||this.stag>0||this.air||this.kk||this.exec},
 hurt(d,src){if(this.dead||this.exec||G.god||G.kc)return;if(this.last>0)return;this.hp-=d;this.dmgT=1;HEART.up('hurt',Math.min(14,5+d*.3),'HIT');if(src&&src.x!==undefined&&src!==this){const q=Math.hypot(this.x-src.x,this.z-src.z)||1;this.hx=(this.x-src.x)/q*2.8;this.hz=(this.z-src.z)/q*2.8}G.shake=Math.max(G.shake,.4);if(src&&src.x!==undefined&&src!==this)FEEL.hit(src.x,src.z,d);SND.hit();this.rig.flinch=.8;this.hold=0;if(this.hp<=0){this.hp=0;const g=this.gun;if(this.pills>0&&src&&src!==this&&!src.dead&&src.rig&&g&&W[g.k].cal&&!this.roll&&!this.slide&&los(this.x,.6,this.z,src.x,1.3,src.z)){this.last=2.8;this.killer=src;g.ammo=Math.max(g.ammo,6);this.rl=0;this.drag=null;this.mv=null;this.stag=0;this.rig.act=null;this.lie=-1.35;toast('LAST STAND - KILL HIM','red');SND.slow(true)}else this.die()}},
 // a swing that reached him: rolled through, turned aside, held off, or taken
 struck(f,dmg,o={}){if(this.dead||this.exec||G.kc||this.last>0)return 0;if(this.roll>.05&&this.roll<.5||this.air||this.slide>0&&this.slide<.7)return 0;const a=Math.abs(wrap(Math.atan2(f.x-this.x,f.z-this.z)-this.yaw)),dx=(this.x-f.x),dz=(this.z-f.z),d=Math.hypot(dx,dz)||1,mx=(this.x+f.x)/2,mz=(this.z+f.z)/2;
  if(this.guard&&a<1.35&&!f.boss||this.guard&&a<1.35){if(G.t-this.gT<.24){f.open_();SND.parry(mx,mz);sparks(mx,1.35,mz,22,4);flash(mx,1.4,mz,'#ffe0a0',2.5,4,.12);G.hs=.13;G.shake=.35;G.par=.45;this.sta=Math.min(100,this.sta+25);this.adr=cl(this.adr+.12);HEART.up('parry',16,'PARRY');toast('PARRY - FINISH HIM','red');return 0}
   if(this.sta>6){this.sta-=dmg*(o.brk?1.5:.75);this.staT=.9;SND.clang(mx,mz);sparks(mx,1.3,mz,9,3);G.shake=.3;this.px=dx/d*3;this.pz=dz/d*3;if(this.sta<=0){this.sta=0;this.guard=0;this.stag=.95;this.rig.play('brk',{rate:1.1});toast('GUARD BROKEN','red')}return 0}}
  blood(this.x,1.35,this.z,dx/d,dz/d,10);splat(this.x,1.3,this.z,dx/d,0,dz/d,2.6,29+(Math.random()*2|0),.3);this.hurt(dmg,f);if(this.dead||this.last>0)return 1;this.px=dx/d*(o.kd?6:3);this.pz=dz/d*(o.kd?6:3);if(!this.mv||this.mv.k!='hvy'){this.mv=null;this.stag=o.kd?.5:.28;this.rig.play(Math.random()<.5?'hitH':'hitC',{rate:1.1,fade:.05})}return 1},
 lastWin(){this.last=0;this.pills--;this.hp=55;this.low=1;this.prone=0;this.lie=-1.35;SND.slow(false);toast('STILL STANDING')},
 die(){HEART.deaths++;this.dead=.01;this.last=0;this.mv=null;this.lie=-1.5;SND.slow(false);SND.dead&&SND.dead();G.shake=.8;for(let i=0;i<3;i++)splat(this.x,1.2,this.z,this.hx||0,-.1,this.hz||1,3,34+(i%2),.45);pool(this.x,this.z);const w_=G.foes.filter(f=>!f.dead&&!f.crawl&&f.st=='fight').sort((a,b)=>Math.hypot(a.x-this.x,a.z-this.z)-Math.hypot(b.x-this.x,b.z-this.z))[0];if(w_)setTimeout(()=>{if(P.dead)w_.say('win',1)},620);setTimeout(()=>{if(P.dead&&G.state=='play')setState('dead')},1100)}});
const camF=()=>[Math.sin(G.yaw),Math.cos(G.yaw)];
// who is this swing meant for? near, roughly ahead, or whoever is locked
function mark(rng,cone=1.1,dir=G.yaw){if(G.lk&&!G.lk.dead&&Math.hypot(G.lk.x-P.x,G.lk.z-P.z)<rng+1.5)return G.lk;let b=null,bs=9;for(const f of G.foes){if(f.dead)continue;const d=Math.hypot(f.x-P.x,f.z-P.z);if(d>rng)continue;const a=Math.abs(wrap(Math.atan2(f.x-P.x,f.z-P.z)-dir));if(a>cone&&d>.9)continue;const s=d+a*1.3+(f.down>0?1.2:0);if(s<bs&&los(P.x,1.2,P.z,f.x,1.2,f.z)){bs=s;b=f}}return b}
function moveDir(){const[a,b]=G.mv;const l=Math.hypot(a,b);if(l<.2)return null;const[s,c]=camF();return[(s*b-c*a)/l,(c*b+s*a)/l]}
function begin(k,o={}){const g=P.guns[0],w=W[g.k],m=M[k];if(m.st&&P.sta<=2)return false;P.sta-=m.st*(w.fist?.8:.7+w.kg*.13);P.staT=.55;if(P.slot!=0&&!o.butt)P.slot=0;const md=moveDir(),t=mark(w.reach+(k=='lunge'?2.6:1.5),1.25,md?Math.atan2(md[0],md[1]):G.yaw);const a=t?Math.atan2(t.x-P.x,t.z-P.z):md?Math.atan2(md[0],md[1]):G.yaw;
 P.mv={k,m,w,g,t:m.from,r:w.spd*(o.rate||1),tg:t,a,done:new Set(),mult:o.mult||1,pow:o.pow||0};P.crouch=0;P.guard=0;P.rl=0;P.rig.play(m.c,{from:m.from,to:m.to,rate:P.mv.r,hold:1,fade:k=='hvy'?.03:.075});return true}
function attack(){// called on press
 if(P.air||P.low||P.last||P.dead||P.exec||P.slide||P.kk)return;if(P.drag){P.drag.drag=0;P.drag=null}
 if(P.mv||P.roll||P.stag>0){P.buf=.32;return}
 const w=W[P.guns[0].k];if(G.in.run&&P.spd>3.4){begin(w.fist?'cross':'lunge');P.combo=0;return}
 const S=w.fist?['jab','cross','hook']:w.big?['b1','a2','a3']:['a1','a2','a3'];if(P.comT<=0)P.combo=0;if(begin(S[P.combo%3])){P.combo++;P.comT=1}}
function stepMove(dt){const a=P.mv;P.comT-=dt;P.buf-=dt;if(!a){if(P.buf>0&&!P.roll&&P.stag<=0&&!P.slide&&!P.kk){P.buf=0;attack()}return}
 const m=a.m,t0=a.t,wp=a.k=='chg'?1:a.t<m.hit[0]-.02?.74:a.t<m.hit[1]?1.32:.9;a.t+=dt*a.r*wp;if(P.rig.act&&P.rig.act.name==m.c)P.rig.act.rate=a.r*wp;if(!a.cue&&a.t>=m.cue){a.cue=1;SND.swing(P.x,P.z,a.w.kg,a.w.edge)}
 // steer until the blow lands, then committed
 if(a.t<m.hit[0]&&a.tg&&!a.tg.dead)a.a=Math.atan2(a.tg.x-P.x,a.tg.z-P.z);P.yaw+=wrap(a.a-P.yaw)*(1-Math.exp(-22*dt));
 if(a.k=='chg'){a.pow=Math.min(1,(a.pow||0)+dt*1.5);if(a.pow>=1&&!a.full){a.full=1;SND.click(.5);G.shake=.12}P.staT=.3;if(!G.in.fire){const p=a.pow;P.mv=null;begin('hvy',{mult:1+p*.9,pow:p})}return}
 if(a.t<m.hit[1]){const near=a.tg&&!a.tg.dead?Math.hypot(a.tg.x-P.x,a.tg.z-P.z):9,v=near<.82?0:m.d/((m.hit[1]-m.from)/a.r);collide(P,P.x+Math.sin(a.a)*v*dt,P.z+Math.cos(a.a)*v*dt,.25)}
 if(a.t>=m.hit[0]&&t0<=m.hit[1])swingHits(a);
 if(a.t>=m.can){if(P.buf>0){P.buf=0;P.mv=null;const w=a.w;if(P.comT<=0)P.combo=0;attack();if(!P.mv)P.mv=a;else return}else if(G.in.fire&&P.held>.26&&a.k!='hvy'&&!a.w.fist){P.mv=null;begin('chg');return}
  const md=moveDir();if(md&&a.t>m.can+.08||a.t>=m.to){if(m.r&&!md)P.rig.play(m.r,{fade:.05,rate:1.25,rec:1});else P.rig.stop(.2);P.mv=null}}}
function swingHits(a){MEAT.swing(a);const m=a.m,w=a.w,R_=w.reach+.28;let any=0;for(const f of G.foes){if(f.dead||a.done.has(f))continue;const dx=f.x-P.x,dz=f.z-P.z,d=Math.hypot(dx,dz);if(d>R_||Math.abs(wrap(Math.atan2(dx,dz)-P.yaw))>(m.kd&&a.k!='lunge'?1.25:1)&&d>.6||!los(P.x,1.2,P.z,f.x,1.2,f.z))continue;if(!m.kd&&!w.big&&a.done.size&&!w.edge)continue;a.done.add(f);any=1;
   const r=f.strike({dmg:w.dmg*m.m*a.mult,dx:dx/d,dz:dz/d,kd:m.kd||w.big,brk:m.brk||w.big,edge:w.edge,kg:w.kg,how:w.edge?'CUT':'BEAT',hvy:a.k=='hvy'||a.k=='a3'});
   if(r=='block'){G.hs=.07;P.mv=null;P.stag=.3;P.rig.play('hitC',{rate:1.3});return}
   G.hs=Math.max(G.hs||0,r=='kill'?.12:.05+w.kg*.012);G.shake=Math.max(G.shake,.22+w.kg*.05);G.kickP=(G.kickP||0)+(.012+w.kg*.004)*(m.kd?2:1);HEART.up('hit',7);if(P.adr<1)P.adr=cl(P.adr+.04)}
 if(!a.swp){a.swp=1;const s=Math.sin(P.yaw),c=Math.cos(P.yaw);if(disturb(P.x+s*R_*.6,P.z+c*R_*.6,.5,s*4.5+c*2,c*4.5-s*2,{up:1.2,top:1}))any=1}
 for(const b of LO.list){if(a.done.has(b)||b.top)continue;b.hard=0;const dx=b.x-P.x,dz=b.z-P.z,d=Math.hypot(dx,dz);if(d<R_*.85+(b.rad||0)&&Math.abs(wrap(Math.atan2(dx,dz)-P.yaw))<.9&&b.y<1.6){a.done.add(b);const k=4+w.kg;b.push(b.x,b.y,b.z,dx/d*k,2,dz/d*k);b.clack&&b.clack(.8)}}
 if(!any&&!a.wall){const s=Math.sin(P.yaw),c=Math.cos(P.yaw),t=ray(P.x,1.25,P.z,s,0,c,w.reach*.72);if(t<w.reach*.72-.02){a.wall=1;const w_=HC>=0?L.win[HC]:-1;if(w_>=0)breakWin(L.windows[w_],s,c);else{const dr=doorAt(P.x+s*(t+.2),P.z+c*(t+.2));if(dr)slam(dr);else{sparks(P.x+s*t,1.3,P.z+c*t,w.fist?0:9,3);DEC.add(P.x+s*t,1.2+Math.random()*.3,P.z+c*t,HN[0],HN[1],HN[2],.07,27);SND.clang(P.x+s,P.z+c,.5);G.shake=.18}}noise(P.x,P.z,7,'noise')}}}
// ================= doors: a door hit at speed is a weapon
const doorAt=(x,z)=>L.doors.find(d=>!d.want&&Math.abs(d.x-x)<.75&&Math.abs(d.z-z)<.75);
function slam(d){HEART.up('door',9,'DOOR');d.want=1;d.slT=G.t;d.side=d.v?Math.sign(d.z-P.z)||1:Math.sign(d.x-P.x)||1;d.fast=1;SND.slam(d.x,d.z);if(Math.random()<.55)DOORS.smash(d,d.v?0:d.side,d.v?d.side:0);noise(d.x,d.z,13,'noise');G.shake=.4;dust(d.x,1.2,d.z,8,1.4);const nx=d.v?0:d.side,nz=d.v?d.side:0;for(const f of G.foes){if(f.dead)continue;const a=f.x-d.x,b=f.z-d.z,o=a*nx+b*nz,s=Math.abs(a*nz)+Math.abs(b*nx);if(o>-.2&&o<1.5&&s<.95){f.strike({dmg:42,dx:nx,dz:nz,kd:1,brk:1,how:'DOOR'});G.hs=.1}}}
// ================= F: boot, or finish what is on the floor
function kick(){if(P.busy||P.low||P.drag||P.last)return;if(P.sta<6)return;P.sta-=10;P.staT=.5;P.crouch=0;let t=null,bd=1.5;for(const f of G.foes)if(!f.dead&&f.down>0){const d=Math.hypot(f.x-P.x,f.z-P.z);if(d<bd){bd=d;t=f}}const md=moveDir(),q=t||mark(1.9,1.2,md?Math.atan2(md[0],md[1]):G.yaw);P.kk={t:0,low:!!t,tg:q,a:q?Math.atan2(q.x-P.x,q.z-P.z):md?Math.atan2(md[0],md[1]):G.yaw};SND.swing(P.x,P.z,2)}
function stepKick(dt){const k=P.kk;if(!k)return;k.t+=dt;P.yaw+=wrap(k.a-P.yaw)*(1-Math.exp(-24*dt));const T=k.low?.8:.68,hit=k.low?.34:.23;if(k.t<hit&&k.tg){const d=Math.hypot(k.tg.x-P.x,k.tg.z-P.z);if(d>(k.low?.45:.9))collide(P,P.x+Math.sin(k.a)*4*dt,P.z+Math.cos(k.a)*4*dt,.25)}
 if(!k.done&&k.t>=hit){k.done=1;const s=Math.sin(P.yaw),c=Math.cos(P.yaw);if(k.low){const f=k.tg;if(f&&!f.dead&&Math.hypot(f.x-P.x,f.z-P.z)<1.5){f.strike({dmg:999,dx:s*.3,dz:c*.3,stomp:1,head:1,gore:1,how:'STOMP'});G.hs=.14;G.shake=.6}}
  else{let any=0;for(const f of G.foes){if(f.dead)continue;const dx=f.x-P.x,dz=f.z-P.z,d=Math.hypot(dx,dz);if(d<1.45&&Math.abs(wrap(Math.atan2(dx,dz)-P.yaw))<.8){any=1;f.strike({dmg:14,dx:dx/d,dz:dz/d,brk:1,push:6.5,kd:f.stag>0||f.boot,how:'KICK'});f.boot=1;setTimeout(()=>f.boot=0,1500);G.hs=.07;G.shake=.35}}
   const dr=doorAt(P.x+s*.9,P.z+c*.9);if(dr){slam(dr);any=1}if(disturb(P.x+s*.95,P.z+c*.95,.6,s*6,c*6,{up:2,top:1}))any=1;for(const b of LO.list){if(b.top)continue;b.hard=G.t+1;const dx=b.x-P.x,dz=b.z-P.z,d=Math.hypot(dx,dz);if(d<1.35&&Math.abs(wrap(Math.atan2(dx,dz)-P.yaw))<.7&&b.y<1.2){b.push(b.x,b.y,b.z,dx/d*8,2.5,dz/d*8);any=1}}if(any)SND.hit(P.x+s,P.z+c)}}
 if(k.t>=T)P.kk=0}
const legK=()=>{const k=P.kk;if(!k)return 0;const T=k.low?.8:.68,h=k.low?.34:.23;return s3(k.t/(h*.55))*(1-s3((k.t-h-(T-h)*.5)/((T-h)*.5)))},legX=()=>{const k=P.kk;if(!k)return 0;const T=k.low?.8:.68,h=k.low?.34:.23;return s3((k.t-h*.72)/(h*.28))*(1-s3((k.t-h-.07)/((T-h)*.42)))};
// ================= roll, slide, dive
// ---- with nothing but a blade or a hammer in hand he goes through a window head over heels: up off one foot, tucked over the sill, out of the roll on the far side
function winAhead(dx,dz,reach){let best=null;for(const w of L.windows){const nx=w.v?0:Math.sign(w.x-P.x),nz=w.v?Math.sign(w.z-P.z):0,d=w.v?Math.abs(w.z-P.z):Math.abs(w.x-P.x),go=dx*nx+dz*nz;if(d>reach+.25||d<.2||go<.55)continue;const W2=w.n*CS/2,at=w.v?P.x+dx/go*d-w.x:P.z+dz/go*d-w.z;if(Math.abs(at)>W2+.1||W2<.4)continue;const along=cl(at,-W2+.36,W2-.36);
  // there has to be floor to land on
  let land=0;for(const q of[1.45,1.3,1.15,1,.85,.75,.62,1.7,1.95,2.2,2.45]){const x=w.v?w.x+along:w.x+nx*q,z=w.v?w.z+nz*q:w.z+along;let free=1;for(const[a,b]of[[0,0],[.24,.24],[-.24,.24],[.24,-.24],[-.24,-.24]]){const c=ix((x+a)/CS|0,(z+b)/CS|0);if(L.mv[c]||L.rid[c]<0||L.stair[c]||L.vh[c]>.1){free=0;break}}if(free&&q>1.45)for(let t=.4;t<q&&free;t+=.12){const c=ix((w.v?w.x+along:w.x+nx*t)/CS|0,(w.v?w.z+nz*t:w.z+along)/CS|0);if(L.rid[c]<0&&L.win[c]<0||L.vh[c]>1.02||L.stair[c])free=0}if(free){land=q;break}}if(land&&(!best||d<best.d))best={w,nx,nz,d,along,land}}return best}
function startWinRoll(q){const{w,nx,nz}=q,cx=w.v?w.x+q.along:w.x,cz=w.v?w.z:w.z+q.along;P.wr={...q,t:0,x0:P.x,z0:P.z,cx,cz,x1:cx+nx*q.land,z1:cz+nz*q.land,T1:cl(q.d/5.4,.17,.24),T2:.27+q.land*.07+(q.land>1.5?.06:0),hold:q.land>1.5?.5:0,brk:0};P.dx=nx;P.dz=nz;P.yaw=Math.atan2(nx,nz);P.rig.play('roll',{from:.1,to:1.24,rate:1.45,fade:.07,out:.26});SND.cloth(P.x,P.z)}
function stepWinRoll(dt){const R=P.wr;R.t+=dt;const a=cl(R.t/R.T1),b=cl((R.t-R.T1)/R.T2),py=P.rig.bones[0].position.y,up=Math.max(.35,1.47-py);P.roll=.2;
 if(b<=0){P.x=lerp(R.x0,R.cx,a);P.z=lerp(R.z0,R.cz,a);P.airY=up*Math.sin(a*1.5708)}else{P.x=lerp(R.cx,R.x1,b);P.z=lerp(R.cz,R.z1,b);const h=cl((b-R.hold)/(1-R.hold));P.airY=up*(1-h*h*(1.35-.35*h));if(R.hold)disturb(P.x+R.nx*.3,P.z+R.nz*.3,.45,R.nx*4,R.nz*4,{up:1.1})}
 P.airY=Math.max(0,P.airY);P.spd=5.4;
 if(!R.brk&&a>.55){R.brk=1;const w=R.w;if(w.ok)breakWin(w,R.nx,R.nz,1);else if(w.frame.visible){w.frame.visible=false;SND.crack(w.x,w.z)}w.teeth.visible=false;G.shake=Math.max(G.shake,.45);G.par=Math.max(G.par||0,.22);noise(w.x,w.z,13,'noise')}
 if(b>=1){P.airY=0;P.wr=null;P.roll=.4;{const c=ix(P.x/CS|0,P.z/CS|0);if(L.mv[c]){const n=nearNode(P.x,P.z);if(n>=0){P.x=n%GW*CS;P.z=(n/GW|0)*CS}}}SND.thud(P.x,P.z);SND.step_(P.x,P.z,.8);G.shake=Math.max(G.shake,.35);dust(P.x,.08,P.z,9,1.2);noise(P.x,P.z,8,'noise');
  for(const f of G.foes)if(!f.dead&&Math.hypot(f.x-P.x,f.z-P.z)<.95&&!f.boss)f.strike({dmg:18,dx:R.nx,dz:R.nz,kd:1,brk:1,how:'KICK'})}}
function dodge(){if(P.air||P.getup>0||P.drag||P.last||P.exec||P.roll||P.slide)return;if(P.prone||P.low){P.prone=0;if(!P.gu)P.getup=.001;return}if(P.w.cal)return dive();if(P.stag>.12||P.mv&&P.mv.t<P.mv.m.can&&P.mv.t>P.mv.m.hit[0]-.05)return;if(P.sta<8)return;P.sta-=20;P.staT=.55;const d=moveDir()||(winAhead(Math.sin(P.yaw),Math.cos(P.yaw),1.5)?[Math.sin(P.yaw),Math.cos(P.yaw)]:[-Math.sin(P.yaw),-Math.cos(P.yaw)]);P.mv=null;P.kk=0;P.crouch=0;P.roll=.001;P.wr=null;P.dx=d[0];P.dz=d[1];P.yaw=Math.atan2(d[0],d[1]);P.rig.play('roll',{from:.06,to:1.24,rate:1.75,fade:.06,out:.24});SND.cloth(P.x,P.z)}
function dive(){if(P.busy&&!P.mv||P.getup>0||P.load)return;P.mv=null;P.rl=0;P.load=.0001;SND.cloth(P.x,P.z)}
function leap(){P.load=0;if(P.dead||P.exec||P.air||P.stag>0)return;const d=moveDir()||camF();
 P.air=.0001;P.gu=0;P.ln=0;P.rig.rise=null;P.airT=0;P.tab=0;P.onT=0;P.vA=0;P.bonk=0;P.stk=0;P.rol=0;P.hitW=0;P.tS=0;P.low=0;P.crouch=0;P.dx=d[0];P.dz=d[1];const c=d[0]*Math.sin(G.yaw)+d[1]*Math.cos(G.yaw);P.lie=c>=-.25?1.15:-1;P.yaw=Math.atan2(d[0],d[1])+(P.lie<0?Math.PI:0);P.rl=0;P.aimT=2;P.rig.act=null;SND.cloth(P.x,P.z);SND.slow(true);HEART.up('dive',10,'DIVE')}
// ---- through the air, over the furniture, and into whatever is at the end of it
const topOf=(x,z)=>{const c=ix(cl(x/CS|0,0,GW-1),cl(z/CS|0,0,GH-1)),h=L.vh[c];return L.mv[c]&&h>.35&&h<=1.02&&!L.ai[c]&&L.win[c]<0&&!L.doorCell[c]?h:0};
const RISE=.66;
function stepAir(dt,rdt){const T=.72;P.airT=(P.airT||0)+dt;const hs=topOf(P.x,P.z),ha=topOf(P.x+P.dx*.5,P.z+P.dz*.5),h=Math.max(hs,ha);if(h)P.tab=1;const k0=P.air/T,on=hs>0&&P.airY<=hs+.09;
 let sp=6.8*(k0<1?1:.6);
 if(on){if(!P.onT){P.onT=1;P.tv=Math.min(7,sp);SND.thud(P.x,P.z);SND.slide(P.x,P.z);noise(P.x,P.z,9,'noise');G.shake=Math.max(G.shake,.3)}P.tv=Math.max(2.7,P.tv-5*dt);sp=P.tv;P.tS=(P.tS||0)+dt;P.air=P.hitW||P.tS>1.3?P.air+dt*1.6:Math.min(P.air+dt*.15,T*.92)}else{P.onT=0;P.air+=dt*(P.hitW?1.6:1)}
 P.lie=P.lie>0?lerp(1.18,1.6,s3((k0-.25)/.65)):-lerp(1.02,1.34,s3((k0-.2)/.6));
 const k=P.air/T,arc=Math.max(0,Math.sin(Math.min(1,k)*Math.PI)*.62),want=h?Math.max(arc,h+.05):arc;
 if(!P.tab)P.airY=arc;else if(want>=P.airY){P.airY=damp(P.airY,want,24,dt);P.vA=0}else{P.vA=(P.vA||0)-9.8*dt;P.airY=Math.max(h?want:0,P.airY+P.vA*dt)}
 // what is on the table comes along
 if(h||P.airY<1.1)disturb(P.x+P.dx*.35,P.z+P.dz*.35,h?.62:.42,P.dx*sp,P.dz*sp,{up:h?.7:1.2,y:h?h:undefined});shove(P,.26,P.airY+.6);
 // one knock on the head is the end of the flight: a short bounce, then down. if there is furniture under him he rolls off the nearest open side
 const cu=ix(cl(P.x/CS|0,0,GW-1),cl(P.z/CS|0,0,GH-1));if(P.bonk>0){P.bonk-=dt;sp=-1.1*Math.max(0,P.bonk/.25)}else if((P.hitW||P.tS>1.3||P.airT>1.5)&&L.mv[cu]){const n=nearNode(P.x,P.z);if(n>=0){const a=n%GW*CS-P.x,b=Math.floor(n/GW)*CS-P.z,l=Math.hypot(a,b)||1;P.dx=a/l;P.dz=b/l;P.rol=(P.rol||0)+dt;sp=2.9;if(P.rol>.45){const q=Math.min(1,dt*9);P.x+=a*q;P.z+=b*q}}}else if(P.hitW)sp=0;
 const ox=P.x,oz=P.z;collide(P,P.x+P.dx*sp*dt,P.z+P.dz*sp*dt,.22,true);
 for(const q of[.35,.8,1.05])for(const c of[ix(cl((P.x+P.dx*q)/CS|0,0,GW-1),cl((P.z+P.dz*q)/CS|0,0,GH-1))])if(L.win[c]>=0)breakWin(L.windows[L.win[c]],P.dx,P.dz,1);
 {const dr=doorAt(P.x+P.dx*.9,P.z+P.dz*.9);if(dr)slam(dr)}
 if(!(P.bonk>0)&&!P.rol)headRoom(P.dx,P.dz,sp);
 for(const f of G.foes)if(!f.dead&&Math.hypot(f.x-P.x,f.z-P.z)<.65&&!f.boss&&!(f.down>0))f.strike({dmg:15,dx:P.dx,dz:P.dz,kd:1,brk:1,how:'KICK'});
 // wedged against something on top of the furniture: roll off the open side
 const c=ix(cl(P.x/CS|0,0,GW-1),cl(P.z/CS|0,0,GH-1));if(L.mv[c]&&Math.hypot(P.x-ox,P.z-oz)<Math.abs(sp)*dt*.3){P.stk=(P.stk||0)+dt;if(P.stk>.12&&!P.hitW){P.hitW=1;const n=nearNode(P.x,P.z);if(n>=0){const a=n%GW*CS-P.x,b=Math.floor(n/GW)*CS-P.z,l=Math.hypot(a,b)||1;P.dx=a/l;P.dz=b/l;P.bonk=0;P.rol=.01;P.tv=3}}}else P.stk=0;
 const late=P.airT>2.6;if(k>=1&&P.airY<.05&&(!L.mv[c]||k>1.5||late)||late){if(L.mv[c]){const n=nearNode(P.x,P.z);if(n>=0){P.x=n%GW*CS;P.z=Math.floor(n/GW)*CS}}P.air=0;P.airY=0;P.airT=0;P.tab=0;P.onT=0;P.vA=0;P.bonk=0;P.stk=0;P.rol=0;P.hitW=0;P.tS=0;P.low=1;P.getup=0;touch(sp)}P.spd=5}
// ---- the landing. chest or shoulders take it, the hips and boots slap down after, he slides it out, then the head and the gun come up
function touch(sp){P.lie=Math.sign(P.lie)*1.42;P.ln=.0001;P.lv=cl(sp,.6,6.4);P.lk=cl(P.lv/5);P.ls=0;P.lq=0;P.lagP-=.13*P.lk;P.lagY+=.07*P.shoulder*P.lk;G.shake=Math.max(G.shake,.55*P.lk);G.rollK=(G.rollK||0)-.045*P.shoulder*P.lk;SND.thud(P.x,P.z);SND.cloth(P.x,P.z);noise(P.x,P.z,7,'noise');const h=Math.sign(P.lie)*.45,s=Math.sin(P.yaw),c=Math.cos(P.yaw);dust(P.x+s*h,.08,P.z+c*h,10,1.3)}
function stepLand(dt){const t0=P.ln;P.ln+=dt;const t=P.ln;if(t>1.2){P.ln=0;return}
 if(t0<.13&&t>=.13){SND.step_(P.x,P.z,.9);G.shake=Math.max(G.shake,.26*P.lk);const h=-Math.sign(P.lie)*.6;dust(P.x+Math.sin(P.yaw)*h,.06,P.z+Math.cos(P.yaw)*h,6,.8);if(!G.slow)SND.slow(false)}
 if(P.lv>.05){if(!P.ls){P.ls=1;SND.slide(P.x,P.z)}P.lv=Math.max(0,P.lv-(5+P.lv*1.6)*dt);const ox=P.x,oz=P.z,v=P.lv;collide(P,P.x+P.dx*v*dt,P.z+P.dz*v*dt,.24);shove(P,.3,.5);disturb(P.x+P.dx*.7,P.z+P.dz*.7,.4,P.dx*v,P.dz*v,{up:.8});if(Math.random()<dt*34*Math.min(1,v/2))dust(P.x+rs(.4),.05,P.z+rs(.4),1,.5,.25);if(Math.hypot(P.x-ox,P.z-oz)<v*dt*.3){if(v>1.6)SND.thud(P.x+P.dx*.8,P.z+P.dz*.8);P.lv=0}}}
// a man laid out is longer than a man standing. keep his head on this side of the wall, and let him say what he thinks of it
function wallAhead(x,z,dx,dz,y,len){const s=ray(x,y,z,dx,0,dz,len);if(s>=len-.01)return len;if(HC>=0&&(L.win[HC]>=0||L.doorCell[HC]||L.open[HC]))return len;return s}
function headRoom(dx,dz,sp){const y=Math.max(1.08,P.airY+.28),len=1.02;let t=len;for(const o of[0,.17,-.17])t=Math.min(t,wallAhead(P.x+dz*o,P.z-dx*o,dx,dz,y,len));if(t>=len)return;const d=len-t;collide(P,P.x-dx*d,P.z-dz*d,.22,true);
 if(sp>2.4&&!P.hitW){P.hitW=1;P.bonk=.25;G.shake=Math.max(G.shake,.55);G.hs=.05;SND.thud(P.x+dx,P.z+dz);SND.hit(P.x+dx,P.z+dz);dust(P.x+dx*.95,y,P.z+dz*.95,7,1);P.rig.flinch=1.2;P.dmgT=Math.max(P.dmgT,.35);noise(P.x,P.z,8,'noise');if(P.hp>12)P.hp-=3;}}
// lying down: neither end of him goes through a wall
function bodyRoom(){if(Math.abs(P.lie0||P.lie)<.7)return;const s=Math.sin(P.yaw)*Math.sign(P.lie),c=Math.cos(P.yaw)*Math.sign(P.lie);for(const[k,len]of[[1,1],[-1,.86]]){const t=wallAhead(P.x,P.z,s*k,c*k,.3,len);if(t<len){const d=Math.min(.09,len-t);collide(P,P.x-s*k*d,P.z-c*k*d,.22)}}}
function slide(){if(P.busy||P.sta<8||P.drag)return;const d=moveDir()||[Math.sin(P.yaw),Math.cos(P.yaw)];HEART.up('slide',6,'SLIDE');P.sta-=14;P.staT=.6;P.slide=.001;P.slid=new Set();P.dx=d[0];P.dz=d[1];P.yaw=Math.atan2(d[0],d[1]);P.crouch=0;P.rig.play('slIn',{from:.24,to:.83,rate:2.3,hold:1,fade:.06,legs:!!P.w.cal});SND.slide(P.x,P.z);noise(P.x,P.z,6,'noise')}
// ================= guns
// how far a round may stray right now. aiming steadies over a moment, longer for a heavy gun; walking and firing open it up
function spreadNow(){const g=P.gun,w=P.w,k=P.aimS||0;let sp=w.sp*lerp(2.3,.5,k*k*(3-2*k))*(P.air||P.low||P.slide?.75:P.crouch?.8:1)*(g.att.dot?.6:1)*(1+P.spd*.2)*(1+(P.heat||0)*1.2);if(w.pel)sp=w.sp*lerp(1.35,.92,k);if(P.last>0)sp*=.25;return sp}
function fire(){const g=P.gun,w=P.w;if(P.drag){P.drag.drag=0;P.drag=null}if(!w.cal)return;if(P.fireT>0||P.drawT>0||P.mv||P.roll||P.stag>.15||P.kk||P.thr)return;if(P.rl>0){if(P.rlC||w.shell&&g.ammo>0)P.rl=0;else return}// empty: one dead click for each pull of the trigger, and loading it is up to you
 if(g.ammo<=0){if(P.dry)return;P.dry=1;P.fireT=.12;P.kick=Math.max(P.kick||0,.07);SND.s(w.long?'dry_r':'dry_p',{v:.85,r:.96+Math.random()*.08,w:.1});return}
 g.ammo--;P.fireT=60/w.rpm;P.kick=1;P.aimT=.7;const sup=g.att.sup,m=muzzle(P.rig,w,g.att),o=v3(P.x,P.y+P.eyeY,P.z),tp=aimPoint();const base=tp.sub(o),D0=base.length();base.normalize();let sp=spreadNow();P.heat=Math.min(1.4,(P.heat||0)+(w.auto?.15:.42));P.smk=1;
 for(let i=0;i<(w.pel||1);i++){const d=base.clone();d.x+=rs(sp);d.y+=rs(sp);d.z+=rs(sp);d.normalize();d.y+=dropFor(D0,w);d.normalize();const b=mkBullet(o.x+d.x*.15,o.y+d.y*.15,o.z+d.z*.15,d,w.dmg*(sup?.92:1)*(P.last>0?2.5:1),P,m,95,w);if(!i)BUL.ride(b)}
 muzzleFx(m,sup,w.boom,base);SND.shot(w,sup,P.x,P.z,1);noise(P.x,P.z,sup?5.5:30,'gun');if(!sup)P.expose=.6;const r=w.rec*(g.att.grip?.6:1);{const q=r*(1.35+Math.random()*.4)*(G.aim?1:1.15)*(P.crouch?.85:1);G.recP=(G.recP||0)+q;G.recY=(G.recY||0)+(Math.random()-.38)*r*.75;G.fp=Math.min(7,(G.fp||0)+1.1*(w.boom||1)+.5);G.rollK=(Math.random()<.5?-1:1)*r*.35}G.shake=Math.max(G.shake,r*5);G.shots++;if(w.pump)P.pumpT=.72;
 if(!w.pump&&w.key!='python')caseOut(P.rig,w);
 for(const b of LO.list)if(!b.big&&Math.hypot(b.x-m.x,b.z-m.z)<.9&&w.boom>2)b.push(b.x,b.y,b.z,base.x*2,1,base.z*2)}
function throwHeld(){const g=P.gun;if(P.busy||P.thr||P.last||P.low)return;if(g.k=='fists')return toast('NOTHING TO THROW');if(P.drag){P.drag.drag=0;P.drag=null}P.rl=0;P.thr=.0001;P.aimT=.6;P.rig.play('throw',{from:.02,to:.9,rate:1.6,up:1,fade:.07,out:.22});SND.cloth(P.x,P.z)}
function stepThrow(dt){if(!P.thr)return;P.thr+=dt;if(P.thr>.26&&!P.thrown){P.thrown=1;const g=P.gun,w=W[g.k],o=v3(P.x,P.y+1.5,P.z),d=aimPoint().sub(o);const l=d.length();d.normalize();d.y+=.035+l*.006;addItem(g.k,o.x+d.x*.35,o.z+d.z*.35,{att:g.att,ammo:g.ammo,own:1,y:1.5,v:d.multiplyScalar(16.5-Math.min(5,w.kg)),spin:16,fly:1});P.guns[P.slot]=P.slot?null:{k:'fists',att:{}};SND.swing(P.x,P.z,w.kg)}
 if(P.thr>.54){P.thr=0;P.thrown=0;P.put=null;if(!P.guns[P.slot])P.slot=P.guns[2]?2:P.guns[3]?3:P.guns[1]?1:0}}
// painkillers take a second and a half and one free hand. they count from the swallow; get hit before that and the bottle is still in your pocket
const stepToss=dt=>{if(!P.tw)return;const a=P.tw;P.tw+=dt;if(a<0&&P.tw>=0){P.tw=Math.max(P.tw,.0001);SND.swing(P.x,P.z,1)}if(P.tw>.08&&P.twF){const f=P.twF;P.twF=null;f()}if(P.tw>.66)P.tw=0},
// where the weight is through a move
bodyBeat=()=>{const b={l:0,t:0,d:0},add=q=>{b.l+=q.l;b.t+=q.t;b.d+=q.d};const v=P.mv;if(v){const m=v.m;if(v.k=='chg'){const k=Math.min(1,.4+(v.pow||0)*.6);add({l:-.1*k,t:-.2*k,d:.05*k})}else{const p=ph3(v.t-m.from,Math.max(.06,m.hit[0]-m.from),m.hit[1]-m.from,m.to-m.from);if(v.k=='hvy')p[0]=0;add(bx3(p,{a2:-1,hvy:.3,lunge:.2,jab:-.7}[v.k]||1,v.w.big?1.25:1))}}
 const k=P.kk;if(k){const T=k.low?.8:.68,h=k.low?.34:.23,p=ph3(k.t,h,h+.08,T);add({l:.2*p[0]-.62*p[1]+.16*p[2],t:.3*p[0]-.5*p[1]+.1*p[2],d:.03*p[0]+.03*p[1]+.05*p[2]})}
 if(P.thr){const p=ph3(P.thr,.26,.33,.54);add(bx3(p,1,1.1))}if(P.tw||P.ck){const t=P.tw||Math.min(0,P.ck-.24),p=t<=0?[s3((t+.24)/.2),0,0]:ph3(t+.24,.24,.36,.9);add(bx3(p,-1,1))}
 if(P.load){const q=s3(P.load/.1);add({l:.3*q,t:0,d:.17*q})}if(P.heal){const e=P.heal;add({l:.1*s3(e/.25)*(1-s3((e-.6)/.3))-.12*s3((e-.8)/.2)*(1-s3((e-1.25)/.3)),t:.1*s3(e/.25)*(1-s3((e-.3)/.3)),d:0})}
 if(P.rch){const r=P.rch,t=r.t/r.T,w=s3((t-.08)/.3)*(1-s3((t-.58)/.42));add(r.k=='floor'?{l:.95*w,t:-.1*w,d:.2*w}:{l:.12*w,t:-.2*w,d:.015*w})}return b},
 reach=(k,T)=>{if(P.busy||P.heal||P.ck||P.tw||P.rl>0||P.thr||P.low)return;P.rch={k,t:0,T}};
function stepHeal(dt){const a=P.heal,b=P.heal=a+dt,on=t=>a<t&&b>=t;if(P.dead||P.exec||P.busy||P.ck||P.last>0||P.thr){P.heal=0;return}if(on(.3))SND.rattle(.7);if(on(.55)){SND.click(.45);SND.rattle(.6)}if(on(.92))SND.rattle(1);if(on(1.12)){SND.gulp();P.pills--;P.hp=Math.min(P.max,P.hp+(HEART.on?35:60));HEART.shot();if(!HEART.on)toast('PAINKILLERS')}if(b>=1.7)P.heal=0}
// pin out, arm back, and the line it will take. let go and it goes; hold too long and it does not
const fragVel=()=>{const d=camDir();d.y+=.2;return d.normalize().multiplyScalar(13.5)};
function stepCook(dt){ARC.visible=false;if(!P.ck)return;const drop=v=>{const n=P.nm;P.nm=null;P.ck0=0;if(n){n.hand=0;n.fuse=Math.max(.05,3.4-P.ck);n.age=0;Object.assign(n,{x:P.x,y:P.y+(P.crouch?1.15:1.5),z:P.z,vx:v.x+P.vx*.4,vy:v.y,vz:v.z+P.vz*.4});n.m.visible=true}P.ck=0};
 P.ck+=dt;P.aimT=.5;if(P.dead||P.exec||P.stag>0||P.last>0)return drop(v3(rs(.5),.4,rs(.5)));if(P.ck>=3.4){P.throwT=0;return drop(v3(0,0,0))}
 if(P.ck>.28&&(P.ck0||!KEY.frag&&!G.fragT)){if(!P.tw){P.tw=.0001;P.twF=()=>drop(fragVel());SND.swing(P.x,P.z,1)}}
 const n=P.nm;P.rig.bones[bLH].getWorldPosition(_a);n.x=_a.x;n.y=_a.y;n.z=_a.z;n.m.position.copy(_a);{const h=P.rig.M.hand[0];n.m.position.add(_b.copy(h.g).applyQuaternion(P.rig.bones[bLH].getWorldQuaternion(new THREE.Quaternion())))}const v=fragVel(),s=fragPath(P.x,P.y+(P.crouch?1.15:1.5),P.z,v.x+P.vx*.4,v.y,v.z+P.vz*.4,Math.min(1.9,3.4-P.ck)),p=ARC.geometry.attributes.position,q=[];for(let i=2;i<s.length-1;i+=2)q.push(...s[i],...s[i+1]);const e=s[s.length-1];for(let i=0;i<12;i++){const a=i*.5236,b=a+.3;q.push(e[0]+Math.sin(a)*.22,e[1]+.01,e[2]+Math.cos(a)*.22,e[0]+Math.sin(b)*.22,e[1]+.01,e[2]+Math.cos(b)*.22)}p.array.set(q.slice(0,p.array.length));ARC.geometry.setDrawRange(0,Math.min(q.length,p.array.length)/3);p.needsUpdate=true;ARC.visible=true}
function release(a){if(a=='crouch')return;if(a=='frag'){G.fragT=0;if(P.ck)P.ck0=1;return}
 if(a=='exec'){if(P.hold>0&&G.prey&&G.state=='play'&&!(P.hold<.18&&G.prey.st=='held'))execute(G.prey,P.hold>1.5?3:P.hold>.7?2:1);else if(P.hold>0&&P.hold<.35&&!P.exec)kick();P.hold=0}}
function press(a){if(G.state=='dead'&&(a=='reload'||a=='use'))return again();if(G.state!='play'){if(a=='pause'&&G.state=='pause')setState('play');if(a=='inv'&&G.state=='inv')setState('play');return}
 if(P.dead&&a=='reload')return again();
 if(a=='pause')return setState('pause');if(P.dead||P.exec||G.kc)return;if(a=='inv')return setState('inv');
 if(P.last>0&&!['s1','s2','fire'].includes(a))return;
 if(a[0]=='s'&&a.length==2){const s=+a[1];if(P.guns[s]&&P.slot!=s&&!P.mv&&!P.thr){const a=P.guns[P.slot],t=k=>W[k].long||W[k].big?.27:k=='fists'?.02:.2;P.put=a&&a.k!='fists'?a:null;P.drawB=t(P.guns[s].k);P.drawM=P.drawT=P.drawB+(P.put?t(a.k)*.85:0);P.slot=s;P.rl=0;P.guard=0;P.drawn=0;if(P.put)SND.cloth(P.x,P.z);toast(W[P.guns[s].k].n)}}
 else if(a=='crouch'){if(P.air||P.slide||P.exec||P.last>0)return;if(P.low){P.getup=Math.max(P.getup,.001);P.crouch=1}else if(G.in.run&&P.spd>3.2)slide();else{P.crouch=P.crouch?0:1;SND.cloth(P.x,P.z)}}
 else if(a=='reload')reload();
 else if(a=='torch'){if(P.guns.some(g=>g&&g.att.light)){P.flashOn=!P.flashOn;SND.click()}else toast('NO FLASHLIGHT')}
 else if(a=='swap')P.shoulder*=-1;
 else if(a=='slow'){if(G.slow)G.slow=0;else if(P.adr>.12){G.slow=1}if(!P.air)SND.slow(G.slow)}
 else if(a=='knock'){if(P.busy||P.heal||P.ck||P.rch&&P.rch.k=='rap')return;P.rch=null;reach('rap',.75);setTimeout(()=>{if(G.state=='play'&&!P.dead){SND.knock(P.x,P.z);noise(P.x,P.z,8.5,'noise')}},230)}
 else if(a=='heal'){if(P.heal||P.busy||P.thr||P.ck||P.low||P.drawT>0)return;if(!P.pills)return toast(HEART.on?'NO ADRENALINE':'NO PAINKILLERS');if(P.hp>=P.max&&!HEART.on)return toast('NOT HURT');P.heal=.001;P.rl=0;P.guard=0;SND.cloth(P.x,P.z)}
 else if(a=='bottle'){if(P.bottles>0&&!P.busy&&!P.tw&&!P.ck){P.bottles--;P.tw=-.2;P.twF=()=>{const d=camDir();d.y+=.22;d.normalize().multiplyScalar(11);G.nades.push(mkNade(P.x+d.x*.05,P.y+1.5,P.z+d.z*.05,d,P,'bottle'))};SND.cloth(P.x,P.z)}}
 else if(a=='frag'){if(!P.frags)return toast('NO GRENADES');if(P.ck||P.busy||P.thr||P.low||P.tw)return;P.frags--;P.ck=.001;P.ck0=0;P.rl=0;G.fragT=1;SND.pin(P.x,P.z);const n=P.nm=mkNade(P.x,P.y+1.4,P.z,v3(),P,'frag');n.hand=1;G.nades.push(n)}
 else if(a=='lock')lockOn();
 else if(a=='throw')throwHeld();else if(a=='gl')launch();else if(a=='dive')dodge();else if(a=='use')use();else if(a=='exec'){P.hold=.001}}
function lockOn(){if(G.lk){G.lk=null;return}let b=null,bs=9;for(const f of G.foes){if(f.dead)continue;const d=Math.hypot(f.x-P.x,f.z-P.z);if(d>11)continue;const a=Math.abs(wrap(Math.atan2(f.x-P.x,f.z-P.z)-G.yaw));if(a>1||!los(P.x,1.4,P.z,f.x,1.4,f.z))continue;const s=a*3+d*.25;if(s<bs){bs=s;b=f}}G.lk=b;G.lkT=0;if(b)SND.click(.3)}
function reload(){const g=P.gun,w=P.w;if(!w.cal||P.rl>0||P.air||P.busy&&!P.slide)return;P.rlC=null;
 // nothing to load: look at what is in it instead
 if(g.ammo>=P.cap(g)||P.am[w.cal]<=0){if(P.slide||P.drawT>0)return;P.rlC=chkOf(w);P.rlE=false;P.rl=P.rlm=P.rlC.T;P.rlG=g;toast(g.ammo>=P.cap(g)?'FULL':g.ammo+' LEFT - NO SPARES');return}P.rlE=g.ammo<=0;P.rlm=rlTime(w,P.rlE);P.rl=P.rlm+(w.shell?.34:0);P.rlG=g}
// ================= score: the building keeps count
function kill_(f,how,o={}){G.cb=G.cb||{n:0,t:0};G.cb.n=G.cb.t>0?G.cb.n+1:1;G.cb.t=4.5;const base={SHOT:100,HEADSHOT:200,CUT:150,BEAT:150,KICK:200,STOMP:250,DOOR:200,THROWN:250,SLIDE:200,TAKEDOWN:300,RIPOSTE:300,BLAST:150}[how]||100,p=base*G.cb.n;G.score=(G.score||0)+p;G.best=Math.max(G.best||0,G.cb.n);toast(`${how} ${p}`,G.cb.n>2?'red':'black')}
// ================= per frame
function updPlayer(dt,rdt){
 const r=P.rig,g=P.gun,w=P.w;P.fireT-=P.last>0?rdt*.6:dt;P.glT=(P.glT||0)-dt;P.aimT-=rdt;P.kick=damp(P.kick,0,12-Math.min(6,(w.kg||0)*.8)-(w.boom>1.9?2.5:0),dt);P.expose-=dt;P.throwT-=dt;P.dmgT=Math.max(0,P.dmgT-rdt*1.6);P.heat=damp(P.heat||0,0,3.4,dt);P.pumpT=Math.max(0,P.pumpT-dt);P.drawT=(P.drawT||0)-dt;
 P.staT-=dt;if(P.staT<=0)P.sta=Math.min(100,P.sta+dt*(P.guard?18:46));if(G.cb){G.cb.t-=dt;if(G.cb.t<=0)G.cb.n=0}
 P.eyeY=P.last>0?.6:P.low?lerp(.35,1,s3((P.gu?P.getup:0)/RISE)):P.slide?.75:P.air?.5+P.airY:P.crouch?.95:1.36;
 if(P.heal)stepHeal(dt);stepToss(dt);if(P.rch){P.rch.t+=dt;if(P.rch.t>=P.rch.T||P.busy||P.rl>0||G.aim)P.rch=null}if(P.ck)stepCook(dt);else if(ARC.visible)ARC.visible=false;if(P.dead){P.dead+=dt;if(!r.rag)r.ragStart(P.hx||0,P.hz||0);r.pose(dt,{dead:1});P.x=r.rag.p[0].x;P.z=r.rag.p[0].z;return}
 if(P.exec)return stepExec(rdt);
 // recoil climbs and settles; a heavier weapon trails the eye
 {const k=G.recP||0,s=k*(1-Math.exp(-30*rdt));G.pitch=cl(G.pitch+s,-1.15,1.05);G.recP=k-s;G.recB=(G.recB||0)+s;const ky=G.recY||0,sy=ky*(1-Math.exp(-24*rdt));G.yaw+=sy;G.recY=ky-sy;/* the arms bring it back down */if(P.fireT<-.02||!w.auto){const b=G.recB*.78*(1-Math.exp(-(6.5-Math.min(3,(w.kg||1)*.5))*rdt));G.pitch-=b;G.recB-=b/.78}const q=(G.kickP||0);G.kickP=damp(q,0,12,rdt);const kg=w.kg||1,yv=wrap(G.yaw-P.ly),pv=G.pitch-P.lp;P.ly=G.yaw;P.lp=G.pitch;P.lagY=damp(cl(P.lagY-yv*.16*kg,-.2,.2),0,13-kg*1.6,rdt);P.lagP=damp(cl(P.lagP-pv*.16*kg,-.14,.14),0,13-kg*1.6,rdt)}
 const stairs=L.stair[ix(P.x/CS|0,P.z/CS|0)];let[mx,mz]=G.mv;if(P.out){const e=L.exit,a=Math.atan2(e.door[0]-P.x,e.door[1]-P.z)-G.yaw;mx=-Math.sin(a)*.6;mz=Math.cos(a)*.6}const ml=Math.min(1,Math.hypot(mx,mz));if(P.stag>0)P.stag-=dt;
 const run=G.in.run&&!G.aim&&ml>.5&&!P.drag&&!P.guard&&!P.busy&&!P.prone&&!P.heal;if(run&&P.crouch)P.crouch=0;
 if(G.in.fire)P.held=(P.held||0)+rdt;else P.held=0;
 G.aim=(G.in.aim&&!!w.cal||P.last>0)&&!P.drag&&!P.kk&&!(P.stag>0);
 // guard
 {const gd=G.in.aim&&!P.heal&&!w.cal&&!P.mv&&!P.roll&&!P.slide&&!P.kk&&P.stag<=0&&!P.low&&!P.drag&&P.sta>0&&!P.thr;if(gd&&!P.guard){P.gT=G.t;P.crouch=0;r.play('block',{from:.1,to:.6,rate:2,hold:1,fade:.05,up:1});SND.cloth(P.x,P.z)}if(!gd&&P.guard&&r.act&&r.act.name=='block')r.stop(.12);P.guard=gd?1:0}
 // knocks carry
 if(Math.abs(P.px)+Math.abs(P.pz)>.05){collide(P,P.x+P.px*dt,P.z+P.pz*dt,.25);P.px=damp(P.px,0,9,dt);P.pz=damp(P.pz,0,9,dt)}
 const lk=G.lk;if(lk){const d=Math.hypot(lk.x-P.x,lk.z-P.z);G.lkT=los(P.x,1.4,P.z,lk.x,1.4,lk.z)?0:G.lkT+rdt;if(lk.dead){G.lk=null;const n=mark(5,1.6);if(n)G.lk=n}else if(d>13||G.lkT>2)G.lk=null;else{const k=1-Math.exp(-8*rdt);G.yaw=wrap(G.yaw+wrap(Math.atan2(lk.x-P.x,lk.z-P.z)-G.yaw)*k);G.pitch+=(-.1-G.pitch)*k*.6}}
 stepMove(dt);stepKick(dt);stepThrow(dt);
 if(P.load){P.load+=dt;if(P.load>=.1)leap()}
 if(P.roll&&!P.wr&&P.roll<.5){const q=winAhead(P.dx,P.dz,.95);if(q)startWinRoll(q)}
 if(P.wr)stepWinRoll(dt);
 else if(P.roll){P.roll+=dt;const k=P.roll/.68,v=k<.75?6.6:6.6*Math.max(0,(1-k)*4);collide(P,P.x+P.dx*v*dt,P.z+P.dz*v*dt,.25);P.spd=v;if(k>=1)P.roll=0}
 else if(P.slide){P.slide+=dt;const k=P.slide/.95,v=lerp(8.4,3,cl(k*1.1));const ox=P.x,oz=P.z;collide(P,P.x+P.dx*v*dt,P.z+P.dz*v*dt,.24);P.spd=v;P.vx=P.dx*v;P.vz=P.dz*v;if(Math.random()<dt*30)dust(P.x+P.dx*.4,.06,P.z+P.dz*.4,1,.5,.25);
   for(const f of G.foes)if(!f.dead&&!P.slid.has(f)&&Math.hypot(f.x-P.x,f.z-P.z)<.85){P.slid.add(f);f.strike({dmg:22,dx:P.dx,dz:P.dz,kd:1,brk:1,how:'SLIDE'});G.hs=.07;G.shake=.35}for(const b of LO.list)if(!P.slid.has(b)&&b.y<.8&&Math.hypot(b.x-P.x,b.z-P.z)<.55+(b.rad||0)){P.slid.add(b);b.push(b.x,b.y,b.z,P.dx*7,2.5,P.dz*7)}
   const dr=doorAt(P.x+P.dx*.7,P.z+P.dz*.7);if(dr)slam(dr);if(k>.72&&!P.slo){P.slo=1;r.play('slOut',{from:.04,rate:1.5,fade:.08,legs:!!w.cal})}if(k>=1||Math.hypot(P.x-ox,P.z-oz)<v*dt*.2&&k>.2){P.slide=0;P.slo=0;if(k<.95)r.stop(.15)}}
 else if(P.air)stepAir(dt,rdt);
 else if(P.last>0){P.last-=rdt;const f=P.killer;if(P.last<=0||f.dead){if(!f.dead)P.die()}}
 else if(P.prone){P.lie=damp(P.lie,1.42,8,dt);const v=.95*ml,s=Math.sin(G.yaw),c=Math.cos(G.yaw),q=Math.hypot(mx,mz)||1;P.vx=damp(P.vx,(s*mz-c*mx)/q*v,8,dt);P.vz=damp(P.vz,(c*mz+s*mx)/q*v,8,dt);collide(P,P.x+P.vx*dt,P.z+P.vz*dt,.25);P.spd=Math.hypot(P.vx,P.vz);const ty=G.aim||P.aimT>0?G.yaw:P.spd>.2?Math.atan2(P.vx,P.vz):P.yaw;P.yaw+=wrap(ty-P.yaw)*(1-Math.exp(-6*rdt));P.crawl=(P.crawl||0)+P.spd*dt}
 else if(P.low){if(P.ln)stepLand(dt);if(!P.getup)bodyRoom();
  if((ml>.3&&(!P.ln||P.ln>.42)||P.getup>0)&&!(P.getup>0&&P.gu)){// off the floor: he comes up facing what he was aiming at
   const a=r.riseFrom(P.yaw,G.yaw);P.yaw=a;P.gu=1;P.getup=.0001;P.ln=0;P.lie=0;SND.cloth(P.x,P.z)}
  if(P.gu){const t0=P.getup;P.getup+=dt;const t=P.getup;if(t0<.3&&t>=.3)SND.step_(P.x,P.z,.35);if(t0<.52&&t>=.52){SND.step_(P.x,P.z,.5);SND.cloth(P.x,P.z)}P.yaw+=wrap(G.yaw-P.yaw)*(1-Math.exp(-7*dt))*s3(t/.4);if(t>RISE){P.low=0;P.getup=0;P.gu=0;P.lie=0;r.rise=null}}P.spd=0;P.vx=P.vz=0}
 else{const fr=!P.mv&&!P.kk&&P.stag<=0;if(r.act&&r.act.rec&&(ml>.2||P.crouch||G.aim||P.guard))r.stop(.16);let sp=(P.drag?1.05:P.crouch?1.55:run?5.7:G.aim?2.1:P.guard?1.7:2.4)*ml;if(!fr)sp=P.mv&&P.mv.k=='chg'?1.2*ml:0;if(P.hold>.3)sp=Math.min(sp,1.5);if(P.heal)sp=Math.min(sp,1.9);sp*=(1-Math.min(.14,(w.kg||0)*.025))*HEART.speed();if(stairs)sp*=run?.72:.8;const s=Math.sin(G.yaw),c=Math.cos(G.yaw),q=Math.hypot(mx,mz)||1;const ac=run?9:13;P.vx=damp(P.vx,(s*mz-c*mx)/q*sp,ac,dt);P.vz=damp(P.vz,(c*mz+s*mx)/q*sp,ac,dt);const ox=P.x,oz=P.z;collide(P,P.x+P.vx*dt,P.z+P.vz*dt,.25);for(const f of G.foes)if(!f.dead&&!(f.down>0)){const a=P.x-f.x,b=P.z-f.z,d=Math.hypot(a,b);if(d<.55&&d>.01)collide(P,P.x+a/d*(.55-d),P.z+b/d*(.55-d),.25)}
  {const q=shove(P,.23,1.15,1);if(q>.012&&P.spd>.4&&(P.scT||0)<G.t){P.scT=G.t+.28;SND.scrape(P.x,P.z,P.crouch?.45:1);noise(P.x,P.z,P.crouch?1.6:4,'noise')}}
  P.spd=Math.hypot(P.vx,P.vz);P.stepT-=P.spd*dt;if((r.fell||P.stepT<0)&&P.spd>.4){r.fell=0;P.stepT=P.crouch?1.1:run?2.4:1.5;FEEL.step(P,(run?.5:P.crouch?.05:.2)*(stairs?.9:1),P.yaw,1);noise(P.x,P.z,run?9:P.crouch?.9:3.6,'noise')}
  if(run){const a=P.vx/P.spd,b=P.vz/P.spd,dr=doorAt(P.x+a*.6,P.z+b*.6);if(dr)slam(dr);for(const o of LO.list)if(!o.big||1){const d=Math.hypot(o.x-P.x,o.z-P.z);if(d<.42+(o.rad||0)*.6&&o.y<1&&(o.kT||0)<G.t){o.kT=G.t+.5;o.push(o.x,o.y,o.z,a*4.5,1.2,b*4.5)}}}
  if(fr){const face=G.aim||P.aimT>0||P.hold>.3||P.guard||G.lk&&!run;let ty=P.yaw;if(face)ty=G.yaw;else if(P.drag)ty=Math.atan2(P.drag.x-P.x,P.drag.z-P.z);else if(P.spd>.3)ty=Math.atan2(P.vx,P.vz);P.yaw+=wrap(ty-P.yaw)*(1-Math.exp(-(face?20:12)*rdt))}}
 P.y=damp(P.y,floorY(P.x,P.z),18,dt);P.wasSt=stairs?.3:(P.wasSt||0)-dt;
 if(P.drag){const f=P.drag,a=f.x-P.x,b=f.z-P.z,d=Math.hypot(a,b)||1;if(d>1.05)collide(f,P.x+a/d*1.05,P.z+b/d*1.05,.2);if(P.spd>.3){f.trT=(f.trT||0)-P.spd*dt;if(f.trT<0){f.trT=.42;DEC.floor(f.x,f.z,.26,32,Math.atan2(P.vx,P.vz),.32)}}}
 if(P.rl>0&&(P.rlG!==g||P.mv||P.roll||P.kk||P.stag>0))P.rl=0;
 if(P.rl>0){const e0=P.rlm-P.rl;P.rl-=dt;rlEvents(w,P.rlE,e0,P.rlm-P.rl,{rig:P.rig,x:P.x,z:P.z,own:1,vx:P.vx,vz:P.vz,r:P.rlC},a=>{if(a!='seat'||P.rlC)return;const c=w.cal;if(w.shell){if(P.am[c]>0){g.ammo++;P.am[c]--}}else{const n=Math.min(P.cap(g)-g.ammo,P.am[c]);g.ammo+=n;P.am[c]-=n}G.shake=Math.max(G.shake,.07)});
  if(P.rl<=0){P.rl=0;if(w.shell&&!P.rlC){if(g.ammo<P.cap(g)&&P.am[w.cal]>0)P.rl=P.rlm;else if(P.rlE)P.pumpT=.56}}}
 {const a=P.pumpT0||0,b=P.pumpT;if(w.pump){if(a>.5&&b<=.5&&b>0){SND.pumpB(P.x,P.z);if(!P.rlE||P.fireT>-.2)caseOut(P.rig,w)}if(a>.3&&b<=.3){SND.pumpF(P.x,P.z);G.shake=Math.max(G.shake,.06)}}P.pumpT0=b}
 P.aimS=G.aim&&P.rl<=0?Math.min(1,(P.aimS||0)+rdt/(.2+.075*(w.kg||1))):Math.max(0,(P.aimS||0)-rdt*5);G.spr=w.cal?spreadNow():0;
 // breath and weight move the muzzle; a hot barrel smokes
 if(G.aim&&w.cal){const k=.00055*(1+(w.kg||1)*.28)*(1+P.spd*.7)*(P.crouch?.6:1)*(1+(1-P.aimS)*1.6);G.yaw+=Math.cos(G.t*1.27)*k*rdt*60*.5;G.pitch+=Math.cos(G.t*2.1+1)*k*rdt*60*.42}
 if(P.smk>0){P.smk-=dt*.8;P.smkT=(P.smkT||0)-dt;if(P.smkT<0&&P.fireT<0&&w.cal){P.smkT=.045;const m=muzzle(P.rig,w,g.att);FXN.add(m.x,m.y,m.z,rs(.05),.24+Math.random()*.1,rs(.05),.9+Math.random()*.7,.03,.62,.6,.56,.2*Math.min(1,P.smk+.2)*Math.min(1,.3+P.heat),{gw:3.2,dr:.7})}}
 if(G.in.fire&&!P.ck&&!P.heal&&!(P.low&&P.getup>0)){if(w.auto||!G.fired){if(w.cal)fire();else attack();G.fired=1}}else if(!G.in.fire)G.fired=P.dry=0;
 // how visible: light, stance and movement
 const tl=g.att.light&&P.flashOn;P.visT=(P.visT||0)-rdt;if(P.visT<=0){P.visT=.08;let v=lum(P.x,P.y+(P.low?.3:P.crouch?.7:1.2),P.z);if(tl)v=Math.max(v,.8);v=v*(P.low?.5:P.crouch?.75:1)+Math.min(.22,P.spd*.035);if(P.expose>0)v=1;P.visG=cl(v)}P.vis=damp(P.vis,P.visG,7,rdt);
 // a long gun comes up when there is a wall in front of it
 {const ln=w.cal?(w.tip||w.mz||.2)+.38:0;let nr=0;if(ln&&!P.low&&!P.air){const s=Math.sin(P.yaw),c=Math.cos(P.yaw),t=ray(P.x,P.y+1.25,P.z,s,0,c,ln+.2);nr=cl((ln+.05-t)/.3)}P.near=damp(P.near,G.in.fire&&w.cal?Math.min(nr,.35):nr,12,dt)}
 const pf=P.drawT>P.drawB&&P.put,hg=pf?P.put:g,hw=W[hg.k];if(P.drawT>0&&!pf&&!P.drawn){P.drawn=1;if(g.k!='fists')SND.draw(w)}
 r.setGun(hg.k,hg.att);r.gun.visible=true;r.carry(P.guns.filter(q=>q&&q!==hg&&q.k!='fists'),{sling:!!(P.guns[2]||P.guns[3]),belt:1,empty:P.guns[1]&&P.guns[1]===hg?hg.k:'',sheath:hg===P.guns[0]&&/machete|katana/.test(hg.k)&&!P.thrown?hg.k:'',pouch:!!(P.guns[1]||P.guns[2]||P.guns[3])});const ap=aimPoint(),o=v3(P.x,P.y+P.eyeY,P.z);const s=Math.sin(P.yaw),c=Math.cos(P.yaw);const aiming=!!w.cal&&!pf&&(G.aim||P.aimT>0||P.air>0)&&!P.heal&&!P.thr&&!P.kk&&P.stag<=0;const dir=ap.sub(o).normalize();dir.applyAxisAngle(UP,P.lagY);dir.y+=P.lagP;dir.normalize();
 r.root.position.set(P.x,P.y+P.airY,P.z);r.root.rotation.y=P.yaw;P.lie0=P.air?P.lie:P.low||P.last>0?P.lie:0;
 r.pose(dt,{pills:P.heal>0?P.heal:null,fy:stairs||P.wasSt>0?(x,z)=>treadY(x,z)-P.y:null,tac:!P.drag&&!P.mv&&!P.kk&&!P.roll&&!P.slide&&!P.air,vf:P.mv||P.kk||P.roll||P.slide?0:P.vx*s+P.vz*c,vs:P.mv||P.kk||P.roll||P.slide?0:P.vx*c-P.vz*s,gy:P.low?0:P.air?P.tab?null:-P.airY:stairs||P.wasSt>0||P.kk||P.roll||P.slide?null:0,ln:P.low&&P.ln?P.ln:null,lk:P.lk||0,gu:P.gu?P.getup:null,crouch:P.crouch||P.drag||P.gu&&P.getup<.5,aiming,dir,lie:P.gu?0:P.lie0,fly:P.air>0,crawl:P.prone?P.crawl:0,kick:P.kick,near:P.rl>0?0:P.near,draw:P.drawT>0?pf?1-(P.drawT-P.drawB)/(P.drawM-P.drawB):P.drawT/P.drawB:0,pump:P.rl>0&&P.rlC===RT.chkS?.2*cl((P.rlm-P.rl-.36)/.12)*cl((1-(P.rlm-P.rl))/.12):P.pumpT>0&&P.pumpT<.54?1-P.pumpT/.54:0,rl:P.rl>0?{d:P.rlC||rlOf(w),e:P.rlm-P.rl,T:P.rlm,empty:P.rlE}:null,empty:w.cal&&w.slot==1&&(g.ammo==0||P.rl>0&&P.rlE),toss:P.tw?P.tw:P.ck?Math.min(0,P.ck-.24):null,leg:legK(),legX:legX(),bx:bodyBeat(),reach:P.rch,legLow:P.kk&&P.kk.low,stance:!w.cal&&(SND.heat>0||G.lk||P.guard)});
 if(P.thrown)r.gun.visible=false;
 G.laser=g.att.dot&&aiming&&w.cal;
 // caught from behind with a gun on them, hands go up
 if(G.aim&&w.cal&&G.onFoe&&!G.onFoe.boss){const f=G.onFoe,d=Math.hypot(f.x-P.x,f.z-P.z);if(d<4.2&&(f.st=='idle'||f.st=='patrol')&&Math.abs(wrap(Math.atan2(f.x-P.x,f.z-P.z)-f.yaw))<1.2)f.freeze()}
 // prey for takedown
 G.prey=null;if(!P.air&&!P.low&&!P.last&&!P.drag&&!P.mv){let bd=P.hold>0?4.2:3.4;for(const f of G.foes){if(f.dead||f.st=='fight'||f.boss||f.down>0)continue;const dx=f.x-P.x,dz=f.z-P.z,d=Math.hypot(dx,dz);const fa=cl((d-1.5)/2);if(d<bd&&Math.abs(wrap(Math.atan2(dx,dz)-f.yaw))<1.2&&Math.abs(wrap(Math.atan2(dx,dz)-G.yaw))<1.2-.6*fa&&los(P.x,1.2,P.z,f.x,1.2,f.z)&&(d<1.6||reachable(f))){bd=d;G.prey=f}}}
 G.fin=null;if(!G.prey)for(const f of G.foes)if(!f.dead&&f.down>0&&Math.hypot(f.x-P.x,f.z-P.z)<1.5)G.fin=f;
 if(P.hold>0){if(G.prey)P.hold+=rdt;else if(P.hold>.35)P.hold=0;else P.hold+=rdt}
 // things in reach
 let u=null,ud=1.35;if(P.drag)u={t:'body',o:P.drag,n:'DROP BODY'};else{for(const i of G.items.slice()){if(i.fly)continue;const d=Math.hypot(i.x-P.x,i.z-P.z);if(d<.8&&!P.air&&!i.own&&take(i,false))continue;if(d>1.1)i.own=0;if(d<ud&&W[i.k]&&!P.guns.some(g=>g&&g.k==i.k)){ud=d;u={t:'item',o:i,n:'TAKE '+W[i.k].n}}}
  for(const n of G.nades)if(n.kind=='frag'&&!n.hand&&n.age>.3){const d=Math.hypot(n.x-P.x,n.z-P.z);if(d<1.5&&n.y<P.y+1){ud=0;u={t:'nade',o:n,n:'THROW IT BACK'}}}
  for(const o of L.fuses){const d=Math.hypot(o.x-P.x,o.z-P.z);if(d<1.05&&d<ud+.2){ud=d;u={t:'fuse',o,no:HEART.on&&HEART.used.has(o)?1:0,n:HEART.on?HEART.used.has(o)?'BURNT OUT':'GRAB THE WIRES':G.power>.5?'CUT POWER':'RESTORE POWER'}}}
  if(L.router&&!STORY.on){const o=L.router,d=Math.hypot(o.fx-P.x,o.fz-P.z);if(d<1.15){const b=G.foes.some(f=>f.boss&&!f.dead);ud=0;u={t:'router',o,no:b,n:b?'KILL THE BOSS FIRST':'RESET THE ROUTER'}}}
  for(const o of L.doors){const d=Math.hypot(o.x-P.x,o.z-P.z);if(d<1.25&&d<ud+.1){ud=d;u={t:'door',o,n:o.want?'CLOSE':'OPEN'}}}
  }
 G.use=u;
 // out through the fire door at the bottom
 if(!P.out&&G.fi!=7&&stairs&&P.y<L.exit.y+.12){const e=L.exit;if(Math.hypot(P.x-e.door[0],P.z-e.door[1])<1.02){P.out=.001;SND.slam(e.door[0],e.door[1])}}if(P.out){P.out+=rdt;const e=G.xdoor;e.piv.rotation.y=e.ry+Math.min(1,P.out*3.2)*1.9;if(P.out>.62){P.out=0;G.fade=0;descend()}}}
// ================= takedown from behind: hands, then the tool, close and ugly
// is the floor clear between us and the spot behind him
function reachable(f){const a=f.x-Math.sin(f.yaw)*.62,b=f.z-Math.cos(f.yaw)*.62,n=Math.ceil(Math.hypot(a-P.x,b-P.z)/.15);for(let i=1;i<=n;i++){const x=P.x+(a-P.x)*i/n,z=P.z+(b-P.z)*i/n;for(const[p,q]of[[.13,.13],[-.13,.13],[.13,-.13],[-.13,-.13]]){const c=ix(Math.floor((x+p)/CS),Math.floor((z+q)/CS));if(L.ai[c]||L.mv[c]&&!L.doorCell?.[c])return false}}return true}
function execute(f,tier){P.exec={f,tier,t:0,dur:[0,1.2,1.9,2.7][tier],n:0};P.hold=0;P.mv=null;G.execs++;P.crouch=0;if(P.drag){P.drag.drag=0;P.drag=null}f.stun=9;let b=null;for(let i=0;i<12;i++){const a=f.yaw+i*.52+.6,x=f.x+Math.sin(a)*2.4,z=f.z+Math.cos(a)*2.4;const t=ray(f.x,1.2,f.z,Math.sin(a)*.93,.3,Math.cos(a)*.93,2.7);if(!b||t>b.t)b={t,a}}P.exec.cam=v3(f.x+Math.sin(b.a)*(b.t-.25)*.93,1.2+b.t*.28,f.z+Math.cos(b.a)*(b.t-.25)*.93);noise(f.x,f.z,[0,8,3,1][tier],'noise',f)}
function stepExec(rdt){const e=P.exec,f=e.f,r=P.rig;const s=Math.sin(f.yaw),c=Math.cos(f.yaw),k=1-Math.exp(-12*rdt),m=P.guns[0],w=W[m.k];
 // from further off: rush him first
 if(!e.on){const tx=f.x-s*.62-P.x,tz=f.z-c*.62-P.z,d=Math.hypot(tx,tz);e.ru=(e.ru||0)+rdt;if(d>.3&&e.ru<1.2){e.sp=Math.min(7.2,(e.sp??3)+rdt*22);const q=Math.min(d,e.sp*rdt)/d;P.x+=tx*q;P.z+=tz*q;const a=Math.atan2(tx,tz);P.yaw+=wrap(a-P.yaw)*(1-Math.exp(-20*rdt));r.setGun(m.k,m.att);r.root.position.set(P.x,P.y,P.z);r.root.rotation.y=P.yaw;r.pose(rdt,{vf:e.sp*.75,vs:0,dir:v3(Math.sin(P.yaw),0,Math.cos(P.yaw)),aiming:0});f.rig.pose(rdt,{vf:0,vs:0,dir:f.dir});return}e.on=1}
 e.t+=rdt;P.x+=(f.x-s*.62-P.x)*k;P.z+=(f.z-c*.62-P.z)*k;P.yaw=f.yaw;r.setGun(m.k,m.att);r.carry(P.guns.filter(q=>q&&q!==m&&q.k!='fists'),{sheath:/machete|katana/.test(m.k)?m.k:'',sling:!!(P.guns[2]||P.guns[3]),belt:1,pouch:!!(P.guns[1]||P.guns[2]||P.guns[3])});const seq=[[],['hvy'],['a1','hvy'],['a1','a2','hvy']][e.tier],T=e.dur/seq.length,i=Math.min(seq.length-1,Math.floor(e.t/T)),q=M[seq[i]];
 if(e.i!==i){e.i=i;e.h=0;const pre=q.c=='chop';if(pre){r.play('chop',{from:.5,to:.96,rate:1.4,hold:1});e.pre=1}else{r.play(q.c,{from:q.from,to:q.to,rate:1,hold:1});e.pre=0}e.t0=e.t}
 const lt=e.t-e.t0;if(e.pre&&lt>.4){e.pre=0;e.t0=e.t;r.play('chop',{from:0,to:.8,rate:1.1,hold:1,fade:.03})}
 r.root.position.set(P.x,P.y,P.z);r.root.rotation.y=P.yaw;r.pose(rdt,{vf:0,vs:0,dir:v3(s,0,c),aiming:0});
 f.rig.root.position.set(f.x,0,f.z);f.rig.root.rotation.y=f.yaw;f.rig.pose(rdt,{vf:0,vs:0,choke:1,nogun:1,crouch:e.n>0&&seq.length-e.n<2,dir:f.dir});
 if(!e.h&&!e.pre&&e.t-e.t0>(q.c=='chop'?.09:.2)){e.h=1;e.n++;f.rig.flinch=1.5;SND.gore(f.x,f.z);blood(f.x,1.55,f.z,s*.7,c*.7,24);splat(f.x,1.5,f.z,s+rs(.5),-.05,c+rs(.5),3,i==seq.length-1?34:35,.45);G.shake=.45;DEC.floor(f.x+s*.5+rs(.3),f.z+c*.5+rs(.3),.35,28+(Math.random()*3|0));if(i==seq.length-1){f.hp=0;P.exec=null;f.stun=0;r.stop(.3);f.die(s*1.1,c*1.1,{how:'TAKEDOWN',gore:e.tier==3||w.kg>2.5?1:0,head:e.tier==3||w.kg>2.5});P.adr=cl(P.adr+[0,.05,.2,.45][e.tier])}}
 if(P.exec&&e.t>e.dur+1.5){f.hp=0;P.exec=null;f.stun=0;f.die(s,c,{how:'TAKEDOWN'})}}
