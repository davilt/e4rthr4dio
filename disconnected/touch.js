// ================= thumbs. a stick under the left one wherever it lands, fire in the crook of the right one and everything else on two arcs around it
const TOUCH={b:{},ls:null,lk:null,
 // name, label, distance along the arc in degrees, which arc (0 = the corner itself), radius
 R:[['fire','FIRE',0,0,43],['aim','AIM',184,1,31],['dive','DIVE',137,1,31],['exec','KICK',90,1,31],['reload','LOAD',182,2,26],['crouch','SNEAK',151,2,26],['slow','SLOW',121,2,26],['gun','GUN',92,2,26]],
 // only on the screen while there is something to use them on
 I:[['heal','PILLS'],['frag','BOMB'],['bottle','BOTTLE'],['gl','40MM'],['torch','LIGHT'],['throw','THROW']],
 mk(a,t,r,red){const b=document.createElement('button');b.type='button';b.className='tk tk-'+a;b.setAttribute('aria-label',t);b.style.setProperty('--r',r);const c=document.createElement('canvas');b.append(c);b._t='';this.lab(b,t,red?'red':'black');$('tb').append(b);this.b[a]=b;let id=null,x=0,y=0;
  const down=e=>{e.preventDefault();e.stopPropagation();const q=e.changedTouches[0];if(id!==null)return;id=q.identifier;x=q.clientX;y=q.clientY;b.classList.add('dn');if(a=='fire')G.in.fire=1;else if(a=='aim')G.in.aim=G.in.aim?0:1;else if(a=='gun'){let s=P.slot;for(let i=0;i<4;i++){s=(s+1)%4;if(P.guns[s])break}press('s'+s)}else press(a)},
   move=e=>{e.preventDefault();for(const q of e.changedTouches)if(q.identifier===id){look((q.clientX-x)*2.4,(q.clientY-y)*2.4);x=q.clientX;y=q.clientY}},
   up=e=>{e.preventDefault();for(const q of e.changedTouches)if(q.identifier===id){id=null;b.classList.remove('dn');if(a=='fire')G.in.fire=0;else if(a!='aim'&&a!='gun')release(a)}};
  this.rel.push(()=>{id=null;b.classList.remove('dn')});b.addEventListener('touchstart',down,{passive:false});b.addEventListener('touchmove',move,{passive:false});b.addEventListener('touchend',up,{passive:false});b.addEventListener('touchcancel',up,{passive:false});b.addEventListener('contextmenu',e=>e.preventDefault());return b},
 lab(b,t,c='black',n=''){const q=t+c+n+this.k;if(b._t==q)return;b._t=q;const r=+b.style.getPropertyValue('--r'),v=b.firstChild;tape(v,t,r>40?19:r>29?15:13,c);v.style.transform='';const w=parseFloat(v.style.width)||v.width/2,m=r*(this.k||1)*(r<29?2.02:1.75);v.style.transform=w>m?`scale(${(m/w).toFixed(3)})`:'';if(n==='')delete b.dataset.n;else b.dataset.n=n;b.setAttribute('aria-label',t+(n===''?'':' '+n))},
 rel:[],
 // a controller in the hands clears the thumbs off the screen; a finger on the glass, or pulling the controller out, brings them back
 pad(v,id){if(v&&id!==undefined)this.ps=/054c|dualshock|dualsense|playstation/i.test(id);if(!!G.pad==!!v)return;G.pad=v;if(G.touch){G.in.fire=G.in.aim=0;this.clear();document.body.classList.toggle('touch',!v);if(!v)this.lay()}},
 // what a button is called on the thing he is holding
 key(k){const p=this.ps;return{use:p?'TRIANGLE':'Y',exec:p?'R1':'RB',dive:p?'CROSS':'A',fire:p?'R2':'RT',heal:'UP',frag:'LEFT',gun:'RIGHT'}[k]||''},
 init(c){const on=()=>{this.pad(0);if(G.touch)return;G.touch=1;document.body.classList.add('touch');this.lay()};addEventListener('touchstart',on,{passive:true,capture:true});for(const n of['keydown','mousedown'])addEventListener(n,()=>this.pad(0),true);addEventListener('gamepaddisconnected',()=>this.pad(0));if(matchMedia('(hover:none) and (pointer:coarse)').matches)on();
  for(const[a,t,,,r]of this.R)this.mk(a,t,r,a=='fire');for(const[a,t]of this.I)this.mk(a,t,25);this.mk('use','USE',34);this.mk('pause','MENU',24);this.mk('inv','BAG',24);
  const s=this.s=document.createElement('div');s.id='stk';s.append(document.createElement('i'));$('tb').append(s);
  c.addEventListener('touchstart',e=>{e.preventDefault();if(G.state!='play')return;for(const t of e.changedTouches){if(t.clientX<innerWidth*.45&&!this.ls){const m=this.sr+8;this.ls={id:t.identifier,x:Math.max(m,t.clientX),y:Math.min(innerHeight-m,t.clientY)};this.move(t)}else if(!this.lk)this.lk={id:t.identifier,x:t.clientX,y:t.clientY}}},{passive:false});
  c.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches){if(this.ls&&t.identifier==this.ls.id)this.move(t);else if(this.lk&&t.identifier==this.lk.id){look((t.clientX-this.lk.x)*2.6,(t.clientY-this.lk.y)*2.6);this.lk.x=t.clientX;this.lk.y=t.clientY}}},{passive:false});
  const end=e=>{for(const t of e.changedTouches){if(this.ls&&t.identifier==this.ls.id)this.drop();if(this.lk&&t.identifier==this.lk.id)this.lk=null}};c.addEventListener('touchend',end);c.addEventListener('touchcancel',end);
  addEventListener('resize',()=>this.lay());this.lay()},
 // past the rim of the ring he runs, and the ring comes along so the thumb never runs out of room
 move(t){const o=this.ls,R=this.sr;let x=t.clientX-o.x,y=t.clientY-o.y,l=Math.hypot(x,y);const run=l>R*1.12;if(l>R*1.5){const k=1-R*1.5/l;o.x+=x*k;o.y+=y*k;x-=x*k;y-=y*k;l=R*1.5}const k=l>R?R/l:1,q=l/R<.14?0:1;G.tm=[x*k/R*q,-y*k/R*q];G.in.run=run?1:0;const s=this.s;s.style.left=o.x+'px';s.style.top=o.y+'px';s.firstChild.style.transform=`translate(${x*k}px,${y*k}px)`;s.classList.add('on');s.classList.toggle('run',run)},
 drop(){this.ls=null;G.tm=null;G.in.run=0;this.s.classList.remove('on','run');this.s.firstChild.style.transform='';this.s.style.left=this.hx+'px';this.s.style.top=this.hy+'px'},
 clear(){this.lk=null;if(this.s)this.drop();for(const f of this.rel)f()},
 // sized off the short side of the screen, clear of notches and of each other
 lay(){if(!this.s)return;const W=innerWidth,H=innerHeight,cs=getComputedStyle(document.documentElement),sf=n=>parseFloat(cs.getPropertyValue(n))||0,nar=W<560,k=this.k=Math.max(.8,Math.min(1.2,nar?W/440:H/390)),sr=sf('--sr'),sb=sf('--sb'),sl=sf('--sl'),A=[0,100,182];
  this.sr=52*k;const put=(b,x,y)=>{b.style.right=x+'px';b.style.bottom=y+'px'};document.body.style.setProperty('--k',k);
  for(const[a,,d,n,r]of this.R){let g=d*Math.PI/180,R=A[n]*k,x=62*k+sr-Math.cos(g)*R,y=60*k+sb+Math.sin(g)*R;if(!n){x=62*k+sr;y=60*k+sb}if(nar&&a=='reload'){x=62*k+sr;y=(60+182+66)*k+sb}put(this.b[a],x,y)}
  put(this.b.use,(nar?150:330)*k+sr,(nar?330:150)*k+sb);
  this.hx=(nar?72:88)*k+sl;this.hy=H-(nar?76:86)*k-sb;if(!this.ls){this.s.style.left=this.hx+'px';this.s.style.top=this.hy+'px'}this.ix=34*k+sl;this.iy=(nar?178:190)*k+sb},
 // once a frame: what can be pressed, what is held, how many are left
 step(){if(!G.touch||G.pad||!this.s||!P||!P.gun)return;const g=P.gun,k=this.k,b=this.b,on=(a,v)=>b[a].classList.toggle('on',!!v),lab=(a,t,c)=>this.lab(b[a],t,c);
  on('aim',G.in.aim);on('crouch',P.crouch);on('slow',G.slow);lab('fire',P.w.cal?'FIRE':'HIT','red');lab('exec',G.prey?'KILL':G.fin?'FINISH':'KICK',G.prey||G.fin?'red':'black');on('exec',G.prey||G.fin);
  b.reload.classList.toggle('off',!P.w.cal);b.aim.classList.toggle('off',!P.w.cal&&P.w.key=='fists'&&0);on('reload',P.w.cal&&!g.ammo&&P.am[P.w.cal]>0);
  const u=G.use&&!G.use.no;b.use.style.display=u&&!P.exec?'':'none';if(u)lab('use',{door:'DOOR',router:'RESET',nade:'THROW',fuse:HEART.on?'SHOCK':'POWER'}[G.use.t]||'TAKE','yellow');
  const S={heal:P.pills>0&&[HEART.on?'SHOT':'PILLS',P.pills],frag:(P.frags>0||P.ck)&&['BOMB',P.frags],bottle:P.bottles>0&&['BOTTLE',P.bottles],gl:g.att.gl&&['40MM',P.am['40MM']],torch:P.guns.some(q=>q&&q.att.light)&&['LIGHT',''],throw:g.k!='fists'&&['THROW','']};let n=0;const per=innerWidth<560?3:Math.max(3,Math.floor((innerWidth*.45-this.ix)/(59*k)));
  for(const[a]of this.I){const v=S[a];b[a].style.display=v?'':'none';if(!v)continue;this.lab(b[a],v[0],a=='heal'&&(HEART.on?HEART.bpm<HEART.LOW:P.hp<40)?'red':'black',v[1]);b[a].style.right='auto';b[a].style.left=this.ix+(n%per)*59*k-24*k+'px';b[a].style.bottom=this.iy+(n/per|0)*59*k+'px';n++}on('torch',P.flashOn);on('frag',P.ck)}};
