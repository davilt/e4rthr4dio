// ---- the way out of his own room. the door is nailed shut, there is a shotgun, and there is a lit window with a man behind it
const SCENE={
 // the last flat before the stairs. it is cut in two: the near half opens off the floor, the far half is the only way through to the stairwell, and there is glass between them
 plans(l,q,e,ops){const out=[];for(const v of[0,1]){const H=v?q.h:q.w,A=v?q.w:q.h;if(H<18||A<8)continue;const da=Math.min(10,H-11),X0=q.x0,X1=q.x1,Z0=q.z0,Z1=q.z1;for(const f of[0,1]){const m=(A>>1),cell=(u,a)=>{const s=f?(v?Z1:X1)-u:(v?Z0:X0)+u,t=(v?X0:Z0)+a;return v?ix(t,s):ix(s,t)};
   // which end does each opening give on to
   const U=new Map();for(let u=-1;u<=H;u++)for(let a=-1;a<=A;a++)if(u<0||a<0||u==H||a==A)U.set(cell(u,a),u);
   let way=0;const shut=[];for(const o of ops){const inE=o.a==e.id||o.b==e.id,inQ=o.a==q.id||o.b==q.id;if(inE)shut.push(o);else if(inQ){if(o.cells.every(c=>U.get(c)<da-1))way++;else shut.push(o)}}if(!way)continue;
   // a new door from the far half to the stairs
   const D=[];for(const[a,o]of[[-1,-2],[A,A+1]])for(let u=da+2;u<H-2;u++)if([u,u+1].every(k=>l.rid[cell(k,o)]==e.id))D.push({cs:[cell(u,a),cell(u+1,a)],k:Math.abs(u-da-8)});for(let a=1;a<A-2;a++)if([a,a+1].every(k=>{const c=cell(H+1,k);return c>=0&&c<GW*GH&&l.rid[c]==e.id}))D.push({cs:[cell(H,a),cell(H,a+1)],k:Math.abs(a-m)*.5});if(!D.length)continue;D.sort((a,b)=>a.k-b.k);
   // the gun lies in whichever corner nobody has to walk through
   const st=[0,A-2].find(a=>![0,1].some(k=>l.clear[cell(da-1,a+k)]||l.clear[cell(da-2,a+k)]));if(st===undefined)continue;
   out.push({q,e,v,f,da,m,A,H,cell,shut,door:D[0].cs,sa:st})}}return out},
 // try it on; put everything back if somebody ends up walled in
 fit(l,ops,need,flats,big,room,okAll,r){const C=[];for(const e of big)for(const q of flats)if(q!==e&&(q.w>=18||q.h>=18))for(const p of this.plans(l,q,e,ops))C.push(p);C.sort(()=>r()-.5);
  for(const p of C.slice(0,24)){const K=['mv','vh','rid','top','clear','win'],sv=K.map(k=>l[k].slice()),o={x0:p.q.x0,x1:p.q.x1,z0:p.q.z0,z1:p.q.z1,w:p.q.w,h:p.q.h},ds=l.doors,dc=l.decor,ws=l.windows,nd=need.slice(),n=l.rooms.length;
   for(const s of p.shut){for(const c of s.cells){l.mv[c]=1;l.vh[c]=9;l.top[c]=0;l.rid[c]=-1}const i=need.indexOf(s.need);if(i>=0)need.splice(i,1)}const G_=new Set(p.shut.map(s=>s.d));l.doors=l.doors.filter(d=>!G_.has(d));l.decor=l.decor.filter(d=>!G_.has(d));
   const[c0,c1]=p.door,x=c0%GW,z=c0/GW|0,v=Math.abs(c1-c0)==1?1:0,a=Math.min(c0,c1),ax=a%GW,az=a/GW|0;for(const c of p.door){l.mv[c]=0;l.vh[c]=0;l.top[c]=2.1;l.rid[c]=p.q.id;for(let k=-3;k<=3;k++)for(let q=-1;q<=1;q++){const m=v?ix(c%GW+q,az+k):ix(ax+k,(c/GW|0)+q);if(m>=0&&m<GW*GH)l.clear[m]=1}}
   l.doors.push({x:v?(ax+1)*CS:(ax+.5)*CS,z:v?(az+.5)*CS:(az+1)*CS,v,cells:[a,Math.max(c0,c1)],open:0,want:0,iron:0,tag:0});const nn=v?[ax+1,az]:[ax,az+1];need.push(nn);
   p.far=this.carve(l,p,room);need.push(p.far);if(need.length>2&&okAll())return p;
   K.forEach((k,i)=>l[k].set(sv[i]));Object.assign(p.q,o);l.doors=ds;l.decor=dc;l.windows=ws;need.length=0;need.push(...nd);l.rooms.length=n;l.scene=null}return null},
 // world position from cells along and cells across
 at(p,u,a){const q=p.q0,s=p.f?(p.v?q.z1+1:q.x1+1)-u:(p.v?q.z0:q.x0)+u,t=(p.v?q.x0:q.z0)+a;return p.v?[t*CS,s*CS]:[s*CS,t*CS]},
 carve(l,p,room){const{q,v,f,da,m,A,H,cell}=p;p.q0={x0:q.x0,x1:q.x1,z0:q.z0,z1:q.z1};
  for(let a=0;a<A;a++){const c=cell(da,a);l.rid[c]=-1;l.mv[c]=1;l.vh[c]=9;l.top[c]=0}
  const o=p.q0;let R;if(v){R=f?[o.x0,o.z1-da+1,o.x1,o.z1]:[o.x0,o.z0,o.x1,o.z0+da-1];f?q.z1=o.z1-da-1:q.z0=o.z0+da+1}else{R=f?[o.x1-da+1,o.z0,o.x1,o.z1]:[o.x0,o.z0,o.x0+da-1,o.z1];f?q.x1=o.x1-da-1:q.x0=o.x0+da+1}q.w=q.x1-q.x0+1;q.h=q.z1-q.z0+1;
  const A_=l.rooms[room(...R,'cell',q.unit)];A_.wall='plaster';
  // no other window looks into the far half, or on to the stairs
  {const near=c=>[c-1,c+1,c-GW,c+GW].some(k=>l.rid[k]==q.id||l.rid[k]==p.e.id),keep=l.windows.filter(w=>!w.cells.some(near));l.win.fill(-1);l.windows=keep;keep.forEach((w,i)=>w.cells.forEach(c=>l.win[c]=i))}
  const wp=this.at(p,da+.5,m),w={v:v?1:0,x:wp[0],z:wp[1],n:4,cells:[],ok:1,tint:2,clean:1};for(let a=m-2;a<m+2;a++)w.cells.push(cell(da,a));w.cells.forEach(c=>{l.win[c]=l.windows.length;l.mv[c]=0});l.windows.push(w);p.wi=l.windows.length-1;
  // the run-up, the landing, the table, and where he stands
  for(let u=Math.max(0,da-6);u<H;u++)for(let a=m-2;a<m+2;a++)l.clear[cell(u,a)]=1;for(let u=da+1;u<da+10;u++)for(let a=m-3;a<m+4;a++)if(a<A)l.clear[cell(u,a)]=1;
  p.tab=[];for(let u=da+3;u<da+7;u++)for(let a=m-1;a<m+1;a++){const c=cell(u,a);l.mv[c]=1;p.tab.push(c)}
  p.stand=[];for(let a=m-1;a<m+1;a++)p.stand.push(cell(da-1,a));
  p.room=A_;p.w=w;const d=this.at(p,1,0),e=this.at(p,0,0),b=this.at(p,0,1);p.dx=(d[0]-e[0])/CS;p.dz=(d[1]-e[1])/CS;p.sx=(b[0]-e[0])/CS;p.sz=(b[1]-e[1])/CS;p.yaw=Math.atan2(p.dx,p.dz);
  p.rt=p.sz*p.dx-p.sx*p.dz>0?1:-1;p.foe=this.at(p,da+9,m+2*p.rt);l.scene=p;const s=this.at(p,da+9,m-p.rt);return[Math.round(s[0]/CS),Math.round(s[1]/CS)]},
 dress(l,p,B,r,h){const{light,CH,splot,PR,PU_}=h,at=(u,a)=>this.at(p,u,a),turn=(p.v?1:0),J=a=>(r()-.5)*a,{da,m,A}=p;
  for(const c of p.tab){l.vh[c]=.8;l.open[c]=1}for(const c of p.stand){l.vh[c]=.46;l.open[c]=1}
  // the table is end on to the window, so whoever comes through goes down the length of it
  const t=at(da+5,m);B.tf(t[0],t[1],turn);B.mesh('painted_wooden_table',0,0,0,0);B.T=null;
  const it=[],put=(k,u,a,hh,rad,o)=>{const q=at(da+5+u/CS,m+a/CS);it.push({k,x:q[0],y:.8,z:q[1],h:hh,rad,rot:r()*6.28,...o})};
  put('boombox',.62,.16,.4061,.36,{rot:p.yaw+Math.PI+.3});put('brass_pot_01',-.05,.02,.2905,.15);
  for(const[u,a]of[[-.82,-.22],[-.7,.27],[-.42,-.3],[-.33,.3],[.18,-.3],[.3,.31],[.42,-.12],[.8,-.3]])put('bottle',u+J(.05),a+J(.05),.27,.036,{v:r()*8|0});
  for(const[u,a]of[[-.6,.02],[-.42,.12],[.12,.26],[.5,-.3],[-.1,-.32]])put('bowl',u+J(.04),a+J(.04),.06,.075,{v:r()*3|0});l.sets.push({y:.8,it});
  for(const[u,a,o]of[[-.55,.78,0],[.35,.8,0],[-.2,-.8,1],[.62,-.78,1]]){const q=at(da+5+u/CS,m+a/CS);l.dyn.push({k:o?'folding_wooden_stool':'painted_wooden_chair_01',x:q[0],z:q[1],rot:Math.atan2(-Math.sign(a)*p.sx,-Math.sign(a)*p.sz)+J(.5)})}
  // his light is on. the light on this side is one small bulb over the gun
  const bulb=(q,y,c,I,R)=>{const i=light(q[0],y,q[1],c,I,R,'steady',{type:'bulb'});B.tube([[q[0],CH,q[1]],[q[0],y+.12,q[1]]],.01,[.06,.06,.06]);B.cyl('metal',q[0],y+.05,q[1],.03,.08,[.3,.3,.28],{n:8});B.cyl('plain',q[0],y-.03,q[1],.05,.09,[1,1,1],{em:4,ei:i,n:7,r2:.03});return i};
  bulb(at(da+8,m-.5),CH-.7,'#ffc06a',2.5,9);bulb(at(da-1.7,m+1.4*p.rt),CH-.62,'#ffb060',1.5,5.5);
  {const q=at(da*.3,p.sa?1.6:A-1.6);light(q[0],1.9,q[1],'#a8c4cc',.9,5.5,'steady',{mains:0,type:'sky'})}
  // what the gun is lying on: a bench pushed up under the sill, so taking it leaves him looking through the glass
  const bx=(mat,u,a,y,lu,hh,la,c)=>{const q=at(u,a);p.v?B.box(mat,q[0],y,q[1],la,hh,lu,c):B.box(mat,q[0],y,q[1],lu,hh,la,c)};
  bx('wood',da-.42,m,.41,.36,.05,1.16,[.72,.56,.4]);for(const a of[m-1.02,m+1.02]){bx('wood',da-.42,a,0,.3,.41,.045,[.5,.38,.28]);}bx('wood',da-.42,m,.16,.06,.05,1.0,[.5,.38,.28]);
  p.gun=at(da-.45,m);p.box=at(da-2.6,m-2.6*p.rt);
  // there was a door beside the window once. it has been boarded over, which is why it is the window
  if(A>=9){const da_=p.sa?1.15:A-1.15,D=(mat,a,y,la,hh,c,o,z=0)=>{const q=at(da-z/CS-o/CS/2,da_+a/CS);p.v?B.box(mat,q[0],y,q[1],la,hh,o,c):B.box(mat,q[0],y,q[1],o,hh,la,c)};
   D('wood',0,0,.88,2.04,[.42,.3,.22],.04);D('wood',0,2.04,1.06,.09,[.36,.28,.2],.07);for(const s of[-1,1])D('wood',s*.485,0,.09,2.08,[.36,.28,.2],.07);
   for(const[y,z]of[[.42,.07],[.98,.085],[1.38,.07],[1.74,.085]])D('wood',J(.04),y+J(.06),1.02+J(.05),.18,[.78,.64,.46],.028,z)}
  PR.bed(p.room);PR.boxes(p.room);PR.trash(p.room);PR.drawer(p.room)},
 // ---- while it is being played
 st:0,reset(){this.st=0;this.air=0;this.f=null;this.t=0;this.mk&&(this.mk.style.display='none');const p=L.scene;if(!p)return;p.w=L.windows[p.wi];
  const f=this.f=G.foes.find(f=>f.scene);if(f){f.yaw=Math.atan2(-p.dx-p.sx*p.rt*.9,-p.dz-p.sz*p.rt*.9);f.y0=f.yaw}
  addItem('r870',p.gun[0],p.gun[1],{});const i=G.items[G.items.length-1];this.gun=i;i.x=p.gun[0];i.z=p.gun[1];i.mesh.position.set(i.x-p.sx*.32,.475,i.z-p.sz*.32);i.mesh.rotation.set(0,0,0);i.mesh.quaternion.setFromAxisAngle(UP,Math.atan2(p.sx,p.sz)+.06).multiply(new THREE.Quaternion().setFromAxisAngle(v3(0,0,1),1.5708));{i.mesh.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(i.mesh,true),dx=p.gun[0]-(b.min.x+b.max.x)/2,dz=p.gun[1]-(b.min.z+b.max.z)/2;i.mesh.position.x+=dx;i.mesh.position.z+=dz}
  addItem('12GA',p.box[0],p.box[1]);const b=G.items[G.items.length-1];b.x=p.box[0];b.z=p.box[1];b.mesh.position.set(b.x,0,b.z)},
 // cells past the glass: negative is still in his room
 past(x,z){const w=L.scene.w;return(x-w.x)*L.scene.dx+(z-w.z)*L.scene.dz},
 inside(){const p=L.scene,d=-this.past(P.x,P.z),a=Math.abs((P.x-p.w.x)*p.sx+(P.z-p.w.z)*p.sz);return d>-.3&&d<(p.da+.5)*CS&&a<p.A*CS/2+.6},
 step(dt){const p=L.scene;if(!p||this.st>=9)return;const f=this.f,d=this.past(P.x,P.z),live=f&&!f.dead;
  if(live&&p.w.ok&&this.st<3){f.st='idle';f.det=0;f.path=null;f.wait=9;f.lookY=f.y0+Math.sin(G.t*.3)*.12}
  if(this.st<3&&!p.w.ok){// the glass goes: he drops what he was doing and turns round, and that takes him a moment
   if(live&&!this.woke){this.woke=1;f.stag=Math.max(f.stag,.55);f.lookY=undefined;f.alert(P.x,P.z,1)}}
  if(d>.3&&d<(p.H-p.da)*CS&&Math.abs((P.x-p.w.x)*p.sx+(P.z-p.w.z)*p.sz)<p.A*CS/2+.3&&(this.st||P.air)&&this.st<3){this.st=3;this.t=0}
  if(this.st==3){this.t+=dt;if(!live||!P.air&&this.t>1.2)this.st=9}
  else if(!this.inside())this.st=0;else if(P.guns.some(g=>g&&g.k=='r870'))this.st=2;else this.st=1},
 // the instructions come up where every other prompt does, one at a time
 say(){const p=L.scene;if(!p||this.st>=9||!this.st||P.dead)return null;const T=G.touch,d=-this.past(P.x,P.z);
  if(this.st==3)return this.f&&!this.f.dead&&P.air?[G.pad?TOUCH.key('fire')+' - SHOOT HIM':T?'FIRE - SHOOT HIM':'LEFT MOUSE - SHOOT HIM','red']:null;
  if(P.air)return null;if(this.st==1)return['TAKE THE SHOTGUN','black'];
  if(!P.w.cal)return[G.pad?TOUCH.key('gun')+' - SHOTGUN':T?'GUN - SHOTGUN':'MOUSE WHEEL - SHOTGUN','black'];
  const w=p.w,a=Math.abs((P.x-w.x)*p.sx+(P.z-w.z)*p.sz),face=Math.sin(G.yaw)*p.dx+Math.cos(G.yaw)*p.dz;
  if(a>1.1||face<.8)return['OUT THROUGH THE WINDOW','black'];if(d>3.1)return['RUN AT THE WINDOW','black'];return[G.pad?TOUCH.key('dive')+' - JUMP THROUGH':T?'DIVE - JUMP THROUGH':'SPACE - JUMP THROUGH','yellow']},
 // four corners round the sash
 mark(){let e=this.mk;if(!e){e=this.mk=document.createElement('div');e.id='goal';$('hud').append(e)}const p=L.scene;if(!p||this.st!=2||P.air||P.dead){e.style.display='none';return}const w=p.w,W_=w.n*CS/2;let x0=9,x1=-9,y0=9,y1=-9;for(const s of[-1,1])for(const y of[.9,2.02]){const q=v3(w.x+p.sx*s*W_,y,w.z+p.sz*s*W_).project(CAM);if(q.z>1){e.style.display='none';return}x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);y0=Math.min(y0,q.y);y1=Math.max(y1,q.y)}
  e.style.display='block';e.style.left=(x0*.5+.5)*100+'%';e.style.width=(x1-x0)*50+'%';e.style.top=(-y1*.5+.5)*100+'%';e.style.height=(y1-y0)*50+'%';const s=this.say();e.style.color=s&&s[1]=='yellow'?'#e0b32a':'#e8e8e0';e.style.opacity=.72+.2*Math.sin(G.t*2.4)}};
