// ================= FLATLINE. something in his blood is stopping his heart. it only keeps going while he does
const HEART={on:0,bpm:130,time:0,deaths:0,stale:{},used:new Set(),buf:new Float32Array(150),ph:0,bi:0,msg:'',msgT:0,
 DIE:45,LOW:75,HOT:160,
 start(){this.on=1;this.time=0;this.deaths=0;this.best=store.get('flat')||null;G.score=0;const am={};for(const k in Player().am)am[k]=0;am['9MM']=51;startFloor(0,(Math.random()*1e6)|0,{guns:[{k:'hammer',att:{}},{k:'glock',att:{},ammo:17},null,null],am,stash:[],pills:2,bottles:1,frags:1,slot:1,adr:.5,hp:100})},
 // a new floor picks up near where the last one left off; the same floor again starts fresh
 floor(again){this.bpm=again?130:Math.max(118,Math.min(150,this.bpm));this.stale={};this.used=new Set();this.stop=0;this.sh=0;this.call=6;this.msgT=0;this.buf.fill(0);this.warn=0;this.grace=2.5},
 rows(fi){return fi?[]:[['FLATLINE',54,'red'],['KEEP YOUR HEART BEATING',24,'black'],['RUN - FIGHT - BREAK THINGS - GET SHOT AT',20,'black'],['FUSE BOXES GIVE YOU A SHOCK',20,'black']]},
 // the same trick twice is worth less the second time
 up(k,v,name){if(!this.on||G.state!='play'||P.dead)return;let s=this.stale[k]||0;const g=Math.max(1,Math.round(v/(1+s*.8)));if(k!='kill'&&k!='shock'&&k!='shot')this.stale[k]=Math.min(5,s+1);this.bpm=Math.min(200,this.bpm+g);if(name){this.msg=name+' +'+g;this.msgT=1.5;this.mc=g>=20?'red':'black'}},
 kill(o,f){if(!this.on)return;const c=Math.min(5,(G.cb&&G.cb.n||1)-1);this.up('kill',(o.head?20:13)+c*2+(f.boss?40:0),o.head?'HEADSHOT':o.how&&o.how!='BLAST'?o.how:'KILL');const w=P.w;if(w&&w.cal)P.am[w.cal]+=Math.max(1,Math.ceil(w.mag*.3))},
 shock(b){if(this.used.has(b)||this.sh)return SND.click(.4);this.used.add(b);reach('door',.7);this.sh=.3;this.sb=b},
 shot(){if(!this.on)return;this.up('shot',65,'ADRENALINE');P.sta=100},
 get hot(){return this.on?cl((this.bpm-140)/45):0},get cold(){return this.on&&G.state!='menu'?cl((88-this.bpm)/38):0},
 speed(){return this.on&&this.bpm>this.HOT?1+.16*cl((this.bpm-this.HOT)/25):1},
 clock(t){return(t/60|0)+':'+String(t%60|0).padStart(2,'0')},
 die(){if(!this.on||this.stop)return;this.stop=1;this.bpm=0;if(G.slow)G.slow=0;P.hx=P.hz=0;SND.o({t:'sine',f:880,d:2.6,v:.11});P.die()},
 win(st){this.on_=0;const t=this.time,b=this.best,nw=!b||t<b;if(nw)store.set('flat',t);G.state='load';this.show(0);setState('win');card([['STILL BEATING',64,'red'],['TIME '+this.clock(t),40,'black'],[nw?'BEST TIME':'BEST '+this.clock(b),24,nw?'blue':'black'],['DEATHS '+this.deaths,24,'black'],[st[2],24,'black']])},
 // one heartbeat, as the machine draws it
 wave(p){const b=(c,w,h)=>h*Math.exp(-(((p-c)/w)**2));return b(.14,.03,.12)+b(.235,.011,-.16)+b(.262,.013,1)+b(.292,.012,-.3)+b(.47,.05,.24)},
 step(rdt){if(!this.on)return;const dead=P.dead;if(!dead){this.time+=rdt;const s=this.stale;for(const k in s)s[k]=Math.max(0,s[k]-rdt*.2);this.grace-=rdt;
   if(this.sh&&(this.sh-=rdt)<=0){this.sh=0;const b=this.sb;sparks(b.x+b.nx*.15||b.x,1.3,b.z+b.nz*.15||b.z,46,5);sparks(P.x,P.y+1.2,P.z,14,3);flash(P.x,1.3,P.z,'#a8d8ff',3.4,6,.3);SND.spark(b.x,b.z);SND.spark(b.x,b.z);SND.hit();P.hp=Math.max(1,P.hp-14);P.dmgT=.5;P.rig.flinch=1.6;G.shake=.7;G.powerOff=3.5;noise(b.x,b.z,10,'noise');this.up('shock',70,'SHOCK')}
   // what it costs to stand about
   const held=G.kc||P.exec||P.air||P.last>0||STORY.on||this.grace>0;let d=5*(1+.06*G.fi);if(P.spd>4.4)d*=.5;else if(P.spd<.5&&!P.busy)d*=1.5;else if(P.crouch)d*=1.25;if(SND.heat>1)d*=.85;if(this.bpm>150)d*=1+(this.bpm-150)/24;if(!held)this.bpm-=d*rdt;
   if(this.bpm<this.LOW){if(!this.warn){this.warn=1;toast('KEEP MOVING','red')}}else if(this.bpm>95)this.warn=0;
   if(this.bpm<=this.DIE)this.die();
   // nobody is left in peace: whoever is nearest comes looking
   if((this.call-=rdt)<0){this.call=9;if(SND.heat<2){let b=null,bd=34;for(const f of G.foes){const q=Math.hypot(f.x-P.x,f.z-P.z);if(!f.dead&&!f.boss&&(f.st=='idle'||f.st=='patrol')&&q<bd){bd=q;b=f}}b&&b.sus(P.x,P.z,1)}}
   SND.heat=Math.max(SND.heat||0,this.bpm>120?2:1)}
  const r=this.bpm/60,p0=this.ph;this.ph=(this.ph+r*rdt)%1;const hot=this.hot,cold=this.cold;if(!dead&&this.ph<p0){this.bt=.18}
  if(this.bt>0&&(this.bt-=rdt*r)<=0&&!dead){const v=.16+.3*hot+.5*cold;SND.o({f:58,f2:36,d:.13,v});setTimeout(()=>SND.o({f:52,f2:34,d:.14,v:v*.7}),Math.min(190,110/r+60));G.fp=(G.fp||0)+.5+hot*1.1+cold*1.3}
  G.shake=Math.max(G.shake,hot*.05);
  // the trace
  this.sp=(this.sp||0)+rdt*75;while(this.sp>=1){this.sp--;this.buf[this.bi=(this.bi+1)%150]=dead||!this.bpm?0:this.wave((this.ph+1-this.sp/75*r%1)%1)+rs(.012)}this.msgT-=rdt;this.hud()},
 show(v){const e=$('ecg');if(e)e.style.display=v?'':'none'},
 hud(){let e=$('ecg');if(!e){e=document.createElement('div');e.id='ecg';e.append(this.cv=document.createElement('canvas'),this.tn=document.createElement('canvas'),this.tt=document.createElement('canvas'),this.tm=document.createElement('canvas'));this.cv.width=440;this.cv.height=112;this.cv.className='tr';this.tn.className='n';this.tt.className='t';this.tm.className='m';$('hud').append(e)}this.show(1);
  const c=this.cv.getContext('2d'),w=440,h=112,b=this.bpm,lo=b<this.LOW,col=lo?'#ff3a26':b>this.HOT?'#ffb02e':'#9dff6a';c.clearRect(0,0,w,h);c.fillStyle='rgba(6,10,6,.62)';c.fillRect(0,0,w,h);c.strokeStyle='rgba(160,200,150,.10)';c.lineWidth=1;c.beginPath();for(let x=.5;x<w;x+=22){c.moveTo(x,0);c.lineTo(x,h)}for(let y=.5;y<h;y+=22){c.moveTo(0,y);c.lineTo(w,y)}c.stroke();c.strokeStyle=col;c.lineWidth=3.4;c.lineJoin='round';c.beginPath();for(let i=0;i<150;i++){const v=this.buf[(this.bi+1+i)%150],x=i/149*(w-14),y=h*.66-v*h*.52;i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();c.fillStyle=col;c.beginPath();c.arc(w-14,h*.66-this.buf[this.bi]*h*.52,5,0,7);c.fill();
  // how much is left, along the bottom edge
  const f=cl((b-this.DIE)/(200-this.DIE));c.fillStyle='rgba(255,255,255,.13)';c.fillRect(0,h-7,w,7);c.fillStyle=col;c.fillRect(0,h-7,w*f,7);
  tape(this.tn,String(Math.round(b)),30,lo?'red':'black');tape(this.tt,this.clock(this.time),18);tape(this.tm,this.msgT>0?this.msg:'',18,this.mc)}};
