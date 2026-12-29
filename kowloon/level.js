// Floor generator: grid of 0.5 m cells -> corridors -> apartments -> rooms, then baked vertex light
const CS=.5,GW=120,GH=96,NL=240,COURT=7.4;
const FLOORS=[
 {n:'7',name:'YOUR FLOOR',gang:'tiger',gname:'PAPER TIGERS',count:14,ch:3.1,fog:'#11130d',haze:.075,warm:.7,dim:.62,kinds:['bed','bed','kitchen','bed','store'],guns:.2,gore:5,loot:['glock','light','pills','9MM','bottle','bottle','machete'],arm:['glock','glock'],pa:['ALL FLOORS. THE STAIRS ARE OURS NOW.','NOBODY LEAVES THIS BUILDING.','ONE OF YOU IS STILL BREATHING ON SEVEN.']},
 {n:'6',name:'SLEEPERS',gang:'tiger',gname:'PAPER TIGERS',count:17,ch:3.1,fog:'#0c1211',haze:.08,warm:.45,dim:.55,kinds:['bed','kitchen','bed','shrine','gamble'],guns:.35,gore:6,loot:['sup','m9','pills','9MM','9MM','bottle','ext','hatchet'],arm:['glock','m9','uzi'],pa:['SEVEN HAS GONE QUIET.','FIND WHO DID IT. BRING ME HIS HANDS.']},
 {n:'5',name:'BUTCHERS',gang:'hood',gname:'RED LANTERNS',count:19,ch:3.1,fog:'#170b08',haze:.085,warm:.9,dim:.6,kinds:['meat','meat','kitchen','store','meat'],guns:.35,gore:13,loot:['r870','axe','pills','12GA','9MM','dot','bottle'],arm:['m9','r870','uzi'],pa:['THE BUTCHERS ARE WORKING LATE.','MIND THE GAS BOTTLES.']},
 {n:'4',name:'BLACKOUT',gang:'hood',gname:'RED LANTERNS',count:18,ch:3.1,fog:'#060809',haze:.095,warm:.5,dark:1,dim:.6,kinds:['store','bed','shrine','work','store'],guns:.45,gore:9,loot:['mp5','light','grip','pills','9MM','9MM','bottle','sledge'],arm:['m9','mp5','r870'],pa:['FOUR HAS NO POWER.','HE CANNOT SEE YOU EITHER.']},
 {n:'3',name:'ARCADE',gang:'surg',gname:'THE CLINIC',count:20,ch:3.3,fog:'#130a1a',haze:.08,warm:.35,neon:1,dim:.35,kinds:['arcade','gamble','arcade','shrine','kitchen'],guns:.5,gore:8,loot:['ak','m1911','sup','.45','7.62','pills','ext','katana'],arm:['mp5','ak','uzi','m9'],pa:['THE CLINIC IS TAKING WALK-INS.','NO APPOINTMENT NEEDED.']},
 {n:'2',name:'DENTISTS',gang:'surg',gname:'THE CLINIC',count:21,ch:3.1,fog:'#0a1413',haze:.09,warm:.08,dim:.55,kinds:['clinic','clinic','store','clinic','bed'],guns:.55,gore:14,loot:['m4','python','light','grip','pills','5.56','.357','bottle','saiga'],arm:['mp5','ak','m9','saiga'],pa:['TWO FLOORS LEFT AND STILL WALKING.','THE DOCTORS WILL SEE HIM NOW.']},
 {n:'1',name:'HOUSE GUARD',gang:'bala',gname:'HOUSE GUARD',count:21,ch:3.1,fog:'#0d0f12',haze:.08,warm:.3,dim:.5,kinds:['work','store','gamble','work','bed'],guns:.75,gore:8,loot:['gl','40MM','dot','pills','pills','5.56','7.62','9MM','axe'],arm:['m4','ak','mp5','r870'],pa:['HOUSE GUARD TO THE STAIRS.','STOP PLAYING WITH HIM.']},
 {n:'G',name:'GROUND',gang:'bala',gname:'NUMBER NINE',count:19,ch:3.5,fog:'#160a10',haze:.08,warm:.6,neon:1,boss:1,dim:.4,kinds:['meat','shrine','gamble','work','store'],guns:.85,gore:12,loot:['40MM','pills','pills','5.56','7.62','12GA','9MM','.45','katana'],arm:['m4','ak','saiga','mp5'],pa:['YOU WERE BORN IN THIS BUILDING.','COME DOWN AND DIE IN IT.']}];
let L=null;
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const ix=(x,z)=>z*GW+x;
// ---- ray vs height grid. returns distance; normal in HN, cell in HC
const HN=[0,0,0];let HC=-1;
function ray(x,y,z,dx,dy,dz,max){
 let cx=Math.floor(x/CS),cz=Math.floor(z/CS);const sx=dx>0?1:-1,sz=dz>0?1:-1,ix_=dx?1/Math.abs(dx):1e9,iz_=dz?1/Math.abs(dz):1e9;
 let tx=(dx>0?(cx+1)*CS-x:x-cx*CS)*ix_,tz=(dz>0?(cz+1)*CS-z:z-cz*CS)*iz_,t=0;const vh=L.vh,top=L.top;HC=-1;
 const st_=L.stair;let tl=max,s0=st_[cz*GW+cx];HN[0]=HN[1]=HN[2]=0;if(dy<0&&!s0){const f=-y/dy;if(f<tl){tl=f;HN[1]=1}}
 for(let i=0;i<320;i++){const c=cz*GW+cx,h=vh[c],te=Math.min(tx,tz),tp=top[c];
  if(i&&(h>0&&y+dy*t<h||h<9&&y+dy*t>tp)){if(t>=tl)return tl;HC=h>0?c:-1;return t}
  if(s0&&i&&!st_[c]&&h<9){if(y+dy*t<-.02)return t;if(dy<0){const f=-y/dy;if(f<tl)tl=f}s0=0}
  if(h>0&&dy<0&&i){const e=(h-y)/dy;if(e<Math.min(te,tl)&&e>=t){HN[0]=HN[2]=0;HN[1]=1;HC=c;return e}}
  if(dy>0&&tp>0){const e=(tp-y)/dy;if(e<Math.min(te,tl)&&e>=t){HN[0]=HN[2]=0;HN[1]=-1;return e}}
  if(te>=tl){HN[0]=HN[1]=HN[2]=0;if(tl!==max)HN[1]=1;return tl}t=te;
  if(tx<tz){cx+=sx;tx+=CS*ix_;HN[0]=-sx;HN[1]=HN[2]=0}else{cz+=sz;tz+=CS*iz_;HN[2]=-sz;HN[0]=HN[1]=0}
  if(cx<0||cz<0||cx>=GW||cz>=GH)return t}
 return max}
const topAt=(x,z)=>{const c=Math.floor(z/CS)*GW+Math.floor(x/CS);return L.top[c]||L.ch};
function los(x,y,z,a,b,c){let dx=a-x,dy=b-y,dz=c-z;const d=Math.hypot(dx,dy,dz)||1e-6;return ray(x,y,z,dx/d,dy/d,dz/d,d)>=d-.02}
// stairs are a list of flights and landings; each stair cell knows which one it belongs to
function flightAt(x,z){const c=ix(Math.floor(x/CS),Math.floor(z/CS));return L.stair[c]?L.flights[L.fl[c]-1]:null}
function floorY(x,z){const f=flightAt(x,z);if(!f)return 0;if(f.y0===f.y1)return f.y0;return f.y0+(f.y1-f.y0)*Math.max(0,Math.min(1,((x-f.x)*f.dx+(z-f.z)*f.dz)/f.len))}
// the tread itself, for feet
function treadY(x,z){const f=flightAt(x,z);if(!f)return 0;if(f.y0===f.y1)return f.y0;const d=((x-f.x)*f.dx+(z-f.z)*f.dz)/f.len;return d<0?f.y0:d>=1?f.y1:f.y0+(f.y1-f.y0)*(Math.floor(d*f.n)+1)/f.n}
// ---- static geometry builder, one batch per material
const _V=new THREE.Vector3();
class Batch{constructor(){this.m={};this.T=null}
 mat(n){return this.m[n]||(this.m[n]={p:[],n:[],u:[],c:[],e:[],i:[]})}
 tf(x,z,r){this.T={x,z,c:Math.round(Math.cos(r*Math.PI/2)),s:Math.round(Math.sin(r*Math.PI/2))}}
 quad(mat,P4,N,U,col=[1,1,1],em=0,ei=-1,shade){const m=this.mat(mat),b=m.p.length/3,T=this.T;
  for(let k=0;k<4;k++){let[x,y,z]=P4[k];if(T){const a=x*T.c+z*T.s,q=-x*T.s+z*T.c;x=a+T.x;z=q+T.z}m.p.push(x,y,z);let[a,ny,c]=N;if(T){const q=a*T.c+c*T.s;c=-a*T.s+c*T.c;a=q}m.n.push(a,ny,c);m.u.push(U[k][0],U[k][1]);const s=shade?shade[k]:1;m.c.push(col[0]*s,col[1]*s,col[2]*s);m.e.push(em,ei)}
  m.i.push(b,b+1,b+2,b,b+2,b+3)}
 // box: centre x,z; bottom y. uv: undefined = metres, or [u0,v0,u1,v1] on every side
 box(mat,x,y,z,w,h,d,col,o={}){const mn=Math.min(w,h,d),mx=Math.max(w,h,d);if(!o.front&&!o.uv&&!o.em&&mn>.035&&mx>.2&&o.bev!==0)return this.bevel(mat,x,y,z,w,h,d,col||[1,1,1],o,Math.min(.014,mn*.18));const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2,t=y+h,k=o.s||1.4,em=o.em||0,ei=o.ei??-1;
  const uv=(p,q)=>o.uv?[[o.uv[0],o.uv[1]],[o.uv[2],o.uv[1]],[o.uv[2],o.uv[3]],[o.uv[0],o.uv[3]]]:[[x,y/k],[x+p/k,y/k],[x+p/k,y/k+q/k],[x,y/k+q/k]];
  const S=[.8,.8,1,1],Q=(P4,N,p,q,s)=>this.quad(mat,P4,N,uv(p,q),col,em,ei,s);
  Q([[a,y,e],[b,y,e],[b,t,e],[a,t,e]],[0,0,1],w,h,S);
  if(o.front)return;
  Q([[b,y,c],[a,y,c],[a,t,c],[b,t,c]],[0,0,-1],w,h,S);Q([[b,y,e],[b,y,c],[b,t,c],[b,t,e]],[1,0,0],d,h,S);Q([[a,y,c],[a,y,e],[a,t,e],[a,t,c]],[-1,0,0],d,h,S);
  Q([[a,t,e],[b,t,e],[b,t,c],[a,t,c]],[0,1,0],w,d);if(y>.3)Q([[a,y,c],[b,y,c],[b,y,e],[a,y,e]],[0,-1,0],w,d)}
 bevel(mat,x,y,z,w,h,d,col,o,e){const X=[x-w/2,x+w/2],Y=[y,y+h],Z=[z-d/2,z+d/2],k=o.s||1.1,hi=[col[0]*1.22,col[1]*1.22,col[2]*1.2],C=[X,Y,Z],q=.70711;
  const uvp=(p,ax)=>ax==0?[p[2]/k,p[1]/k]:ax==1?[p[0]/k,p[2]/k]:[p[0]/k,p[1]/k];
  for(let ax=0;ax<3;ax++)for(let s=0;s<2;s++){const u=(ax+1)%3,v=(ax+2)%3;if(ax==1&&s==0&&y<.02)continue;const P=[[0,0],[1,0],[1,1],[0,1]].map(([i,j])=>{const p=[0,0,0];p[ax]=C[ax][s];p[u]=C[u][i]+(i?-e:e);p[v]=C[v][j]+(j?-e:e);return p}),N=[0,0,0];N[ax]=s?1:-1;const sh=ax==1?1:0;this.quad(mat,P,N,P.map(p=>uvp(p,ax)),col,0,-1,ax==1?undefined:P.map(p=>p[1]<y+h*.5?.82:1))}
  for(let ax=0;ax<3;ax++){const u=(ax+1)%3,v=(ax+2)%3;for(let i=0;i<2;i++)for(let j=0;j<2;j++){if(y<.02&&((u==1&&i==0)||(v==1&&j==0)))continue;const g=(t,a)=>{const p=[0,0,0];p[ax]=t?C[ax][1]-e:C[ax][0]+e;p[u]=C[u][i]+(a?(i?-e:e):0);p[v]=C[v][j]+(a?0:(j?-e:e));return p},P=[g(0,0),g(1,0),g(1,1),g(0,1)],N=[0,0,0];N[u]=i?q:-q;N[v]=j?q:-q;this.quad(mat,P,N,P.map(p=>uvp(p,u)),hi)}}}
 cyl(mat,x,y,z,r,h,col,o={}){const n=o.n||8,r2=o.r2??r;for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,s=Math.sin,c=Math.cos,m=(a+b)/2;this.quad(mat,[[x+s(a)*r,y,z+c(a)*r],[x+s(b)*r,y,z+c(b)*r],[x+s(b)*r2,y+h,z+c(b)*r2],[x+s(a)*r2,y+h,z+c(a)*r2]],[s(m),0,c(m)],[[i/n,0],[(i+1)/n,0],[(i+1)/n,h],[i/n,h]],col,o.em||0,o.ei??-1,[.8,.8,1,1]);
   if(!o.open)this.quad(mat,[[x,y+h,z],[x+s(a)*r2,y+h,z+c(a)*r2],[x+s(b)*r2,y+h,z+c(b)*r2],[x,y+h,z]],[0,1,0],[[0,0],[.2,0],[.2,.2],[0,.2]],col,o.em||0,o.ei??-1)}}
 // a scanned prop: local x,y,z, turn (radians), scale
 mesh(k,x,y,z,rot=0,sc=1,col=[1,1,1],em=0,ei=-1){const p=prop(k);if(!p)return false;const m=this.mat('prop'),b=m.p.length/3,T=this.T,c=Math.cos(rot)*sc,s=Math.sin(rot)*sc;for(let i=0;i<p.nv;i++){let a=p.p[i*3]*c+p.p[i*3+2]*s+x,q=-p.p[i*3]*s+p.p[i*3+2]*c+z,na=(p.n[i*3]*c+p.n[i*3+2]*s)/sc,nq=(-p.n[i*3]*s+p.n[i*3+2]*c)/sc;if(T){let u=a*T.c+q*T.s;q=-a*T.s+q*T.c;a=u+T.x;q+=T.z;u=na*T.c+nq*T.s;nq=-na*T.s+nq*T.c;na=u}m.p.push(a,p.p[i*3+1]*sc+y,q);m.n.push(na,p.n[i*3+1],nq);m.u.push(p.u[i*2],p.u[i*2+1]);const k=.72+.28*Math.min(1,(p.p[i*3+1]*sc+y)*2.2);m.c.push(col[0]*k,col[1]*k,col[2]*k);m.e.push(em,ei)}for(const f of p.f)m.i.push(b+f);(m.mb=m.mb||[]).push(b,b+p.nv);return true}
 // cable: thin 3-sided tube through points
 tube(pts,r,col){for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1,nx=-dz/l*r,nz=dx/l*r;const U=[[0,0],[.1,0],[.1,.1],[0,.1]];
   this.quad('plain',[[a[0]-nx,a[1]-r,a[2]-nz],[b[0]-nx,b[1]-r,b[2]-nz],[b[0],b[1]+r,b[2]],[a[0],a[1]+r,a[2]]],[-nx/r,.2,-nz/r],U,col);this.quad('plain',[[a[0]+nx,a[1]-r,a[2]+nz],[b[0]+nx,b[1]-r,b[2]+nz],[b[0],b[1]+r,b[2]],[a[0],a[1]+r,a[2]]],[nx/r,.2,nz/r],U,col);this.quad('plain',[[a[0]-nx,a[1]-r,a[2]-nz],[b[0]-nx,b[1]-r,b[2]-nz],[b[0]+nx,b[1]-r,b[2]+nz],[a[0]+nx,a[1]-r,a[2]+nz]],[0,-1,0],U,col)}}
}
// decoded prop meshes
const PMESH={};function prop(k){if(PMESH[k]!==undefined)return PMESH[k];const c=PROPS[k];if(!c)return PMESH[k]=null;const b=unb64(c.b),n=c.nv,q=new Uint16Array(b,0,n*3),nn=new Int8Array(b,n*6,n*3),u=new Uint16Array(b.slice(n*9,n*13)),f=new Uint16Array(b.slice(n*13)),p=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);for(let i=0;i<n*3;i++){p[i]=q[i]/65535*c.sp[i%3]+c.lo[i%3];N[i]=nn[i]/127}for(let i=0;i<n*2;i++)U[i]=u[i]/65535;return PMESH[k]={nv:n,p,n:N,u:U,f,lo:c.lo,sp:c.sp}}
const unb64=s=>{const a=atob(s),b=new Uint8Array(a.length);for(let i=0;i<a.length;i++)b[i]=a.charCodeAt(i);return b.buffer};
const NU=(i)=>i<32?[(i%4)/4+.001,1-((i>>2)+1)/16+.001,(i%4+1)/4-.001,1-(i>>2)/16-.001]:[((i-32)%8)/8+.001,.002,((i-32)%8+1)/8-.001,.498];
const PU=(i)=>[(i%8)/8+.002,1-((i>>3)+1)/8+.002,(i%8+1)/8-.002,1-(i>>3)/8-.002];
const SU=(i)=>[(i%2)/2+.002,1-((i>>1)+1)/8+.002,(i%2+1)/2-.002,1-(i>>1)/8-.002];
const FU=(i)=>[(i%4)/4+.002,1-(7+(i>>2))/8+.002,(i%4+1)/4-.002,1-(6+(i>>2))/8-.002];
function genLevel(fi,seed){for(let k=0;k<40;k++){const l=tryLevel(fi,seed+k*977);if(l)return l}throw Error('no layout')}
function tryLevel(fi,seed){
 const F=FLOORS[fi],r=rng(seed),ri=(a,b)=>a+Math.floor(r()*(b-a+1)),pick=a=>a[Math.floor(r()*a.length)],N=GW*GH;
 const l=L={fi,F,seed,ch:F.ch,rid:new Int16Array(N).fill(-1),mv:new Uint8Array(N).fill(1),vh:new Float32Array(N).fill(9),top:new Float32Array(N),stair:new Uint8Array(N),fl:new Uint8Array(N),flights:[],marks:[],open:new Uint8Array(N),ai:new Uint8Array(N),clear:new Uint8Array(N),win:new Int16Array(N).fill(-1),node:new Uint8Array(N),rooms:[],doors:[],windows:[],gates:[],lights:[],items:[],tanks:[],fuses:[],sparks:[],decor:[],exit:null};
 const B=l.B=new Batch(),CH=F.ch;
 const room=(x0,z0,x1,z1,kind,unit)=>{const id=l.rooms.length;l.rooms.push({id,x0,z0,x1,z1,kind,unit,w:x1-x0+1,h:z1-z0+1});for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const c=ix(x,z);l.rid[c]=id;l.mv[c]=0;l.vh[c]=0;l.top[c]=CH}return id};
 // blocks, corridors, and one tall courtyard in the middle of the floor
 let unit=0;
 const units=(x0,z0,x1,z1,u)=>{const w=x1-x0+1,h=z1-z0+1;if(u<0&&w*h<620)u=unit++;
  if((w<=21&&h<=19)||(w<=19&&h<=21)||w<21&&h<21){if(u<0)u=unit++;return room(x0,z0,x1,z1,pick(F.kinds),u)}
  if(w>h){const m=ri(x0+10,x1-10);units(x0,z0,m-1,z1,u);units(m+1,z0,x1,z1,u)}else{const m=ri(z0+10,z1-10);units(x0,z0,x1,m-1,u);units(x0,m+1,x1,z1,u)}};
 const split=(x0,z0,x1,z1)=>{const w=x1-x0+1,h=z1-z0+1;if(w<=36&&h<=40&&!(w>30&&h>30))return units(x0,z0,x1,z1,-1);const cw=pick([6,6,7,7]);
  if(w>=h){const m=ri(Math.floor(x0+w*.38),Math.floor(x0+w*.56));room(m,z0,m+cw-1,z1,'hall',-1);split(x0,z0,m-2,z1);split(m+cw+1,z0,x1,z1)}
  else{const m=ri(Math.floor(z0+h*.38),Math.floor(z0+h*.56));room(x0,m,x1,m+cw-1,'hall',-1);split(x0,z0,x1,m-2);split(x0,m+cw+1,x1,z1)}};
 {const a=ri(34,38),b=ri(76,80),cd=ri(28,32),cz=ri(24,GH-24-cd);room(a,2,a+6,GH-3,'hall',-1);room(b,2,b+6,GH-3,'hall',-1);split(2,2,a-2,GH-3);split(b+8,2,GW-3,GH-3);
  l.court=room(a+8,cz,b-2,cz+cd-1,'court',-1);for(let z=cz;z<cz+cd;z++)for(let x=a+8;x<=b-2;x++)l.top[ix(x,z)]=COURT;split(a+8,2,b-2,cz-2);split(a+8,cz+cd+1,b-2,GH-3)}
 // shared walls
 const edges={};
 for(let z=1;z<GH-1;z++)for(let x=1;x<GW-1;x++){const c=ix(x,z);if(l.rid[c]>=0)continue;for(const v of[0,1]){const a=l.rid[v?c-GW:c-1],b=l.rid[v?c+GW:c+1];if(a>=0&&b>=0&&a!==b){const k=a+','+b+','+v;(edges[k]=edges[k]||{a,b,v,line:v?z:x,s:[]}).s.push(v?x:z)}}}
 const par=l.rooms.map((_,i)=>i),fd=i=>par[i]===i?i:par[i]=fd(par[i]);
 const E=Object.values(edges).filter(e=>e.s.length>=4),hall=i=>l.rooms[i].kind=='hall'||i==l.court;
 for(const e of E){const h=hall(e.a)+hall(e.b);e.t=h==2?0:h==1?1:l.rooms[e.a].unit==l.rooms[e.b].unit?2:3;e.o=r()}
 E.sort((p,q)=>p.t-q.t||p.o-q.o);const need=[];
 const cellOf=(e,i)=>e.v?ix(i,e.line):ix(e.line,i);
 for(const e of E){const j=fd(e.a)!=fd(e.b),s=e.s;
  if(e.t==0){const crt=e.a==l.court||e.b==l.court;for(const i of s){const c=cellOf(e,i);if(crt&&(i-s[0]<2||s[s.length-1]-i<2||(i-s[0])%8<2)){continue}l.mv[c]=0;l.vh[c]=0;l.top[c]=CH-.35;l.rid[c]=e.a}par[fd(e.a)]=fd(e.b);e.used=1;continue}
  if(!j&&r()>[0,.2,.2,.34][e.t])continue;
  const wd=e.t==3?4:2,p=s[0]+1+ri(0,Math.max(0,s.length-wd-2));if(p+wd-1>s[s.length-1])continue;par[fd(e.a)]=fd(e.b);e.used=1;e.p=p;
  const type=e.t==3?'hole':e.t==1||r()<.4?'door':r()<.5?'bead':'arch';
  for(let i=p;i<p+wd;i++){const c=cellOf(e,i);l.mv[c]=0;l.vh[c]=0;l.top[c]=e.t==3?1.95+r()*.3:2.1;l.rid[c]=e.a;for(let k=-3;k<=3;k++)for(let q=-(wd==3?1:1);q<=1;q++){const m=e.v?ix(i+q,e.line+k):ix(e.line+k,i+q);if(m>=0&&m<N)l.clear[m]=1}}
  const x=e.v?(p+wd/2)*CS:(e.line+.5)*CS,z=e.v?(e.line+.5)*CS:(p+wd/2)*CS;need.push(e.v?[p+1,e.line]:[e.line,p+1]);
  if(type=='door')l.doors.push({x,z,v:e.v,cells:[cellOf(e,p),cellOf(e,p+1)],open:0,want:0,iron:r()<.35,tag:0*r()});else l.decor.push({type,x,z,v:e.v,wd});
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
 const flats=l.rooms.filter(q=>q.kind!='hall'&&q.kind!='court'),big=flats.filter(q=>q.w>=9&&q.h>=12||q.w>=12&&q.h>=9);if(!big.length)return null;
 const lob=fi?flats.filter(q=>q.w>=7&&q.h>=11||q.w>=11&&q.h>=7):flats;let best=null;for(const e of big){const m=mid(e);flood(ix(m[0],m[1]));for(const s of lob){if(s===e)continue;const k=mid(s),d=D[ix(k[0],k[1])];if(!best||d>best.d)best={d,e,s}}}
 if(!best||best.d<90)return null;const ex=best.e,st=best.s;ex.kind='stairs';st.kind=fi?'well':'bed';
 // carve the stairwell: down one flight, turn on a landing, down the other, out through a steel door under the floor he came from
 const carve=(q,len,wid,extra,cell,fin)=>{const opts=[];for(const vert of[0,1])for(const side of[0,1])for(const flip of[0,1])opts.push([vert,side,flip]);
  for(const[vert,side,flip]of opts.sort(()=>r()-.5)){const W=vert?q.w:q.h,H=vert?q.h:q.w;if(H<len+3||W<wid+4)continue;
   const a0=side?(vert?q.x1-wid+1:q.z1-wid+1):(vert?q.x0:q.z0),b0=flip?(vert?q.z1:q.x1):(vert?q.z0:q.x0),sv=[l.mv.slice(),l.vh.slice(),l.stair.slice(),l.ai.slice(),l.fl.slice(),l.top.slice()];let bad=0;
   for(let i=0;i<len+extra&&!bad;i++)for(let j=0;j<=wid;j++){const k=cell(i,j);if(!k)continue;const b=b0+(flip?-i:i),jj=side?wid-1-j:j,a=a0+jj,c=vert?ix(a,b):ix(b,a);if(l.clear[c]||l.rid[c]!=q.id){bad=1;break}l.ai[c]=1;if(k.fl){l.stair[c]=1;l.fl[c]=l.flights.length+k.fl;if(k.top)l.top[c]=k.top}else{l.mv[c]=1;l.vh[c]=k.vh||0;if(k.top)l.top[c]=k.top}}
   if(!bad&&okAll()){const dir=flip?1:-1,ent=(b0+(flip?-(len-1):len-1)+(flip?0:1))*CS,at=(j,d)=>{const a=(a0+(side?wid-j:j))*CS,b=ent+dir*d;return vert?[a,b]:[b,a]},g={vert,dir,dx:vert?0:dir,dz:vert?dir:0,at,side};if(fin(g))return g}
   l.mv.set(sv[0]);l.vh.set(sv[1]);l.stair.set(sv[2]);l.ai.set(sv[3]);l.fl.set(sv[4]);l.top.set(sv[5])}return null};
 // j runs out from the wall: 0-1 lower flight, 2 the core between them, 3-4 upper flight, 5 the railing
 const Y1=-1.6,Y2=-2.95,node_=(x,z)=>{const nx=Math.round(x/CS),nz=Math.round(z/CS);if(!l.node[ix(nx,nz)])return null;for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)l.clear[ix(nx+a,nz+b)]=1;need.push([nx,nz]);return[nx,nz]};
 {const g=carve(ex,8,5,1,(i,j)=>i==8?(j<3?{}:null):j==5?{}:j==2&&i>1?{vh:.95}:i<2?{fl:2}:j>2?{fl:1}:i<6?{fl:3}:{fl:4},g=>{const p=g.at(4,-.5);return node_(p[0],p[1])});
  if(!g)return null;const A=g.at(4,0),La=g.at(2.5,3),Bt=g.at(1,3),Bb=g.at(1,1),F_=(p,s,y0,y1,len,n)=>l.flights.push({x:p[0],z:p[1],dx:g.dx*s,dz:g.dz*s,y0,y1,len,n});
  F_(A,1,0,Y1,3,9);F_(La,1,Y1,Y1,1,1);F_(Bt,-1,Y1,Y2,2,7);F_(Bb,-1,Y2,Y2,1,1);
  l.exit={x:A[0],z:A[1],dx:g.dx,dz:g.dz,vert:g.vert,g,path:[g.at(4,1.5),g.at(4,3.5),g.at(1,3.5),g.at(1,2),g.at(1,.5)],door:g.at(1,0),y:Y2}}
 const sm=mid(st);
 // he comes out of the same kind of door on the next floor, up on a landing, with one short flight down to the lobby
 if(fi){const T=l.ch+.75,g=carve(st,8,2,0,(i,j)=>j==2?{vh:(i<2?1.6:1.6*(8-i-.5)/6)+.92,top:T}:i<2?{fl:1,top:T}:{fl:2,top:T},g=>{const p=g.at(1,-.75);const n=node_(p[0],p[1]);if(n){sm[0]=n[0];sm[1]=n[1]}return n});
  if(!g)return null;const a=g.at(1,3),b=g.at(1,4);l.flights.push({x:a[0],z:a[1],dx:g.dx,dz:g.dz,y0:1.6,y1:1.6,len:1,n:1},{x:a[0],z:a[1],dx:-g.dx,dz:-g.dz,y0:1.6,y1:0,len:3,n:9});
  const p=g.at(1,2.75);l.start={x:p[0],z:p[1],yaw:Math.atan2(-g.dx,-g.dz)};l.entry={g,door:b,y:1.6,top:T};need.splice(need.length-1,1);need.push(sm)}
 else{l.start={x:sm[0]*CS,z:sm[1]*CS};need.push(sm)}
 for(let q=-2;q<=1;q++)for(let w=-2;w<=1;w++)l.clear[ix(sm[0]+q,sm[1]+w)]=1;
 // cage gates across halls force detours through apartments
 for(let k=0,g=0;k<40&&g<4;k++){const h=pick(l.rooms.filter(q=>q.kind=='hall')),v=h.w>h.h?0:1;const at=v?ri(h.z0+3,h.z1-3):ri(h.x0+3,h.x1-3);const cs=[];let bad=0;for(let i=v?h.x0:h.z0;i<=(v?h.x1:h.z1);i++){const c=v?ix(i,at):ix(at,i);if(l.clear[c]||l.mv[c])bad=1;cs.push(c)}if(bad)continue;cs.forEach(c=>{l.mv[c]=1});if(!okAll()){cs.forEach(c=>l.mv[c]=0);continue}g++;l.gates.push({v,x:v?(h.x0+h.x1+1)/2*CS:(at+.5)*CS,z:v?(at+.5)*CS:(h.z0+h.z1+1)/2*CS,w:cs.length*CS});cs.forEach(c=>l.clear[c]=1)}
 // ---- lights
 const light=(x,y,z,col,I,rad,mode,o={})=>{if(l.lights.length>=NL)return -1;l.lights.push({x,y,z,c:new THREE.Color(col),I,r:rad,mode,on:1,v:0,t:r()*9,mains:1,...o});return l.lights.length-1};
 const WARM=['#ffb45e','#ff9d42','#ffc77e'],COOL=['#cfe6c8','#b8dcd6','#d6e8e0'];
 const mode=()=>{const k=r();return k<.86?'steady':k<.93?'flicker':k<.97?'dying':'dead'};
 light(l.exit.x+l.exit.dx*.6,CH-.55,l.exit.z+l.exit.dz*.6,fi==7?'#8fb4ff':'#ff2a18',1.7,7.5,'steady',{mains:0,type:'exit'});
 {const g=l.exit.g,a=g.at(2.5,3.88),b=g.at(1,.14);light(a[0],Y1+2.15,a[1],'#dfe8d8',1.7,6.5,'steady',{mains:0,type:'cage'});light(b[0],Y2+2.35,b[1],fi==7?'#9fc0ff':'#ff7a4c',2.6,6,'steady',{mains:0,type:'cage'});if(l.entry){const c=l.entry.g.at(1,3.86);light(c[0],1.6+2.02,c[1],'#ffd9a0',1.7,7,'steady',{mains:0,type:'cage'});const d=l.entry.g.at(3.4,-.9);light(d[0],CH-.35,d[1],'#cfe0d0',1.5,7,'steady',{type:'cage'})}}
 const lamp=(x,z,v)=>{const warm=r()<F.warm;const m=F.dark&&r()<.4?'dead':mode();
  if(warm){const y=CH-.75,i=light(x,y,z,pick(WARM),1.75,8.2,m,{type:'bulb'});if(i<0)return;if(!B.mesh('hanging_industrial_lamp',x,CH,z,r()*6,.62)){B.box('plain',x,y+.1,z,.03,.65,.03,[.1,.1,.09])}B.cyl('plain',x,y-.03,z,.05,.09,[1,1,1],{em:4,ei:i,n:7,r2:.03})}
  else{const y=CH-.2,i=light(x,y-.1,z,pick(COOL),1.6,8,m,{type:'tube'});if(i<0)return;const a=v?.16:1.3,b=v?1.3:.16;B.box('metal',x,y+.02,z,a+.04,.08,b+.04,[.75,.75,.7]);for(const s of[-1,1]){B.box('metal',x+(v?0:s*.62),y-.05,z+(v?s*.62:0),v?.1:.05,.07,v?.05:.1,[.6,.6,.56]);B.tube([[x+(v?0:s*.4),y+.09,z+(v?s*.4:0)],[x+(v?0:s*.4),CH,z+(v?s*.4:0)]],.008,[.2,.2,.2])}const n=v?[0,1]:[1,0];B.box('plain',x,y-.045,z,n[0]?1.18:.035,.035,n[1]?1.18:.035,[1,1,1],{em:4.5,ei:i})}};
 const halls=l.rooms.filter(q=>q.kind=='hall');
 for(const h of halls){const v=h.h>h.w,len=v?h.h:h.w;for(let i=5+ri(0,3);i<len-3;i+=ri(18,26)){const x=v?(h.x0+h.x1+1)/2*CS:(h.x0+i)*CS,z=v?(h.z0+i)*CS:(h.z0+h.z1+1)/2*CS;if(r()<F.dim+.2)lamp(x,z,v)}}
 for(const q of flats)if(q!==ex&&(q===st||r()<F.dim+.1)){const m=mid(q);lamp(m[0]*CS,m[1]*CS,q.h>q.w)}
 // marks on the floor, each on its own thin layer so none of them fight
 let layer=0;const splot=(x,z,s,id,rot,s2=s)=>{const c=ix(Math.floor(x/CS),Math.floor(z/CS));if(c<0||c>=N||l.rid[c]<0||l.stair[c])return;const R_=Math.max(s,s2);for(let a=0;a<6.2;a+=.785){const k=ix(Math.floor((x+Math.cos(a)*R_)/CS),Math.floor((z+Math.sin(a)*R_)/CS));if(l.stair[k])return}const y=.006+(layer++%14)*.0011,U=PU(id),a=Math.cos(rot),b=Math.sin(rot),P=(u,v)=>[x+u*a+v*b,y,z-u*b+v*a];B.quad('post',[P(-s,s2),P(s,s2),P(s,-s2),P(-s,-s2)],[0,1,0],[[U[0],U[1]],[U[2],U[1]],[U[2],U[3]],[U[0],U[3]]],[.8,.8,.8])};
 // ---- props
 const place=(q,w,d,h,draw,o={})=>{for(let k=0;k<14;k++){const s=o.mid?0:ri(0,3);let W=s%2?d:w,Dp=s%2?w:d;let x0,z0;
   if(o.mid){x0=ri(q.x0+2,q.x1-W-1);z0=ri(q.z0+2,q.z1-Dp-1)}else if(s==0){z0=q.z0;x0=ri(q.x0,q.x1-W+1)}else if(s==2){z0=q.z1-Dp+1;x0=ri(q.x0,q.x1-W+1)}else if(s==1){x0=q.x0;z0=ri(q.z0,q.z1-Dp+1)}else{x0=q.x1-W+1;z0=ri(q.z0,q.z1-Dp+1)}
   if(x0<q.x0||z0<q.z0||x0+W-1>q.x1||z0+Dp-1>q.z1)continue;let bad=0;const cs=[];for(let z=z0;z<z0+Dp;z++)for(let x=x0;x<x0+W;x++){const c=ix(x,z);if(l.mv[c]||l.clear[c]||l.ai[c]||l.stair[c]||l.rid[c]!=q.id)bad=1;cs.push(c)}
   if(!bad&&!o.mid&&h>.95){const dx=[0,-1,0,1][s],dz=[-1,0,1,0][s];for(const c of cs)if(l.win[c+dx+dz*GW]>=0)bad=1}
   if(bad)continue;cs.forEach(c=>l.mv[c]=1);if(!okAll()){cs.forEach(c=>l.mv[c]=0);continue}cs.forEach(c=>{l.vh[c]=h;if(o.open)l.open[c]=1});
   B.tf((x0+W/2)*CS,(z0+Dp/2)*CS,s);draw(w*CS,d*CS,(x,z)=>[B.T.x+x*B.T.c+z*B.T.s,B.T.z-x*B.T.s+z*B.T.c]);B.T=null;return cs}return null};
 const dk=[.35,.33,.28],has=k=>!!prop(k);l.dyn=[];
 const jit=a=>(r()-.5)*a;
 // clutter for the top of a surface: y height, w x d usable area
 const SM=['brass_pot_01','brass_pan_01','boombox','vintage_microwave','cassette_player','metal_toolbox','plastic_crate_01','mantel_clock_01'].filter(has);
 const bottle=(x,y,z)=>{const c=pick([[.16,.3,.16],[.35,.2,.08],[.3,.32,.3],[.1,.18,.25]]),h=.17+r()*.1;B.cyl('plain',x,y,z,.034,h,c,{n:8,open:1});B.cyl('plain',x,y+h,z,.034,.05,c,{r2:.013,n:8});B.cyl('plain',x,y+h+.05,z,.013,.04,c,{n:6})};
 const bowl=(x,y,z)=>{B.cyl('plain',x,y,z,.035,.055,[.78,.78,.74],{r2:.075,n:9,open:1});B.cyl('plain',x,y+.045,z,.06,.004,pick([[.4,.2,.08],[.6,.55,.4],[.35,.12,.06]]),{n:8})};
 l.sets=[];const COLB=[[.16,.3,.16],[.35,.2,.08],[.3,.32,.3],[.1,.18,.25]];
 const clutter=(y,w,d,n,list=SM,fixed)=>{if(!fixed)return setOut(y,w,d,n,list);let x=-w/2+.12;for(let i=0;i<n&&x<w/2-.1;i++){const k=r()<.45&&list.length?pick(list):null,p=k&&prop(k);if(p&&p.sp[0]<w/2+.1&&p.sp[2]<d+.15&&x+p.sp[0]<w/2+.05){B.mesh(k,x+p.sp[0]/2,y,jit(d*.2),jit(.5));x+=p.sp[0]+.05}else if(r()<.6){bottle(x,y,jit(d*.6));x+=.09+r()*.08}else{bowl(x+.03,y,jit(d*.5));x+=.18}x+=r()*.12}};
 const setOut=(y,w,d,n,list)=>{const it=[],T=B.T,put=(k,x,z,h,rad,o)=>it.push({k,x:T?T.x+x*T.c+z*T.s:x,y,z:T?T.z-x*T.s+z*T.c:z,h,rad,rot:r()*6.283,...o});let x=-w/2+.12;for(let i=0;i<n&&x<w/2-.1;i++){const k=r()<.45&&list.length?pick(list):null,p=k&&prop(k);if(p&&p.sp[0]<w/2+.1&&p.sp[2]<d+.15&&x+p.sp[0]<w/2+.05){const a=jit(.5);put(k,x+p.sp[0]/2,jit(d*.2),p.sp[1],Math.max(p.sp[0],p.sp[2])/2,{rot:(T?Math.atan2(T.s,T.c):0)+a});x+=p.sp[0]+.05}else if(r()<.6){put('bottle',x,jit(d*.6),.27,.036,{v:ri(0,7)});x+=.09+r()*.08}else{put('bowl',x+.03,jit(d*.5),.06,.075,{v:ri(0,2)});x+=.18}x+=r()*.12}if(it.length)l.sets.push({y,it})};
 const std=(k,o={})=>q=>{const p=prop(k);if(!p)return null;const sc=o.sc||1,w=Math.max(1,Math.ceil(p.sp[0]*sc/CS-.12)),d=Math.max(1,Math.ceil(p.sp[2]*sc/CS-.12));return place(q,w,d,(o.h||p.sp[1])*sc,(W,D)=>{B.mesh(k,jit(.05),0,o.mid?0:-D/2+p.sp[2]*sc/2+.03,(o.rot||0)+jit(o.j??.06),sc,o.col);if(o.top)clutter(p.sp[1]*sc,p.sp[0]*sc,p.sp[2]*sc,o.top,o.list)},o)};
 const dyn=(k,x,z,rot,o={})=>{if(has(k))l.dyn.push({k,x,z,rot,...o})};
 // table with loose chairs round it: the chairs are physical
 const group=(tk,ck,n,o={})=>q=>{const p=prop(tk);if(!p)return null;const w=Math.ceil(p.sp[0]/CS-.1),d=Math.ceil(p.sp[2]/CS-.1);return place(q,w,d,p.sp[1],(W,D,at)=>{B.mesh(tk,0,0,0,(o.rot||0)+jit(.1));clutter(p.sp[1],p.sp[0]*.8,p.sp[2]*.7,o.top??4,[]);for(let i=0;i<n;i++){const a=i/n*6.283+jit(.5)+.4,R0=Math.max(p.sp[0],p.sp[2])/2+.42,c=at(Math.sin(a)*R0*(p.sp[0]>p.sp[2]*1.4?1:.95),Math.cos(a)*(p.sp[2]/2+.42));const X=Math.floor(c[0]/CS),Z=Math.floor(c[1]/CS),k=ix(X,Z);if(l.rid[k]===q.id&&!l.mv[k]&&!l.clear[k])dyn(pick([].concat(ck)),c[0],c[1],a+Math.PI+jit(.6))}},{mid:1,open:1})};
 const PR={
  bed:q=>place(q,4,2,.6,(w,d)=>{const c=pick([[.75,.62,.5],[.45,.6,.66],[.66,.36,.3],[.5,.56,.42]]);for(const s of[-1,1]){B.box('wood',s*(w/2-.05),0,0,.06,s<0?.95:.6,d-.06,[.7,.6,.5]);for(const z of[-1,1])B.box('wood',s*(w/2-.05),0,z*(d/2-.06),.08,s<0?1.02:.66,.08,[.62,.52,.42])}B.box('wood',0,.24,0,w-.1,.07,d-.1,[.6,.5,.4]);B.box('cloth',0,.31,0,w-.16,.17,d-.12,[.78,.74,.64]);B.box('cloth',.25,.44,0,w-.75,.09,d-.04,c);B.box('cloth',w/2-.34,.33,d/2-.03,.4,.18,.05,c);B.box('cloth',-w/2+.32,.47,jit(.1),.42,.12,d-.42,[.8,.78,.7])}),
  bunk:q=>place(q,4,2,1.75,(w,d)=>{for(const y of[.32,1.42]){B.box('metal',0,y,0,w-.08,.05,d-.08,[.6,.68,.62]);for(let x=-w/2+.2;x<w/2;x+=.24)B.box('metal',x,y-.02,0,.025,.02,d-.1,[.5,.55,.5]);const c=pick([[.75,.62,.5],[.45,.6,.66],[.66,.36,.3]]);B.box('cloth',0,y+.05,0,w-.14,.12,d-.12,[.72,.68,.6]);B.box('cloth',.2,y+.15,0,w-.8,.06,d-.06,c);B.box('cloth',-w/2+.3,y+.17,0,.38,.1,d-.4,[.8,.78,.7])}for(const a of[-1,1])for(const b of[-1,1])B.box('metal',a*(w/2-.05),0,b*(d/2-.05),.045,2.1,.045,[.55,.62,.56]);for(let y=.55;y<1.4;y+=.26)B.box('metal',w/2-.05,y,0,.03,.03,d-.12,[.55,.6,.55]);B.box('metal',0,1.72,d/2-.05,w-.1,.03,.03,[.55,.6,.55])}),
  fridge:q=>place(q,2,1,1.7,()=>{const c=pick([[.7,.74,.68],[.55,.66,.6],[.75,.7,.56]]);B.box('metal',0,.05,-.03,.62,1.68,.5,c);B.box('metal',0,.08,.235,.6,1.02,.05,c);B.box('metal',0,1.13,.235,.6,.57,.05,c);for(const[y,h]of[[.55,.45],[1.2,.28]])B.box('metal',.25,y,.285,.03,h,.03,[1,1,1]);B.box('plain',-.12,1.55,.263,.16,.05,.006,[.6,.1,.08]);if(r()<.6)B.mesh(pick(SM)||'x',0,1.73,-.02,jit(.6),.9);for(let i=0;i<4;i++)B.box('post',-.2+r()*.35,.6+r()*.9,.263,.11,.14,.004,[1,1,1],{uv:PU(ri(0,7)),front:1})}),
  tv:q=>{let c;return place(q,2,1,1.15,(w,d,W)=>{const st=has('chinese_console_table')&&r()<.4;B.box('wood',0,0,0,w-.12,.55,d-.06,[.75,.62,.5]);for(const x of[-.21,.21]){B.box('wood',x,.06,d/2-.02,.38,.42,.03,[.68,.55,.44]);B.box('metal',x*.35,.26,d/2+.005,.02,.09,.02,[.9,.8,.5])}c=W(0,.5);const id=light(c[0],.9,c[1],'#7fb2ff',1.1,4.4,'tv',{type:'tv'});if(!B.mesh('Television_01',0,.55,-.02,0,1))B.box('plain',0,.55,-.03,.6,.46,.4,[.16,.15,.13]);B.box('post',-.055,.645,.222,.36,.28,.004,[1,1,1],{uv:PU(16),em:id<0?0:1.5,ei:id,front:1})})},
  mahjong:q=>place(q,2,2,.75,(w,d,at)=>{B.box('cloth',0,.72,0,.92,.02,.92,[.1,.42,.26]);B.box('wood',0,.66,0,.94,.06,.94,[.6,.45,.32]);for(const s of[-1,1]){B.box('wood',s*.475,.7,0,.05,.06,1,[.7,.5,.34]);B.box('wood',0,.7,s*.475,1,.06,.05,[.7,.5,.34]);for(const z of[-1,1])B.box('wood',s*.42,0,z*.42,.06,.66,.06,[.5,.38,.28])}{const it=[],put=(x,z,h)=>{const q=at(x,z);it.push({k:'tile',x:q[0],y:.742,z:q[1],h,rad:.025,rot:0,v:h>.03?0:1})};for(let i=0;i<4;i++)for(let k=0;k<13;k++){const a=(k-6)*.043,b=.33,[x,z]=[[a,b],[a,-b],[b,a],[-b,a]][i];put(x+jit(.006),z,.05)}for(let i=0;i<24;i++)put(jit(.4),jit(.4),.026);l.sets.push({y:.742,it})}for(let i=0;i<4;i++){const a=i*1.5708+jit(.3),c=at(Math.sin(a)*.95,Math.cos(a)*.95),k=ix(Math.floor(c[0]/CS),Math.floor(c[1]/CS));if(l.rid[k]===q.id&&!l.mv[k]&&!l.clear[k])dyn(pick(['plastic_monobloc_chair_01','metal_stool_02','folding_wooden_stool']),c[0],c[1],a+Math.PI)}},{mid:1,open:1}),
  counter:q=>place(q,ri(4,6),1,.85,(w,d)=>{B.box('tile',0,0,-.03,w,.8,d-.06,[.95,.95,.88]);B.box('metal',0,.8,0,w+.02,.045,d+.02,[1,1.02,.98]);B.box('metal',0,.845,-d/2+.02,w,.12,.025,[.9,.92,.88]);for(let x=-w/2+.35;x<w/2-.2;x+=.6){B.box('wood',x,.08,d/2-.045,.54,.62,.03,[.7,.62,.5]);B.box('metal',x+.2,.42,d/2-.022,.02,.12,.02,[.9,.9,.85])}B.box('metal',-w/2+.45,.846,.0,.5,.012,.36,[.35,.36,.35]);B.tube([[-w/2+.45,.85,-.2],[-w/2+.45,1.08,-.2],[-w/2+.45,1.1,-.06]],.016,[.7,.7,.7]);T_(.3,()=>clutter(.845,w-1,d*.8,7))}),
  altar:q=>place(q,2,1,1.1,(w,d,W)=>{const c=W(0,.5),id=light(c[0],1.05,c[1],'#ff3a18',1.35,5.4,'candle',{mains:0,type:'altar'});B.box('wood',0,0,0,.86,.62,.4,[.55,.12,.08]);B.box('wood',0,.62,0,.96,.05,.48,[.62,.14,.1]);for(const s of[-1,1]){B.box('wood',s*.36,.67,-.08,.05,.7,.24,[.7,.16,.1]);B.cyl('plain',s*.25,.67,.13,.03,.1,[.8,.62,.2],{n:8});B.box('plain',s*.25,.77,.13,.026,.1,.026,[1,.25,.1],{em:3,ei:id})}B.box('wood',0,1.35,-.06,.9,.07,.34,[.72,.18,.1]);B.box('wood',0,1.42,-.06,.7,.05,.26,[.85,.6,.2]);B.box('wood',0,.66,-.2,.8,.72,.03,[.5,.12,.08]);B.box('post',0,.69,-.17,.62,.64,.01,[1,1,1],{uv:PU(23),em:id<0?0:1.3,ei:id,front:1});if(has('brass_pot_01'))B.mesh('brass_pot_01',0,.67,.08,0,.6);for(let i=0;i<5;i++)B.box('plain',jit(.1),.78,.08+jit(.08),.005,.2,.005,[.7,.4,.3]);for(let i=0;i<3;i++)B.cyl('plain',-.12+i*.12,.67,.02,.035,.05,[.9,.45,.12],{r2:.02,n:7})}),
  vend:q=>place(q,2,2,1.85,(w,d,W)=>{const c=W(0,.75),id=light(c[0],1.25,c[1],'#6fe6ee',1.6,6.4,'steady',{type:'vend'});const k=pick([[.55,.14,.12],[.2,.4,.5],[.7,.72,.68]]);B.box('metal',0,.06,-.06,.94,1.84,.78,k);B.box('metal',0,.02,-.06,.9,.05,.74,dk);B.box('post',-.1,.78,.336,.66,1.02,.01,[1,1,1],{uv:PU(18),em:id<0?0:1.1,ei:id,front:1});for(const x of[-.44,.24])B.box('metal',x,.76,.345,.03,1.06,.03,[.8,.8,.78]);for(const y of[.76,1.8])B.box('metal',-.1,y,.343,.7,.03,.026,[.8,.8,.78]);B.box('metal',.36,.85,.335,.17,.7,.03,[.3,.32,.32]);B.box('plain',.36,1.35,.355,.1,.08,.01,[.2,1,.5],{em:id<0?0:1.4,ei:id});B.box('plain',-.1,.24,.335,.6,.24,.03,[.05,.05,.05]);B.box('metal',-.1,.48,.35,.64,.03,.03,[.6,.6,.58])}),
  cab:q=>place(q,2,2,1.75,(w,d,W)=>{const cc=pick(['#ff5aa8','#5ab4ff','#b06bff','#58ffa8']),c=W(0,.6),id=r()<.4?light(c[0],1.25,c[1],cc,1.5,5.5,'tv',{type:'cab'}):-1,k=pick([[.12,.12,.26],[.5,.08,.06],[.1,.28,.22],[.35,.2,.05]]);for(const s of[-1,1]){B.box('wood',s*.36,0,-.12,.04,1.78,.62,k);B.box('wood',s*.36,.0,.24,.04,.98,.22,k);B.box('plain',s*.383,.3,-.1,.004,.9,.1,[1,.8,.3])}B.box('metal',0,.05,-.1,.68,.8,.56,[.16,.16,.17]);B.box('metal',0,.86,.16,.68,.07,.36,[.24,.24,.25]);B.box('plain',0,.95,-.22,.68,.72,.36,[.05,.05,.06]);B.box('post',0,1,-.035,.52,.5,.01,[1,1,1],{uv:PU(17),em:id<0?1.2:1.6,ei:id,front:1});B.box('post',0,1.56,.09,.68,.2,.05,[1,1,1],{uv:PU(17),em:id<0?.8:1.1,ei:id});for(const x of[-.18,.1]){B.cyl('metal',x,.93,.2,.012,.08,[.7,.7,.7],{n:6});B.cyl('plain',x,1,.2,.024,.04,[.85,.08,.06],{n:8});for(let i=0;i<3;i++)B.cyl('plain',x+.07+i*.045,.93,.21-i*.012,.016,.014,pick([[.9,.8,.1],[.1,.6,.9],[.9,.1,.1]]),{n:8})}B.box('metal',0,.5,.19,.3,.24,.02,[.45,.45,.45]);const p=W(0,.95),e=ix(Math.floor(p[0]/CS),Math.floor(p[1]/CS));if(l.rid[e]===q.id&&!l.mv[e]&&r()<.7)dyn('metal_stool_01',p[0],p[1],r()*6)}),
  gurney:q=>place(q,4,2,.85,(w,d)=>{for(const z of[-1,1])B.box('metal',0,.62,z*(d/2-.14),w-.12,.05,.04,[1,1,.98]);B.box('metal',0,.66,0,w-.14,.03,d-.24,[.9,.9,.88]);B.box('cloth',.12,.69,0,w-.6,.1,d-.26,[.36,.58,.52]);B.box('cloth',-w/2+.42,.76,0,.55,.1,d-.28,[.34,.55,.5]);B.box('cloth',-w/2+.34,.86,0,.32,.08,d-.44,[.85,.86,.82]);for(const x of[-.72,.72])for(const z of[-1,1]){B.box('metal',x,.1,z*(d/2-.16),.035,.52,.035,[.9,.9,.9]);B.cyl('plain',x,.0,z*(d/2-.16),.05,.09,[.08,.08,.08],{n:8})}B.tube([[w/2-.2,.7,-d/2+.12],[w/2-.2,1.95,-d/2+.12],[w/2-.05,1.98,-d/2+.12]],.014,[.8,.8,.8]);B.box('plain',w/2-.07,1.62,-d/2+.12,.1,.24,.04,[.75,.35,.3])}),
  bench:q=>place(q,4,2,.98,(w,d)=>{B.box('wood',0,.8,-.08,w,.07,.72,[.85,.7,.52]);for(const x of[-.88,.88])for(const z of[-.36,.2])B.box('metal',x,0,z,.06,.8,.06,[.4,.46,.42]);B.box('metal',0,.2,-.08,w-.1,.03,.6,[.45,.5,.46]);B.box('metal',0,.87,-.44,w,.62,.03,[.5,.54,.5]);for(let i=0;i<9;i++)B.box('metal',-.85+i*.21,1.02+r()*.12,-.415,.03,.14+r()*.16,.02,pick([[.8,.8,.8],[.7,.2,.1],[.3,.3,.3]]));for(const[k,x]of[['bench_vice_01',-.6],['metal_toolbox',.3]])B.mesh(k,x,.87,-.02+jit(.1),jit(.8));T_(0,()=>{B.mesh('metal_jerrycan_green',.5,.23,-.05,.2);B.mesh('plastic_crate_02',-.3,.23,-.05,.1)})}),
  mach:q=>place(q,3,2,1.5,(w,d)=>{const g=[.36,.52,.44];B.box('metal',0,0,0,1.3,.16,.86,[.25,.27,.26]);B.box('metal',-.15,.16,0,.9,.72,.7,g);B.box('metal',-.42,.88,-.02,.34,.62,.5,g);B.box('metal',.08,1.22,-.02,.7,.2,.3,g);B.cyl('metal',.32,.92,-.02,.05,.3,[1,1,1],{n:9});B.cyl('metal',.32,.88,-.02,.17,.05,[.8,.8,.78],{n:12});B.cyl('metal',.56,.3,.1,.2,.5,[.5,.5,.48],{n:12});B.box('plain',-.15,.5,.36,.34,.22,.02,[.7,.55,.1]);for(let i=0;i<4;i++)B.cyl('plain',-.27+i*.08,.54,.36,.018,.02,[.8,.1,.08],{n:7});B.tube([[-.42,1.5,0],[-.42,CH,0]],.03,[.3,.3,.3])}),
  shelfA:std('worn_metal_rack',{h:1.9}),shelfB:std('steel_frame_shelves_03',{h:2.3}),shelfC:std('wooden_bookshelf_worn',{h:2}),shelfD:q=>place(q,2,1,1.9,(w,d)=>{if(!B.mesh('Shelf_01',0,0,-d/2+.16,0))return;for(const y of[.12,.52,.93,1.34,1.74])clutter(y,.9,.2,6,SM,1)}),
  cabA:std('chinese_cabinet',{h:2.4}),cabB:std('painted_wooden_cabinet',{top:4}),cabC:std('painted_wooden_cabinet_02',{h:2.1}),cabD:std('GothicCabinet_01',{h:1.8}),drawer:std('vintage_wooden_drawer_01',{top:3}),
  console:std('chinese_console_table',{top:7}),sofa:std('chinese_sofa'),sofa2:std('sofa_03'),arm:std('chinese_armchair'),screen:std('chinese_screen_panels',{h:1.7}),desk:std('metal_office_desk',{top:6}),stove:std('electric_stove',{top:2}),reg:std('CashRegister_01',{h:.6}),
  teagrp:group('chinese_tea_table',['chinese_stool','folding_wooden_stool'],3),dine:group('painted_wooden_table',['painted_wooden_chair_01','plastic_monobloc_chair_01','folding_wooden_stool'],5,{top:9}),dine2:group('wooden_table_02',['plastic_monobloc_chair_01','metal_stool_02'],3,{top:5}),
  crate:q=>place(q,ri(2,3),2,.95,(w)=>{let x=-w/2+.32;while(x<w/2-.2){const k=pick(['wooden_crate_01','wooden_crate_02']);if(!has(k))return;B.mesh('wooden_crate_02',x,0,-.05,jit(.2)+(r()<.5?0:3.14),.95);if(r()<.65)B.mesh('wooden_crate_01',x+jit(.05),.44,-.1,1.57+jit(.3),.95);if(r()<.4)B.mesh('cardboard_box_01',x,.78,-.1,jit(.8));x+=.6}}),
  drum:q=>place(q,ri(1,2),1,.9,(w)=>{for(let x=-w/2+.25;x<w/2;x+=.5)B.mesh(pick(['Barrel_01','Barrel_02','barrel_03']),x,0,0,r()*6,.88)}),
  boxes:q=>place(q,2,1,.8,(w)=>{for(const[x,y]of[[-.24,0],[.22,0],[-.05,.33]])if(r()<.9)B.mesh('cardboard_box_01',x+jit(.05),y,jit(.06),r()<.5?jit(.3):1.57+jit(.3),1.02)}),
  pcrate:q=>place(q,1,1,.8,()=>{for(let i=0;i<ri(2,4);i++)B.mesh('plastic_crate_01',jit(.04),i*.255,jit(.04),1.57+jit(.12),1.02)}),
  baskets:q=>place(q,2,1,.6,()=>{for(let i=0;i<3;i++){const x=[-.25,.22,0][i],y=[0,0,.36][i];B.cyl('wood',x,y,0,.17,.36,[1.1,.75,.42],{r2:.23,n:12});for(let k=1;k<4;k++)B.cyl('wood',x,y+k*.09,0,.18+k*.015,.02,[.8,.52,.28],{n:12,open:1})}}),
  trash:q=>place(q,1,1,.5,()=>{if(has('garbage_bag_01')&&r()<.7){B.mesh('garbage_bag_01',jit(.1),0,0,r()*6);return}for(let i=0;i<4;i++)B.cyl('plain',jit(.3),i*.08,jit(.3),.2,.24,[.05,.05,.055],{r2:.08,n:9})}),
  bin:std('metal_trash_can',{sc:.62}),util:std('utility_box_01'),util2:std('utility_box_02'),chest:std('metal_tool_chest',{top:2}),ext:std('korean_fire_extinguisher_01'),jerry:std('metal_jerrycan_green'),wheel:std('wheelchair_01',{j:1}),tyre:std('old_tyre'),cable:std('hand_truck'),wfloor:q=>{const p=has('wet_floor_sign_01')&&q;if(p){const c=[ri(q.x0+1,q.x1-1),ri(q.z0+1,q.z1-1)];if(!l.mv[ix(...c)])dyn('wet_floor_sign_01',c[0]*CS,c[1]*CS,r()*6)}},
  gothic:std('painted_wooden_bench'),
 };
 function T_(dx,f){f()}
 const KIT={well:['boxes','bin','trash','util2','pcrate','ext','drum','tyre'],bed:['bed','cabA','tv','sofa','teagrp','bunk','shelfC','cabB','altar','fridge','screen','boxes','dine2','drawer','cabC'],kitchen:['counter','stove','fridge','dine','counter','shelfA','pcrate','baskets','cabB','drum','bin','trash','altar'],store:['shelfB','crate','shelfA','boxes','drum','shelfB','crate','pcrate','tyre','util2','boxes','jerry','trash','shelfA'],shrine:['altar','console','altar','arm','arm','cabA','screen','teagrp','console','baskets'],gamble:['mahjong','mahjong','vend','sofa','mahjong','tv','reg','sofa2','pcrate','console','bin'],meat:['counter','counter','baskets','dine','fridge','drum','counter','pcrate','stove','bin','trash'],arcade:['cab','cab','cab','cab','cab','cab','vend','cab','sofa2','reg','bin'],clinic:['gurney','gurney','desk','chest','cabB','wheel','screen','shelfA','fridge','bin','counter'],work:['bench','mach','desk','chest','bench','shelfB','drum','mach','tyre','jerry','util','boxes','crate'],stairs:['crate','trash','drum','boxes']};
 for(const q of flats){const area=q.w*q.h,want=q===ex?3:q.kind=='well'?5:Math.min(18,Math.round(area/17));for(let k=0;k<want;k++){const K=KIT[q.kind],n=k<K.length?K[k]:pick(K);PR[n]&&PR[n](q)}
  for(let k=0;k<Math.min(5,area/60);k++){const x=(q.x0+1+r()*(q.w-2))*CS,z=(q.z0+1+r()*(q.h-2))*CS,c=ix(Math.floor(x/CS),Math.floor(z/CS));if(!l.mv[c]&&!l.stair[c]&&!l.ai[c]&&!l.clear[c])dyn(pick(['cardboard_box_01','plastic_crate_01','folding_wooden_stool','metal_stool_02','brass_pot_01','plastic_crate_02']),x,z,r()*6)}
  if(r()<.6&&q!==ex&&q.kind!='well')B.mesh('ceiling_fan',(q.x0+q.x1+1)/2*CS+1.6,CH,(q.z0+q.z1+1)/2*CS+1,r()*6,.9)}
 for(const h of halls){const n=Math.floor((h.w*h.h)/30);for(let k=0;k<n;k++){const pk=pick(['crate','trash','baskets','drum','boxes','altar','shelfA','trash','util','util2','pcrate','bin','ext','cabB','console','gothic',F.neon?'vend':'pcrate','bed','sofa']);PR[pk](h)}for(let k=0;k<n*.35;k++){const x=(h.x0+.6+r()*(h.w-1.2))*CS,z=(h.z0+.6+r()*(h.h-1.2))*CS;if(!l.mv[ix(Math.floor(x/CS),Math.floor(z/CS))]&&!l.clear[ix(Math.floor(x/CS),Math.floor(z/CS))])dyn(pick(['cardboard_box_01','plastic_crate_01','plastic_crate_02','metal_stool_02','cardboard_box_01']),x,z,r()*6)}}
 // ---- the courtyard: food stalls, tables, and four storeys of other people's lives looking down
 {const q=l.rooms[l.court],cx=(q.x0+q.x1+1)/2*CS,cz=(q.z0+q.z1+1)/2*CS;q.wall='conc';light(cx,COURT-.6,cz,'#6f8fc0',.9,13,'steady',{mains:0,type:'sky'});
  for(const[k,n]of[['counter',3],['dine',3],['dine2',3],['vend',2],['cab',F.neon?4:1],['mahjong',2],['pcrate',3],['drum',2],['baskets',2],['bin',2],['altar',1],['crate',2],['trash',2],['util2',1]])for(let i=0;i<n;i++)PR[k](q);
  const sides=[[cx,q.z0*CS,0,q.w*CS],[q.x0*CS,cz,1,q.h*CS],[cx,(q.z1+1)*CS,2,q.w*CS],[(q.x1+1)*CS,cz,3,q.h*CS]];
  const backed=u=>{const t=B.T;for(const o of[-.4,-.2,0,.2,.4]){const a=t.x+(u+o)*t.c-t.s*.25,b=t.z-(u+o)*t.s-t.c*.25,c=ix(Math.floor(a/CS),Math.floor(b/CS));if(l.rid[c]>=0||l.win[c]>=0)return false}return true};
  for(const[x,z,s,len]of sides){for(const y of[CH+.55,CH+2.55]){for(let u=-len/2+.9;u<len/2-.6;u+=1.75+r()*.5){B.tf(x,z,s);const w=1.05,h=1.1,lit=r()<.45;B.box('conc',u,y-.06,.03,w+.2,.06,.14,[.8,.78,.72]);B.box('post',u,y,.03,w,h,.01,lit?[1,.95,.85]:[.22,.26,.3],{uv:PU(24),em:lit?.5+r()*.5:0,ei:-1,front:1});for(const a of[-1,0,1])B.box('metal',u+a*w/2,y,.05,.05,h,.05,[.3,.33,.3]);for(const b of[0,.5,1])B.box('metal',u,y+b*h-.02,.05,w,.04,.05,[.3,.33,.3]);
     if(r()<.42){const g=pick([[.45,.55,.45],[.55,.35,.22],[.5,.5,.48]]);B.box('conc',u,y-.5,.4,w+.5,.1,.8,[.7,.68,.62]);for(let k=-w/2-.2;k<=w/2+.21;k+=.13)B.box('metal',u+k,y-.4,.77,.02,.8,.02,g);B.box('metal',u,y+.38,.77,w+.46,.04,.04,g);for(const e of[-1,1]){B.box('metal',u+e*(w/2+.22),y+.38,.4,.04,.04,.76,g);for(let k=.1;k<.75;k+=.15)B.box('metal',u+e*(w/2+.22),y-.4,k,.02,.8,.02,g)}for(let k=0;k<3;k++)if(r()<.7)B.box('cloth',u-.35+k*.35,y+.02,.8,.28,.4+r()*.2,.03,pick([[.8,.78,.7],[.55,.2,.16],[.25,.38,.5],[.62,.58,.3]]));if(r()<.5)B.mesh('plastic_crate_01',u+.3,y-.4,.3,r())}
     else if(r()<.55){B.box('metal',u+.1,y-.62,.24,.66,.44,.4,[.85,.85,.78]);B.cyl('plain',u+.1,y-.4,.44,.15,.012,[.1,.1,.1],{n:10});B.box('metal',u+.1,y-.66,.24,.5,.04,.44,[.4,.35,.3]);B.tube([[u+.35,y-.6,.1],[u+.38,backed(u+.38)?0:CH,.06]],.018,[.75,.73,.68])}
     else if(r()<.5){B.tube([[u-.5,y+h-.05,.05],[u-.5,y+h-.02,.95]],.012,[.7,.6,.4]);for(let k=0;k<3;k++)B.box('cloth',u-.5,y+h-.62,.3+k*.26,.02,.58,.22,pick([[.8,.78,.7],[.5,.2,.16],[.25,.36,.45]]))}
     B.T=null}}
   B.tf(x,z,s);for(let k=0;k<5;k++){let u=jit(len*.9);const w=.05+r()*.08;for(let t=0;t<12&&!backed(u);t++)u=jit(len*.9);if(!backed(u))continue;B.box('metal',u,0,w/2+.02,w,COURT,w,pick([[.6,.55,.45],[.4,.5,.46],[.62,.4,.28]]));for(let y=1;y<COURT;y+=1.8)B.box('metal',u,y,w/2+.02,w*1.7,.05,w*1.7,[.4,.36,.3])}B.box('conc',0,CH-.05,.12,len,.16,.24,[.8,.78,.7]);B.T=null}
  // wires and laundry strung across the void
  for(let k=0;k<11;k++){const y=CH+.4+r()*3.4,a=jit(q.w*CS*.8),b=a+jit(4),pts=[];for(let i=0;i<=10;i++){const t=i/10;pts.push([cx+a+(b-a)*t,y-Math.sin(t*3.14)*(.15+r()*.02+k*.03),q.z0*CS+q.h*CS*t])}B.tube(pts,.012,[.05,.05,.05]);if(k<4)for(let i=2;i<9;i++)if(r()<.7){const p=pts[i];B.box('cloth',p[0],p[1]-.6,p[2],.42,.58,.025,pick([[.75,.72,.65],[.5,.2,.16],[.25,.36,.45],[.6,.55,.3]]))}}}
 // ---- neon. it earns its keep where the lamps do not reach
 const NC=['#ff3355','#ff8a1f','#38ff9c','#ffd23a','#4fc3ff','#ff5fd0','#ff3b2a','#59ffe0','#ff4fa0','#8a7bff','#ff6a2a','#41ff6a','#ff2f6d','#ffc24a','#3fd8ff','#ff4040','#ff3355','#38ff9c','#4fc3ff','#ff5fd0','#ffb02a','#ff3b2a','#59ffe0','#c07bff'];
 const neonH=(x,y,z,ax,w,id,o={})=>{const h=w/4,li=light(x+(o.ox||0),y+h*.2,z+(o.oz||0),NC[id],o.I||2,o.R||8.5,'steady',{type:'neon'});if(li<0)return;B.tf(x,z,ax);B.box('metal',0,y,0,w+.12,h+.1,.1,[.16,.16,.17]);const U=NU(id);for(const f of[1,-1]){if(o.one&&f<0)continue;B.quad('neon',f>0?[[-w/2,y+.05,.056],[w/2,y+.05,.056],[w/2,y+.05+h,.056],[-w/2,y+.05+h,.056]]:[[w/2,y+.05,-.056],[-w/2,y+.05,-.056],[-w/2,y+.05+h,-.056],[w/2,y+.05+h,-.056]],[0,0,f],[[U[0],U[1]],[U[2],U[1]],[U[2],U[3]],[U[0],U[3]]],[1,1,1],2.1,li)}if(o.hang)for(const a of[-1,1])B.box('metal',a*w*.42,y+h+.1,0,.025,Math.max(.05,o.hang-y-h-.1),.025,[.3,.3,.3]);else B.tube([[-w*.3,y+h,-.05],[-w*.32,y+h+.4,-.1]],.012,[.08,.08,.08]);B.T=null;return li};
 const neonV=(p,y,h,id,o={})=>{const w=h/4,c=[p.x+p.nx*(w/2+.22),p.z+p.nz*(w/2+.22)],li=light(c[0],y+h/2,c[1],NC[16+id],o.I||2.1,o.R||8.5,'steady',{type:'neon'});if(li<0)return;B.tf(c[0],c[1],p.s%2?0:1);B.box('metal',0,y,0,w+.1,h+.1,.11,[.16,.16,.17]);const U=NU(32+id);for(const f of[1,-1])B.quad('neon',f>0?[[-w/2,y+.05,.06],[w/2,y+.05,.06],[w/2,y+.05+h,.06],[-w/2,y+.05+h,.06]]:[[w/2,y+.05,-.06],[-w/2,y+.05,-.06],[-w/2,y+.05+h,-.06],[w/2,y+.05+h,-.06]],[0,0,f],[[U[0],U[1]],[U[2],U[1]],[U[2],U[3]],[U[0],U[3]]],[1,1,1],2.1,li);B.T=null;for(const a of[.12,.88])B.tube([[p.x,y+h*a,p.z],[c[0]-p.nx*w/2,y+h*a,c[1]-p.nz*w/2]],.018,[.25,.25,.25])};
 l.neonH=neonH;l.neonV=neonV;
 // gas cylinders are live objects
 for(let k=0;k<(fi==2?9:5);k++){const q=pick(l.rooms.filter(q=>q!==st));const cs=place(q,1,1,.9,()=>{});if(cs)l.tanks.push({x:(cs[0]%GW+.5)*CS,z:(Math.floor(cs[0]/GW)+.5)*CS,cell:cs[0],ok:1})}
 if(!okAll())return null;
 flood(ix(sm[0],sm[1]));
 // free spots
 for(let i=0;i<N;i++)if(l.node[i]&&D[i]<0)l.node[i]=0;// nooks a man can squeeze into but not path out of
 const free=(q,far)=>{for(let k=0;k<30;k++){const x=ri(q.x0+1,q.x1),z=ri(q.z0+1,q.z1),c=ix(x,z);if(l.node[c]&&D[c]>(far||0))return{x:x*CS,z:z*CS,d:D[c]}}return null};l.free=free;
 const taken=[],claim=(p,w,y0,y1)=>{for(const t of taken)if(t.s==p.s&&Math.abs(t.x-p.x)+Math.abs(t.z-p.z)<(t.w+w)/2+.04&&y0<t.y1&&y1>t.y0)return false;taken.push({s:p.s,x:p.x,z:p.z,w,y0,y1});return true};
 // nothing hangs over or stands at an opening
 const opens=[...l.doors.map(d=>({x:d.x,z:d.z,v:d.v,w:1.3})),...l.decor.map(d=>({x:d.x,z:d.z,v:d.v,w:d.wd*CS+.3}))];for(const d of opens)for(const e of[-1,1])taken.push({s:d.v?(e>0?0:2):(e>0?1:3),x:d.x+(d.v?0:e*.25),z:d.z+(d.v?e*.25:0),w:d.w,y0:0,y1:2.8});
 // fuse boxes and stickers on walls
 const wallSpot=(q)=>{for(let k=0;k<30;k++){const s=ri(0,3);const x=s==1?q.x0:s==3?q.x1:ri(q.x0+1,q.x1-1),z=s==0?q.z0:s==2?q.z1:ri(q.z0+1,q.z1-1);const dx=[0,-1,0,1][s],dz=[-1,0,1,0][s],w=ix(x+dx,z+dz);if(l.rid[w]>=0||l.win[w]>=0||l.stair[ix(x,z)])continue;return{s,x:(x+.5)*CS+dx*.25,z:(z+.5)*CS+dz*.25,nx:-dx,nz:-dz,c:ix(x,z),blk:l.vh[ix(x,z)]>1}}return null};
 const stick=(p,uv,y,w,h,m='post',em=0,ei=-1)=>{// flat things need wall behind their whole width
  const ok=u=>{const a=p.x+(p.s%2?0:u),b=p.z+(p.s%2?u:0),c=ix(Math.floor((a-p.nx*.12)/CS),Math.floor((b-p.nz*.12)/CS)),f=ix(Math.floor((a+p.nx*.12)/CS),Math.floor((b+p.nz*.12)/CS));return l.rid[c]<0&&l.vh[c]>=3&&l.win[c]<0&&l.rid[f]>=0&&!l.stair[f]};let q=0;while(q<w/2&&ok(q)&&ok(-q))q+=.05;if(q<w/2){const k=q*2/w;if(k<.45)return;h*=k;w*=k}if(y+h>CH-.02)y=CH-.02-h;B.tf(p.x,p.z,p.s);B.quad(m,[[-w/2,y,.012],[w/2,y,.012],[w/2,y+h,.012],[-w/2,y+h,.012]],[0,0,1],[[uv[0],uv[1]],[uv[2],uv[1]],[uv[2],uv[3]],[uv[0],uv[3]]],[1,1,1],em,ei);B.T=null};
 for(let k=0;k<30&&l.fuses.length<3;k++){const p=wallSpot(pick(halls));if(!p||l.mv[p.c]||l.fuses.some(f=>Math.hypot(f.x-p.x,f.z-p.z)<9)||!claim(p,.7,.9,3))continue;B.tf(p.x,p.z,p.s);B.box('post',0,1,.06,.5,.55,.12,[1,1,1],{uv:PU(19)});B.T=null;l.fuses.push({x:p.x+p.nx*.4,z:p.z+p.nz*.4});B.tube([[p.x,1.5,p.z],[p.x+.02,CH,p.z+.02]],.02,[.1,.1,.1])}
 for(const q of l.rooms){const n=q.kind=='hall'?(q.w+q.h)*1.15:3+(q.w*q.h>100?2:0);for(let k=0;k<n;k++){const p=wallSpot(q);if(!p||p.blk)continue;const hx=ri(0,8);const id=hx<6?ri(0,7):pick([20,20,20,21,22,19]);const s=.38+r()*.3;if(!claim(p,id==21||id==22?1:s+.04,id==19?0:id>=8&&id<16?1.2:.7,2.3))continue;if(id==21||id==22)stick(p,PU(id),.7+r()*.4,.95,.95);else if(id==19){B.tf(p.x,p.z,p.s);B.box('post',0,1.35,.05,.4,.42,.1,[.9,.9,.85],{uv:PU(19)});B.box('metal',.06,0,.03,.04,1.35,.04,[.6,.55,.45]);B.T=null}else stick(p,PU(id),id>=8&&id<16?1.25:id==20?2:1+r()*.5,s,s*(id==20?.8:1.15))}}
 // roller shutters and sheet-metal patches so no wall runs clean
 for(const h of halls){const n=(h.w+h.h)/5;for(let k=0;k<n;k++){const p=wallSpot(h);if(!p)continue;const half=pick([1,2,2]),al=p.s%2?GW:1,o=[-GW,-1,GW,1][p.s];let bad=0;for(let i=-half-1;i<=half;i++){const c=p.c+i*al;if(l.rid[c]!=h.id||l.rid[c+o]>=0||l.win[c+o]>=0||l.panel?.[c*4+p.s])bad=1}if(bad||!claim(p,half*CS*2+.1,0,2.5))continue;l.panel=l.panel||{};for(let i=-half-1;i<=half;i++)l.panel[(p.c+i*al)*4+p.s]=1;
  const w=half*CS*2,m=pick(['shut','shut','corr','metal','wood']),H=m=='shut'?2.25:1.2+r()*1.1,c=pick([[1,1,1],[.7,.85,.8],[1,.82,.68],[.75,.72,.66]]);B.tf(p.x,p.z,p.s);const N=Math.max(1,Math.round(w/.5));for(let i=0;i<N;i++)for(let j=0;j<4;j++){const a=-w/2+w*i/N,b=-w/2+w*(i+1)/N,y0=H*j/4,y1=H*(j+1)/4;B.quad(m,[[a,y0,.035],[b,y0,.035],[b,y1,.035],[a,y1,.035]],[0,0,1],[[a/2,y0/2.3],[b/2,y0/2.3],[b/2,y1/2.3],[a/2,y1/2.3]],c)}
  for(const s of[-1,1])B.box('metal',s*w/2,0,.03,.05,H,.07,[.35,.32,.28]);B.box('metal',0,H,.05,w+.05,m=='shut'?.2:.05,m=='shut'?.2:.09,[.4,.38,.32]);B.T=null;if(m!='shut'&&r()<.7)stick({...p,x:p.x+p.nx*.03,z:p.z+p.nz*.03},PU(ri(0,7)),1.1,.5,.55)}
  // scanned fittings on the walls
  for(let k=0;k<n*.9;k++){const p=wallSpot(h);if(!p||p.blk||l.mv[p.c]||!claim(p,.6,.9,2.6))continue;const o=pick([['power_box_01',1.25],['korean_public_payphone_01',1.05],['industrial_pipe_lamp',2],['security_light',2.2],['vintage_telephone_wall_clock',1.9],['power_box_01',1.4],['industrial_wall_lamp',1.9]]);B.tf(p.x,p.z,p.s);B.mesh(o[0],0,o[1],.005,0);B.T=null}
  // risers, gutters
  for(let k=0;k<n*.8;k++){const p=wallSpot(h);if(!p||!claim(p,.3,0,3))continue;const w=.05+r()*.07;B.tf(p.x,p.z,p.s);B.box('metal',0,0,w/2+.02,w,CH,w,pick([[.55,.5,.4],[.4,.5,.46],[.6,.38,.25]]));B.box('metal',0,.9+r(),w/2+.02,w*1.6,.07,w*1.6,[.4,.36,.3]);B.T=null}}
 // hanging shop signs in the halls: neon in the dark stretches, enamel in the lit ones
 {const lit=(x,z)=>{let m=0;for(const q of l.lights)if(q.mode!='dead'&&q.mode!='dying'&&q.type!='spark'){const d=Math.hypot(q.x-x,q.z-z)/q.r;if(d<1&&los(q.x,Math.min(q.y,2),q.z,x,1.5,z))m+=(1-d*d)**2*q.I}return m};
 for(const h of halls){const v=h.h>h.w,len=v?h.h:h.w,wd=(v?h.w:h.h)*CS;for(let i=3;i<len-3;i+=4){const x=v?(h.x0+h.x1+1)/2*CS:(h.x0+i)*CS,z=v?(h.z0+i)*CS:(h.z0+h.z1+1)/2*CS,b=lit(x,z);if(l.lights.some(q=>(q.type=='bulb'||q.type=='tube'||q.type=='neon')&&Math.hypot(q.x-x,q.z-z)<1.3))continue;
   if(b<.38&&l.lights.length<NL-26){if(r()<.5)neonH(x,CH-1,z,v?0:1,Math.min(2,wd*.6),ri(0,15),{hang:CH,I:F.dark?1.9:1.7});else{const s=v?pick([1,3]):pick([0,2]);const p={s,x:v?(s==1?h.x0:h.x1+1)*CS:x,z:v?z:(s==0?h.z0:h.z1+1)*CS,nx:[0,1,0,-1][s],nz:[1,0,-1,0][s]},w=ix(Math.floor((p.x-p.nx*.2)/CS),Math.floor((p.z-p.nz*.2)/CS));if(l.rid[w]<0&&l.win[w]<0)neonV(p,1.55,1.3,ri(0,7),{I:F.dark?1.9:1.7})}}
   else if(r()<.2){const id=pick([0,1,2,3,4,5,6,7,8,9]),w=Math.min(1.7,wd*.55),hh=w*.25;B.tf(x,z,v?0:1);B.box('sign',0,CH-.42-hh,0,w,hh,.09,[1,1,1],{uv:SU(id)});for(const a of[-1,1])B.box('metal',a*w*.4,CH-.42,0,.02,.42,.02,dk);B.T=null}}}
 // rooms with no working lamp get a wall sign or a paper lantern
 for(const q of flats){const x=(q.x0+q.x1+1)/2*CS,z=(q.z0+q.z1+1)/2*CS;if(lit(x,z)>.35||q===ex)continue;const s=ri(0,3),p={s,x:s==1?q.x0*CS:s==3?(q.x1+1)*CS:x,z:s==0?q.z0*CS:s==2?(q.z1+1)*CS:z,nx:[0,1,0,-1][s],nz:[1,0,-1,0][s]};neonH(p.x+p.nx*.07,2.1,p.z+p.nz*.07,s,1.5,ri(0,15),{one:1,ox:p.nx*.6,oz:p.nz*.6,I:1.7})}
 // the courtyard wears the big ones
 const Q0=l.rooms[l.court],cx=(Q0.x0+Q0.x1+1)/2*CS,cz=(Q0.z0+Q0.z1+1)/2*CS;let ni=ri(0,15);for(let k=0;k<4;k++)neonH(cx+(k%2?1:-1)*(1+r()*3),CH+.3+k*.75,Q0.z0*CS+(k+.7)*Q0.h*CS/4.6,0,2.6+r()*.9,(ni+=5)%16,{hang:COURT,I:2.3,R:10});
 for(const[s,x,z]of[[1,Q0.x0*CS,cz-3],[1,Q0.x0*CS,cz+4],[3,(Q0.x1+1)*CS,cz-2],[3,(Q0.x1+1)*CS,cz+5],[0,cx-4,Q0.z0*CS],[2,cx+3,(Q0.z1+1)*CS]])neonV({s,x,z,nx:[0,1,0,-1][s],nz:[1,0,-1,0][s]},CH+.2+r()*.5,2.2,ri(0,7),{I:2.1,R:9})}
 for(const h of halls){const v=h.h>h.w,len=v?h.h:h.w,wd=(v?h.w:h.h)*CS;
  // cable bundles sagging along the ceiling
  for(let k=0;k<9+wd*3;k++){const off=(r()-.5)*(wd-.3),n=Math.ceil(len/5),pts=[];for(let i=0;i<=n*3;i++){const t=i/(n*3)*len*CS,y=CH-.06-Math.abs(Math.sin(i*Math.PI/3))*(.05+r()*.28),o=off+(r()-.5)*.06;pts.push(v?[x_(h.x0+h.x1+1)+o,y,h.z0*CS+t]:[h.x0*CS+t,y,x_(h.z0+h.z1+1)+o])}B.tube(pts,.013+r()*.016,pick([[.05,.05,.05],[.09,.08,.07],[.12,.05,.04],[.06,.09,.1]]))}
  for(const s of[-1,1])if(r()<.85){const o=s*(wd/2-.1),y=CH-.35-r()*.2;B.tf(v?x_(h.x0+h.x1+1)+o:(h.x0+h.x1+1)*CS/2,v?(h.z0+h.z1+1)*CS/2:x_(h.z0+h.z1+1)+o,v?1:0);B.box('metal',0,y,0,len*CS,.09,.09,[.7,.66,.55]);B.T=null}
  // broken ends that spark
  for(let k=0;k<Math.max(1,len/26);k++){const t=ri(3,len-3),o=(r()-.5)*(wd-1.2),x=v?x_(h.x0+h.x1+1)+o:(h.x0+t)*CS,z=v?(h.z0+t)*CS:x_(h.z0+h.z1+1)+o,y=CH-.65-r()*.35;B.tube([[x+.1,CH,z],[x+.04,CH-.3,z+.03],[x,y,z]],.018,[.05,.05,.05]);l.sparks.push({x,y,z,t:r()*6,li:light(x,y,z,'#a8d0ff',2.2,5,'spark',{mains:0,type:'spark'})})}}
 function x_(a){return a/2*CS}
 for(const q of flats)if(r()<.5){const n=ri(2,5);for(let k=0;k<n;k++){const z=(q.z0+1+r()*(q.h-2))*CS,pts=[];for(let i=0;i<=6;i++)pts.push([(q.x0+q.w*i/6)*CS,CH-.05-Math.sin(i/6*3.14)*(.1+r()*.3),z+r()*.1]);B.tube(pts,.014,[.06,.06,.06])}
  if(q.kind=='bed'||q.kind=='store'){const z=(q.z0+2)*CS;for(let i=0;i<4;i++){const x=(q.x0+2+i*1.6)*CS;if(x<q.x1*CS)B.box('plain',x,CH-1.05,z,.44,.6,.03,pick([[.75,.72,.65],[.5,.2,.16],[.25,.36,.45],[.6,.55,.3]]))}B.tube([[q.x0*CS,CH-.45,z],[(q.x1+1)*CS,CH-.45,z]],.01,[.4,.4,.36])}}
 for(const q of flats)if(q.kind=='meat'){const z=(q.z0+1.4)*CS;B.box('metal',(q.x0+q.x1+1)/2*CS,CH-.75,z,q.w*CS-.2,.04,.04,[.8,.8,.8]);for(let x=q.x0+1;x<q.x1;x+=.8){const X=x*CS,c=[.85,.36+r()*.12,.1];if(l.clear[ix(Math.floor(x),q.z0+1)])continue;B.box('plain',X,CH-.9,z,.02,.16,.02,dk);B.cyl('plain',X,CH-1.05,z,.045,.15,c,{r2:.03,n:5});B.cyl('plain',X,CH-1.34,z,.06,.3,c,{r2:.095,n:6})}
  const zz=(q.z0+q.h*.55)*CS;B.box('metal',(q.x0+q.x1+1)/2*CS,CH-.5,zz,q.w*CS-.2,.05,.05,[.7,.7,.7]);for(let x=q.x0+2;x<q.x1-1;x+=3+r()*3)if(r()<.7){const X=x*CS,W=.21+r()*.05,c=[.78,.74,.64],b=[.42,.08,.06];B.box('metal',X,CH-.78,zz,.025,.3,.025,[.8,.8,.78]);const Y=[[CH-.95,.05],[CH-1.2,W*.42],[CH-1.6,W*.62],[CH-2.02,W*.95],[CH-2.2,W*.5],[CH-2.42,W*.44]];for(let i=0;i<5;i++)B.cyl('cloth',X,Y[i+1][0],zz,Y[i+1][1],Y[i][0]-Y[i+1][0],i<2?c:i==2?[.66,.5,.42]:b,{r2:Y[i][1],n:10,open:1});for(const y of[CH-1.3,CH-1.75])B.cyl('plain',X,y,zz,W+.008,.03,[.2,.18,.15],{n:10,open:1});splot(X,zz,.45+r()*.3,31,r()*6)}}
 if(prop('duct'))for(const h of halls)if(r()<.75){const v=h.h>h.w,len=(v?h.h:h.w)*CS,o=(r()<.5?-1:1)*((v?h.w:h.h)*CS/2-.42),a0=v?h.z0*CS:h.x0*CS;for(let t=.9;t<len-.9;t+=1.8)B.mesh('duct',v?(h.x0+h.x1+1)/2*CS+o:a0+t,CH-.6,v?a0+t:(h.z0+h.z1+1)/2*CS+o,v?0:1.5708,1)}
 for(const h of halls)if(r()<.7){const p=wallSpot(h);if(p&&!p.blk&&claim(p,.95,1.4,2)){stick(p,FU(fi),1.5,.9,.45,'sign')}}
 // ---- what the gangs left behind
 l.dead=[];for(let g=0,k=0;k<60&&g<F.gore;k++){const q=pick(l.rooms);if(q===st)continue;const p=free(q);if(!p||l.dead.some(d=>Math.hypot(d.x-p.x,d.z-p.z)<4))continue;g++;const kind=r();
  splot(p.x,p.z,.6+r()*.4,31,r()*6);for(let i=0;i<3;i++)splot(p.x+(r()-.5)*2,p.z+(r()-.5)*2,.3+r()*.35,28+ri(0,2),r()*6);
  if(kind<.5&&l.dead.length<7)l.dead.push({x:p.x,z:p.z,yaw:r()*6.28,headless:r()<.35,v:ri(0,1)});
  if(kind>.35){// someone was dragged away from here
   const a=r()*6.28;let x=p.x,z=p.z;for(let i=0;i<9;i++){const X=x+Math.sin(a+Math.sin(i*.6)*.4)*.62,Z=z+Math.cos(a+Math.sin(i*.6)*.4)*.62,c=ix(Math.floor(X/CS),Math.floor(Z/CS));if(l.mv[c]||l.rid[c]<0)break;splot((x+X)/2,(z+Z)/2,.27,32,Math.atan2(X-x,Z-z),.47);x=X;z=Z}}
  for(let i=0;i<2;i++){const w=wallSpot(q);if(w&&!w.blk&&claim(w,1,.4,2.4))stick(w,PU(pick([33,34,35,36,37,38])),.5+r()*.5,1+r()*.5,1+r()*.5)}}
 for(const q of flats)if(q.kind=='meat'||q.kind=='clinic')for(let i=0;i<7;i++){const p=free(q);if(p)splot(p.x,p.z,.3+r()*.5,pick([28,29,30,31]),r()*6);const w=wallSpot(q);if(w&&!w.blk&&i<4&&claim(w,.95,.4,2.4))stick(w,PU(pick([33,35,38,35])),.5+r()*.6,.9,.9)}
 buildShell(l,r);
 // ---- items and enemies
 const lootRooms=flats.filter(q=>q!==st&&q!==ex).sort(()=>r()-.5);l.loot=[];
 F.loot.forEach((k,i)=>{const q=(fi==0&&i<2)?lootRooms.slice().sort((a,b)=>{const m=mid(a),n=mid(b);return D[ix(...m)]-D[ix(...n)]})[i]:lootRooms[i%lootRooms.length],p=q&&free(q);if(p)l.loot.push({k,x:p.x,z:p.z})});
 for(let k=0;k<3;k++){const p=free(pick(l.rooms));if(p)l.loot.push({k:'bottle',x:p.x,z:p.z})}
 l.spawns=[];for(let k=0;k<200&&l.spawns.length<F.count;k++){const q=pick(l.rooms),p=free(q,30);if(!p||l.spawns.some(s=>Math.hypot(s.x-p.x,s.z-p.z)<3.5))continue;l.spawns.push({...p,armed:r()<F.guns,gun:pick(F.arm),v:r()<.5?0:1,room:q.id})}
 if(F.boss){const x=l.exit.x-l.exit.dx*1.5,z=l.exit.z-l.exit.dz*1.5;l.spawns.push({x:Math.round(x/CS)*CS,z:Math.round(z/CS)*CS,armed:1,gun:'m4',boss:1,v:0,room:ex.id})}
 l.rnd=r;return l}
function buildShell(l,r){const B=l.B,CH=l.ch,F=l.F,K=2.6;
 const wallOf=q=>{if(!q)return'conc';if(q.kind=='hall')return q.wall||(q.wall=['paint','conc','paint','plaster','brick','tile'][Math.floor(r()*6)]);return q.wall||(q.wall={kitchen:'tile',meat:'tile',clinic:'tile',bed:['paper','plaster','paint'][Math.floor(r()*3)],store:'conc',arcade:'brick',gamble:'paper',shrine:'plaster',work:'conc',stairs:'conc',well:'conc'}[q.kind])};
 const solid=c=>l.rid[c]<0,occ=(x,z)=>x<0||z<0||x>=GW||z>=GH||l.rid[ix(x,z)]<0||l.vh[ix(x,z)]>.4;
 const wall=(mat,x0,z0,x1,z1,nx,nz,y0,y1,col)=>{const n=Math.max(1,Math.round((y1-y0)/.7));const K=mat=='brick'?1.5:2.6,u0=(nx?z0:x0)/K,u1=(nx?z1:x1)/K;for(let i=0;i<n;i++){const a=y0+(y1-y0)*i/n,b=y0+(y1-y0)*(i+1)/n,s=y=>y<.05?.5:y>CH-.05?.55:1;B.quad(mat,[[x0,a,z0],[x1,a,z1],[x1,b,z1],[x0,b,z0]],[nx,0,nz],[[u0,a/K],[u1,a/K],[u1,b/K],[u0,b/K]],col,0,-1,[s(a),s(a),s(b),s(b)])}};
 // skirting and cornice break the line where wall meets floor and ceiling
 const skirt=(a,nx,nz,t,m)=>{const[x0,z0,x1,z1]=a,o=.03,c=m=='tile'?[.5,.5,.46]:[.42,.36,.3];for(const[y0,y1,cc,u]of[[0,.13,c,1],[t-.1,t,[.6,.57,.5],0]]){if(t<2.4&&!u)continue;const P=(x,y,z,k)=>[x+nx*o*k,y,z+nz*o*k];B.quad(u&&m!='tile'?'wood':'conc',[P(x0,y0,z0,1),P(x1,y0,z1,1),P(x1,y1,z1,1),P(x0,y1,z0,1)],[nx,0,nz],[[(x0+z0)/1.1,y0],[(x1+z1)/1.1,y0],[(x1+z1)/1.1,y1],[(x0+z0)/1.1,y1]],cc);const y=u?y1:y0;B.quad(u&&m!='tile'?'wood':'conc',[P(x0,y,z0,1),P(x1,y,z1,1),P(x1,y,z1,0),P(x0,y,z0,0)],[0,u?1:-1,0],[[(x0+z0)/1.1,0],[(x1+z1)/1.1,0],[(x1+z1)/1.1,.03],[(x0+z0)/1.1,.03]],cc.map(v=>v*1.3))}};
 // concrete beams carry the slabs; posts hold up the courtyard edge
 for(const q of l.rooms){if(q.kind=='court')continue;const v=q.w>q.h,len=v?q.w:q.h,wd=(v?q.h:q.w)*CS;if(len<9)continue;const step=q.kind=='hall'?9:7;for(let i0=step;i0<len-3;i0+=step){let i=i0,ps=[0,0];/* slide along until both feet stand against solid wall */for(const o of[0,1,-1,2,-2,3,-3]){const t=i0+o;if(t<2||t>len-3)continue;const a=[-1,1].map(e=>{for(let k=-2;k<2;k++){const m=t+k,c=v?ix(q.x0+m,e<0?q.z0-1:q.z1+1):ix(e<0?q.x0-1:q.x1+1,q.z0+m);if(l.rid[c]>=0||l.win[c]>=0)return 0}return 1});if(a[0]+a[1]>ps[0]+ps[1]){ps=a;i=t}if(ps[0]+ps[1]==2)break}const x=v?(q.x0+i)*CS:(q.x0+q.x1+1)/2*CS,z=v?(q.z0+q.z1+1)/2*CS:(q.z0+i)*CS;if(l.lights.some(k=>Math.abs((v?k.x:k.z)-(v?x:z))<.8&&Math.hypot(k.x-x,k.z-z)<wd/2+1&&k.y>CH-.6))continue;const n=Math.ceil(wd/1.2);for(let k=0;k<n;k++){const o=-wd/2+wd*(k+.5)/n;B.box('conc',v?x:x+o,CH-.24,v?z+o:z,v?.26:wd/n,.24,v?wd/n:.26,[.86,.84,.78],{bev:0})}for(const e of[-1,1])if(ps[e<0?0:1])B.box('conc',v?x:x+e*(wd/2-.06),0,v?z+e*(wd/2-.06):z,v?.3:.12,CH-.24,v?.12:.3,[.88,.86,.8])}}
 // door casings with a transom light above
 for(const d of l.doors){B.tf(d.x,d.z,d.v?0:1);for(const s of[-1,1]){B.box('wood',s*.53,0,0,.09,2.12,.62,[.55,.45,.36]);B.box('wood',s*.6,0,.29,.1,2.2,.05,[.6,.5,.4]);B.box('wood',s*.6,0,-.29,.1,2.2,.05,[.6,.5,.4])}for(const z of[-.29,.29]){B.box('wood',0,2.12,z,1.32,.1,.05,[.6,.5,.4]);const lit=r()<.4;B.box('post',0,2.28,z,1,.3,.02,lit?[1,.9,.7]:[.25,.28,.3],{uv:PU(24),em:lit?.55:0,ei:-1});for(const y of[2.24,2.58])B.box('wood',0,y,z*1.02,1.1,.045,.04,[.5,.42,.34]);}B.T=null}
 for(let z=1;z<GH-1;z++)for(let x=1;x<GW-1;x++){const c=ix(x,z);if(solid(c))continue;const q=l.rooms[l.rid[c]],X=x*CS,Z=z*CS,t=l.top[c],m=wallOf(q),fm=['kitchen','meat','clinic','arcade'].includes(q.kind)?'floorT':['bed','gamble','shrine'].includes(q.kind)?(q.id%2?'floorW':'floorT'):'floorC';
  const ao=(a,b)=>{let k=0;for(const[i,j]of[[0,0],[-1,0],[0,-1],[-1,-1]])if(occ(a+i,b+j))k++;return 1-k*.17};
  const U=[[X/2.4,Z/2.4],[X/2.4,(Z+CS)/2.4],[(X+CS)/2.4,(Z+CS)/2.4],[(X+CS)/2.4,Z/2.4]],S=[ao(x,z),ao(x,z+1),ao(x+1,z+1),ao(x+1,z)];
  if(!l.stair[c])B.quad(fm,[[X,0,Z],[X,0,Z+CS],[X+CS,0,Z+CS],[X+CS,0,Z]],[0,1,0],U,undefined,0,-1,S);
  B.quad(t<CH-.5?m:'ceil',[[X,t,Z],[X,t,Z+CS],[X+CS,t,Z+CS],[X+CS,t,Z]],[0,-1,0],U,undefined,0,-1,S.map(s=>s*.9));
  for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const d=ix(x+dx,z+dz),nx=-dx,nz=-dz;const a=dx?[X+(dx>0?CS:0),Z,X+(dx>0?CS:0),Z+CS]:[X,Z+(dz>0?CS:0),X+CS,Z+(dz>0?CS:0)];
   if(solid(d)){if(l.win[d]>=0){wall(m,...a,nx,nz,0,.9);wall(m,...a,nx,nz,2,t)}else {wall(m,...a,nx,nz,0,t);skirt(a,nx,nz,t,m)}
     if(l.stair[c])wall('conc',...a,nx,nz,l.flights[l.fl[c]-1].y0>0?-.01:-3.05,0)}
   else{if(l.top[d]<t-.01)wall(m,...a,nx,nz,l.top[d],t);if(l.stair[c]&&!l.stair[d])wall('conc',...a,nx,nz,l.flights[l.fl[c]-1].y0>0?-.01:-3.05,0)}}}
 // window reveals + frames
 l.windows.forEach((w,i)=>{B.tf(w.x,w.z,w.v?0:1);const W=w.n*CS;B.box('conc',0,.86,0,W,.05,.62,[.8,.78,.7]);B.box('conc',0,1.96,0,W-.01,.1,.56,[.6,.58,.5],{bev:0});for(const s of[-1,1])B.box('conc',s*(W/2-.02),.9,0,.05,1.1,.5,[.7,.68,.6]);B.T=null});
 // cage gates, beads, rubble
 for(const g of l.gates){B.tf(g.x,g.z,g.v?0:1);for(let x=-g.w/2+.06;x<g.w/2;x+=.13)B.box('metal',x,0,0,.025,CH,.03,[.45,.4,.34]);for(const y of[.1,1.05,2.1])B.box('metal',0,y,0,g.w,.05,.05,[.5,.42,.34]);B.T=null}
 for(const d of l.decor){B.tf(d.x,d.z,d.v?0:1);if(d.type=='bead')for(let x=-.46;x<.48;x+=.075)B.box('plain',x,.25+r()*.5,0,.018,1.85,.018,[[.5,.12,.08],[.6,.45,.15],[.2,.35,.3]][Math.floor(r()*3)]);
  if(d.type=='hole'){for(let k=0;k<9;k++){const s=.08+r()*.2;B.box('brick',(r()-.5)*1.5,0,(r()-.5)*1.3,s,s*.6,s,[.8,.75,.7])}{const hw=d.wd*CS/2;for(const s of[-1,1]){let w=.1;for(let y=0;y<1.95;y+=.125){w=Math.max(.03,Math.min(.2,w+(r()-.5)*.13));const k=.72+r()*.24;B.box('brick',s*(hw+.03-(w+.03)/2),y,(r()-.5)*.03,w+.03,.122,.44,[.88*k,.8*k,.74*k],{bev:0})}}}}B.T=null}
 for(const q of l.lights)if(q.type=='cage'){B.box('plain',q.x,q.y-.06,q.z,.13,.12,.13,[1,1,1],{em:1,ei:l.lights.indexOf(q)});B.box('metal',q.x,q.y+.06,q.z,.18,.03,.18,[.3,.3,.3]);for(const a of[-.08,.08])for(const b of[-.08,.08])B.box('metal',q.x+a,q.y-.08,q.z+b,.012,.15,.012,[.3,.3,.3])}
 // stairs
 const bx=(m,x,y,z,along,h,across,dx,c,o)=>B.box(m,x,y,z,dx?along:across,h,dx?across:along,c,o);
 l.flights.forEach(f=>{const up=f.y0>0,w=f.y0===f.y1&&!up&&f.len==1&&f.y0==-1.6?2.5:1;if(f.y0===f.y1){bx('conc',f.x+f.dx*.5,up?0:f.y0-.25,f.z+f.dz*.5,1,up?f.y0:.25,w,f.dx,[.86,.82,.76]);return}
  const run=f.len/f.n,rise=(f.y0-f.y1)/f.n;for(let k=0;k<f.n;k++){const p=(k+.5)*run,y=f.y0-(k+1)*rise,b=up?0:y-.28,j=.94+((k*7)%5)*.025;if(y-b<.02){bx('conc',f.x+f.dx*p,-.1,f.z+f.dz*p,run,.103,1,f.dx,[.86,.82,.75],{bev:0});continue}bx('conc',f.x+f.dx*p,b,f.z+f.dz*p,run,y-b,1,f.dx,[.92*j,.87*j,.8*j],{bev:0});
   // worn nosing, and what never gets swept
   bx('metal',f.x+f.dx*(p+run/2-.02),y-.03,f.z+f.dz*(p+run/2-.02),.045,.035,.98,f.dx,k%4==1?[.5,.45,.38]:[.78,.62,.22]);if((k*5+l.seed)%7<2)bx('plain',f.x+f.dx*(p-.05)+(f.dz?((k*37)%10-5)*.07:0),y,f.z+f.dz*(p-.05)+(f.dx?((k*37)%10-5)*.07:0),.09,.012,.12,f.dx,[[.7,.68,.6],[.5,.16,.12],[.3,.33,.36]][k%3])}});
 const pipe=(g,j,p,h,r_,c)=>B.tube(p.map(([d,y])=>{const q=g.at(j,d);return[q[0],y+h,q[1]]}),r_,c);
 {const g=l.exit.g,cc=[.8,.74,.66],m=g.at(2.5,1.5);bx('conc',m[0],0,m[1],3,.95,.5,g.dx,cc);bx('metal',m[0],.95,m[1],3.04,.05,.3,g.dx,[.5,.28,.2]);
  pipe(g,3.12,[[-.1,0],[0,0],[3,-1.6],[3.3,-1.6]],.86,.014,[.44,.3,.23]);pipe(g,4.94,[[-.1,0],[0,0],[3,-1.6],[3.9,-1.6]],.86,.014,[.44,.3,.23]);pipe(g,.08,[[3.9,-1.6],[3,-1.6],[1,-2.95],[.1,-2.95]],.86,.014,[.44,.3,.23]);pipe(g,1.9,[[3.2,-1.6],[3,-1.6],[1,-2.95],[.2,-2.95]],.86,.014,[.44,.3,.23]);
  const post=(j,d)=>{const q=g.at(j,d);B.box('metal',q[0],0,q[1],.04,.98,.04,[.6,.3,.2])};for(let d=-.0;d<=4;d+=.4)post(5.5,Math.min(d,3.96));for(let j=.2;j<3;j+=.46)post(j,-.25);
  const R=(j0,d0,j1,d1,y)=>{const a=g.at(j0,d0),b=g.at(j1,d1);B.tube([[a[0],y,a[1]],[b[0],y,b[1]]],.024,[.6,.3,.2])};for(const y of[.5,.97]){R(5.5,0,5.5,3.96,y);R(0,-.25,3,-.25,y)}
  // risers down the shaft, a cage lamp on each landing
  for(const[j,d,w]of[[.12,3.93,.09],[.3,3.94,.06],[4.8,3.93,.11]]){const q=g.at(j,d);B.box('metal',q[0],-3,q[1],w,3+CH,w,[.5,.42,.32])}
  const s=g.at(4,.1);B.tf(s[0],s[1],g.vert?0:1);const U=SU(10);B.box('sign',0,CH-.75,0,1.3,.33,.08,[1,1,1],{uv:U,em:.9,ei:0});B.T=null;
  const F0=l.F.n,F1=l.fi==7?'STREET':FLOORS[l.fi+1].n,ya=Math.atan2(-g.dx,-g.dz),a=g.at(2.5,3.985),b=g.at(1,3.985),q=g.at(4,3.985);
  l.marks.push({t:F0=='G'?'G':F0+'/F',s:'\u2193 '+F1,x:q[0],y:.55,z:q[1],ry:ya,w:.8,h:.8});void a;void b}
 if(l.entry){const g=l.entry.g;{// a raked parapet, cast in one piece
   const P_=[[4,2.52],[3,2.52],[0,.95]],pt=(j,d,y)=>{const q=g.at(j,d);return[q[0],y,q[1]]},nr=(a,b)=>{const p=g.at(a,0),q=g.at(b,0);return[Math.sign(q[0]-p[0]),0,Math.sign(q[1]-p[1])]};const Q=(m,v,n,uv,c)=>{const e1=[0,1,2].map(i=>v[1][i]-v[0][i]),e2=[0,1,2].map(i=>v[2][i]-v[0][i]),cr=(e1[1]*e2[2]-e1[2]*e2[1])*n[0]+(e1[2]*e2[0]-e1[0]*e2[2])*n[1]+(e1[0]*e2[1]-e1[1]*e2[0])*n[2];if(cr<0){v.reverse();uv.reverse()}B.quad(m,v,n,uv,c)};
   const j0=2.14,j1=2.42,cc=[.84,.79,.72];for(let i=0;i<2;i++){const[d0,y0]=P_[i],[d1,y1]=P_[i+1];for(const[j,n]of[[j0,nr(1,0)],[j1,nr(0,1)]])Q('conc',[pt(j,d0,0),pt(j,d1,0),pt(j,d1,y1),pt(j,d0,y0)],n,[[d0/2.4,0],[d1/2.4,0],[d1/2.4,y1/2.4],[d0/2.4,y0/2.4]],cc);
     const k0=j0-.03,k1=j1+.03;Q('metal',[pt(k0,d0,y0+.03),pt(k0,d1,y1+.03),pt(k1,d1,y1+.03),pt(k1,d0,y0+.03)],[0,1,0],[[d0,0],[d1,0],[d1,.2],[d0,.2]],[.46,.27,.2]);for(const[j,n]of[[k0,nr(1,0)],[k1,nr(0,1)]])Q('metal',[pt(j,d0,y0-.03),pt(j,d1,y1-.03),pt(j,d1,y1+.03),pt(j,d0,y0+.03)],n,[[d0,0],[d1,0],[d1,.06],[d0,.06]],[.42,.25,.19])}
   const n=[-g.dx,0,-g.dz];Q('conc',[pt(j0,0,0),pt(j1,0,0),pt(j1,0,.95),pt(j0,0,.95)],n,[[0,0],[.12,0],[.12,.4],[0,.4]],cc)}
  pipe(g,.08,[[3.9,1.6],[3,1.6],[0,0],[-.15,0]],.88,.014,[.44,.3,.23]);for(const[j,d,w]of[[.1,3.9,.08],[1.9,3.93,.06]]){const q=g.at(j,d);B.box('metal',q[0],1.6,q[1],w,l.entry.top-1.6,w,[.5,.46,.38])}
  const q=g.at(.012,1.6),nx=g.vert?(g.side?-1:1):0,nz=g.vert?0:(g.side?-1:1);l.marks.push({t:l.F.n=='G'?'G':l.F.n+'/F',s:l.F.name,x:q[0]+nx*.015,y:2.1,z:q[1]+nz*.015,ry:Math.atan2(nx,nz),w:1,h:1})}
}
// light baking: every vertex keeps its four strongest visible lamps. what a spot can see is cached, so shared corners cost nothing
function*bake(l){l.geo={};const grid={},key=(x,z)=>Math.floor(x/3)*64+Math.floor(z/3);l.lights.forEach((q,i)=>{const R=q.r+1.6;for(let x=q.x-R;x<=q.x+R;x+=3)for(let z=q.z-R;z<=q.z+R;z+=3){const k=key(x,z);(grid[k]=grid[k]||new Set()).add(i)}});
 const see=new Map(),none=[];let done=0;const mats=Object.keys(l.B.m),tot=mats.reduce((a,k)=>a+l.B.m[k].p.length/3,0);let clock=performance.now();
 for(const k of mats){const m=l.B.m[k],n=m.p.length/3,li=new Uint8Array(n*4),lw=new Uint8Array(n*4),P=m.p,Nn=m.n;
  for(let v=0;v<n;v++){const x=P[v*3],y=P[v*3+1],z=P[v*3+2],nx=Nn[v*3],ny=Nn[v*3+1],nz=Nn[v*3+2];
   if(!(v&1023)&&performance.now()-clock>28){yield (done+v)/tot;clock=performance.now()}
   let ox=x+nx*.09,oy=y+ny*.09,oz=z+nz*.09;const q0=v&~3;if(k!='prop'&&v-q0<4){const cx=(P[q0*3]+P[q0*3+6])/2,cy=(P[q0*3+1]+P[q0*3+7])/2,cz=(P[q0*3+2]+P[q0*3+8])/2;ox+=(cx-x)*.14;oy+=(cy-y)*.1;oz+=(cz-z)*.14}
   if(oy<.05&&!(y<-.05))oy=.05;const id=(Math.round(ox*5)*400+Math.round(oz*5))*90+Math.round((oy+4)*5)+(ny>.7?0:ny<-.7?27000000:0);let S=see.get(id);
   if(S===undefined){S=none;const g=grid[key(ox,oz)];if(g){S=[];for(const i of g){const q=l.lights[i],d=Math.hypot(q.x-ox,q.y-oy,q.z-oz);if(d<q.r&&los(ox,oy,oz,q.x,q.y,q.z))S.push(i)}}see.set(id,S)}
   let a0=0,a1=0,a2=0,a3=0,i0=0,i1=0,i2=0,i3=0;for(const i of S){const q=l.lights[i],dx=q.x-x,dy=q.y-y,dz=q.z-z,d=Math.sqrt(dx*dx+dy*dy+dz*dz);if(d>q.r)continue;let w=1-(d/q.r)**2;w=w*w*Math.max(0,(dx*nx+dy*ny+dz*nz)/(d+.01)*.72+.28);const t=w*q.I;if(t<.01)continue;
     if(t>a0){a3=a2;i3=i2;a2=a1;i2=i1;a1=a0;i1=i0;a0=t;i0=i}else if(t>a1){a3=a2;i3=i2;a2=a1;i2=i1;a1=t;i1=i}else if(t>a2){a3=a2;i3=i2;a2=t;i2=i}else if(t>a3){a3=t;i3=i}}
   const o=v*4;li[o]=i0;li[o+1]=i1;li[o+2]=i2;li[o+3]=i3;lw[o]=a0?a0/l.lights[i0].I*255:0;lw[o+1]=a1?a1/l.lights[i1].I*255:0;lw[o+2]=a2?a2/l.lights[i2].I*255:0;lw[o+3]=a3?a3/l.lights[i3].I*255:0}
  done+=n;const g=new THREE.BufferGeometry(),i8=new Int8Array(n*4),c8=new Uint8Array(n*4);for(let v=0;v<n;v++)for(let j=0;j<3;j++){i8[v*4+j]=Nn[v*3+j]*127;c8[v*4+j]=Math.min(255,m.c[v*3+j]*127)}
  g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(i8,4,true));g.setAttribute('uv',new THREE.Float32BufferAttribute(m.u,2));g.setAttribute('color',new THREE.BufferAttribute(c8,4,true));g.setAttribute('em',new THREE.Float32BufferAttribute(m.e,2));g.setAttribute('li',new THREE.BufferAttribute(li,4));g.setAttribute('lw',new THREE.BufferAttribute(lw,4,true));g.setIndex(n>65535?new THREE.BufferAttribute(new Uint32Array(m.i),1):m.i);l.geo[k]=g}
 l.verts=tot;l.B=null}
// ---- pathfinding over nodes
const PQ=new Int32Array(GW*GH),PF=new Int32Array(GW*GH);
function nearNode(x,z){const cx=Math.round(x/CS),cz=Math.round(z/CS);for(let r=0;r<7;r++){let b=-1,bd=1e9;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(Math.max(Math.abs(i),Math.abs(j))!=r)continue;const X=cx+i,Z=cz+j;if(X<1||Z<1||X>=GW||Z>=GH)continue;const c=ix(X,Z);if(L.node[c]){const d=Math.hypot(X*CS-x,Z*CS-z);if(d<bd){bd=d;b=c}}}if(b>=0)return b}return -1}
function findPath(ax,az,bx,bz){const s=nearNode(ax,az),e=nearNode(bx,bz);if(s<0||e<0)return null;PF.fill(-1);let h=0,t=0;PQ[t++]=e;PF[e]=e;const n=L.node;
 while(h<t&&PF[s]<0){const c=PQ[h++];for(const d of[1,-1,GW,-GW])if(n[c+d]&&PF[c+d]<0){PF[c+d]=c;PQ[t++]=c+d}for(const[a,b]of[[1,GW],[1,-GW],[-1,GW],[-1,-GW]]){const d=c+a+b;if(n[d]&&n[c+a]&&n[c+b]&&PF[d]<0){PF[d]=c;PQ[t++]=d}}}
 if(PF[s]<0)return null;const p=[];let c=s;while(c!=e){p.push([c%GW*CS,Math.floor(c/GW)*CS]);c=PF[c]}p.push([e%GW*CS,Math.floor(e/GW)*CS]);return p}
function walkable(x,z,a,b){const d=Math.hypot(a-x,b-z),n=Math.ceil(d/.2);for(let i=1;i<=n;i++){const X=x+(a-x)*i/n,Z=z+(b-z)*i/n;for(const[p,q]of[[.27,.27],[-.27,.27],[.27,-.27],[-.27,-.27]]){const c=ix(Math.floor((X+p)/CS),Math.floor((Z+q)/CS));if(L.mv[c]&&!L.doorCell?.[c]||L.ai[c])return false}}return true}
