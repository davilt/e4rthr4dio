// ---- weapons. z is barrel direction, grip at origin
const W={
 hammer:{n:'CLAW HAMMER',slot:0,dmg:45,reach:1.5,rate:.55},machete:{n:'MACHETE',slot:0,dmg:80,reach:1.75,rate:.6},cleaver:{n:'CLEAVER',slot:0,dmg:60,reach:1.55,rate:.52},
 glock:{n:'GLOCK 17',slot:1,cal:'9MM',mag:17,ext:33,dmg:30,rpm:430,sp:.012,rec:.016,at:['sup','light','dot','ext'],mz:.139,rl:1.3},
 m9:{n:'BERETTA 92FS',slot:1,cal:'9MM',mag:15,ext:20,dmg:33,rpm:400,sp:.011,rec:.016,at:['sup','light','dot','ext'],mz:.19,rl:1.3},
 m1911:{n:'COLT M1911',slot:1,cal:'.45',mag:7,ext:10,dmg:52,rpm:330,sp:.011,rec:.026,at:['sup','light','dot','ext'],mz:.19,rl:1.35,boom:1.3},
 python:{n:'COLT PYTHON',slot:1,cal:'.357',mag:6,dmg:95,rpm:190,sp:.008,rec:.05,at:['light','dot'],mz:.23,rl:2.2,boom:2},
 uzi:{n:'IMI UZI',slot:2,cal:'9MM',mag:32,ext:40,dmg:24,rpm:640,auto:1,sp:.03,rec:.013,at:['sup','light','ext'],mz:.3,rl:1.7,long:1,fz:.17},
 mp5:{n:'H+K MP5A3',slot:2,cal:'9MM',mag:30,ext:40,dmg:27,rpm:780,auto:1,sp:.016,rec:.01,at:['sup','light','dot','grip','ext'],mz:.38,rl:1.8,long:1,fz:.265},
 r870:{n:'REMINGTON 870',slot:2,cal:'12GA',mag:6,ext:8,dmg:17,pel:8,rpm:72,sp:.055,rec:.06,at:['light','dot','ext'],mz:.648,rl:.48,shell:1,long:1,fz:.31,boom:2.4},
 ak:{n:'TYPE 56 AK',slot:2,cal:'7.62',mag:30,ext:40,dmg:42,rpm:590,auto:1,sp:.018,rec:.02,at:['sup','light','dot','grip','ext','gl'],mz:.573,rl:2,long:1,fz:.23,boom:1.7},
 m4:{n:'COLT M4A1',slot:2,cal:'5.56',mag:30,ext:60,dmg:35,rpm:760,auto:1,sp:.012,rec:.013,at:['sup','light','dot','grip','ext','gl'],mz:.541,rl:1.9,long:1,fz:.25,boom:1.5}};
const ATT={sup:'SUPPRESSOR',light:'FLASHLIGHT',dot:'LASER SIGHT',ext:'EXTENDED MAG',grip:'FOREGRIP',gl:'M203 LAUNCHER'};
const AMMO={'9MM':34,'.45':16,'.357':12,'12GA':10,'7.62':40,'5.56':45,'40MM':2};
const K=[.09,.09,.1],GR=[.2,.2,.21],WD=[.42,.22,.1],ST=[.62,.62,.6];
// geometry helper: textured with the skin atlas so one material per character is enough
const WHITE=[.1,1040/1088,.9,1080/1088];
class GB{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[]}
 q(P,N,U,c){const b=this.p.length/3;for(let k=0;k<4;k++){this.p.push(...P[k]);this.n.push(...(N[0].length?N[k]:N));this.u.push(...U[k]);this.c.push(...c)}this.i.push(b,b+1,b+2,b,b+2,b+3);return this}
 box(x,y,z,w,h,d,c=[1,1,1],r=WHITE){const a=x-w/2,b=x+w/2,e=y-h/2,t=y+h/2,f=z-d/2,g=z+d/2,U=[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]],s=(k)=>c.map(v=>v*k);
  this.q([[a,e,g],[b,e,g],[b,t,g],[a,t,g]],[0,0,1],U,c);this.q([[b,e,f],[a,e,f],[a,t,f],[b,t,f]],[0,0,-1],U,c);this.q([[b,e,g],[b,e,f],[b,t,f],[b,t,g]],[1,0,0],U,c);this.q([[a,e,f],[a,e,g],[a,t,g],[a,t,f]],[-1,0,0],U,c);this.q([[a,t,g],[b,t,g],[b,t,f],[a,t,f]],[0,1,0],U,s(1.1));this.q([[a,e,f],[b,e,f],[b,e,g],[a,e,g]],[0,-1,0],U,s(.7));return this}
 // a converted gun: real mesh, own sheet
 raw(k){const c=CAST.guns[k],b=unb(c.b),n=c.nv,p=new Uint16Array(b,0,n*3),nn=new Int8Array(b,n*6,n*3),u=new Uint16Array(b.slice(n*9,n*13)),f=new Uint16Array(b.slice(n*13)),o=this.p.length/3;for(let i=0;i<n*3;i++){this.p.push(p[i]/65535*3-1);this.n.push(nn[i]/127);this.c.push(.62)}for(let i=0;i<n*2;i++)this.u.push(u[i]/65535);for(const i of f)this.i.push(i+o);this.base=n;return this}
 // lowest or highest point of the gun around z
 at(z,top,d=.035){let y=top?-9:9;for(let i=0;i<this.base;i++)if(Math.abs(this.p[i*3+2]-z)<d)y=top?Math.max(y,this.p[i*3+1]):Math.min(y,this.p[i*3+1]);return y}
 // stacked ellipses. rings: [y,rx,rz,ox,oz]
 loft(rs,uv,c=[1,1,1],n=8){const[u0,v0,u1,v1]=uv,y0=rs[0][0],y1=rs[rs.length-1][0];const P=(r,i)=>{const a=i/n*6.2832;return[(r[3]||0)-Math.sin(a)*r[1],r[0],(r[4]||0)-Math.cos(a)*r[2]]},Nn=(r,i)=>{const a=i/n*6.2832;const x=-Math.sin(a)/r[1],z=-Math.cos(a)/r[2],l=Math.hypot(x,z);return[x/l,0,z/l]},V=y=>v0+(y-y0)/(y1-y0)*(v1-v0),U=i=>u0+(u1-u0)*i/n;
  for(let k=0;k<rs.length-1;k++)for(let i=0;i<n;i++){const a=rs[k],b=rs[k+1];this.q([P(a,i),P(a,i+1),P(b,i+1),P(b,i)],[Nn(a,i),Nn(a,i+1),Nn(b,i+1),Nn(b,i)],[[U(i),V(a[0])],[U(i+1),V(a[0])],[U(i+1),V(b[0])],[U(i),V(b[0])]],c)}
  for(const[k,s]of[[0,-1],[rs.length-1,1]]){const r=rs[k],ce=[r[3]||0,r[0],r[4]||0];for(let i=0;i<n;i++)this.q([ce,P(r,i),P(r,i+1),ce],[0,s,0],[[U(i),V(r[0])],[U(i),V(r[0])],[U(i+1),V(r[0])],[U(i),V(r[0])]],c)}return this}
 done(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setIndex(this.i);return g}}
const GUNC={};
function gunGeo(k,a={}){const key=k+Object.keys(a).filter(q=>a[q]).sort();if(GUNC[key])return GUNC[key];const g=new GB(),w=W[k],real=CAST.guns[k];if(real){g.raw(k);if(w.my===undefined){let y=0,m=0;for(let i=0;i<g.base;i++)if(g.p[i*3+2]>w.mz-.012){y+=g.p[i*3+1];m++}w.my=y/m;if(w.long)w.fy=g.at(w.fz,0,.02);let z=0;for(let i=0;i<g.base;i++)z=Math.min(z,g.p[i*3+2]);w.st=-z}}
 if(real&&!w.long){if(a.ext)g.box(0,-.125,-.03,.02,.07,.034,GR);if(a.light)g.box(0,.0,.1,.024,.026,.065,[.1,.1,.11]).box(0,.0,.135,.018,.018,.006,[1.6,1.55,1.3]);if(a.dot)g.box(.02,.012,.07,.012,.016,.04,[.5,.06,.05])}
 else if(real);
 else if(k=='hammer')g.box(0,0,.1,.028,.028,.34,WD).box(0,0,.27,.04,.14,.04,GR).box(0,.08,.27,.05,.03,.05,ST);
 else if(k=='machete')g.box(0,0,.02,.03,.035,.14,WD).box(0,.012,.32,.008,.065,.46,ST);
 else if(k=='cleaver')g.box(0,0,.02,.03,.035,.14,WD).box(0,.035,.2,.008,.12,.22,ST);
 else if(w.slot==1){const rv=k=='python',sl=k=='m9'?[.16,.16,.17]:k=='m1911'?[.3,.3,.3]:K;g.box(0,-.055,-.015,.028,.11,.045,k=='m1911'||rv?WD:K);if(a.ext)g.box(0,-.14,-.02,.024,.09,.036,GR);
  if(rv){g.box(0,.015,.05,.03,.05,.09,GR).box(0,.012,.045,.046,.046,.055,ST).box(0,.03,.15,.022,.022,.16,GR).box(0,.012,.13,.014,.014,.12,GR)}else g.box(0,.02,.07,.028,.036,w.mz+.02,sl).box(0,-.005,.05,.026,.02,.13,K);g.box(0,-.03,.045,.008,.012,.05,K);if(a.light)g.box(0,-.022,.115,.026,.026,.07,[.12,.12,.13]);if(a.dot)g.box(.024,.0,.09,.014,.02,.05,[.5,.06,.05])}
 else if(k=='uzi'){g.box(0,.02,.08,.045,.065,.3,K).box(0,-.07,.02,.035,.13,.045,K).box(0,-.17,.02,.026,a.ext?.16:.1,.032,GR).box(0,.02,.26,.02,.02,.08,GR).box(0,.02,-.16,.012,.012,.2,GR).box(0,-.01,-.26,.02,.08,.015,GR)}
 if(w.long){const F=w.fz,lo=real?g.at(F+.08,0):-.02,hi=real?g.at(.06,1):.07;if(a.light)g.box(real?.034:.04,(real?w.my:.01),F+.06,.026,.026,.1,[.11,.11,.12]).box(real?.034:.04,(real?w.my:.01),F+.112,.021,.021,.006,[1.6,1.55,1.3]);if(a.dot)g.box(0,hi+.012,.05,.026,.03,.055,[.1,.1,.1]).box(0,hi+.014,.079,.015,.015,.004,[2,.1,.1]);if(a.grip)g.box(0,lo-.045,F+.09,.024,.095,.026,K);if(a.gl)g.box(0,lo-.022,F+.07,.046,.046,.24,GR).box(0,lo-.06,F-.05,.016,.05,.018,K);if(a.ext&&real)g.box(0,g.at(k=='r870'?.4:.1,0,.05)-.02,k=='r870'?.42:.115,k=='r870'?.02:.022,.05,k=='r870'?.2:.05,GR)}
 if(a.sup&&w.cal)g.box(0,w.my??(w.slot==1?.02:.018),w.mz+.075,.034,.034,.16,K).box(0,w.my??.02,w.mz+.156,.026,.026,.004,[.03,.03,.03]);
 return GUNC[key]=g.done()}
// ---- rig
const v3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),DN=v3(0,-1,0),_a=v3(),_b=v3(),_c=v3(),_d=v3(),_e=v3(),_q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_m=new THREE.Matrix4(),UP=v3(0,1,0);
const lerp=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,damp=(a,b,k,dt)=>b+(a-b)*Math.exp(-k*dt),wrap=a=>{while(a>Math.PI)a-=6.28319;while(a<-Math.PI)a+=6.28319;return a};
const _v1=v3(),_v2=v3(),_v3=v3(),_v4=v3(),_v5=v3(),_v6=v3(),_v7=v3(),_v8=v3();
// ---- hunters
const BARK={idle:['RENT DAY.','QUIET ONE.','SMELL THAT?','HE LIVES ON SEVEN.','COLD UP HERE.','LIFT IS STILL DEAD.'],sus:['WHO IS THERE?','HEARD THAT.','SOMEBODY MOVED.','COME OUT, 7-19.'],fight:['THERE HE IS!','GET HIM!','RENT IS DUE!','DROP HIM!'],lost:['LOST HIM.','CHECK THE FLATS.','HE IS CLOSE.'],body:['MAN DOWN!','HE DID THIS.'],dark:['WHO CUT THE LIGHTS?','FUSE BOX. GO.'],calm:['NOTHING.','RATS.'],reload:['RELOADING!'],nade:['FIRE IN THE HALL!']};
const barkOf=k=>BARK[k][Math.random()*BARK[k].length|0];
class Foe{constructor(s,F){Object.assign(this,{x:s.x,z:s.z,yaw:Math.random()*6.28,hp:s.boss?480:F.gang=='bala'?125:100,max:1,boss:s.boss,det:0,st:'idle',wait:Math.random()*5,path:null,pi:0,rep:0,vf:0,vs:0,see:0,seeT:0,lost:0,fire:1+Math.random(),burst:0,swing:0,sw:0,hx:s.x,hz:s.z,tx:s.x,tz:s.z,dead:0,heard:0,strafe:1,strT:0,crouch:0,kick:0,rl:0,room:s.room,barkT:0,aimE:1,y:0,flash:0,sees:0,stun:0,runs:0});
  this.rig=new Rig(s.boss?'boss':F.gang+s.v%2,s.boss?1.12:.98+Math.random()*.07);this.gun=s.armed?s.gun:(Math.random()<.3?'machete':Math.random()<.5?'cleaver':'hammer');const w=W[this.gun];this.melee=!w.cal;this.att={};if(!this.melee){this.ammo=w.mag;if(F.dark?Math.random()<.8&&w.at.includes('light'):Math.random()<.25&&w.at.includes('light'))this.att.light=1;if(s.boss){this.att={dot:1,gl:1,ext:1};this.ammo=60}}
  this.rig.setGun(this.gun,this.att);this.h=1.75;this.dir=v3(Math.sin(this.yaw),0,Math.cos(this.yaw));this.sit=Math.random()<.0}
 get eye(){return this.crouch?1:1.58}
 say(k,f){if(!f&&(this.barkT>0||this.dead))return;this.barkT=4+Math.random()*4;say(barkOf(k),this)}
 go(x,z){this.path=findPath(this.x,this.z,x,z);this.pi=0;this.rep=.8;return this.path}
 update(dt){
  if(this.dead){this.dead+=dt;const R=this.rig.rag;R.pin=this.drag?this:null;if(this.drag)R.still=0;this.rig.pose(dt,{dead:1});if(!this.drag){this.x=R.p[0].x;this.z=R.p[0].z}return}
  this.barkT-=dt;this.heard-=dt;this.kick=damp(this.kick,0,16,dt);if(this.stun>0){this.stun-=dt;this.rig.pose(dt,{vf:0,vs:0,aiming:0,dir:this.dir});return}
  // senses
  const dx=P.x-this.x,dz=P.z-this.z,d=Math.hypot(dx,dz),ang=Math.abs(wrap(Math.atan2(dx,dz)-this.yaw));this.seeT-=dt;
  if(this.seeT<=0){this.seeT=.12;const py=P.low?.45:P.crouch?.85:1.35,vis=P.vis,rng=lerp(2.4,this.st=='fight'?26:19,vis)*(P.crouch||P.low?.7:1);this.sees=!P.dead&&d<rng&&(ang<(this.st=='fight'?1.9:1.15)||d<1.1&&!P.crouch)&&los(this.x,this.eye,this.z,P.x,py,P.z)&&!smokeBlock(this.x,this.z,P.x,P.z);this.rng=rng}
  if(this.sees)this.det+=dt*(.5+2.8*(1-d/this.rng))*(this.st=='sus'||this.st=='search'?1.8:1)*(G.fi<2?.8:1);else if(this.st!='fight')this.det=Math.max(0,this.det-dt*.25);
  if(this.st!='fight'){if(this.det>=1)this.alert(P.x,P.z,1);else if(this.det>.3&&this.sees&&this.st!='sus'){this.sus(P.x,P.z,0)}
   for(const b of G.foes)if(b.dead&&!b.found&&!b.hid&&Math.hypot(b.x-this.x,b.z-this.z)<7&&lum(b.x,.4,b.z)>.12&&Math.abs(wrap(Math.atan2(b.x-this.x,b.z-this.z)-this.yaw))<1.2&&los(this.x,1.5,this.z,b.x,.3,b.z)){b.found=1;this.say('body',1);this.sus(b.x,b.z,1);G.foes.forEach(o=>{if(!o.dead&&o!=this&&Math.hypot(o.x-b.x,o.z-b.z)<11)o.sus(b.x,b.z,1)})}}
  let mvx=0,mvz=0,sp=0,face=null,aim=0;const w=W[this.gun];
  const follow=(speed)=>{const p=this.path;if(!p||this.pi>=p.length)return false;while(this.pi<p.length-1&&this.pi<p.length&&walkable(this.x,this.z,p[this.pi+1][0],p[this.pi+1][1])&&Math.hypot(p[this.pi+1][0]-this.x,p[this.pi+1][1]-this.z)<3.2)this.pi++;const q=p[this.pi],a=q[0]-this.x,b=q[1]-this.z,l=Math.hypot(a,b);if(l<.16){this.pi++;return this.pi<p.length}mvx=a/l;mvz=b/l;sp=speed;face=Math.atan2(a,b);return true};
  if(this.st=='idle'){this.wait-=dt;if(this.wait<=0){this.st='patrol';const q=Math.random()<.55?L.rooms[this.room]:L.rooms[Math.random()*L.rooms.length|0],p=L.free(q);if(!p||!this.go(p.x,p.z)||this.path.length>90){this.st='idle';this.wait=1}if(Math.random()<.25&&d<14)this.say('idle')}else if(Math.random()<dt*.35)this.lookY=this.yaw+Math.random()*3-1.5;if(this.lookY!==undefined)face=this.lookY}
  else if(this.st=='patrol'){this.lookY=undefined;if(!follow(1.15)){this.st='idle';this.wait=2+Math.random()*6}}
  else if(this.st=='sus'){aim=this.melee?.4:1;if(this.wait>0){this.wait-=dt;face=Math.atan2(this.tx-this.x,this.tz-this.z);if(this.wait<=0)this.go(this.tx,this.tz)}else if(!follow(this.runs?3:1.7)){this.look=(this.look||0)+dt;face=this.yaw+Math.sin(this.look*1.7)*.08+dt;if(this.fuse&&Math.hypot(this.fuse.x-this.x,this.fuse.z-this.z)<1.2){G.powerOff=Math.min(G.powerOff,.3);this.fuse=null}if(this.look>4){this.look=0;this.st='patrol';this.det=0;this.runs=0;this.say('calm');this.go(this.hx,this.hz)}}}
  else if(this.st=='search'){aim=1;this.searchT-=dt;if(!follow(2.1)){const q=L.rooms.filter(r=>Math.hypot((r.x0+r.x1)/2*CS-this.tx,(r.z0+r.z1)/2*CS-this.tz)<9),p=q.length&&L.free(q[Math.random()*q.length|0]);if(p)this.go(p.x,p.z)}if(this.searchT<0){this.st='patrol';this.det=0}}
  else if(this.st=='fight'){aim=1;this.strT-=dt;if(this.sees){this.lost=0;this.tx=P.x;this.tz=P.z;this.sight=(this.sight||0)+dt}else{this.lost+=dt;this.sight=0;if(this.lost>7&&!P.dead){this.st='search';this.searchT=16;this.say('lost')}}
   if(this.melee){this.rep-=dt;if(d<1.35&&this.sees){face=Math.atan2(dx,dz);if(this.swing<=0){this.swing=.95;this.hitDone=0;SND.swing(this.x,this.z)}}else{if(this.rep<=0||!this.path)this.go(this.tx,this.tz);this.rep-=0;follow(3.75)}
    if(this.swing>0){this.swing-=dt;this.sw=1-this.swing/.95;if(!this.hitDone&&this.sw>.48){this.hitDone=1;if(d<1.65&&ang<1&&!P.air)P.hurt(this.gun=='machete'?24:18,this)}}else this.sw=0}
   else{if(this.rl>0){this.rl-=dt;if(this.rl<=0)this.ammo=w.mag}
    const good=this.sees&&d<(w.pel?6:15);if(this.sees)face=Math.atan2(dx,dz);
    if(good){if(this.strT<=0){this.strT=.8+Math.random()*1.6;const k=Math.random();this.strafe=k<.35?1:k<.7?-1:0;this.crouch=this.strafe==0&&Math.random()<.5?1:0}
      if(this.strafe){const s=this.strafe,a=dz/d*s,b=-dx/d*s;if(walkable(this.x,this.z,this.x+a*.5,this.z+b*.5)){mvx=a;mvz=b;sp=this.burst>0?.9:1.9}else this.strafe=-s}if(d<3&&!w.pel&&walkable(this.x,this.z,this.x-dx/d*.5,this.z-dz/d*.5)){mvx-=dx/d;mvz-=dz/d;sp=1.8}}
    else{this.crouch=0;this.rep-=dt;if(this.rep<=0||!this.path)this.go(this.tx,this.tz);const f=face;follow(this.sees?2.4:3.1);if(f!==null)face=f}
    this.fire-=dt;if(this.sees&&this.sight>.25&&this.rl<=0&&ang<.35){
     if(this.boss&&this.fire<=0&&d>4&&Math.random()<.22){this.say('nade',1);const v=v3(dx/d,.16,dz/d).normalize().multiplyScalar(17);G.nades.push(mkNade(this.x+dx/d*.6,1.35,this.z+dz/d*.6,v,this));SND.o({f:170,f2:70,d:.18,v:.8,x:this.x,z:this.z});this.fire=2.4;this.burst=0}
     else if(this.fire<=0){if(this.burst<=0)this.burst=w.auto?3+Math.random()*5|0:w.pel?1:2+Math.random()*3|0;this.shoot(w,d);this.burst--;this.ammo--;this.fire=this.burst>0?60/w.rpm*(w.auto?1.05:1.5):.55+Math.random()*1.1+G.foes.filter(f=>f.st=='fight'&&!f.dead).length*.12;if(this.ammo<=0){this.rl=2.2;this.burst=0;if(Math.random()<.5)this.say('reload',1)}}}}}
  // doors in the way swing open
  if(sp>0){for(const o of L.doors)if(!o.want&&Math.abs(o.x-this.x)<.95&&Math.abs(o.z-this.z)<.95){o.want=1;o.side=o.v?Math.sign(o.z-this.z)||1:Math.sign(o.x-this.x)||1;SND.door(o.x,o.z)}
   for(const o of G.foes)if(o!==this&&!o.dead){const a=this.x-o.x,b=this.z-o.z,q=Math.hypot(a,b);if(q<.65&&q>.01){mvx+=a/q*.8;mvz+=b/q*.8}}}
  if(face!==null)this.yaw+=cl(wrap(face-this.yaw),-1,1)*Math.min(1,dt*(this.st=='fight'?11:5));
  const l=Math.hypot(mvx,mvz)||1;mvx*=sp/l;mvz*=sp/l;const ox=this.x,oz=this.z;collide(this,this.x+mvx*dt,this.z+mvz*dt,.24);
  if(sp>0){if(Math.hypot(this.x-ox,this.z-oz)<sp*dt*.25){this.stuck=(this.stuck||0)+dt;if(this.stuck>.7){this.stuck=0;this.path=null;if(this.st=='patrol')this.st='idle',this.wait=.5}}else this.stuck=0;
   this.stepT=(this.stepT||0)-dt*sp;if(this.stepT<0){this.stepT=.85;SND.step_(this.x,this.z,sp>2?.3:.16);if(d<7)this.heard=1.2}}
  const s=Math.sin(this.yaw),c=Math.cos(this.yaw);this.vf=mvx*s+mvz*c;this.vs=mvx*c-mvz*s;
  if(this.st=='fight'&&this.sees)this.dir.set(dx,(P.low?.4:P.crouch?.75:1.2)-1.35,dz).normalize();else this.dir.set(s,-.05,c);
  this.rig.root.position.set(this.x,0,this.z);this.rig.root.rotation.y=this.yaw;this.rig.pose(dt,{vf:this.vf,vs:this.vs,crouch:this.crouch,aiming:aim>.3,dir:this.dir,swing:this.sw,kick:this.kick,reload:this.rl>0?this.rl/2.2:0})}
 shoot(w,d){this.kick=1;const m=muzzle(this.rig,w,this.att);const e=(P.air?.085:.032)+(P.crouch?.012:0)+.05*Math.max(0,1-this.sight)+(this.boss?0:.012)+(P.spd>3?.02:0);const n=w.pel?5:1;for(let i=0;i<n;i++){const v=v3(P.x-this.x,(P.low?.35:P.crouch?.7:1.15)-1.3,P.z-this.z).normalize();const k=e+(w.pel?.05:0);v.x+=(Math.random()-.5)*k*2;v.y+=(Math.random()-.5)*k*2;v.z+=(Math.random()-.5)*k*2;v.normalize();mkBullet(this.x+v.x*.3,this.crouch?.95:1.33,this.z+v.z*.3,v,w.pel?6:Math.min(12,w.dmg*.28),this,m,48)}
  muzzleFx(m,0);SND.shot(w,0,this.x,this.z);noise(this.x,this.z,16,'gun',this);this.heard=2}
 sus(x,z,run){if(this.dead||this.st=='fight')return;if(this.st!='sus')this.say('sus');this.st='sus';this.tx=x;this.tz=z;this.wait=run?.15:.7;this.runs=run;this.look=0;this.path=null}
 alert(x,z,shout){if(this.dead)return;this.tx=x;this.tz=z;this.lost=0;if(this.st!='fight'){this.st='fight';this.path=null;this.fire=.45+Math.random()*.5;this.det=1;if(shout){this.say('fight',1);G.foes.forEach(o=>{if(o!==this&&!o.dead&&o.st!='fight'&&Math.hypot(o.x-this.x,o.z-this.z)<(los(this.x,1.6,this.z,o.x,1.6,o.z)?14:6))setTimeout(()=>o.alert(x,z,0),250+Math.random()*500)})}}}
 hurt(dmg,dx,dz,o={}){if(this.dead)return;this.hp-=dmg;this.rig.flinch=1;if(!this.boss&&dmg>40)this.stun=Math.max(this.stun,.22);if(this.hp<=0)this.die(dx,dz,o);else{this.st=='fight'||this.alert(P.x,P.z,0);this.det=1}}
 die(dx,dz,o={}){this.dead=.01;this.vx=dx;this.vz=dz;this.rig.ragStart(dx,dz,o.head);SND.hit(this.x,this.z);setTimeout(()=>{if(this.rig.rag)pool(this.rig.rag.p[1].x,this.rig.rag.p[1].z)},900);if(this.gun&&(!this.melee||this.gun!='hammer'))addItem(this.gun,this.x+dx*.4+.2,this.z+dz*.4,{att:this.att,drop:1});if(Math.random()<.22)addItem('pills',this.x-.3,this.z+.1);if(this.boss){addItem('40MM',this.x-.4,this.z-.2)}
  G.kills++;P.adr=cl(P.adr+(o.head?.3:.16));if(o.head)G.heads++;const left=G.foes.filter(f=>!f.dead&&f.st=='fight').length;
  if(P.last>0){P.lastWin()}else if(o.gun&&left==0&&!P.air&&this.wasFight()&&Math.hypot(P.x-this.x,P.z-this.z)>3)startKillcam(this,dx,dz)}
 wasFight(){return this.st=='fight'}}
