// ---- the people in the building
const MELEE_=['machete','hatchet','hammer','crowbar','wrench','axe'];
const BARK={idle:['QUIET ONE.','SMELL THAT?','STILL ONE LOOSE ON SEVEN.','COLD UP HERE.','LIFT IS STILL DEAD.','WHO IS CLEANING THIS UP?'],sus:['WHO IS THERE?','HEARD THAT.','SOMEBODY MOVED.','COME OUT.'],fight:['THERE HE IS!','GET HIM!','CUT HIM OPEN!','DROP HIM!'],lost:['LOST HIM.','CHECK THE FLATS.','HE IS CLOSE.'],body:['MAN DOWN!','HE DID THIS.'],dark:['WHO CUT THE LIGHTS?','FUSE BOX. GO.'],calm:['NOTHING.','RATS.'],reload:['RELOADING!'],nade:['FIRE IN THE HALL!'],held:['DO NOT SHOOT.','EASY. EASY.']};
const barkOf=k=>BARK[k][Math.random()*BARK[k].length|0];
// their swings: slower to start than his, so they can be read
const FM={swing:{c:'swing1',from:0,to:1.1,hit:[.35,.5],d:.95,r:.88},cut:{c:'swA',from:0,to:.43,hit:[.17,.31],d:.7,r:.52,rec:'swAr'},back:{c:'swB',from:0,to:.53,hit:[.17,.32],d:.6,r:.62,rec:'swBr'},rush:{c:'dash',from:0,to:1.2,hit:[.13,.42],d:2.5,r:.62,kd:1,k:1.3},over:{c:'chop',from:0,to:.8,hit:[.05,.22],d:1.1,r:1,kd:1,brk:1,k:1.5,pre:.62}};
class Foe{constructor(s,F){Object.assign(this,{x:s.x,z:s.z,yaw:Math.random()*6.28,hp:s.boss?620:F.gang=='bala'?135:F.gang=='surg'?110:95,boss:s.boss,det:0,st:'idle',wait:Math.random()*5,path:null,pi:0,rep:0,vf:0,vs:0,see:0,seeT:0,lost:0,fire:1+Math.random(),burst:0,hx:s.x,hz:s.z,tx:s.x,tz:s.z,dead:0,heard:0,strafe:1,strT:0,crouch:0,kick:0,rl:0,room:s.room,barkT:0,y:0,sees:0,stun:0,runs:0,stag:0,down:0,atk:null,cd:Math.random(),grd:0,open:0,px:0,pz:0,armor:F.gang=='bala'||s.boss});
  this.rig=new Rig(s.boss?'boss':F.gang+s.v%2,s.boss?1.12:.98+Math.random()*.07);this.gun=s.armed?s.gun:s.boss?'m4':MELEE_[Math.random()*(G.fi>3?6:5)|0];const w=W[this.gun];this.melee=!w.cal;this.att={};if(!this.melee){this.ammo=w.mag;if(F.dark?Math.random()<.8&&w.at.includes('light'):Math.random()<.25&&w.at.includes('light'))this.att.light=1;if(s.boss){this.att={dot:1,gl:1,ext:1};this.ammo=60}}
  this.rig.setGun(this.gun,this.att);this.dir=v3(Math.sin(this.yaw),0,Math.cos(this.yaw))}
 get eye(){return this.crouch?1:1.58}
 get h(){return this.down>0?.55:this.crouch?1.25:1.8*(this.boss?1.12:1)}
 say(k,f){if(!f&&(this.barkT>0||this.dead))return;this.barkT=4+Math.random()*4;say(barkOf(k),this)}
 go(x,z){this.path=findPath(this.x,this.z,x,z);this.pi=0;this.rep=.7;return this.path}
 // ---- taking it
 strike(o){if(this.dead)return;const una=this.st!='fight',front=Math.abs(wrap(Math.atan2(P.x-this.x,P.z-this.z)-this.yaw))<1.3;
  if(this.grd>0&&front&&!this.boss&&this.down<=0&&o.how!='THROWN'&&!o.stomp){if(!o.brk){SND.clang((this.x+P.x)/2,(this.z+P.z)/2);sparks((this.x+P.x)/2,1.35,(this.z+P.z)/2,12,3.4);this.px=o.dx*2;this.pz=o.dz*2;this.cd=Math.min(this.cd,.12);this.grd=Math.max(this.grd,.3);return'block'}this.grd=0;this.open_(.9);SND.clang(this.x,this.z)}
  let dmg=o.dmg;if(una)dmg*=3;if(this.open>0){dmg*=3.5;o.how='RIPOSTE';o.gore=o.gore||(o.hvy?1:0)}if(this.down>0)dmg*=1.6;if(this.boss)dmg*=.55;
  const hy=this.down>0?.3:o.hvy?1.5:1.25;blood(this.x,hy,this.z,o.dx,o.dz,o.edge?20:11);if(o.edge||o.hvy)splat(this.x,hy,this.z,o.dx+rs(.5),rs(.15),o.dz+rs(.5),2.4,o.edge?35:29+(Math.random()*2|0),.28+Math.random()*.2);(o.edge?SND.cut:SND.thud).call(SND,this.x,this.z);
  if(!this.boss){this.atk=null;this.px=o.dx*(o.push||(o.kd?4.6:2.2));this.pz=o.dz*(o.push||(o.kd?4.6:2.2))}
  const big=o.hvy&&(o.kg>2.5||o.edge);this.hurt(dmg,o.dx*(o.kd?2.3:1.4),o.dz*(o.kd?2.3:1.4),{...o,head:o.head||big&&Math.random()<.5,gore:o.gore||(big?1:0),melee:1});if(this.dead)return'kill';if(!this.boss){if(o.kd)this.knock();else this.stagger(.42,o.brk)}else if(o.brk&&Math.random()<.4)this.stagger(.5);return'hit'}
 stagger(t,big){if(this.down>0)return;this.stag=Math.max(this.stag,t);this.grd=0;this.atk=null;this.rig.play(big?'brk':Math.random()<.5?'hitC':'hitH',{rate:big?1.5:.95,fade:.04})}
 knock(){if(this.down>0||this.boss)return;this.stag=0;this.grd=0;this.atk=null;this.open=0;this.down=1.55+Math.random()*.7;this.yaw=Math.atan2(-this.px,-this.pz);this.rig.play('knock',{rate:1.35,hold:1,fade:.05});setTimeout(()=>{if(!this.dead){SND.step_(this.x,this.z,.9);dust(this.x,.1,this.z,5,.8)}},330);if(this.gun&&!this.boss&&Math.random()<.4)this.disarm()}
 open_(t=1.7){this.open=t;this.stag=t;this.grd=0;this.atk=null;this.rig.play('brk',{rate:t>1?.6:1.1,fade:.05})}
 disarm(){if(!this.gun)return;const s=Math.sin(this.yaw),c=Math.cos(this.yaw);addItem(this.gun,this.x+s*.3,this.z+c*.3,{att:this.att,ammo:this.ammo,y:1.1,v:v3(this.px*.6+rs(1.5),1.8,this.pz*.6+rs(1.5)),spin:9});this.gun='fists';this.melee=true;this.att={};this.rig.setGun('fists',{})}
 freeze(){if(this.st=='held')return;this.st='held';this.heldT=0;this.path=null;this.say('held',1);this.disarm();SND.click(.3)}
 update(dt){
  if(this.prop){const R=this.rig.rag;R.pin=this.drag?this:null;if(this.drag){R.still=0;}this.rig.pose(dt,{dead:1});if(!this.drag){this.x=R.p[0].x;this.z=R.p[0].z}return}
  if(this.dead){this.dead+=dt;const R=this.rig.rag;R.pin=this.drag?this:null;if(this.drag)R.still=0;this.rig.pose(dt,{dead:1});if(!this.drag){this.x=R.p[0].x;this.z=R.p[0].z}return}
  this.barkT-=dt;this.heard-=dt;this.cd-=dt;this.kick=damp(this.kick,0,16,dt);this.open-=dt;
  if(Math.abs(this.px)+Math.abs(this.pz)>.08){const ox=this.x,oz=this.z;collide(this,this.x+this.px*dt,this.z+this.pz*dt,.24);const v=Math.hypot(this.px,this.pz);if(v>3.4&&Math.hypot(this.x-ox,this.z-oz)<v*dt*.35){SND.thud(this.x,this.z);splat(this.x,1.4,this.z,this.px,0,this.pz,1,29,.3);G.shake=Math.max(G.shake,.25);const a=this.px/v,b=this.pz/v;this.px=this.pz=0;this.hurt(24,a,b,{how:'BEAT'});if(this.dead)return}else{this.px=damp(this.px,0,this.down>0?4:7,dt);this.pz=damp(this.pz,0,this.down>0?4:7,dt)}
   for(const o of G.foes)if(o!==this&&!o.dead&&!(o.down>0)&&v>3.6&&Math.hypot(o.x-this.x,o.z-this.z)<.7&&!o.boss){o.px=this.px*.7;o.pz=this.pz*.7;o.knock()}}
  const root=()=>{this.rig.root.position.set(this.x,0,this.z);this.rig.root.rotation.y=this.yaw};
  if(this.stun>0){this.stun-=dt;root();this.rig.pose(dt,{vf:0,vs:0,aiming:0,dir:this.dir});return}
  if(this.down>0){this.down-=dt;root();this.rig.pose(dt,{vf:0,vs:0,dir:this.dir});if(this.down<=0){this.stag=.95;this.rig.play('getup',{from:.15,rate:1.5,fade:.12});if(this.st!='fight')this.alert(P.x,P.z,0)}return}
  if(this.stag>0){this.stag-=dt;root();this.rig.pose(dt,{vf:0,vs:0,dir:this.dir});return}
  // senses
  const dx=P.x-this.x,dz=P.z-this.z,d=Math.hypot(dx,dz)||.01,ang=Math.abs(wrap(Math.atan2(dx,dz)-this.yaw));this.seeT-=dt;
  if(this.seeT<=0){this.seeT=.1;const py=P.low?.35:P.crouch?.85:1.35,vis=P.vis,rng=lerp(1.7,this.st=='fight'?26:17,Math.pow(vis,.8))*(P.low?.45:P.crouch?.7:1);this.sees=!P.dead&&d<rng&&(ang<(this.st=='fight'?1.9:1.1)||d<1.1&&!P.crouch&&!P.low)&&los(this.x,this.eye,this.z,P.x,py,P.z);this.rng=rng}
  if(this.sees)this.det+=dt*(.6+3.2*(1-d/this.rng))*(this.st=='sus'||this.st=='search'?1.8:1);else if(this.st!='fight')this.det=Math.max(0,this.det-dt*.25);
  if(this.st=='held'){this.heldT+=dt;const cov=G.aim&&P.w.cal&&d<7&&Math.abs(wrap(Math.atan2(-dx,-dz)-G.yaw))<.6;if(!cov)this.heldU=(this.heldU||0)+dt;else this.heldU=0;root();this.rig.pose(dt,{vf:0,vs:0,hands:1,nogun:1,dir:this.dir});if(this.heldU>1.6){this.st='idle';this.alert(P.x,P.z,1)}return}
  if(this.st!='fight'){if(this.det>=1)this.alert(P.x,P.z,1);else if(this.det>.3&&this.sees&&this.st!='sus')this.sus(P.x,P.z,0);
   for(const b of G.foes)if(b.dead&&!b.found&&!b.hid&&Math.hypot(b.x-this.x,b.z-this.z)<7&&lum(b.x,.4,b.z)>.12&&Math.abs(wrap(Math.atan2(b.x-this.x,b.z-this.z)-this.yaw))<1.2&&los(this.x,1.5,this.z,b.x,.3,b.z)){b.found=1;this.say('body',1);this.sus(b.x,b.z,1);G.foes.forEach(o=>{if(!o.dead&&o!=this&&Math.hypot(o.x-b.x,o.z-b.z)<11)o.sus(b.x,b.z,1)})}}
  let mvx=0,mvz=0,sp=0,face=null,aim=0;const w=W[this.gun];
  const follow=speed=>{const p=this.path;if(!p||this.pi>=p.length)return false;while(this.pi<p.length-1&&walkable(this.x,this.z,p[this.pi+1][0],p[this.pi+1][1])&&Math.hypot(p[this.pi+1][0]-this.x,p[this.pi+1][1]-this.z)<3.2)this.pi++;const q=p[this.pi],a=q[0]-this.x,b=q[1]-this.z,l=Math.hypot(a,b);if(l<.16){this.pi++;return this.pi<p.length}mvx=a/l;mvz=b/l;sp=speed;face=Math.atan2(a,b);return true};
  if(this.grd>0){this.grd-=dt;if(this.grd<=0&&this.rig.act&&this.rig.act.name=='block')this.rig.stop(.15)}
  if(this.st=='idle'){this.wait-=dt;if(this.wait<=0){this.st='patrol';const q=Math.random()<.55?L.rooms[this.room]:L.rooms[Math.random()*L.rooms.length|0],p=L.free(q);if(!p||!this.go(p.x,p.z)||this.path.length>90){this.st='idle';this.wait=1}if(Math.random()<.25&&d<14)this.say('idle')}else if(Math.random()<dt*.35)this.lookY=this.yaw+Math.random()*3-1.5;if(this.lookY!==undefined)face=this.lookY}
  else if(this.st=='patrol'){this.lookY=undefined;if(!follow(1.2)){this.st='idle';this.wait=2+Math.random()*6}}
  else if(this.st=='sus'){aim=this.melee?.4:1;if(this.wait>0){this.wait-=dt;face=Math.atan2(this.tx-this.x,this.tz-this.z);if(this.wait<=0)this.go(this.tx,this.tz)}else if(!follow(this.runs?3.4:1.8)){this.look=(this.look||0)+dt;face=this.yaw+Math.sin(this.look*1.7)*.08+dt;if(this.fuse&&Math.hypot(this.fuse.x-this.x,this.fuse.z-this.z)<1.2){G.powerOff=Math.min(G.powerOff,.3);this.fuse=null}if(this.look>4){this.look=0;this.st='patrol';this.det=0;this.runs=0;this.say('calm');this.go(this.hx,this.hz)}}}
  else if(this.st=='search'){aim=1;this.searchT-=dt;if(!follow(2.4)){const q=L.rooms.filter(r=>Math.hypot((r.x0+r.x1)/2*CS-this.tx,(r.z0+r.z1)/2*CS-this.tz)<9),p=q.length&&L.free(q[Math.random()*q.length|0]);if(p)this.go(p.x,p.z)}if(this.searchT<0){this.st='patrol';this.det=0}}
  else if(this.st=='fight'){aim=1;this.strT-=dt;if(this.sees){this.lost=0;this.tx=P.x;this.tz=P.z;this.sight=(this.sight||0)+dt}else{this.lost+=dt;this.sight=0;if(this.lost>7&&!P.dead){this.st='search';this.searchT=16;this.say('lost')}}
   if(this.melee){const R_=w.reach;
    if(this.atk){const a=this.atk,m=a.m;if(a.pre>0){a.pre-=dt;face=Math.atan2(dx,dz);if(a.pre<=0){this.rig.play(m.c,{from:0,to:m.to,rate:m.r,hold:1,fade:.03});SND.swing(this.x,this.z,w.kg)}}else{const t0=a.t;a.t+=dt*m.r;if(!a.cue&&a.t>m.hit[0]-.08){a.cue=1;if(!m.pre)SND.swing(this.x,this.z,w.kg)}
       if(a.t<m.hit[0])face=Math.atan2(dx,dz);if(a.t<m.hit[1]&&d>.85){const v=m.d/(m.hit[1]/m.r);collide(this,this.x+Math.sin(this.yaw)*v*dt,this.z+Math.cos(this.yaw)*v*dt,.24)}
       if(!a.done&&a.t>=m.hit[0]&&t0<=m.hit[1]&&d<R_+.12&&ang<.85&&!P.dead){a.done=1;const dm=(w.fist?12:w.edge?30:24)*(m.k||1)*(w.big?1.25:1);if(P.struck(this,dm,{kd:m.kd,brk:m.brk}))G.hs=.05}
       if(a.t>=m.to){this.atk=null;if(m.rec)this.rig.play(m.rec,{fade:.05,rate:1.1,rec:1});else this.rig.stop(.2);this.cd=.35+Math.random()*.9;if(!a.chain&&d<R_+.4&&Math.random()<.4&&this.sees)this.swing('back',1)}}}
    else{let tok=0,near=0;for(const o of G.foes)if(!o.dead&&o.st=='fight'&&o.melee){if(o.atk)tok++;if(Math.hypot(o.x-P.x,o.z-P.z)<3)near++}const max=G.fi>4?3:2,can=this.cd<=0&&tok<max&&this.sees&&!P.dead&&!P.exec;
     // he sees it coming: some of them get a guard up
     if(P.mv&&!w.fist&&this.grd<=0&&d<2.6&&ang<.9&&this.sees&&!this.atk&&P.mv.t<P.mv.m.hit[0]&&!this.gRoll){this.gRoll=P.mv;if(Math.random()<.1+G.fi*.055){this.grd=.55+Math.random()*.4;this.rig.play('block',{from:.1,to:.62,rate:2.4,hold:1,fade:.05})}}if(this.gRoll!==P.mv)this.gRoll=null;
     if(this.grd>0)face=Math.atan2(dx,dz);
     else if(can&&d<R_+.35&&ang<.7)this.swing(w.big?(Math.random()<.6?'over':'swing'):Math.random()<.45?'swing':Math.random()<.6?'cut':'over');
     else if(can&&d>2.1&&d<3.6&&ang<.4&&Math.random()<dt*2.2&&walkable(this.x,this.z,P.x,P.z))this.swing('rush');
     else if(this.sees&&d<2.9&&!can){// hold the edge of reach and circle
      face=Math.atan2(dx,dz);if(this.strT<=0){this.strT=.7+Math.random()*1.3;this.strafe=Math.random()<.5?1:-1}const s=this.strafe,a=dz/d*s,b=-dx/d*s,want=R_+.75,k=(d-want)*1.4;mvx=a+dx/d*k;mvz=b+dz/d*k;sp=1.7;if(!walkable(this.x,this.z,this.x+mvx*.3,this.z+mvz*.3))this.strafe=-s}
     else{this.rep-=dt;if(this.rep<=0||!this.path)this.go(this.tx,this.tz);follow(d<1.6?2.6:4.7)}}}
   else{if(this.rl>0){this.rl-=dt;if(this.rl<=0)this.ammo=w.mag}
    const good=this.sees&&d<(w.pel?7:15);if(this.sees)face=Math.atan2(dx,dz);
    if(this.sees&&d<1.25&&this.cd<=0&&ang<.8&&!this.boss){// gun butt
      this.cd=1.6;this.stag=.55;this.rig.play('hook',{rate:.9,up:1,out:.2});SND.swing(this.x,this.z,2);setTimeout(()=>{if(!this.dead&&this.down<=0&&Math.hypot(P.x-this.x,P.z-this.z)<1.5&&this.stag>0)P.struck(this,14,{})},240)}
    if(good){if(this.strT<=0){this.strT=.8+Math.random()*1.6;const k=Math.random();this.strafe=k<.35?1:k<.7?-1:0;this.crouch=this.strafe==0&&Math.random()<.5?1:0}
      if(this.strafe){const s=this.strafe,a=dz/d*s,b=-dx/d*s;if(walkable(this.x,this.z,this.x+a*.5,this.z+b*.5)){mvx=a;mvz=b;sp=this.burst>0?.9:2.1}else this.strafe=-s}if(d<3&&!w.pel&&walkable(this.x,this.z,this.x-dx/d*.5,this.z-dz/d*.5)){mvx-=dx/d;mvz-=dz/d;sp=2.1}}
    else{this.crouch=0;this.rep-=dt;if(this.rep<=0||!this.path)this.go(this.tx,this.tz);const f=face;follow(this.sees?2.6:3.5);if(f!==null)face=f}
    this.fire-=dt;if(this.sees&&this.sight>.22&&this.rl<=0&&ang<.35){
     if(this.boss&&this.fire<=0&&d>4&&Math.random()<.22){this.say('nade',1);const v=v3(dx/d,.16,dz/d).normalize().multiplyScalar(17);G.nades.push(mkNade(this.x+dx/d*.6,1.35,this.z+dz/d*.6,v,this));SND.o({f:170,f2:70,d:.18,v:.8,x:this.x,z:this.z});this.fire=2.4;this.burst=0}
     else if(this.fire<=0){if(this.burst<=0)this.burst=w.auto?3+Math.random()*5|0:w.pel?1:2+Math.random()*3|0;this.shoot(w,d);this.burst--;this.ammo--;this.fire=this.burst>0?60/w.rpm*(w.auto?1.05:1.5):.5+Math.random()*1.0+G.foes.filter(f=>f.st=='fight'&&!f.dead&&!f.melee).length*.14;if(this.ammo<=0){this.rl=2.2;this.burst=0;if(Math.random()<.5)this.say('reload',1)}}}}}
  if(sp>0){if(this.rig.act&&this.rig.act.rec)this.rig.stop(.16);for(const o of L.doors)if(!o.want&&Math.abs(o.x-this.x)<.95&&Math.abs(o.z-this.z)<.95){o.want=1;o.side=o.v?Math.sign(o.z-this.z)||1:Math.sign(o.x-this.x)||1;SND.door(o.x,o.z)}
   for(const o of G.foes)if(o!==this&&!o.dead&&!(o.down>0)){const a=this.x-o.x,b=this.z-o.z,q=Math.hypot(a,b);if(q<.75&&q>.01){mvx+=a/q*.9;mvz+=b/q*.9}}}
  if(face!==null)this.yaw+=cl(wrap(face-this.yaw),-1,1)*Math.min(1,dt*(this.atk?(this.atk.pre>0?7:this.atk.t<this.atk.m.hit[0]?6:0):this.st=='fight'?11:5));
  const l=Math.hypot(mvx,mvz)||1;mvx*=sp/l;mvz*=sp/l;const ox=this.x,oz=this.z;collide(this,this.x+mvx*dt,this.z+mvz*dt,.24);
  if(sp>0){if(Math.hypot(this.x-ox,this.z-oz)<sp*dt*.25){this.stuck=(this.stuck||0)+dt;if(this.stuck>.7){this.stuck=0;this.path=null;if(this.st=='patrol')this.st='idle',this.wait=.5}}else this.stuck=0;
   this.stepT=(this.stepT||0)-dt*sp;if(this.stepT<0){this.stepT=.85;SND.step_(this.x,this.z,sp>2?.3:.16);if(d<7)this.heard=1.2}}
  const s=Math.sin(this.yaw),c=Math.cos(this.yaw);this.vf=mvx*s+mvz*c;this.vs=mvx*c-mvz*s;
  if(this.st=='fight'&&this.sees)this.dir.set(dx,(P.low?.4:P.crouch?.75:1.2)-1.35,dz).normalize();else this.dir.set(s,-.05,c);
  const fa=G.foes.length&&(this.x-CAM.position.x)**2+(this.z-CAM.position.z)**2>700;this.skip=!this.skip;if(fa&&this.skip){this.sk=dt;return}
  root();this.rig.pose(dt+(this.sk||0),{vf:this.vf,vs:this.vs,crouch:this.crouch,aiming:aim>.3&&!this.melee,dir:this.dir,kick:this.kick,reload:this.rl>0?1-this.rl/2.2:0,stance:this.melee&&this.st=='fight'});this.sk=0}
 swing(k,chain){const m=FM[k];this.atk={m,k,t:m.from,pre:m.pre||0,chain};this.grd=0;if(m.pre)this.rig.play('chop',{from:.5,to:.95,rate:.8,hold:1,fade:.12});else this.rig.play(m.c,{from:m.from,to:m.to,rate:m.r,hold:1,fade:.09})}
 shoot(w,d){this.kick=1;const m=muzzle(this.rig,w,this.att);const e=(P.air||P.slide?.09:.034)+(P.crouch?.012:0)+.05*Math.max(0,1-this.sight)+(this.boss?0:.012)+(P.spd>3?.024:0);const n=w.pel?5:1;for(let i=0;i<n;i++){const v=v3(P.x-this.x,(P.low?.35:P.slide?.5:P.crouch?.7:1.15)-1.3,P.z-this.z).normalize();const k=e+(w.pel?.05:0);v.x+=(Math.random()-.5)*k*2;v.y+=(Math.random()-.5)*k*2;v.z+=(Math.random()-.5)*k*2;v.normalize();mkBullet(this.x+v.x*.3,this.crouch?.95:1.33,this.z+v.z*.3,v,w.pel?9:Math.min(17,w.dmg*.36),this,m,52,w)}
  muzzleFx(m,0,w.boom);SND.shot(w,0,this.x,this.z);noise(this.x,this.z,16,'gun',this);this.heard=2}
 sus(x,z,run){if(this.dead||this.st=='fight'||this.st=='held'||this.down>0)return;if(this.st!='sus')this.say('sus');this.st='sus';this.tx=x;this.tz=z;this.wait=run?.15:.7;this.runs=run;this.look=0;this.path=null}
 alert(x,z,shout){if(this.dead)return;this.tx=x;this.tz=z;this.lost=0;if(this.st!='fight'){this.st='fight';this.path=null;this.fire=.4+Math.random()*.5;this.cd=.15+Math.random()*.4;this.det=1;if(shout){this.say('fight',1);G.foes.forEach(o=>{if(o!==this&&!o.dead&&o.st!='fight'&&o.st!='held'&&Math.hypot(o.x-this.x,o.z-this.z)<(los(this.x,1.6,this.z,o.x,1.6,o.z)?15:7))setTimeout(()=>o.alert(x,z,0),200+Math.random()*450)})}}}
 hurt(dmg,dx,dz,o={}){if(this.dead||this.prop)return;this.hp-=dmg;this.rig.flinch=1;if(this.hp<=0)this.die(dx,dz,o);else{if(!o.melee&&!this.boss){if(o.pow>2&&dmg>30){this.px=dx*2.4;this.pz=dz*2.4;this.knock()}else if(dmg>26&&this.down<=0&&this.stag<=0){this.px=dx*.8;this.pz=dz*.8;this.stagger(.24)}}if(this.st!='fight')this.alert(P.x,P.z,0);this.det=1}}
 die(dx,dz,o={}){this.dead=.01;this.atk=null;this.down=0;const q=Math.hypot(dx,dz)||1,hd=o.head&&o.gore;this.rig.ragStart(dx,dz,o.head);const hx=this.x,hz=this.z,R=this.rig.rag;SND.thud(this.x,this.z);
  if(hd)popHead(this,dx/q,dz/q);else if(o.gore>=2&&Math.random()<.45){this.rig.arm_off(Math.random()<.5?0:1);gibs(hx,1.2,hz,dx/q,dz/q,5)}
  if(o.gore){for(let i=0;i<4;i++)splat(hx,1.2,hz,dx/q+rs(.6),rs(.25),dz/q+rs(.6),3.6,[34,37,29,35][i],.4+Math.random()*.35)}
  setTimeout(()=>{if(this.rig.rag&&G.world){const p=this.rig.rag.p;pool(p[hd?2:1].x,p[hd?2:1].z);setTimeout(()=>{if(this.rig.rag&&G.world)DEC.floor(p[1].x+rs(.2),p[1].z+rs(.2),.6+Math.random()*.3,31)},1600)}},800);
  if(this.gun&&this.gun!='fists')addItem(this.gun,this.x+dx*.1,this.z+dz*.1,{att:this.att,ammo:this.ammo&&Math.ceil(this.ammo),drop:1,y:1.15,v:v3(dx*.9+rs(1),1.4,dz*.9+rs(1)),spin:8});if(Math.random()<.16)addItem('pills',this.x-.3,this.z+.1);if(this.boss)addItem('40MM',this.x-.4,this.z-.2);
  G.kills++;P.adr=cl(P.adr+(o.head?.3:.16));if(o.head)G.heads++;kill_(this,o.how||(o.gun?o.head?'HEADSHOT':'SHOT':'BLAST'),o);const left=G.foes.filter(f=>!f.dead&&f.st=='fight').length;
  if(P.last>0){P.lastWin()}else if((o.gun||hd)&&left==0&&!P.air&&!P.exec&&this.st=='fight'&&Math.hypot(P.x-this.x,P.z-this.z)>2.2)startKillcam(this,dx,dz)}}
// ================= what is left of them
function splat(x,y,z,dx,dy,dz,len,cell,s){const l=Math.hypot(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l;const t=ray(x,y,z,dx,dy,dz,len);if(t<len-.02){const w=HC>=0&&L.win[HC]>=0&&L.windows[L.win[HC]].ok,ny=HN[1];if(!HN[0]&&!ny&&!HN[2])return;const px=x+dx*t,py=y+dy*t,pz=z+dz*t;if(!ny&&py+s>2.9||L.doorCell[HC])s*=.7;DEC.add(px,py,pz,HN[0],ny,HN[2],s*(1+Math.random()*.4),cell,ny?undefined:0)}else if(Math.random()<.7)DEC.floor(x+dx*len*.6,z+dz*len*.6,s*.8,28+(Math.random()*3|0))}
const GIBG=[];function gibs(x,y,z,dx,dz,n,brain){if(!GIBG.length)for(let k=0;k<4;k++){const g=new GB(),q=.018+k*.006,c=[[.42,.03,.02],[.5,.1,.08],[.62,.34,.3],[.7,.62,.5]][k];for(let i=0;i<3;i++)g.loft([[-q+rs(.004),q*.5,q*.6,rs(.012),rs(.012)],[rs(.004),q,q*1.2,rs(.01),rs(.01)],[q,q*.4,q*.5,rs(.012),rs(.012)]],WHITE,c.map(v=>v*(.8+Math.random()*.4)),6);GIBG.push(g.done())}
 for(let i=0;i<n;i++){const k=brain?1+(Math.random()*3|0):Math.random()*3|0,m=new THREE.Mesh(GIBG[k],charMat(TEX.guns)),q=.03+k*.008;m.scale.setScalar(.8+Math.random()*.9);LOOSEN(m,[q,q,q],x+rs(.08),y+rs(.06),z+rs(.08),v3(dx*(1+Math.random()*4)+rs(1.6),1+Math.random()*3,dz*(1+Math.random()*4)+rs(1.6)),20,{gib:1});relight(m.material,x,y,z,1)}}
function LOOSEN(m,sz,x,y,z,v,spin,o={}){m.layers.enable(1);G.world.add(m);const b=LO.add(new Loose(m,sz[0],sz[1],sz[2],o.mass||.5));b.junk=1;b.rad=.05;b.place(x,y,z,new THREE.Quaternion().setFromAxisAngle(UP,Math.random()*6),v,spin);if(o.gib)b.clack=()=>{if(!b.wet){b.wet=1;SND.wet(b.x,b.z);if(b.y<.15)DEC.floor(b.x,b.z,.07+Math.random()*.08,28+(Math.random()*3|0))}};else b.clack=v=>SND.clack(b.x,b.z,v*.6,1);G.junk=G.junk||[];G.junk.push({b,m});G.lit.push({m:m.material,b,t:0});if(G.junk.length>70){const q=G.junk.shift();LO.rem(q.b);G.world.remove(q.m);G.lit=G.lit.filter(e=>e.b!==q.b)}return b}
const SCG={};function scrap(k,f,sz,x,y,z,v,spin){const g=SCG[k]||(SCG[k]=f()),m=new THREE.Mesh(g,charMat(TEX.guns));relight(m.material,x,y,z,1);return LOOSEN(m,sz,x,y,z,v,spin)}
function popHead(f,dx,dz){const r=f.rig;if(r.headless)return;const p=r.rag?r.rag.p[2]:v3(f.x,1.6,f.z),x=p.x,y=Math.max(.15,p.y),z=p.z;r.behead();SND.gore(x,z);G.shake=Math.max(G.shake,.3);
 for(let i=0;i<46;i++)FXN.add(x+rs(.06),y+rs(.06),z+rs(.06),dx*Math.random()*5+rs(1.5),Math.random()*2.6-.3,dz*Math.random()*5+rs(1.5),.5+Math.random()*.6,.03+Math.random()*.06,.34+Math.random()*.1,.03,.025,.95,{gr:8.5});for(let i=0;i<5;i++)FXN.add(x,y,z,dx*2+rs(1),.5+rs(.5),dz*2+rs(1),.6,.35,.36,.03,.025,.55,{gw:1.6,dr:3});
 gibs(x,y,z,dx,dz,11,1);for(let i=0;i<9;i++)splat(x,y,z,dx+rs(.75),rs(.5),dz+rs(.75),4.2,i<5?(i%2?34:37):i<7?35:29,(i<2?.62:.3)+Math.random()*.25);for(let i=0;i<4;i++)DEC.floor(x+dx*(.3+i*.35)+rs(.35),z+dz*(.3+i*.35)+rs(.35),.22+Math.random()*.25,i%2?34:28+i%3);
 // the neck keeps going for a moment
 r.spurt=1.4}
