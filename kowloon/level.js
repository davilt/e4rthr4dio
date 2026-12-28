// Floor generator: grid of 0.5 m cells -> corridors -> apartments -> rooms, then baked vertex light
const CS=.5,GW=88,GH=72,NL=120;
const FLOORS=[
 {n:'7',name:'HOME',gang:'tiger',gname:'PAPER TIGERS',count:10,ch:2.8,fog:'#0b0c0a',warm:.75,kinds:['bed','bed','kitchen','bed','store'],guns:.3,loot:['glock','light','pills','9MM','bottle','bottle'],arm:['glock','glock'],pa:['ATTENTION ALL FLOORS.','THE TENANT IN 7-19 IS THREE MONTHS BEHIND.','STAIRS ARE SEALED. BRING ME WHAT HE OWES.']},
 {n:'6',name:'TENANTS',gang:'tiger',gname:'PAPER TIGERS',count:12,ch:2.7,fog:'#0a0c0b',warm:.6,kinds:['bed','kitchen','bed','shrine','gamble'],guns:.5,loot:['sup','m9','pills','9MM','9MM','bottle','ext'],arm:['glock','m9','uzi'],pa:['7-19 IS OUT OF HIS ROOM.','ONE YEAR FREE RENT TO WHOEVER STOPS HIM.']},
 {n:'5',name:'ROAST FLOOR',gang:'hood',gname:'RED LANTERNS',count:13,ch:2.8,fog:'#100a07',warm:.95,kinds:['meat','meat','kitchen','store','bed'],guns:.45,loot:['r870','machete','pills','12GA','9MM','dot','bottle'],arm:['m9','r870','uzi'],pa:['KITCHENS STAY OPEN DURING THE COLLECTION.','MIND THE GAS BOTTLES.']},
 {n:'4',name:'BLACKOUT',gang:'hood',gname:'RED LANTERNS',count:13,ch:2.7,fog:'#050607',warm:.5,dark:1,kinds:['store','bed','shrine','work','store'],guns:.5,loot:['mp5','light','grip','pills','9MM','9MM','bottle'],arm:['m9','mp5','r870'],pa:['POWER TO FOUR IS CUT.','HE CANNOT SEE YOU EITHER.']},
 {n:'3',name:'ARCADE',gang:'surg',gname:'THE CLINIC',count:15,ch:3.1,fog:'#0a0810',warm:.35,neon:1,kinds:['arcade','gamble','arcade','shrine','kitchen'],guns:.6,loot:['ak','m1911','sup','.45','7.62','pills','ext'],arm:['mp5','ak','uzi','m9'],pa:['THE CLINIC IS TAKING WALK-INS.','NO APPOINTMENT NEEDED, 7-19.']},
 {n:'2',name:'DENTISTS',gang:'surg',gname:'THE CLINIC',count:16,ch:2.8,fog:'#080d0d',warm:.12,kinds:['clinic','clinic','store','clinic','bed'],guns:.65,loot:['m4','python','light','grip','pills','5.56','.357','bottle'],arm:['mp5','ak','m9','r870'],pa:['TWO FLOORS LEFT AND STILL WALKING.','DOUBLE THE OFFER.']},
 {n:'1',name:'HOUSE GUARD',gang:'bala',gname:'HOUSE GUARD',count:16,ch:2.8,fog:'#0a0b0c',warm:.3,kinds:['work','store','gamble','work','bed'],guns:.9,loot:['gl','40MM','dot','pills','pills','5.56','7.62','9MM'],arm:['m4','ak','mp5','r870'],pa:['HOUSE GUARD TO THE STAIRS.','I WANT THE DEPOSIT BACK TOO.']},
 {n:'G',name:'GROUND',gang:'bala',gname:'UNCLE NINE',count:14,ch:3.4,fog:'#0b0709',warm:.6,neon:1,boss:1,kinds:['meat','shrine','gamble','work','store'],guns:1,loot:['40MM','pills','pills','5.56','7.62','12GA','9MM','.45'],arm:['m4','ak','r870','mp5'],pa:['YOU WERE BORN IN THIS BUILDING.','COME DOWN AND SETTLE UP.']}];
let L=null;
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const ix=(x,z)=>z*GW+x;
// ---- ray vs height grid. returns distance; normal in HN, cell in HC
const HN=[0,0,0];let HC=-1;
function ray(x,y,z,dx,dy,dz,max){
 let cx=Math.floor(x/CS),cz=Math.floor(z/CS);const sx=dx>0?1:-1,sz=dz>0?1:-1,ix_=dx?1/Math.abs(dx):1e9,iz_=dz?1/Math.abs(dz):1e9;
 let tx=(dx>0?(cx+1)*CS-x:x-cx*CS)*ix_,tz=(dz>0?(cz+1)*CS-z:z-cz*CS)*iz_,t=0;const vh=L.vh,ch=L.ch;HC=-1;
 let tl=max;HN[0]=HN[1]=HN[2]=0;if(dy<0&&L.stair[ix(cx,cz)]===0){const f=-y/dy;if(f<tl){tl=f;HN[1]=1}}else if(dy>0){const f=(ch-y)/dy;if(f<tl){tl=f;HN[1]=-1}}
 for(let i=0;i<220;i++){const c=cz*GW+cx,h=vh[c],te=Math.min(tx,tz);
  if(i&&h>0&&y+dy*t<h){if(t>=tl)return tl;HC=c;return t}
  if(h>0&&dy<0&&i){const e=(h-y)/dy;if(e<Math.min(te,tl)&&e>=t){HN[0]=HN[2]=0;HN[1]=1;HC=c;return e}}
  if(te>=tl)return tl;t=te;
  if(tx<tz){cx+=sx;tx+=CS*ix_;HN[0]=-sx;HN[1]=HN[2]=0}else{cz+=sz;tz+=CS*iz_;HN[2]=-sz;HN[0]=HN[1]=0}
  if(cx<0||cz<0||cx>=GW||cz>=GH)return t}
 return max}
function los(x,y,z,a,b,c){let dx=a-x,dy=b-y,dz=c-z;const d=Math.hypot(dx,dy,dz)||1e-6;return ray(x,y,z,dx/d,dy/d,dz/d,d)>=d-.02}
function floorY(x,z){const s=L.exit;if(!s||!L.stair[ix(Math.floor(x/CS),Math.floor(z/CS))])return 0;const d=(x-s.x)*s.dx+(z-s.z)*s.dz;return -Math.max(0,Math.min(2.2,d*.55))}
// ---- static geometry builder, one batch per material
const _V=new THREE.Vector3();
class Batch{constructor(){this.m={};this.T=null}
 mat(n){return this.m[n]||(this.m[n]={p:[],n:[],u:[],c:[],e:[],i:[]})}
 tf(x,z,r){this.T={x,z,c:Math.round(Math.cos(r*Math.PI/2)),s:Math.round(Math.sin(r*Math.PI/2))}}
 quad(mat,P4,N,U,col=[1,1,1],em=0,ei=-1,shade){const m=this.mat(mat),b=m.p.length/3,T=this.T;
  for(let k=0;k<4;k++){let[x,y,z]=P4[k];if(T){const a=x*T.c+z*T.s,q=-x*T.s+z*T.c;x=a+T.x;z=q+T.z}m.p.push(x,y,z);let[a,ny,c]=N;if(T){const q=a*T.c+c*T.s;c=-a*T.s+c*T.c;a=q}m.n.push(a,ny,c);m.u.push(U[k][0],U[k][1]);const s=shade?shade[k]:1;m.c.push(col[0]*s,col[1]*s,col[2]*s);m.e.push(em,ei)}
  m.i.push(b,b+1,b+2,b,b+2,b+3)}
 // box: centre x,z; bottom y. uv: undefined = metres, or [u0,v0,u1,v1] on every side
 box(mat,x,y,z,w,h,d,col,o={}){const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2,t=y+h,k=o.s||1.4,em=o.em||0,ei=o.ei??-1;
  const uv=(p,q)=>o.uv?[[o.uv[0],o.uv[1]],[o.uv[2],o.uv[1]],[o.uv[2],o.uv[3]],[o.uv[0],o.uv[3]]]:[[x,y/k],[x+p/k,y/k],[x+p/k,y/k+q/k],[x,y/k+q/k]];
  const S=[.8,.8,1,1],Q=(P4,N,p,q,s)=>this.quad(mat,P4,N,uv(p,q),col,em,ei,s);
  Q([[a,y,e],[b,y,e],[b,t,e],[a,t,e]],[0,0,1],w,h,S);
  if(o.front)return;
  Q([[b,y,c],[a,y,c],[a,t,c],[b,t,c]],[0,0,-1],w,h,S);Q([[b,y,e],[b,y,c],[b,t,c],[b,t,e]],[1,0,0],d,h,S);Q([[a,y,c],[a,y,e],[a,t,e],[a,t,c]],[-1,0,0],d,h,S);
  Q([[a,t,e],[b,t,e],[b,t,c],[a,t,c]],[0,1,0],w,d);if(y>.3)Q([[a,y,c],[b,y,c],[b,y,e],[a,y,e]],[0,-1,0],w,d)}
 cyl(mat,x,y,z,r,h,col,o={}){const n=o.n||8,r2=o.r2??r;for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,s=Math.sin,c=Math.cos,m=(a+b)/2;this.quad(mat,[[x+s(a)*r,y,z+c(a)*r],[x+s(b)*r,y,z+c(b)*r],[x+s(b)*r2,y+h,z+c(b)*r2],[x+s(a)*r2,y+h,z+c(a)*r2]],[s(m),0,c(m)],[[i/n,0],[(i+1)/n,0],[(i+1)/n,h],[i/n,h]],col,o.em||0,o.ei??-1,[.8,.8,1,1]);
   if(!o.open)this.quad(mat,[[x,y+h,z],[x+s(a)*r2,y+h,z+c(a)*r2],[x+s(b)*r2,y+h,z+c(b)*r2],[x,y+h,z]],[0,1,0],[[0,0],[.2,0],[.2,.2],[0,.2]],col,o.em||0,o.ei??-1)}}
 // cable: thin 3-sided tube through points
 tube(pts,r,col){for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1,nx=-dz/l*r,nz=dx/l*r;const U=[[0,0],[.1,0],[.1,.1],[0,.1]];
   this.quad('plain',[[a[0]-nx,a[1]-r,a[2]-nz],[b[0]-nx,b[1]-r,b[2]-nz],[b[0],b[1]+r,b[2]],[a[0],a[1]+r,a[2]]],[-nx/r,.2,-nz/r],U,col);this.quad('plain',[[a[0]+nx,a[1]-r,a[2]+nz],[b[0]+nx,b[1]-r,b[2]+nz],[b[0],b[1]+r,b[2]],[a[0],a[1]+r,a[2]]],[nx/r,.2,nz/r],U,col);this.quad('plain',[[a[0]-nx,a[1]-r,a[2]-nz],[b[0]-nx,b[1]-r,b[2]-nz],[b[0]+nx,b[1]-r,b[2]+nz],[a[0]+nx,a[1]-r,a[2]+nz]],[0,-1,0],U,col)}}
}
const PU=(i)=>[(i%8)/8+.002,1-((i>>3)+1)/8+.002,(i%8+1)/8-.002,1-(i>>3)/8-.002];
const SU=(i)=>[(i%2)/2+.002,1-((i>>1)+1)/8+.002,(i%2+1)/2-.002,1-(i>>1)/8-.002];
const FU=(i)=>[(i%4)/4+.002,1-(7+(i>>2))/8+.002,(i%4+1)/4-.002,1-(6+(i>>2))/8-.002];
function genLevel(fi,seed){for(let k=0;k<40;k++){const l=tryLevel(fi,seed+k*977);if(l)return l}throw Error('no layout')}
function tryLevel(fi,seed){
 const F=FLOORS[fi],r=rng(seed),ri=(a,b)=>a+Math.floor(r()*(b-a+1)),pick=a=>a[Math.floor(r()*a.length)],N=GW*GH;
 const l=L={fi,F,seed,ch:F.ch,rid:new Int16Array(N).fill(-1),mv:new Uint8Array(N).fill(1),vh:new Float32Array(N).fill(9),top:new Float32Array(N),stair:new Uint8Array(N),ai:new Uint8Array(N),clear:new Uint8Array(N),win:new Int16Array(N).fill(-1),node:new Uint8Array(N),rooms:[],doors:[],windows:[],gates:[],lights:[],items:[],tanks:[],fuses:[],sparks:[],decor:[],exit:null};
 const B=l.B=new Batch(),CH=F.ch;
 const room=(x0,z0,x1,z1,kind,unit)=>{const id=l.rooms.length;l.rooms.push({id,x0,z0,x1,z1,kind,unit,w:x1-x0+1,h:z1-z0+1});for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const c=ix(x,z);l.rid[c]=id;l.mv[c]=0;l.vh[c]=0;l.top[c]=CH}return id};
 // blocks and corridors
 let unit=0;
 const units=(x0,z0,x1,z1,u)=>{const w=x1-x0+1,h=z1-z0+1;if(u<0&&w*h<330)u=unit++;
  if(w<=13&&h<=13&&w*h<150||w<15&&h<15&&w*h<200&&r()<.5||(w<15&&h<15)){if(u<0)u=unit++;return room(x0,z0,x1,z1,pick(F.kinds),u)}
  if(w>h){const m=ri(x0+7,x1-7);units(x0,z0,m-1,z1,u);units(m+1,z0,x1,z1,u)}else{const m=ri(z0+7,z1-7);units(x0,z0,x1,m-1,u);units(x0,m+1,x1,z1,u)}};
 const split=(x0,z0,x1,z1)=>{const w=x1-x0+1,h=z1-z0+1;if(w<=27&&h<=33&&!(w>22&&h>22))return units(x0,z0,x1,z1,-1);const cw=pick([4,4,5,5,6]);
  if(w>=h){const m=ri(Math.floor(x0+w*.36),Math.floor(x0+w*.6));room(m,z0,m+cw-1,z1,'hall',-1);split(x0,z0,m-2,z1);split(m+cw+1,z0,x1,z1)}
  else{const m=ri(Math.floor(z0+h*.36),Math.floor(z0+h*.6));room(x0,m,x1,m+cw-1,'hall',-1);split(x0,z0,x1,m-2);split(x0,m+cw+1,x1,z1)}};
 split(2,2,GW-3,GH-3);
 // shared walls
 const edges={};
 for(let z=1;z<GH-1;z++)for(let x=1;x<GW-1;x++){const c=ix(x,z);if(l.rid[c]>=0)continue;for(const v of[0,1]){const a=l.rid[v?c-GW:c-1],b=l.rid[v?c+GW:c+1];if(a>=0&&b>=0&&a!==b){const k=a+','+b+','+v;(edges[k]=edges[k]||{a,b,v,line:v?z:x,s:[]}).s.push(v?x:z)}}}
 const par=l.rooms.map((_,i)=>i),fd=i=>par[i]===i?i:par[i]=fd(par[i]);
 const E=Object.values(edges).filter(e=>e.s.length>=4),hall=i=>l.rooms[i].kind=='hall';
 for(const e of E){const h=hall(e.a)+hall(e.b);e.t=h==2?0:h==1?1:l.rooms[e.a].unit==l.rooms[e.b].unit?2:3;e.o=r()}
 E.sort((p,q)=>p.t-q.t||p.o-q.o);const need=[];
 const cellOf=(e,i)=>e.v?ix(i,e.line):ix(e.line,i);
 for(const e of E){const j=fd(e.a)!=fd(e.b),s=e.s;
  if(e.t==0){for(const i of s){const c=cellOf(e,i);l.mv[c]=0;l.vh[c]=0;l.top[c]=CH-.35;l.rid[c]=e.a}par[fd(e.a)]=fd(e.b);e.used=1;continue}
  if(!j&&r()>[0,.2,.2,.34][e.t])continue;
  const wd=e.t==3?3:2,p=s[0]+1+ri(0,Math.max(0,s.length-wd-2));if(p+wd-1>s[s.length-1])continue;par[fd(e.a)]=fd(e.b);e.used=1;e.p=p;
  const type=e.t==3?'hole':e.t==1||r()<.4?'door':r()<.5?'bead':'arch';
  for(let i=p;i<p+wd;i++){const c=cellOf(e,i);l.mv[c]=0;l.vh[c]=0;l.top[c]=e.t==3?1.95+r()*.3:2.1;l.rid[c]=e.a;for(let k=-3;k<=3;k++)for(let q=-(wd==3?1:1);q<=1;q++){const m=e.v?ix(i+q,e.line+k):ix(e.line+k,i+q);if(m>=0&&m<N)l.clear[m]=1}}
  const x=e.v?(p+wd/2)*CS:(e.line+.5)*CS,z=e.v?(e.line+.5)*CS:(p+wd/2)*CS;need.push(e.v?[p+1,e.line]:[e.line,p+1]);
  if(type=='door')l.doors.push({x,z,v:e.v,cells:[cellOf(e,p),cellOf(e,p+1)],open:0,want:0,iron:r()<.35});else l.decor.push({type,x,z,v:e.v,wd});
 }
 // frosted windows between flats and halls
 for(const e of E)if((e.t==1||e.t==3)&&r()<(e.t==1?.62:.2)&&e.s.length>=7){const n=pick([3,4,4,5]);for(let k=0;k<6;k++){const p=e.s[0]+ri(1,e.s.length-n-1);if(e.used&&p<=e.p+3&&p+n>=e.p-1)continue;const w={v:e.v,x:e.v?(p+n/2)*CS:(e.line+.5)*CS,z:e.v?(e.line+.5)*CS:(p+n/2)*CS,n,cells:[],ok:1};let bad=0;for(let i=p;i<p+n;i++){const c=cellOf(e,i);if(l.rid[c]>=0||e.s.indexOf(i)<0)bad=1;w.cells.push(c)}if(bad)break;for(const c of w.cells){l.win[c]=l.windows.length}l.windows.push(w);break}}
 // navigation: node = grid corner with four free cells
 const nodes=()=>{const n=l.node;for(let z=1;z<GH;z++)for(let x=1;x<GW;x++){const c=ix(x,z);n[c]=(l.mv[c]|l.mv[c-1]|l.mv[c-GW]|l.mv[c-GW-1]|l.ai[c]|l.ai[c-1]|l.ai[c-GW]|l.ai[c-GW-1])?0:1}};
 const Q=new Int32Array(N),D=l.D=new Int16Array(N);
 const flood=(s)=>{D.fill(-1);let h=0,t=0;Q[t++]=s;D[s]=0;while(h<t){const c=Q[h++];for(const d of[1,-1,GW,-GW])if(l.node[c+d]&&D[c+d]<0){D[c+d]=D[c]+1;Q[t++]=c+d}}return t};
 const okAll=()=>{nodes();const s=ix(need[0][0],need[0][1]);if(!l.node[s]&&!l.node[s+1]&&!l.node[s+GW])return false;flood(s);for(const[x,z]of need){const c=ix(x,z);if(!l.node[c]||D[c]<0)return false}return true};
 if(!need.length)return null;
 // some door lines sit on node rows; accept neighbours
 for(const q of need){nodes();if(!l.node[ix(q[0],q[1])]){if(l.node[ix(q[0]+1,q[1])])q[0]++;else if(l.node[ix(q[0],q[1]+1)])q[1]++;else return null}}
 if(!okAll())return null;
 // start: a flat. exit: far big room
 const mid=q=>[Math.floor((q.x0+q.x1+1)/2),Math.floor((q.z0+q.z1+1)/2)];
 const flats=l.rooms.filter(q=>q.kind!='hall'),big=flats.filter(q=>q.w>=9&&q.h>=12||q.w>=12&&q.h>=9);if(!big.length)return null;
 let best=null;for(const e of big){const m=mid(e);flood(ix(m[0],m[1]));for(const s of flats){const k=mid(s),d=D[ix(k[0],k[1])];if(!best||d>best.d)best={d,e,s}}}
 if(best.d<55)return null;const ex=best.e,st=best.s;ex.kind='stairs';st.kind='bed';
 // carve the stairwell
 {const opts=[];for(const vert of[0,1]){const len=8,wid=4;for(const side of[0,1])for(const flip of[0,1])opts.push([vert,side,flip,len,wid])}
  let done=0;for(const[vert,side,flip,len,wid]of opts.sort(()=>r()-.5)){const W=vert?ex.w:ex.h,H=vert?ex.h:ex.w;if(H<len+4||W<wid+4)continue;
   const a0=side?(vert?ex.x1-wid+1:ex.z1-wid+1):(vert?ex.x0:ex.z0),b0=flip?(vert?ex.z1:ex.x1):(vert?ex.z0:ex.x0);const sv=[l.mv.slice(),l.vh.slice(),l.stair.slice(),l.ai.slice()];let bad=0;const cells=[];
   for(let i=0;i<len;i++)for(let j=0;j<=wid;j++){const b=b0+(flip?-i:i),jj=side?wid-1-j:j,a=a0+jj,c=vert?ix(a,b):ix(b,a);if(l.clear[c]||l.rid[c]!=ex.id){bad=1;continue}if(j<wid){l.stair[c]=1;l.ai[c]=1;cells.push(c)}else{l.mv[c]=1;l.vh[c]=0;l.ai[c]=1}}
   if(!bad&&okAll()){const dir=flip?1:-1;const ent=b0+(flip?-(len-1):len-1),mida=(a0+wid/2)*CS,entry=(ent+(flip?0:1))*CS;l.exit={x:vert?mida:entry,z:vert?entry:mida,dx:vert?0:dir,dz:vert?dir:0,vert,len:len*CS,wid:wid*CS,rail:(side?a0-.5:a0+wid+.5)*CS,side};
     const nx=Math.round((l.exit.x-l.exit.dx*1)/CS),nz=Math.round((l.exit.z-l.exit.dz*1)/CS);if(l.node[ix(nx,nz)]){need.push([nx,nz]);done=1;for(let q=-3;q<=3;q++)for(let w=-3;w<=3;w++)l.clear[ix(nx+q,nz+w)]=1;break}}
   l.mv.set(sv[0]);l.vh.set(sv[1]);l.stair.set(sv[2]);l.ai.set(sv[3]);l.exit=null}
  if(!done)return null}
 const sm=mid(st);l.start={x:sm[0]*CS,z:sm[1]*CS};for(let q=-2;q<=1;q++)for(let w=-2;w<=1;w++)l.clear[ix(sm[0]+q,sm[1]+w)]=1;need.push(sm);
 // cage gates across halls force detours through apartments
 for(let k=0,g=0;k<40&&g<4;k++){const h=pick(l.rooms.filter(q=>q.kind=='hall')),v=h.w>h.h?0:1;const at=v?ri(h.z0+3,h.z1-3):ri(h.x0+3,h.x1-3);const cs=[];let bad=0;for(let i=v?h.x0:h.z0;i<=(v?h.x1:h.z1);i++){const c=v?ix(i,at):ix(at,i);if(l.clear[c]||l.mv[c])bad=1;cs.push(c)}if(bad)continue;cs.forEach(c=>{l.mv[c]=1});if(!okAll()){cs.forEach(c=>l.mv[c]=0);continue}g++;l.gates.push({v,x:v?(h.x0+h.x1+1)/2*CS:(at+.5)*CS,z:v?(at+.5)*CS:(h.z0+h.z1+1)/2*CS,w:cs.length*CS});cs.forEach(c=>l.clear[c]=1)}
 // ---- lights
 const light=(x,y,z,col,I,rad,mode,o={})=>{if(l.lights.length>=NL)return -1;l.lights.push({x,y,z,c:new THREE.Color(col),I,r:rad,mode,on:1,v:0,t:r()*9,mains:1,...o});return l.lights.length-1};
 const WARM=['#ffb45e','#ff9d42','#ffc77e'],COOL=['#cfe6c8','#b8dcd6','#d6e8e0'];
 const mode=()=>{const k=r();return k<.56?'steady':k<.84?'flicker':k<.94?'dying':'dead'};
 light(l.exit.x+l.exit.dx*1.2,CH-.5,l.exit.z+l.exit.dz*1.2,fi==7?'#8fb4ff':'#ff2a18',1.9,7.5,'steady',{mains:0,type:'exit'});
 const lamp=(x,z,v)=>{const warm=r()<F.warm;const m=F.dark&&r()<.4?'dead':mode();
  if(warm){const y=CH-.55,i=light(x,y,z,pick(WARM),1.95,7.2,m,{type:'bulb'});if(i<0)return;B.box('plain',x,y+.1,z,.03,.45,.03,[.1,.1,.09]);B.cyl('plain',x,y+.05,z,.2,.13,[.13,.16,.13],{r2:.05,open:1});B.box('plain',x,y-.05,z,.09,.11,.09,[1,1,1],{em:3,ei:i})}
  else{const y=CH-.16,i=light(x,y-.08,z,pick(COOL),1.8,7.4,m,{type:'tube'});if(i<0)return;const a=v?.12:1.2,b=v?1.2:.12;B.box('metal',x,y+.02,z,a+.04,.07,b+.04,[.7,.7,.66]);B.box('plain',x,y-.04,z,v?.05:1.15,.05,v?1.15:.05,[1,1,1],{em:3,ei:i})}};
 const halls=l.rooms.filter(q=>q.kind=='hall');
 for(const h of halls){const v=h.h>h.w,len=v?h.h:h.w;for(let i=4+ri(0,2);i<len-2;i+=ri(8,11)){const x=v?(h.x0+h.x1+1)/2*CS:(h.x0+i)*CS,z=v?(h.z0+i)*CS:(h.z0+h.z1+1)/2*CS;lamp(x,z,v)}}
 for(const q of flats)if(q!==ex&&r()<.96){const m=mid(q);lamp(m[0]*CS,m[1]*CS,q.h>q.w)}
 // ---- props
 const place=(q,w,d,h,draw,o={})=>{for(let k=0;k<14;k++){const s=o.mid?0:ri(0,3);let W=s%2?d:w,Dp=s%2?w:d;let x0,z0;
   if(o.mid){x0=ri(q.x0+2,q.x1-W-1);z0=ri(q.z0+2,q.z1-Dp-1)}else if(s==0){z0=q.z0;x0=ri(q.x0,q.x1-W+1)}else if(s==2){z0=q.z1-Dp+1;x0=ri(q.x0,q.x1-W+1)}else if(s==1){x0=q.x0;z0=ri(q.z0,q.z1-Dp+1)}else{x0=q.x1-W+1;z0=ri(q.z0,q.z1-Dp+1)}
   if(x0<q.x0||z0<q.z0||x0+W-1>q.x1||z0+Dp-1>q.z1)continue;let bad=0;const cs=[];for(let z=z0;z<z0+Dp;z++)for(let x=x0;x<x0+W;x++){const c=ix(x,z);if(l.mv[c]||l.clear[c]||l.ai[c]||l.stair[c]||l.rid[c]!=q.id)bad=1;cs.push(c)}
   if(!bad&&!o.mid&&h>.95){const dx=[0,-1,0,1][s],dz=[-1,0,1,0][s];for(const c of cs)if(l.win[c+dx+dz*GW]>=0)bad=1}
   if(bad)continue;cs.forEach(c=>l.mv[c]=1);if(!okAll()){cs.forEach(c=>l.mv[c]=0);continue}cs.forEach(c=>l.vh[c]=h);
   B.tf((x0+W/2)*CS,(z0+Dp/2)*CS,s);draw(w*CS,d*CS,(x,z)=>[B.T.x+x*B.T.c+z*B.T.s,B.T.z-x*B.T.s+z*B.T.c]);B.T=null;return cs}return null};
 const dk=[.35,.33,.28],PR={
  bed:q=>place(q,4,2,.6,(w,d)=>{B.box('wood',0,0,0,w-.1,.35,d-.1,[.8,.7,.6]);B.box('paper',0,.35,0,w-.15,.16,d-.15,pick([[.9,.8,.7],[.6,.75,.8],[.9,.55,.45]]));B.box('plain',-w/2+.3,.5,0,.4,.1,d-.4,[.75,.72,.62])}),
  bunk:q=>place(q,4,2,1.75,(w,d)=>{for(const y of[.3,1.35]){B.box('metal',0,y,0,w-.1,.08,d-.1,[.7,.75,.7]);B.box('paper',0,y+.08,0,w-.2,.14,d-.2,pick([[.9,.8,.7],[.6,.75,.8]]))}for(const a of[-1,1])for(const b of[-1,1])B.box('metal',a*(w/2-.07),0,b*(d/2-.07),.06,1.95,.06,[.6,.62,.58])}),
  shelf:q=>place(q,ri(2,4),1,1.9,(w,d)=>{B.box('metal',-w/2+.04,0,0,.05,1.95,d-.05,dk);B.box('metal',w/2-.04,0,0,.05,1.95,d-.05,dk);for(let y=.2;y<2;y+=.55){B.box('wood',0,y,0,w-.06,.04,d-.05,[.6,.55,.45]);for(let x=-w/2+.2;x<w/2-.12;x+=.24)if(r()<.75){const h=.12+r()*.3;B.box('plain',x,y+.04,r()*.1-.05,.18,h,.26,pick([[.5,.2,.14],[.5,.45,.3],[.2,.35,.34],[.6,.55,.42],[.25,.22,.18]]))}}}),
  fridge:q=>place(q,1,1,1.6,(w,d)=>{B.box('plain',0,0,-.02,.48,1.62,.46,[.62,.68,.62]);B.box('plain',.16,.8,.22,.03,.4,.03,dk);B.box('plain',0,1.1,.215,.47,.015,.01,[.1,.1,.1])}),
  tv:q=>{let c;const i=l.lights.length;const s=place(q,2,1,1.15,(w,d,W)=>{B.box('wood',0,0,0,w-.1,.55,d-.08,[.8,.7,.6]);B.box('plain',0,.55,-.03,.62,.5,.4,[.16,.15,.13]);c=W(0,.45);const id=light(c[0],.85,c[1],'#7fb2ff',1.1,3.6,'tv',{type:'tv'});B.box('post',-.05,.62,.175,.44,.36,.01,[1,1,1],{uv:PU(16),em:id<0?0:1.3,ei:id,front:1})});return s},
  table:q=>place(q,2,2,.75,(w,d)=>{B.box('wood',0,.7,0,w-.05,.05,d-.05,[.8,.7,.55]);for(const a of[-1,1])for(const b of[-1,1])B.box('wood',a*.4,0,b*.4,.06,.7,.06,[.5,.45,.4]);if(r()<.7){B.cyl('plain',.1,.75,.1,.09,.08,[.75,.72,.65],{r2:.13});B.cyl('plain',-.25,.75,-.2,.04,.24,[.2,.4,.26])}},{mid:1}),
  mahjong:q=>place(q,2,2,.75,(w,d)=>{B.box('plain',0,.68,0,w-.04,.07,d-.04,[.14,.42,.28]);B.box('wood',0,0,0,.14,.68,.14,dk);for(let i=0;i<4;i++)for(let k=0;k<9;k++){const a=(k-4)*.055,b=.27;const[x,z]=[[a,b],[a,-b],[b,a],[-b,a]][i];B.box('plain',x,.75,z,.045,.05,.045,[.95,.92,.8])}for(const[x,z]of[[.72,0],[-.72,0],[0,.72],[0,-.72]])B.cyl('plain',x*.88,0,z*.88,.13,.42,[.6,.14,.1],{n:6})},{mid:1}),
  counter:q=>place(q,ri(3,5),1,.9,(w,d)=>{B.box('tile',0,0,-.02,w,.84,d-.06,[.8,.8,.75]);B.box('metal',0,.84,0,w,.05,d,[.9,.92,.88]);for(let x=-w/2+.3;x<w/2-.2;x+=.45){const k=r();if(k<.4)B.cyl('metal',x,.89,0,.15,.14,[.55,.52,.46],{r2:.18});else if(k<.6)B.box('wood',x,.89,0,.3,.04,.3,[.9,.8,.6]);else if(k<.8)B.cyl('plain',x,.89,-.1,.05,.26,[.5,.3,.12])}}),
  crate:q=>{const n=ri(1,2);return place(q,n,1,.95,w=>{for(let i=0;i<n;i++){const x=(i-(n-1)/2)*.5;B.box('wood',x,0,0,.46,.46,.46,[.95,.85,.65]);if(r()<.95)B.box('wood',x+.02,.46,.01,.44,.44,.44,[.85,.72,.52])}})},
  drum:q=>place(q,1,1,.88,()=>B.cyl('metal',0,0,0,.24,.88,pick([[.35,.5,.6],[.7,.32,.2],[.5,.52,.4]]),{n:9})),
  baskets:q=>place(q,2,1,.6,()=>{for(let i=0;i<3;i++){const x=[-.25,.22,0][i],y=[0,0,.36][i];B.cyl('wood',x,y,0,.17,.36,[1.1,.75,.42],{r2:.23})}}),
  trash:q=>place(q,1,1,.4,()=>{for(let i=0;i<3;i++)B.cyl('plain',r()*.24-.12,i*.1,r()*.24-.12,.2,.26,[.07,.07,.08],{r2:.07,n:6})}),
  altar:q=>place(q,1,1,.9,(w,d,W)=>{const c=W(0,.4),id=light(c[0],.75,c[1],'#ff3a18',1.25,4.2,'candle',{mains:0,type:'altar'});B.box('plain',0,0,-.08,.46,.95,.3,[.42,.06,.04]);B.box('post',0,.25,.075,.42,.62,.01,[1,1,1],{uv:PU(23),em:id<0?0:1.2,ei:id,front:1});for(const x of[-.14,.14])B.box('plain',x,.95,.02,.03,.12,.03,[1,.3,.1],{em:id<0?0:2.5,ei:id})}),
  vend:q=>place(q,2,1,1.85,(w,d,W)=>{const c=W(0,.5),id=light(c[0],1.2,c[1],'#6fe6ee',1.35,4.6,'steady',{type:'vend'});B.box('plain',0,0,-.02,.92,1.85,.44,[.5,.6,.58]);B.box('post',0,.75,.205,.8,1,.01,[1,1,1],{uv:PU(18),em:id<0?0:1,ei:id,front:1});B.box('plain',0,.2,.205,.6,.2,.02,[.06,.06,.06])}),
  cab:q=>place(q,1,1,1.65,(w,d,W)=>{const c=W(0,.5),id=light(c[0],1.2,c[1],pick(['#ff5aa8','#5ab4ff','#b06bff','#58ffa8']),1,3.4,'tv',{type:'cab'});B.box('plain',0,0,-.02,.48,.85,.44,pick([[.1,.1,.2],[.4,.07,.05],[.1,.24,.2]]));B.box('plain',0,.85,-.1,.48,.8,.28,[.09,.09,.1]);B.box('post',0,.98,.045,.4,.42,.01,[1,1,1],{uv:PU(17),em:id<0?0:1.4,ei:id,front:1});B.box('plain',0,1.45,.05,.46,.16,.03,[1,.9,.5],{em:id<0?0:1,ei:id});B.box('plain',0,.8,.12,.44,.06,.2,[.2,.2,.2]);B.cyl('plain',-.1,.86,.12,.02,.09,[.8,.1,.08],{n:5})}),
  gurney:q=>place(q,4,2,.8,(w,d)=>{B.box('plain',0,.68,0,w-.2,.13,d-.25,[.42,.62,.56]);B.box('plain',-w/2+.35,.8,0,.45,.22,d-.3,[.38,.56,.52]);for(const x of[-.7,.7])B.box('metal',x,0,0,.08,.68,d-.35,[.8,.8,.78]);B.box('metal',w/2-.25,0,-d/2+.1,.05,1.75,.05,[.7,.7,.7]);B.cyl('plain',w/2-.45,1.62,-d/2+.2,.16,.1,[1,1,.9],{r2:.1})}),
  bench:q=>place(q,4,1,.95,(w,d)=>{B.box('wood',0,.82,0,w,.08,d,[.9,.75,.55]);for(const x of[-.85,.85])B.box('metal',x,0,0,.08,.82,d-.08,dk);B.box('metal',.4,.9,0,.3,.24,.2,[.25,.4,.3]);B.box('metal',-.4,.9,.05,.44,.07,.1,[.6,.6,.6]);B.box('wood',0,.2,0,w-.1,.04,d-.1,dk)}),
  mach:q=>place(q,2,2,1.4,(w,d)=>{B.box('metal',0,0,0,.92,.95,.85,[.36,.5,.42]);B.box('metal',-.2,.95,-.1,.4,.5,.5,[.3,.42,.36]);B.cyl('metal',.3,.95,0,.09,.4,[.6,.6,.58]);B.box('plain',0,.55,.43,.3,.2,.02,[.7,.55,.1])}),
 };
 const KIT={bed:['bunk','bed','tv','fridge','table','altar','shelf','trash'],kitchen:['counter','counter','fridge','table','shelf','baskets','drum'],store:['crate','shelf','crate','drum','shelf','baskets','crate','trash'],shrine:['altar','altar','shelf','table','crate','baskets'],gamble:['mahjong','mahjong','vend','counter','crate','tv'],meat:['counter','counter','baskets','fridge','drum','table'],arcade:['cab','cab','cab','cab','vend','table'],clinic:['gurney','gurney','counter','shelf','fridge','drum'],work:['bench','mach','bench','shelf','drum','crate'],stairs:['crate','trash','drum']};
 for(const q of flats){for(const k of KIT[q.kind])if(q!==ex||r()<.5)PR[k](q);if(q.w*q.h>130&&q!==ex)for(let k=0;k<3;k++)PR[pick(KIT[q.kind])](q)}
 for(const h of halls){const n=Math.floor((h.w*h.h)/22);for(let k=0;k<n;k++){const pk=pick(['crate','trash','baskets','drum','crate','altar','shelf','trash',F.neon?'vend':'crate']);PR[pk](h)}}
 // gas cylinders are live objects
 for(let k=0;k<(fi==2?9:5);k++){const q=pick(l.rooms.filter(q=>q!==st));const cs=place(q,1,1,.9,()=>{});if(cs)l.tanks.push({x:(cs[0]%GW+.5)*CS,z:(Math.floor(cs[0]/GW)+.5)*CS,cell:cs[0],ok:1})}
 if(!okAll())return null;
 flood(ix(sm[0],sm[1]));
 // free spots
 const free=(q,far)=>{for(let k=0;k<30;k++){const x=ri(q.x0+1,q.x1),z=ri(q.z0+1,q.z1),c=ix(x,z);if(l.node[c]&&D[c]>(far||0))return{x:x*CS,z:z*CS,d:D[c]}}return null};l.free=free;
 // fuse boxes and stickers on walls
 const wallSpot=(q)=>{for(let k=0;k<30;k++){const s=ri(0,3);const x=s==1?q.x0:s==3?q.x1:ri(q.x0+1,q.x1-1),z=s==0?q.z0:s==2?q.z1:ri(q.z0+1,q.z1-1);const dx=[0,-1,0,1][s],dz=[-1,0,1,0][s],w=ix(x+dx,z+dz);if(l.rid[w]>=0||l.win[w]>=0||l.stair[ix(x,z)])continue;return{s,x:(x+.5)*CS+dx*.25,z:(z+.5)*CS+dz*.25,nx:-dx,nz:-dz,c:ix(x,z),blk:l.vh[ix(x,z)]>1}}return null};
 const stick=(p,uv,y,w,h,m='post',em=0,ei=-1)=>{B.tf(p.x,p.z,p.s);B.quad(m,[[-w/2,y,.012],[w/2,y,.012],[w/2,y+h,.012],[-w/2,y+h,.012]],[0,0,1],[[uv[0],uv[1]],[uv[2],uv[1]],[uv[2],uv[3]],[uv[0],uv[3]]],[1,1,1],em,ei);B.T=null};
 for(let k=0;k<30&&l.fuses.length<3;k++){const p=wallSpot(pick(halls));if(!p||l.mv[p.c]||l.fuses.some(f=>Math.hypot(f.x-p.x,f.z-p.z)<9))continue;B.tf(p.x,p.z,p.s);B.box('post',0,1,.06,.5,.55,.12,[1,1,1],{uv:PU(19)});B.T=null;l.fuses.push({x:p.x+p.nx*.4,z:p.z+p.nz*.4});B.tube([[p.x,1.5,p.z],[p.x+.02,CH,p.z+.02]],.02,[.1,.1,.1])}
 for(const q of l.rooms){const n=q.kind=='hall'?(q.w+q.h)*1.15:3+(q.w*q.h>100?2:0);for(let k=0;k<n;k++){const p=wallSpot(q);if(!p||p.blk)continue;const hx=ri(0,8);const id=hx<5?ri(0,7):hx<6?ri(8,15):pick([20,20,20,21,22,19]);const s=.38+r()*.3;if(id==21||id==22)stick(p,PU(id),.7+r()*.4,.95,.95);else if(id==19){B.tf(p.x,p.z,p.s);B.box('post',0,1.35,.05,.4,.42,.1,[.9,.9,.85],{uv:PU(19)});B.box('metal',.06,0,.03,.04,1.35,.04,[.6,.55,.45]);B.T=null}else stick(p,PU(id),id>=8&&id<16?1.25:id==20?2:1+r()*.5,s,s*(id==20?.8:1.15))}}
 // roller shutters and sheet-metal patches so no wall runs clean
 for(const h of halls){const n=(h.w+h.h)/5;for(let k=0;k<n;k++){const p=wallSpot(h);if(!p)continue;const half=pick([1,2,2]),al=p.s%2?GW:1,o=[-GW,-1,GW,1][p.s];let bad=0;for(let i=-half-1;i<=half;i++){const c=p.c+i*al;if(l.rid[c]!=h.id||l.rid[c+o]>=0||l.win[c+o]>=0||l.panel?.[c*4+p.s])bad=1}if(bad)continue;l.panel=l.panel||{};for(let i=-half-1;i<=half;i++)l.panel[(p.c+i*al)*4+p.s]=1;
  const w=half*CS*2,m=pick(['shut','shut','corr','metal','wood']),H=m=='shut'?2.25:1.2+r()*1.1,c=pick([[1,1,1],[.7,.85,.8],[1,.82,.68],[.75,.72,.66]]);B.tf(p.x,p.z,p.s);const N=Math.max(1,Math.round(w/.5));for(let i=0;i<N;i++)for(let j=0;j<4;j++){const a=-w/2+w*i/N,b=-w/2+w*(i+1)/N,y0=H*j/4,y1=H*(j+1)/4;B.quad(m,[[a,y0,.035],[b,y0,.035],[b,y1,.035],[a,y1,.035]],[0,0,1],[[a/2,y0/2.3],[b/2,y0/2.3],[b/2,y1/2.3],[a/2,y1/2.3]],c)}
  for(const s of[-1,1])B.box('metal',s*w/2,0,.03,.05,H,.07,[.35,.32,.28]);B.box('metal',0,H,.05,w+.05,m=='shut'?.2:.05,m=='shut'?.2:.09,[.4,.38,.32]);B.T=null;if(m!='shut'&&r()<.7)stick({...p,x:p.x+p.nx*.03,z:p.z+p.nz*.03},PU(ri(0,7)),1.1,.5,.55)}
  // risers, gutters
  for(let k=0;k<n*.8;k++){const p=wallSpot(h);if(!p)continue;const w=.05+r()*.07;B.tf(p.x,p.z,p.s);B.box('metal',r()*.3,0,w/2+.02,w,CH,w,pick([[.55,.5,.4],[.4,.5,.46],[.6,.38,.25]]));B.box('metal',r()*.3,.9+r(),w/2+.02,w*1.6,.07,w*1.6,[.4,.36,.3]);B.T=null}}
 // hanging shop signs in the halls
 for(const h of halls){const v=h.h>h.w,len=v?h.h:h.w,wd=(v?h.w:h.h)*CS;for(let i=ri(3,8);i<len-3;i+=ri(7,13)){const x=v?(h.x0+h.x1+1)/2*CS:(h.x0+i)*CS,z=v?(h.z0+i)*CS:(h.z0+h.z1+1)/2*CS;if(l.lights.some(q=>Math.hypot(q.x-x,q.z-z)<.7))continue;const id=pick([0,1,2,3,4,5,6,7,8,9,11]),lit=r()<(F.neon?.55:.2);let li=-1;if(lit)li=light(x,CH-.7,z,pick(['#ff4a2a','#ff6fa8','#ffc05a','#5ad0ff']),.95,4.4,r()<.5?'flicker':'steady',{type:'sign'});const w=Math.min(1.35,wd*.62),hh=w*.25;B.tf(x,z,v?0:1);const U=SU(id);B.box('sign',0,CH-.38-hh,0,w,hh,.09,[1,1,1],{uv:U,em:li>=0?.95:0,ei:li});for(const a of[-1,1])B.box('plain',a*w*.4,CH-.38,0,.02,.38,.02,dk);B.T=null}
  // cable bundles sagging along the ceiling
  for(let k=0;k<9+wd*3;k++){const off=(r()-.5)*(wd-.3),n=Math.ceil(len/5),pts=[];for(let i=0;i<=n*3;i++){const t=i/(n*3)*len*CS,y=CH-.06-Math.abs(Math.sin(i*Math.PI/3))*(.05+r()*.28),o=off+(r()-.5)*.06;pts.push(v?[x_(h.x0+h.x1+1)+o,y,h.z0*CS+t]:[h.x0*CS+t,y,x_(h.z0+h.z1+1)+o])}B.tube(pts,.013+r()*.016,pick([[.05,.05,.05],[.09,.08,.07],[.12,.05,.04],[.06,.09,.1]]))}
  for(const s of[-1,1])if(r()<.85){const o=s*(wd/2-.1),y=CH-.35-r()*.2;B.tf(v?x_(h.x0+h.x1+1)+o:(h.x0+h.x1+1)*CS/2,v?(h.z0+h.z1+1)*CS/2:x_(h.z0+h.z1+1)+o,v?1:0);B.box('metal',0,y,0,len*CS,.09,.09,[.7,.66,.55]);B.T=null}
  // broken ends that spark
  for(let k=0;k<Math.max(1,len/26);k++){const t=ri(3,len-3),o=(r()-.5)*(wd-1.2),x=v?x_(h.x0+h.x1+1)+o:(h.x0+t)*CS,z=v?(h.z0+t)*CS:x_(h.z0+h.z1+1)+o,y=CH-.65-r()*.35;B.tube([[x+.1,CH,z],[x+.04,CH-.3,z+.03],[x,y,z]],.018,[.05,.05,.05]);l.sparks.push({x,y,z,t:r()*6,li:light(x,y,z,'#a8d0ff',2.2,5,'spark',{mains:0,type:'spark'})})}}
 function x_(a){return a/2*CS}
 for(const q of flats)if(r()<.5){const n=ri(2,5);for(let k=0;k<n;k++){const z=(q.z0+1+r()*(q.h-2))*CS,pts=[];for(let i=0;i<=6;i++)pts.push([(q.x0+q.w*i/6)*CS,CH-.05-Math.sin(i/6*3.14)*(.1+r()*.3),z+r()*.1]);B.tube(pts,.014,[.06,.06,.06])}
  if(q.kind=='bed'||q.kind=='store'){const z=(q.z0+2)*CS;for(let i=0;i<4;i++){const x=(q.x0+2+i*1.6)*CS;if(x<q.x1*CS)B.box('plain',x,CH-1.05,z,.44,.6,.03,pick([[.75,.72,.65],[.5,.2,.16],[.25,.36,.45],[.6,.55,.3]]))}B.tube([[q.x0*CS,CH-.45,z],[(q.x1+1)*CS,CH-.45,z]],.01,[.4,.4,.36])}}
 for(const q of flats)if(q.kind=='meat'){const z=(q.z0+1.4)*CS;B.box('metal',(q.x0+q.x1+1)/2*CS,CH-.75,z,q.w*CS-.2,.04,.04,[.8,.8,.8]);for(let x=q.x0+1;x<q.x1;x+=.8){const X=x*CS,c=[.85,.36+r()*.12,.1];B.box('plain',X,CH-.9,z,.02,.16,.02,dk);B.cyl('plain',X,CH-1.05,z,.045,.15,c,{r2:.03,n:5});B.cyl('plain',X,CH-1.34,z,.06,.3,c,{r2:.095,n:6})}}
 for(const h of halls)if(r()<.7){const p=wallSpot(h);if(p&&!p.blk){stick(p,FU(fi),1.5,.9,.45,'sign')}}
 buildShell(l,r);
 // ---- items and enemies
 const lootRooms=flats.filter(q=>q!==st&&q!==ex).sort(()=>r()-.5);l.loot=[];
 F.loot.forEach((k,i)=>{const q=(fi==0&&i<2)?lootRooms.slice().sort((a,b)=>{const m=mid(a),n=mid(b);return D[ix(...m)]-D[ix(...n)]})[i]:lootRooms[i%lootRooms.length],p=q&&free(q);if(p)l.loot.push({k,x:p.x,z:p.z})});
 for(let k=0;k<3;k++){const p=free(pick(l.rooms));if(p)l.loot.push({k:'bottle',x:p.x,z:p.z})}
 l.spawns=[];for(let k=0;k<200&&l.spawns.length<F.count;k++){const q=pick(l.rooms),p=free(q,fi?24:30);if(!p||l.spawns.some(s=>Math.hypot(s.x-p.x,s.z-p.z)<3.5))continue;l.spawns.push({...p,armed:r()<F.guns,gun:pick(F.arm),v:r()<.5?0:1,room:q.id})}
 if(F.boss){const x=l.exit.x-l.exit.dx*1.5,z=l.exit.z-l.exit.dz*1.5;l.spawns.push({x:Math.round(x/CS)*CS,z:Math.round(z/CS)*CS,armed:1,gun:'m4',boss:1,v:0,room:ex.id})}
 l.rnd=r;bake(l);return l}
function buildShell(l,r){const B=l.B,CH=l.ch,F=l.F,K=CH;
 const wallOf=q=>{if(!q)return'conc';if(q.kind=='hall')return q.wall||(q.wall=['paint','conc','paint','corr','brick'][Math.floor(r()*5)]);return q.wall||(q.wall={kitchen:'tile',meat:'tile',clinic:'tile',bed:r()<.5?'paper':'paint',store:'conc',arcade:'brick',gamble:'paper',shrine:'conc',work:'corr',stairs:'conc'}[q.kind])};
 const solid=c=>l.rid[c]<0,occ=(x,z)=>x<0||z<0||x>=GW||z>=GH||l.rid[ix(x,z)]<0||l.vh[ix(x,z)]>.4;
 const wall=(mat,x0,z0,x1,z1,nx,nz,y0,y1,col)=>{const n=Math.max(1,Math.round((y1-y0)/.7));const u0=(nx?z0:x0)/K,u1=(nx?z1:x1)/K;for(let i=0;i<n;i++){const a=y0+(y1-y0)*i/n,b=y0+(y1-y0)*(i+1)/n,s=y=>y<.05?.5:y>CH-.05?.55:1;B.quad(mat,[[x0,a,z0],[x1,a,z1],[x1,b,z1],[x0,b,z0]],[nx,0,nz],[[u0,a/K],[u1,a/K],[u1,b/K],[u0,b/K]],col,0,-1,[s(a),s(a),s(b),s(b)])}};
 for(let z=1;z<GH-1;z++)for(let x=1;x<GW-1;x++){const c=ix(x,z);if(solid(c))continue;const q=l.rooms[l.rid[c]],X=x*CS,Z=z*CS,t=l.top[c],m=wallOf(q),fm=['kitchen','meat','clinic','arcade'].includes(q.kind)?'floorT':'floorC';
  const ao=(a,b)=>{let k=0;for(const[i,j]of[[0,0],[-1,0],[0,-1],[-1,-1]])if(occ(a+i,b+j))k++;return 1-k*.17};
  const U=[[X/2,Z/2],[X/2,(Z+CS)/2],[(X+CS)/2,(Z+CS)/2],[(X+CS)/2,Z/2]],S=[ao(x,z),ao(x,z+1),ao(x+1,z+1),ao(x+1,z)];
  if(!l.stair[c])B.quad(fm,[[X,0,Z],[X,0,Z+CS],[X+CS,0,Z+CS],[X+CS,0,Z]],[0,1,0],U,undefined,0,-1,S);
  B.quad(t<CH-.5?m:'ceil',[[X,t,Z],[X,t,Z+CS],[X+CS,t,Z+CS],[X+CS,t,Z]],[0,-1,0],U,undefined,0,-1,S.map(s=>s*.9));
  for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const d=ix(x+dx,z+dz),nx=-dx,nz=-dz;const a=dx?[X+(dx>0?CS:0),Z,X+(dx>0?CS:0),Z+CS]:[X,Z+(dz>0?CS:0),X+CS,Z+(dz>0?CS:0)];
   if(solid(d)){if(l.win[d]>=0){wall(m,...a,nx,nz,0,.9);wall(m,...a,nx,nz,2,t)}else wall(m,...a,nx,nz,0,t);
     if(l.stair[c])wall('conc',...a,nx,nz,-2.6,0)}
   else{if(l.top[d]<t-.01)wall(m,...a,nx,nz,l.top[d],t);if(l.stair[c]&&!l.stair[d])wall('conc',...a,nx,nz,-2.6,0)}}}
 // window reveals + frames
 l.windows.forEach((w,i)=>{B.tf(w.x,w.z,w.v?0:1);const W=w.n*CS;B.box('conc',0,.86,0,W,.05,.62,[.8,.78,.7]);B.box('conc',0,2,0,W,.04,.5,[.6,.58,.5]);for(const s of[-1,1])B.box('conc',s*(W/2-.02),.9,0,.05,1.1,.5,[.7,.68,.6]);for(const y of[1.25,1.63])B.box('wood',0,y,0,W,.04,.05,[.2,.18,.15]);for(let k=1;k<w.n;k++)B.box('wood',-W/2+k*CS,.9,0,.045,1.1,.06,[.2,.18,.15]);B.T=null});
 // cage gates, beads, rubble
 for(const g of l.gates){B.tf(g.x,g.z,g.v?0:1);for(let x=-g.w/2+.06;x<g.w/2;x+=.13)B.box('metal',x,0,0,.025,CH,.03,[.45,.4,.34]);for(const y of[.1,1.05,2.1])B.box('metal',0,y,0,g.w,.05,.05,[.5,.42,.34]);B.box('post',0,1.15,.05,.5,.3,.01,[1,1,1],{uv:PU(9),front:1});B.box('post',0,1.15,-.05,.5,.3,.01,[1,1,1],{uv:PU(9)});B.T=null}
 for(const d of l.decor){B.tf(d.x,d.z,d.v?0:1);if(d.type=='bead')for(let x=-.46;x<.48;x+=.075)B.box('plain',x,.25+r()*.5,0,.018,1.85,.018,[[.5,.12,.08],[.6,.45,.15],[.2,.35,.3]][Math.floor(r()*3)]);
  if(d.type=='hole'){for(let k=0;k<9;k++){const s=.08+r()*.2;B.box('brick',(r()-.5)*1.5,0,(r()-.5)*1.3,s,s*.6,s,[.8,.75,.7])}for(const s of[-1,1])for(let y=0;y<2;y+=.25)B.box('brick',s*(.75-r()*.09),y,0,.16+r()*.12,.25,.5,[.85,.8,.75])}B.T=null}
 // stairs
 const e=l.exit;for(let k=0;k<11;k++){const p=k*.4+.2,y=-(k+1)*.22;B.box('conc',e.x+e.dx*p,y-.3,e.z+e.dz*p,e.vert?e.wid:.4,.3,e.vert?.4:e.wid,[.95,.85,.75])}
 for(let k=0;k<=e.len;k+=.33){const X=e.vert?e.rail:e.x+e.dx*k,Z=e.vert?e.z+e.dz*k:e.rail;B.box('metal',X,0,Z,.035,.95,.035,[.6,.3,.2])}
 B.box('metal',e.vert?e.rail:e.x+e.dx*e.len/2,.95,e.vert?e.z+e.dz*e.len/2:e.rail,e.vert?.06:e.len,.05,e.vert?e.len:.06,[.6,.3,.2]);
 B.tf(e.x+e.dx*.1,e.z+e.dz*.1,e.vert?0:1);const U=SU(10);B.box('sign',0,CH-.75,0,1.3,.33,.08,[1,1,1],{uv:U,em:.9,ei:0});B.T=null}
// light baking: every vertex keeps its four strongest visible lamps
function bake(l){l.geo={};const near=[];
 for(const k in l.B.m){const m=l.B.m[k],n=m.p.length/3,li=new Float32Array(n*4),lw=new Float32Array(n*4);
  for(let v=0;v<n;v+=4){const cx=(m.p[v*3]+m.p[v*3+3]+m.p[v*3+6]+m.p[v*3+9])/4,cy=(m.p[v*3+1]+m.p[v*3+4]+m.p[v*3+7]+m.p[v*3+10])/4,cz=(m.p[v*3+2]+m.p[v*3+5]+m.p[v*3+8]+m.p[v*3+11])/4;near.length=0;
   l.lights.forEach((q,i)=>{const d=Math.hypot(q.x-cx,q.z-cz);if(d<q.r+1)near.push(i)});
   const small=Math.hypot(m.p[v*3]-m.p[v*3+6],m.p[v*3+1]-m.p[v*3+7],m.p[v*3+2]-m.p[v*3+8])<.3;
   for(let j=0;j<4;j++){const a=v+j;if(small&&j){for(let q=0;q<4;q++){li[a*4+q]=li[v*4+q];lw[a*4+q]=lw[v*4+q]}continue}
    const nx=m.n[a*3],ny=m.n[a*3+1],nz=m.n[a*3+2];let x=m.p[a*3],y=m.p[a*3+1],z=m.p[a*3+2];const ox=x,oy=y,oz=z;x+=(cx-x)*.12+nx*.06;y=Math.max(.04,Math.min(l.ch-.04,y+(cy-y)*.08+ny*.06));z+=(cz-z)*.12+nz*.06;const S=[];
    for(const i of near){const q=l.lights[i],dx=q.x-ox,dy=q.y-oy,dz=q.z-oz,d=Math.hypot(dx,dy,dz);if(d>q.r)continue;let w=1-(d/q.r)**2;w*=w;w*=Math.max(0,(dx*nx+dy*ny+dz*nz)/(d+.01)*.75+.25);if(w<.012)continue;if(!los(x,y,z,q.x,Math.min(q.y,l.ch-.05),q.z))continue;S.push([i,w])}
    S.sort((p,q)=>q[1]-p[1]);for(let q=0;q<4&&q<S.length;q++){li[a*4+q]=S[q][0];lw[a*4+q]=S[q][1]}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(m.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(m.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(m.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(m.c,3));g.setAttribute('em',new THREE.Float32BufferAttribute(m.e,2));g.setAttribute('li',new THREE.BufferAttribute(li,4));g.setAttribute('lw',new THREE.BufferAttribute(lw,4));g.setIndex(m.i);l.geo[k]=g}
 l.B=null}
// ---- pathfinding over nodes
const PQ=new Int32Array(GW*GH),PF=new Int32Array(GW*GH);
function nearNode(x,z){const cx=Math.round(x/CS),cz=Math.round(z/CS);for(let r=0;r<7;r++){let b=-1,bd=1e9;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(Math.max(Math.abs(i),Math.abs(j))!=r)continue;const X=cx+i,Z=cz+j;if(X<1||Z<1||X>=GW||Z>=GH)continue;const c=ix(X,Z);if(L.node[c]){const d=Math.hypot(X*CS-x,Z*CS-z);if(d<bd){bd=d;b=c}}}if(b>=0)return b}return -1}
function findPath(ax,az,bx,bz){const s=nearNode(ax,az),e=nearNode(bx,bz);if(s<0||e<0)return null;PF.fill(-1);let h=0,t=0;PQ[t++]=e;PF[e]=e;const n=L.node;
 while(h<t&&PF[s]<0){const c=PQ[h++];for(const d of[1,-1,GW,-GW])if(n[c+d]&&PF[c+d]<0){PF[c+d]=c;PQ[t++]=c+d}for(const[a,b]of[[1,GW],[1,-GW],[-1,GW],[-1,-GW]]){const d=c+a+b;if(n[d]&&n[c+a]&&n[c+b]&&PF[d]<0){PF[d]=c;PQ[t++]=d}}}
 if(PF[s]<0)return null;const p=[];let c=s;while(c!=e){p.push([c%GW*CS,Math.floor(c/GW)*CS]);c=PF[c]}p.push([e%GW*CS,Math.floor(e/GW)*CS]);return p}
function walkable(x,z,a,b){const d=Math.hypot(a-x,b-z),n=Math.ceil(d/.2);for(let i=1;i<=n;i++){const X=x+(a-x)*i/n,Z=z+(b-z)*i/n;for(const[p,q]of[[.27,.27],[-.27,.27],[.27,-.27],[-.27,-.27]]){const c=ix(Math.floor((X+p)/CS),Math.floor((Z+q)/CS));if(L.mv[c]&&!L.doorCell?.[c]||L.ai[c])return false}}return true}
