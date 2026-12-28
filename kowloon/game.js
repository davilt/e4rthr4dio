var scene,CAM,G,P,RN,SKTEX={};const $=id=>document.getElementById(id);
const store={get(k,d){try{return JSON.parse(localStorage.getItem('gf_'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('gf_'+k,JSON.stringify(v))}catch{}}};
const OPT=Object.assign({sens:1,vol:.8,res:448,inv:0},store.get('opt',{}));
// ================= shaders
const DYN={uSP:{value:[v3(),v3(),v3()]},uSD:{value:[v3(0,0,1),v3(0,0,1),v3(0,0,1)]},uSC:{value:[v3(),v3(),v3()]},uPP:{value:[v3(),v3(),v3()]},uPC:{value:[0,0,0].map(()=>new THREE.Vector4(0,0,0,1))},uFog:{value:new THREE.Color('#0b0c0a')},uFD:{value:.055}};
const DYNF=`uniform vec3 uSP[3],uSD[3],uSC[3],uPP[3];uniform vec4 uPC[3];uniform vec3 uFog;uniform float uFD;varying vec3 vW,vN;varying vec2 vU;varying vec3 vC;
vec3 dyn(vec3 n){vec3 s=vec3(0.);for(int i=0;i<3;i++){vec3 l=uSP[i]-vW;float d=length(l);l/=d+.001;float c=dot(-l,uSD[i]);float k=smoothstep(.87,.97,c)*.8+smoothstep(.965,.995,c)*.7;s+=uSC[i]*k*(abs(dot(n,l))*.8+.2)/(1.+d*d*.022);
 l=uPP[i]-vW;d=length(l);float a=max(0.,1.-d/uPC[i].w);s+=uPC[i].rgb*a*a*(max(0.,dot(n,l/(d+.01)))*.8+.2);}return s;}
vec3 fogit(vec3 c){float d=length(cameraPosition-vW);return mix(uFog,c,exp(-d*uFD));}`;
const WU={uL:{value:Array.from({length:NL},()=>v3())},uAmb:{value:new THREE.Color(.07,.07,.075)},uPow:{value:1},uRP:{value:Array.from({length:6},()=>v3())},uRC:{value:Array.from({length:6},()=>v3())},uT:{value:0}};
function worldMat(name){const wet=name.startsWith('floor');return new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...DYN,...WU,map:{value:TEX[name]}},
 vertexShader:`uniform vec3 uL[${NL}];uniform vec3 uAmb;uniform float uPow;attribute vec4 li,lw;attribute vec2 em;attribute vec3 color;varying vec3 vW,vN,vC,vE;varying vec2 vU;void main(){vW=position;vN=normal;vU=uv;
 vC=color*(uAmb*(.75+.25*normal.y)+uL[int(li.x+.5)]*lw.x+uL[int(li.y+.5)]*lw.y+uL[int(li.z+.5)]*lw.z+uL[int(li.w+.5)]*lw.w);vE=em.x>0.?color*em.x*(em.y<0.?vec3(uPow):uL[int(em.y+.5)]):vec3(0.);
 gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform sampler2D map;uniform vec3 uRP[6],uRC[6];uniform float uT;varying vec3 vE;${DYNF}
 void main(){vec4 t=texture2D(map,vU);${wet?'':'if(t.a<.4)discard;'}vec3 c=t.rgb*(vC+dyn(vN)+vE)*1.12;
 ${wet?`float w=clamp((1.-t.a)*2.,0.,1.);if(w>.02){vec3 v=normalize(vW-cameraPosition);vec3 r=reflect(v,vec3(0.,1.,0.));r.xz+=(t.rg-.4)*.12+.012*sin(vW.zx*22.+uT*1.5);r=normalize(r);vec3 s=vec3(0.);for(int i=0;i<6;i++){vec3 l=uRP[i]-vW;float d=length(l);l/=d;vec2 q=vec2(r.x*l.z-r.z*l.x,(r.y-l.y)*.35);float k=exp(-dot(q,q)*70.)*step(0.,dot(r.xz,l.xz));s+=uRC[i]*k*max(0.,1.-d/11.);}c+=s*w*(.35+.65*pow(1.-max(0.,-v.y),2.));c+=dyn(vN)*w*.12;}`:''}
 gl_FragColor=vec4(fogit(c),1.);}`})}
function charMat(tex){return new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...DYN,map:{value:tex},uA:{value:v3(.12,.12,.12)},uKd:{value:v3(0,1,0)},uKc:{value:v3()},uG:{value:0},uT2:{value:new THREE.Color(1,1,1)}},
 vertexShader:`#include <common>
#include <skinning_pars_vertex>
attribute vec3 color;varying vec3 vW,vN,vC;varying vec2 vU;uniform vec3 uA,uKd,uKc;void main(){
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*objectNormal);vU=uv;vC=color*(uA*(.8+.2*vN.y)+uKc*max(0.,dot(vN,uKd)*.75+.25));gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`uniform sampler2D map;uniform float uG;uniform vec3 uT2;${DYNF} void main(){vec4 t=texture2D(map,vU);if(t.a<.3)discard;gl_FragColor=vec4(fogit(t.rgb*uT2*(vC+dyn(normalize(vN))+uG)),1.);}`})}
// ================= particles
class Parts{constructor(n,add){this.n=n;this.i=0;this.p=new Float32Array(n*3);this.c=new Float32Array(n*4);this.s=new Float32Array(n);this.d=Array.from({length:n},()=>({l:0}));const g=this.g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(this.p,3));g.setAttribute('col',new THREE.BufferAttribute(this.c,4));g.setAttribute('sz',new THREE.BufferAttribute(this.s,1));
  this.m=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{map:{value:TEX.dot},uH:PH,soft:{value:add?1:0}},vertexShader:`attribute vec4 col;attribute float sz;uniform float uH;varying vec4 vC;void main(){vC=col;vec4 m=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(sz*uH/max(.1,-m.z),0.,${add?340:200}.);if(col.a<=0.)gl_Position=vec4(9.,9.,9.,1.);}`,fragmentShader:`uniform sampler2D map;varying vec4 vC;void main(){float a=texture2D(map,gl_PointCoord).a;gl_FragColor=vec4(vC.rgb,vC.a*a);}`}));this.m.frustumCulled=false;scene.add(this.m)}
 add(x,y,z,vx,vy,vz,l,s,r,g,b,a,o={}){const i=this.i=(this.i+1)%this.n;Object.assign(this.d[i],{vx,vy,vz,l,m:l,s,a,gr:o.gr||0,dr:o.dr||0,gw:o.gw||0,b:o.b||0});this.p.set([x,y,z],i*3);this.c.set([r,g,b,a],i*4);this.s[i]=s}
 update(dt){for(let i=0;i<this.n;i++){const d=this.d[i];if(d.l<=0){if(this.c[i*4+3])this.c[i*4+3]=0;continue}d.l-=dt;const k=Math.max(0,d.l/d.m),j=i*3;d.vy-=d.gr*dt;const f=Math.exp(-d.dr*dt);d.vx*=f;d.vy*=f;d.vz*=f;this.p[j]+=d.vx*dt;this.p[j+1]+=d.vy*dt;this.p[j+2]+=d.vz*dt;if(d.gr&&this.p[j+1]<.02&&!L.stair[ix(cl(this.p[j]/CS|0,0,GW-1),cl(this.p[j+2]/CS|0,0,GH-1))]){this.p[j+1]=.02;d.vy*=-d.b;d.vx*=.5;d.vz*=.5}this.s[i]=d.s*(1+d.gw*(1-k));this.c[i*4+3]=d.a*Math.min(1,k*1.6)}
  for(const a in this.g.attributes)this.g.attributes[a].needsUpdate=true}}
const PH={value:448};let FXA,FXN,GLOW,DEC,TRC;
const rs=a=>(Math.random()-.5)*2*a;
function sparks(x,y,z,n,sp=3){for(let i=0;i<n;i++)FXA.add(x,y,z,rs(sp),Math.random()*sp*.8,rs(sp),.25+Math.random()*.6,.035,1,.75,.35,1,{gr:9,b:.4,dr:.6})}
function dust(x,y,z,n,s=.5,c=.4){for(let i=0;i<n;i++)FXN.add(x+rs(.05),y+rs(.05),z+rs(.05),rs(s),rs(s)*.6+.2,rs(s),.5+Math.random()*.7,.16,c,c*.94,c*.82,.4,{dr:2.5,gw:2.5})}
function blood(x,y,z,dx,dz,n){for(let i=0;i<n;i++)FXN.add(x,y,z,dx*Math.random()*2.4+rs(.9),Math.random()*1.6,dz*Math.random()*2.4+rs(.9),.35+Math.random()*.4,.05+Math.random()*.05,.36,.02,.015,.95,{gr:8});FXN.add(x,y,z,dx*.6,.2,dz*.6,.35,.3,.4,.03,.02,.5,{gw:1.4,dr:2})}
function smokeBlock(x,z,a,b){return G.smoke>0&&false}
// decals ring buffer
class Decals{constructor(n=260){this.n=n;this.i=0;const g=this.g=new THREE.BufferGeometry();this.p=new Float32Array(n*12);this.u=new Float32Array(n*8);this.c=new Float32Array(n*12);const ii=[];for(let k=0;k<n;k++)ii.push(k*4,k*4+1,k*4+2,k*4,k*4+2,k*4+3);g.setAttribute('position',new THREE.BufferAttribute(this.p,3));g.setAttribute('uv',new THREE.BufferAttribute(this.u,2));g.setAttribute('color',new THREE.BufferAttribute(this.c,3));g.setIndex(ii);this.m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:TEX.post,vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));this.m.frustumCulled=false;scene.add(this.m)}
 add(x,y,z,nx,ny,nz,s,cell){const i=this.i=(this.i+1)%this.n,a=_a.set(nx,ny,nz),t=_b.set(ny?1:0,ny?0:1,0).cross(a).normalize(),b=_c.crossVectors(a,t),r=Math.random()*6.28,c=Math.cos(r)*s,q=Math.sin(r)*s,l=lightAt(x+nx*.2,y+ny*.2+.02,z+nz*.2),u=PU(cell);const k=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let j=0;j<4;j++){const e=k[j][0]*c-k[j][1]*q,f=k[j][0]*q+k[j][1]*c;this.p.set([x+nx*.012+t.x*e+b.x*f,y+ny*.012+t.y*e+b.y*f,z+nz*.012+t.z*e+b.z*f],(i*4+j)*3);this.u.set([j==1||j==2?u[2]:u[0],j>1?u[3]:u[1]],(i*4+j)*2);this.c.set([Math.min(1,l[0]+.12),Math.min(1,l[1]+.12),Math.min(1,l[2]+.12)],(i*4+j)*3)}for(const a in this.g.attributes)this.g.attributes[a].needsUpdate=true}}
const pool=(x,z)=>{if(!L.stair[ix(x/CS|0,z/CS|0)])DEC.add(x,.0,z,0,1,0,.55+Math.random()*.25,28)};
// ================= light sampling for anything that moves
const LA=[0,0,0,0,0,0];
function lightAt(x,y,z){let r=0,g=0,b=0,kx=0,ky=.01,kz=0;for(const q of L.lights){if(q.v<.02)continue;const dx=q.x-x,dy=q.y-y,dz=q.z-z,d2=dx*dx+dy*dy+dz*dz;if(d2>q.r*q.r)continue;let w=1-d2/(q.r*q.r);w*=w*q.v*q.I;if(w<.01||!los(x,y,z,q.x,Math.min(q.y,L.ch-.05),q.z))continue;r+=q.c.r*w;g+=q.c.g*w;b+=q.c.b*w;const d=Math.sqrt(d2)+.1;kx+=dx/d*w;ky+=dy/d*w;kz+=dz/d*w}const n=Math.hypot(kx,ky,kz);LA[0]=r;LA[1]=g;LA[2]=b;LA[3]=kx/n;LA[4]=ky/n;LA[5]=kz/n;return LA}
const lum=(x,y,z)=>{const l=lightAt(x,y,z);return Math.min(1,(l[0]+l[1]+l[2])/3*1.25)};
function relight(m,x,y,z,k=.5){const l=lightAt(x,y,z),u=m.uniforms,a=WU.uAmb.value;_a.set(a.r*1.15+l[0]*.25,a.g*1.15+l[1]*.25,a.b*1.15+l[2]*.25);u.uA.value.lerp(_a,k);u.uKc.value.lerp(_a.set(l[0]*.58,l[1]*.58,l[2]*.58),k);u.uKd.value.lerp(_a.set(l[3],l[4],l[5]),k).normalize()}
function updLights(dt,T){const pw=G.power;WU.uPow.value=pw*.9;L.lights.forEach((q,i)=>{q.t+=dt;let v=1;const t=q.t;switch(q.mode){case'steady':v=1;break;case'flicker':{// a tired lamp: a slow sag now and then, never a strobe
   const n=Math.sin(t*.31+i*1.7)+Math.sin(t*.173+i);v=.94-.5*cl((n-1.55)*3)-.03*Math.sin(t*2.1+i);break}case'dying':v=.3+.12*Math.sin(t*.9+i)*Math.sin(t*.37);break;case'dead':v=0;break;case'tv':v=.86+.1*Math.sin(t*1.9+i)*Math.sin(t*.7);break;case'candle':v=.88+.07*Math.sin(t*2.6+i)+.05*Math.sin(t*4.1);break;case'spark':q.v=Math.max(0,q.v-dt*4.5);v=q.v;break}
  if(q.mains&&q.mode!='spark')v*=pw;if(!q.on)v=0;q.v=v;WU.uL.value[i].set(q.c.r*q.I*v,q.c.g*q.I*v,q.c.b*q.I*v)});
 // wet floor reflections use the lamps closest to the camera
 const c=CAM.position,near=L.lights.filter(q=>q.v>.03).map(q=>[(q.x-c.x)**2+(q.z-c.z)**2,q]).sort((a,b)=>a[0]-b[0]);for(let i=0;i<6;i++){const n=near[i];if(n){WU.uRP.value[i].set(n[1].x,n[1].y,n[1].z);const k=n[1].v*n[1].I;WU.uRC.value[i].set(n[1].c.r*k,n[1].c.g*k,n[1].c.b*k)}else WU.uRC.value[i].set(0,0,0)}
 for(const s of L.sparks){s.t-=dt;if(s.t<0){const p=Math.hypot(s.x-P.x,s.z-P.z)<16;s.t=9+Math.random()*22;if(p&&pw>.1){sparks(s.x,s.y,s.z,9,2.4);if(L.lights[s.li])L.lights[s.li].v=.45;SND.spark(s.x,s.z)}}}
 const D=GLOW;for(let i=0;i<NL;i++){const q=L.lights[i],on=q&&q.v>.03&&q.type!='altar'&&q.type!='tv'&&q.type!='cab';D.c[i*4+3]=on?q.v*(q.type=='tube'?.35:.5):0;if(on){D.p.set([q.x,q.y+(q.type=='bulb'?.03:0),q.z],i*3);D.s[i]=q.type=='spark'?1.6:q.type=='bulb'?1.5:1.9;D.c[i*4]=q.c.r;D.c[i*4+1]=q.c.g;D.c[i*4+2]=q.c.b}}for(const a in D.g.attributes)D.g.attributes[a].needsUpdate=true}
// ================= world objects
function collide(o,x,z,r,dive){for(let it=0;it<2;it++){const a=Math.floor((x-r)/CS),b=Math.floor((x+r)/CS),c=Math.floor((z-r)/CS),d=Math.floor((z+r)/CS);for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){const k=ix(i,j);if(!L.mv[k])continue;if(dive&&(L.win[k]>=0||L.vh[k]>0&&L.vh[k]<=.8))continue;const nx=cl(x,i*CS,(i+1)*CS),nz=cl(z,j*CS,(j+1)*CS),dx=x-nx,dz=z-nz,l=dx*dx+dz*dz;if(l>=r*r)continue;if(l>1e-8){const q=Math.sqrt(l),m=(r-q)/q;x+=dx*m;z+=dz*m}else{const e=[x-i*CS,(i+1)*CS-x,z-j*CS,(j+1)*CS-z],m=Math.min(...e);if(m==e[0])x=i*CS-r;else if(m==e[1])x=(i+1)*CS+r;else if(m==e[2])z=j*CS-r;else z=(j+1)*CS+r}}}o.x=x;o.z=z}
function buildWorld(){
 G.world=new THREE.Group();scene.add(G.world);for(const k in L.geo){const m=new THREE.Mesh(L.geo[k],G.mats[k]||(G.mats[k]=worldMat(k)));m.frustumCulled=false;G.world.add(m)}
 L.doorCell={};G.lit=[];
 for(const d of L.doors){const piv=new THREE.Group(),g=new GB();const c=d.iron?[.55,.62,.55]:[.95,.8,.62],R1=[0,0,1,1];g.box(.5,1.04,0,.98,2.06,.05,c,R1);if(d.iron)for(let y=.5;y<2;y+=.7)g.box(.5,y,0,.9,.06,.08,[.4,.42,.4],[0,0,.2,.1]);g.box(.88,1,0,.05,.05,.16,[1.2,1,.5],[0,0,.1,.1]);const m=new THREE.Mesh(g.done(),charMat(TEX[d.iron?'metal':'wood']));piv.add(m);piv.position.set(d.v?d.x-.5:d.x,0,d.v?d.z:d.z+.5);d.base=d.v?0:Math.PI/2;piv.rotation.y=d.base;d.piv=piv;d.mat=m.material;G.world.add(piv);d.cells.forEach(c=>{L.mv[c]=1;L.vh[c]=2.2;L.doorCell[c]=1});G.lit.push({m:d.mat,x:d.x,y:1.4,z:d.z,t:0,d})}
 const gu=PU(24);for(const w of L.windows){const g=new GB(),W_=w.n*CS;for(let i=0;i<w.n;i+=2){const n=Math.min(2,w.n-i),x=-W_/2+i*CS;g.q([[x,.9,0],[x+n*CS,.9,0],[x+n*CS,2.02,0],[x,2.02,0]],[0,0,1],[[gu[0],gu[1]],[gu[0]+(gu[2]-gu[0])*n/2,gu[1]],[gu[0]+(gu[2]-gu[0])*n/2,gu[3]],[gu[0],gu[3]]],[1,1,1])}const m=new THREE.Mesh(g.done(),charMat(TEX.post));m.position.set(w.x,0,w.z);if(!w.v)m.rotation.y=Math.PI/2;w.mesh=m;G.world.add(m);G.lit.push({m:m.material,x:w.x,y:1.4,z:w.z,t:0,w});w.glow=.25+Math.random()*.75}
 for(const t of L.tanks){const g=new GB().loft([[0,.13,.13],[.06,.17,.17],[.62,.17,.17],[.72,.09,.09]],WHITE,Math.random()<.5?[.75,.16,.1]:[.3,.5,.6],9).box(0,.78,0,.06,.1,.06,[.5,.45,.3]).box(0,.84,0,.16,.02,.16,[.4,.4,.38]);const m=new THREE.Mesh(g.done(),charMat(TEX.guns));m.position.set(t.x,0,t.z);t.mesh=m;G.world.add(m);G.lit.push({m:m.material,x:t.x,y:.8,z:t.z,t:0});L.vh[t.cell]=0}
 G.items=[];for(const i of L.loot)addItem(i.k,i.x,i.z);
 G.foes=L.spawns.map((s,i)=>{s.v=i%2;const f=new Foe(s,L.F),k=.72+Math.random()*.4;f.rig.mat.uniforms.uT2.value.setRGB(k*(.92+Math.random()*.16),k*(.94+Math.random()*.1),k*(.9+Math.random()*.2));return f})}
function clearWorld(){if(!G.world)return;scene.remove(G.world);G.world.traverse(o=>{if(o.geometry&&!Object.values(GUNC).includes(o.geometry))o.geometry.dispose()});G.foes.forEach(f=>f.rig.dispose());G.items.forEach(i=>scene.remove(i.mesh));G.world=null}
function breakWin(w,dx,dz){if(!w.ok)return;w.ok=0;w.mesh.visible=false;w.cells.forEach(c=>L.vh[c]=.92);SND.glass(w.x,w.z);noise(w.x,w.z,12,'noise');for(let i=0;i<34;i++){const a=rs(w.n*CS/2);FXN.add(w.x+(w.v?a:0),1+Math.random(),w.z+(w.v?0:a),dx*3*Math.random()+rs(1),Math.random()*1.5,dz*3*Math.random()+rs(1),1+Math.random(),.04+Math.random()*.05,.75,.85,.9,.8,{gr:9,b:.3})}}
function breakLamp(q){q.on=0;sparks(q.x,q.y,q.z,16,2.5);SND.glass(q.x,q.z);SND.spark(q.x,q.z);noise(q.x,q.z,6,'noise')}
function explode(x,y,z,own){SND.boom(x,z);G.shake=Math.max(G.shake,1.4/(1+Math.hypot(x-P.x,z-P.z)*.12));flash(x,y+.4,z,'#ffb060',9,11,.35);for(let i=0;i<46;i++){const c=Math.random();FXA.add(x+rs(.3),y+rs(.3)+.2,z+rs(.3),rs(5),Math.random()*4,rs(5),.25+Math.random()*.45,.7,1,.35+c*.35,.1,.85,{dr:4,gw:1.5})}for(let i=0;i<22;i++)FXN.add(x+rs(.5),y+.3,z+rs(.5),rs(2),Math.random()*1.6,rs(2),1.5+Math.random()*2,.7,.09,.08,.075,.6,{dr:1.8,gw:2});sparks(x,y,z,40,7);if(!L.stair[ix(x/CS|0,z/CS|0)])DEC.add(x,0,z,0,1,0,1.1,27);noise(x,z,40,'gun');
 const hit=(ox,oy,oz)=>{const d=Math.hypot(ox-x,oz-z);return d<4.8&&(d<1.2||los(x,Math.max(.5,y),z,ox,oy,oz))?1-d/5:0};
 for(const f of G.foes){const k=hit(f.x,1,f.z);if(k&&!f.dead){const d=Math.hypot(f.x-x,f.z-z)||1;f.hurt(190*k,(f.x-x)/d*3,(f.z-z)/d*3,{boom:1})}}
 const k=hit(P.x,.9,P.z);if(k)P.hurt(85*k,own);for(const w of L.windows)if(w.ok&&Math.hypot(w.x-x,w.z-z)<4.5)breakWin(w,Math.sign(w.x-x),Math.sign(w.z-z));for(const q of L.lights)if(q.on&&(q.type=='bulb'||q.type=='tube')&&Math.hypot(q.x-x,q.z-z)<3.4)breakLamp(q);
 for(const t of L.tanks)if(t.ok&&Math.hypot(t.x-x,t.z-z)<3.6){t.ok=0;t.fuse=.12+Math.random()*.25}}
function flash(x,y,z,col,I,r,l){const c=new THREE.Color(col);let b=G.fl[0];for(const f of G.fl)if(f.l<b.l)b=f;Object.assign(b,{x,y,z,c,I,r,l,m:l})}
function noise(x,z,r,kind,src){for(const f of G.foes){if(f.dead||f===src||f.st=='fight')continue;const d=Math.hypot(f.x-x,f.z-z);if(d>r)continue;if(d>r*.62&&!los(f.x,1.5,f.z,x,1.5,z))continue;if(kind=='gun'){f.det=Math.max(f.det,.5);f.sus(x+rs(1.5),z+rs(1.5),1)}else f.sus(x,z,kind=='body'?1:0)}}
// ================= bullets
function muzzle(rig,w,att){rig.gun.updateWorldMatrix(true,false);return v3(0,w.my??.02,w.mz+(att&&att.sup?.16:0)).applyMatrix4(rig.gun.matrixWorld)}
function muzzleFx(m,sup){if(!sup){flash(m.x,m.y,m.z,'#ffc070',3.2,6.5,.07);for(let i=0;i<4;i++)FXA.add(m.x+rs(.03),m.y+rs(.03),m.z+rs(.03),0,0,0,.05+Math.random()*.03,.3+Math.random()*.25,1,.7,.3,1)}dust(m.x,m.y,m.z,2,.25,.35)}
function mkBullet(x,y,z,d,dmg,own,m,sp){G.bul.push({x,y,z,d:d.clone(),dmg,own,sp,l:1.2,m:m||{x,y,z},tx:m?m.x:x,ty:m?m.y:y,tz:m?m.z:z,near:0})}
function hitBody(b,ox,oy,oz,L_,ax,az,y0,y1,r){const d=b.d,h=d.x*d.x+d.z*d.z;if(h<1e-6)return null;const t=cl(((ax-ox)*d.x+(az-oz)*d.z)/h,0,L_),px=ox+d.x*t-ax,pz=oz+d.z*t-az,q=Math.hypot(px,pz),y=oy+d.y*t;return q<r&&y>y0&&y<y1?{t,y,q}:null}
function foeHit(b,ox,oy,oz,dist,skip){let best=null;for(const f of G.foes){if(f.dead||f===skip)continue;const H=f.crouch?1.25:1.8,h=hitBody(b,ox,oy,oz,dist,f.x,f.z,0,H*(f.boss?1.12:1),.3);if(h&&(!best||h.t<best.t)){best=h;best.f=f;best.head=h.y>H-.32&&h.q<.2;if(h.y>H-.32&&!best.head)best=null}}return best}
function stepBullets(dt){const tr=[];G.bul=G.bul.filter(b=>{b.l-=dt;let D=b.sp*dt;const slow=G.ts<.6;while(D>0){let t=ray(b.x,b.y,b.z,b.d.x,b.d.y,b.d.z,D);const wall=t<D-1e-6;const cell=HC,n=[HN[0],HN[1],HN[2]];
   if(b.own===P){const h=foeHit(b,b.x,b.y,b.z,t);if(h){const f=h.f,x=b.x+b.d.x*h.t,z=b.z+b.d.z*h.t;blood(x,h.y,z,b.d.x,b.d.z,h.head?22:11);SND.hit(x,z);hitMark(h.head);const arm=L.F.gang=='bala'&&!h.head?.72:1;f.hurt(b.dmg*(h.head?(f.boss?2.2:4):h.y<.7?.65:1)*arm,b.d.x*2,b.d.z*2,{head:h.head,gun:1});const w=ray(x,h.y,z,b.d.x,b.d.y,b.d.z,2.6);if(w<2.5)DEC.add(x+b.d.x*w,h.y+b.d.y*w,z+b.d.z*w,HN[0],HN[1],HN[2],.3+Math.random()*.25,29+(Math.random()*2|0));return false}}
   else if(!P.dead){const y=P.y+(P.air?P.airY:0),h=hitBody(b,b.x,b.y,b.z,t,P.x,P.z,y,y+(P.low||P.air?.55:P.crouch?1.2:1.78),.29);if(h){P.hurt(b.dmg,b.own);blood(b.x+b.d.x*h.t,h.y,b.z+b.d.z*h.t,b.d.x,b.d.z,6);return false}if(!b.near&&Math.hypot(b.x-P.x,b.z-P.z)<1.1){b.near=1;SND.n({t:'bandpass',f:3200,f2:900,q:4,d:.14,v:.25})}}
   for(const k of L.tanks)if(k.ok){const h=hitBody(b,b.x,b.y,b.z,t,k.x,k.z,0,.86,.19);if(h){k.ok=0;k.fuse=.05;sparks(k.x,h.y,k.z,14,4);return false}}
   if(b.own===P)for(const q of L.lights)if(q.on&&(q.type=='bulb'||q.type=='tube'||q.type=='sign')&&q.mode!='dead'){const ax=q.x-b.x,ay=q.y-b.y,az=q.z-b.z,s=cl(ax*b.d.x+ay*b.d.y+az*b.d.z,0,t);if(Math.hypot(b.d.x*s-ax,b.d.y*s-ay,b.d.z*s-az)<(q.type=='bulb'?.17:.3))breakLamp(q)}
   b.x+=b.d.x*t;b.y+=b.d.y*t;b.z+=b.d.z*t;D-=t;
   if(slow&&Math.random()<.7)FXN.add(b.x,b.y,b.z,rs(.05),rs(.05),rs(.05),.4,.05,.6,.62,.66,.22,{gw:1.5});
   if(wall){if(cell>=0&&L.win[cell]>=0&&L.windows[L.win[cell]].ok&&b.y>.9){breakWin(L.windows[L.win[cell]],b.d.x,b.d.z);b.x+=b.d.x*.02;b.z+=b.d.z*.02;D-=.02;continue}
     DEC.add(b.x,b.y,b.z,n[0],n[1],n[2],.1,27);dust(b.x,b.y,b.z,4,.9);sparks(b.x,b.y,b.z,4,2.2);if(Math.random()<.4)SND.n({f:2800,f2:500,d:.07,v:.22,x:b.x,z:b.z});return false}
  }
  const k=Math.min(1.1,b.sp*(1.2-b.l));tr.push(b.x-b.d.x*k,b.y-b.d.y*k,b.z-b.d.z*k,b.x,b.y,b.z);return b.l>0});
 const a=TRC.geometry.attributes.position;a.array.set(tr.slice(0,a.array.length));TRC.geometry.setDrawRange(0,Math.min(tr.length,a.array.length)/3);a.needsUpdate=true}
function mkNade(x,y,z,v,own,kind){const g=kind=='bottle'?new GB().loft([[-.12,.035,.035],[.03,.035,.035],[.08,.013,.013],[.14,.013,.013]],WHITE,[.2,.45,.22],6).done():new GB().box(0,0,0,.05,.05,.1,[.3,.34,.2]).done();const m=new THREE.Mesh(g,charMat(TEX.guns));m.material.uniforms.uG.value=.3;scene.add(m);return{x,y,z,vx:v.x,vy:v.y,vz:v.z,own,kind,m,l:4}}
function stepNades(dt){G.nades=G.nades.filter(n=>{n.l-=dt;n.vy-=(n.kind?9:5)*dt;const s=Math.hypot(n.vx,n.vy,n.vz)*dt,dx=n.vx*dt/s,dy=n.vy*dt/s,dz=n.vz*dt/s;let t=ray(n.x,n.y,n.z,dx,dy,dz,s),end=t<s-1e-6||n.l<0;if(end&&HC>=0&&L.win[HC]>=0&&L.windows[L.win[HC]].ok&&n.y>.9){breakWin(L.windows[L.win[HC]],dx,dz);end=false}
  if(n.own===P){const h=foeHit({d:_a.set(dx,dy,dz)},n.x,n.y,n.z,t);if(h){end=true;t=h.t}}else if(Math.hypot(P.x-n.x,P.z-n.z)<.5&&n.y<1.8)end=true;
  n.x+=dx*t;n.y+=dy*t;n.z+=dz*t;n.m.position.set(n.x,n.y,n.z);n.m.rotation.x+=dt*14;if(!n.kind)FXN.add(n.x,n.y,n.z,0,.1,0,.6,.09,.5,.5,.5,.4,{gw:2});
  if(end){scene.remove(n.m);if(n.kind){SND.glass(n.x,n.z);noise(n.x-dx*.3,n.z-dz*.3,13,'noise');for(let i=0;i<12;i++)FXN.add(n.x,n.y+.05,n.z,rs(1.6),Math.random()*2,rs(1.6),.7,.04,.3,.6,.35,.9,{gr:9})}else explode(n.x-dx*.15,Math.max(.1,n.y-dy*.15),n.z-dz*.15,n.own)}return!end})}
// ================= items
function addItem(k,x,z,o={}){const g=W[k]?gunGeo(k,o.att||{}):IG(k);const m=new THREE.Mesh(g,charMat(AMMO[k]||k=='pills'?TEX.post:TEX.guns));const c=ix(Math.floor(x/CS),Math.floor(z/CS));if(L.mv[c]||L.stair[c]){const n=nearNode(x,z);if(n>=0){x=n%GW*CS;z=Math.floor(n/GW)*CS}}m.position.set(x,W[k]?.05:.0,z);m.rotation.y=Math.random()*6;if(W[k])m.rotation.z=1.5;scene.add(m);const it={k,x,z,mesh:m,att:o.att||{},ammo:o.ammo,own:o.own,t:0};G.items.push(it);relight(m.material,x,.3,z,1);return it}
const IGC={};function IG(k){if(IGC[k])return IGC[k];const g=new GB();if(AMMO[k])g.box(0,.06,0,.2,.12,.13,[1,1,.85],PU(25));else if(k=='pills')g.box(0,.09,0,.13,.18,.1,[1,1,1],PU(26));else if(k=='bottle')g.loft([[0,.04,.04],[.17,.04,.04],[.23,.015,.015],[.3,.015,.015]],WHITE,[.2,.5,.25],7);else if(k=='sup')g.box(0,.03,0,.05,.05,.24,K);else if(k=='light')g.box(0,.03,0,.045,.045,.16,K).box(0,.03,.09,.06,.06,.04,ST);else if(k=='dot')g.box(0,.04,0,.05,.06,.1,K).box(0,.04,.055,.02,.02,.01,[2,.1,.1]);else if(k=='ext')g.box(0,.03,0,.05,.05,.26,GR);else if(k=='grip')g.box(0,.06,0,.045,.12,.045,K);else g.box(0,.05,0,.07,.07,.34,GR).box(0,.0,-.12,.025,.08,.04,K);return IGC[k]=g.done()}
const iname=k=>W[k]?W[k].n:AMMO[k]?k+' AMMO':k=='pills'?'PAINKILLERS':k=='bottle'?'BOTTLE':ATT[k];
// ================= player
const Player=()=>({x:0,z:0,y:0,yaw:0,hp:100,max:100,adr:.5,pills:1,bottles:1,slot:0,guns:[{k:'hammer',att:{}},null,null],am:{'9MM':0,'.45':0,'.357':0,'12GA':0,'7.62':0,'5.56':0,'40MM':0},stash:[],crouch:0,low:0,air:0,airY:0,vis:0,spd:0,vx:0,vz:0,fireT:0,rl:0,kick:0,swing:0,aimT:0,flashOn:1,shoulder:1,hold:0,last:0,lie:0,dead:0,stepT:0,expose:0,getup:0,throwT:0,dmgT:0,
 get gun(){return this.guns[this.slot]},get w(){return W[this.gun.k]},cap(g){const w=W[g.k];return g.att.ext?w.ext:w.mag},
 hurt(d,src){if(this.dead||this.exec||G.god||G.kc)return;if(this.last>0)return;this.hp-=d;this.dmgT=1;if(src&&src.x!==undefined&&src!==this){const q=Math.hypot(this.x-src.x,this.z-src.z)||1;this.hx=(this.x-src.x)/q*2.4;this.hz=(this.z-src.z)/q*2.4}G.shake=Math.max(G.shake,.35);SND.hit();this.rig.flinch=.8;this.hold=0;if(this.hp<=0){this.hp=0;const g=this.gun;if(this.pills>0&&src&&src!==this&&!src.dead&&src.rig&&g&&W[g.k].cal&&los(this.x,.6,this.z,src.x,1.3,src.z)){this.last=2.8;this.killer=src;g.ammo=Math.max(g.ammo,6);this.rl=0;this.drag=null;this.lie=-1.35;toast('LAST STAND - KILL HIM','red');SND.slow(true)}else this.die()}},
 lastWin(){this.last=0;this.pills--;this.hp=55;this.low=1;this.lie=-1.35;SND.slow(false);toast('STILL STANDING')},
 die(){this.dead=.01;this.last=0;this.lie=-1.5;SND.slow(false);pool(this.x,this.z);setTimeout(()=>{if(P.dead)setState('dead')},2300)}});
function fit(g,k){const w=W[g.k];if(!w.at||!w.at.includes(k)||g.att[k])return false;g.att={...g.att,[k]:1};return true}
function take(it,swap){const k=it.k,w=W[k];
 if(w){const s=w.slot,c=P.guns[s];if(c&&c.k==k&&!w.cal)return false;if(c&&c.k==k){if(P.am[w.cal]>=AMMO[w.cal]*6)return false;P.am[w.cal]+=Math.ceil(w.mag*.6);let ex='';for(const a in it.att)if(!fit(c,a))P.stash.push(a);else ex=' + '+ATT[a];toast('+'+Math.ceil(w.mag*.6)+' '+w.cal+ex)}
  else if(!c||swap){if(c){if(!(c.k=='hammer'))addItem(c.k,P.x+rs(.3),P.z+rs(.3),{ammo:c.ammo,own:1});for(const a in c.att)P.stash.push(a)}const g={k,att:{...it.att},ammo:it.ammo??w.mag};P.guns[s]=g;P.stash=P.stash.filter(a=>!fit(g,a));P.slot=s;P.rl=0;toast(w.n)}else return false}
 else if(AMMO[k]){P.am[k]+=AMMO[k];toast('+'+AMMO[k]+' '+k)}
 else if(k=='pills'){if(P.pills>=5)return false;P.pills++;toast('PAINKILLERS')}
 else if(k=='bottle'){if(P.bottles>=4)return false;P.bottles++;toast('BOTTLE')}
 else{const o=[P.gun,...P.guns].find(g=>g&&fit(g,k));if(!o)P.stash.push(k);toast(ATT[k]+(o?' ON '+W[o.k].n:' - STASHED'))}
 SND.click(.4);scene.remove(it.mesh);G.items=G.items.filter(i=>i!==it);return true}
const KEY={},MAP={KeyW:'up',KeyS:'dn',KeyA:'lf',KeyD:'rt',ArrowUp:'up',ArrowDown:'dn',ArrowLeft:'lf',ArrowRight:'rt',ShiftLeft:'run',ShiftRight:'run',KeyC:'crouch',ControlLeft:'crouch',Space:'dive',KeyE:'use',KeyF:'exec',KeyR:'reload',KeyG:'throw',KeyT:'torch',KeyV:'swap',KeyX:'knock',KeyQ:'slow',KeyZ:'gl',KeyH:'heal',Tab:'inv',KeyI:'inv',Digit1:'s0',Digit2:'s1',Digit3:'s2',Escape:'pause',KeyP:'pause'};
function press(a){if(G.state!='play'){if(a=='pause'&&G.state=='pause')setState('play');if(a=='inv'&&G.state=='inv')setState('play');return}
 if(a=='pause')return setState('pause');if(P.dead||P.exec||G.kc)return;if(a=='inv')return setState('inv');
 if(P.last>0&&!['s1','s2','fire'].includes(a))return;
 if(a[0]=='s'&&a.length==2){const s=+a[1];if(P.guns[s]&&P.slot!=s){P.slot=s;P.rl=0;P.swing=0;SND.click();toast(W[P.guns[s].k].n)}}
 else if(a=='crouch'){if(!P.low)P.crouch=P.crouch?0:1}
 else if(a=='reload')reload();
 else if(a=='torch'){if(P.guns.some(g=>g&&g.att.light)){P.flashOn=!P.flashOn;SND.click()}else toast('NO FLASHLIGHT')}
 else if(a=='swap')P.shoulder*=-1;
 else if(a=='slow'){if(G.slow)G.slow=0;else if(P.adr>.12){G.slow=1}if(!P.air)SND.slow(G.slow)}
 else if(a=='knock'){SND.knock(P.x,P.z);noise(P.x,P.z,8.5,'noise')}
 else if(a=='heal'){if(P.pills>0&&P.hp<P.max){P.pills--;P.hp=Math.min(P.max,P.hp+60);SND.click(.6);toast('PAINKILLERS')}}
 else if(a=='throw'){if(P.bottles>0&&!P.air){P.bottles--;P.throwT=.35;const d=camDir();d.y+=.22;d.normalize().multiplyScalar(11);G.nades.push(mkNade(P.x+d.x*.05,P.y+1.5,P.z+d.z*.05,d,P,'bottle'));SND.swing(P.x,P.z)}}
 else if(a=='gl')launch();else if(a=='dive')dive();else if(a=='use')use();else if(a=='exec'){P.hold=.001}}
function release(a){if(a=='exec'){if(P.hold>0&&G.prey&&G.state=='play')execute(G.prey,P.hold>1.5?3:P.hold>.7?2:1);else if(P.hold>0&&P.hold<.35&&!P.exec)melee();P.hold=0}}
function reload(){const g=P.gun,w=P.w;if(!w.cal||P.rl>0||g.ammo>=P.cap(g)||P.am[w.cal]<=0||P.air)return;P.rl=P.rlm=w.rl;SND.click(.4)}
function launch(){const g=P.gun;if(!g.att.gl){toast('NO LAUNCHER');return}if(P.am['40MM']<=0||P.glT>0){toast('NO 40MM');return}P.am['40MM']--;P.glT=1.4;P.kick=1.6;P.aimT=.6;const o=v3(P.x,P.y+P.eyeY,P.z),d=aimPoint().sub(o).normalize();d.y+=.05;d.multiplyScalar(22);G.nades.push(mkNade(o.x+d.x*.025,o.y,o.z+d.z*.025,d,P));SND.o({f:170,f2:60,d:.2,v:1});SND.n({f:900,d:.12,v:.7});G.shake=.3;noise(P.x,P.z,14,'gun')}
function dive(){if(P.air||P.getup>0||P.drag)return;let[a,b]=G.mv;let x=Math.sin(G.yaw)*b-Math.cos(G.yaw)*a,z=Math.cos(G.yaw)*b+Math.sin(G.yaw)*a;const l=Math.hypot(x,z);if(l<.2){x=Math.sin(G.yaw);z=Math.cos(G.yaw)}else{x/=l;z/=l}
 P.air=.0001;P.low=0;P.crouch=0;P.dx=x;P.dz=z;const c=x*Math.sin(G.yaw)+z*Math.cos(G.yaw);P.lie=c>=-.25?1.42:-1.42;P.yaw=Math.atan2(x,z)+(P.lie<0?Math.PI:0);P.rl=0;P.aimT=2;SND.swing(P.x,P.z);SND.slow(true)}
function use(){const u=G.use;if(!u)return;if(u.t=='door'){const d=u.o;d.want=!d.want;d.side=d.v?Math.sign(d.z-P.z)||1:Math.sign(d.x-P.x)||1;if(!d.want){d.cells.forEach(c=>{L.mv[c]=1;L.vh[c]=2.2})}SND.door(d.x,d.z);noise(d.x,d.z,P.crouch?1.5:4,'noise')}
 else if(u.t=='item')take(u.o,true);else if(u.t=='fuse'){if(G.power>.5){G.powerOff=24;SND.spark(u.o.x,u.o.z);SND.door(u.o.x,u.o.z);let b=null,bd=26;for(const f of G.foes){const d=Math.hypot(f.x-P.x,f.z-P.z);if(!f.dead&&f.st!='fight'&&d<bd){bd=d;b=f}}if(b)setTimeout(()=>{if(!b.dead&&b.st!='fight'){b.say('dark',1);b.sus(u.o.x,u.o.z,1);b.fuse=u.o}},900)}else{G.powerOff=0;SND.click(.6)}}
 else if(u.t=='body'){if(P.drag){P.drag.drag=0;P.drag=null}else{P.drag=u.o;u.o.drag=1;u.o.found=0;P.crouch=0}}}
function melee(){if(P.swing>0||P.air||P.low||P.drag)return;const m=P.guns[0];P.swing=W[m.k].rate;P.swM=m;P.swHit=0;P.aimT=.5;SND.swing(P.x,P.z)}
function fire(){const g=P.gun,w=P.w;if(P.drag){P.drag.drag=0;P.drag=null}if(!w.cal)return melee();if(P.fireT>0||P.swing>0)return;if(P.rl>0){if(w.shell&&g.ammo>0)P.rl=0;else return}if(g.ammo<=0){P.fireT=.3;SND.click(.35);reload();return}
 g.ammo--;P.fireT=60/w.rpm;P.kick=1;P.aimT=.7;const sup=g.att.sup,m=muzzle(P.rig,w,g.att),o=v3(P.x,P.y+P.eyeY,P.z),tp=aimPoint();const base=tp.sub(o).normalize();let sp=w.sp*(G.aim?.55:1.7)*(P.air||P.low?.7:1)*(g.att.dot?.55:1)*(1+P.spd*.14);if(w.pel)sp=w.sp;if(P.last>0)sp*=.25;
 for(let i=0;i<(w.pel||1);i++){const d=base.clone();d.x+=rs(sp);d.y+=rs(sp);d.z+=rs(sp);d.normalize();mkBullet(o.x+d.x*.15,o.y+d.y*.15,o.z+d.z*.15,d,w.dmg*(sup?.92:1)*(P.last>0?2.5:1),P,m,95)}
 muzzleFx(m,sup);SND.shot(w,sup,P.x,P.z);noise(P.x,P.z,sup?5.5:28,'gun');if(!sup)P.expose=.6;const r=w.rec*(g.att.grip?.6:1);G.pitch+=r*(.8+Math.random()*.4);G.yaw+=rs(r*.5);G.shake=Math.max(G.shake,r*4);G.shots++;
 const c=Math.cos(P.yaw),s=Math.sin(P.yaw);FXA.add(m.x-s*.3,m.y,m.z-c*.3,-c*1.6+rs(.3),1.8,s*1.6+rs(.3),.9,.035,1,.75,.3,1,{gr:9,b:.4});if(w.shell)setTimeout(()=>SND.click(.4),260)}
function execute(f,tier){P.exec={f,tier,t:0,dur:[0,1.5,2.2,3][tier],n:0};P.hold=0;G.execs++;P.crouch=0;if(P.drag){P.drag.drag=0;P.drag=null}f.stun=9;let b=null;for(let i=0;i<12;i++){const a=f.yaw+i*.52+.6,x=f.x+Math.sin(a)*2.4,z=f.z+Math.cos(a)*2.4,h=L.ch-.4;const t=ray(f.x,1.2,f.z,Math.sin(a)*.93,.36,Math.cos(a)*.93,2.7);if(!b||t>b.t)b={t,a}}P.exec.cam=v3(f.x+Math.sin(b.a)*(b.t-.25)*.93,Math.min(L.ch-.2,1.2+b.t*.36),f.z+Math.cos(b.a)*(b.t-.25)*.93);noise(f.x,f.z,[0,8,3,1][tier],'noise',f)}
function camDir(){return v3(Math.sin(G.yaw)*Math.cos(G.pitch),Math.sin(G.pitch),Math.cos(G.yaw)*Math.cos(G.pitch))}
function aimPoint(){const d=camDir(),c=CAM.position,s=G.cd+.1;const x=c.x+d.x*s,y=c.y+d.y*s,z=c.z+d.z*s;let t=ray(x,y,z,d.x,d.y,d.z,60);const h=foeHit({d},x,y,z,t);if(h)t=h.t;G.onFoe=h&&h.f;t=Math.max(t,1);return v3(x+d.x*t,y+d.y*t,z+d.z*t)}
function updPlayer(dt,rdt){
 const r=P.rig,g=P.gun,w=P.w;P.fireT-=P.last>0?rdt*.6:dt;P.glT=(P.glT||0)-dt;P.aimT-=rdt;P.kick=damp(P.kick,0,16,dt);P.expose-=dt;P.throwT-=dt;P.dmgT=Math.max(0,P.dmgT-rdt*1.6);
 P.eyeY=P.last>0?.6:P.low?.35:P.air?.5+P.airY:P.crouch?.95:1.36;
 if(P.dead){P.dead+=dt;if(!r.rag)r.ragStart(P.hx||0,P.hz||0);r.pose(dt,{dead:1});P.x=r.rag.p[0].x;P.z=r.rag.p[0].z;return}
 if(P.exec){const e=P.exec,f=e.f;e.t+=rdt;const s=Math.sin(f.yaw),c=Math.cos(f.yaw);P.x=damp(P.x,f.x-s*.5,12,rdt);P.z=damp(P.z,f.z-c*.5,12,rdt);P.yaw=f.yaw;const m=P.guns[0],hits=[0,2,3,4][e.tier],ph=e.t/e.dur*hits*1.15,k=ph%1;r.setGun(m.k,m.att);
  r.root.position.set(P.x,P.y,P.z);r.root.rotation.y=P.yaw;const strike=ph>.15&&ph<hits;r.pose(rdt,{vf:0,vs:0,exec:strike?(k<.45?.02:Math.min(1,(k-.45)*7)):.02,dir:v3(s,0,c),aiming:0});
  f.rig.root.position.set(f.x+Math.sin(e.t*31)*.012,0,f.z);f.rig.root.rotation.y=f.yaw;const slump=cl((e.t/e.dur-.35)*1.4);f.rig.pose(rdt,{vf:0,vs:0,choke:1,nogun:1,crouch:slump>.4,dir:f.dir});
  if(strike&&k>.58&&e.n<Math.floor(ph)+1){e.n=Math.floor(ph)+1;f.rig.flinch=1.4;SND.hit(f.x,f.z);blood(f.x,1.5,f.z,s*.7,c*.7,16);G.shake=.25;if(e.tier>1)DEC.add(f.x+s*.5+rs(.4),0,f.z+c*.5+rs(.4),0,1,0,.3,29)}
  if(e.t>=e.dur){f.hp=0;P.exec=null;f.stun=0;f.die(s*.6,c*.6,{});P.adr=cl(P.adr+[0,.05,.2,.45][e.tier]);G.shots--}return}
 const stairs=L.stair[ix(P.x/CS|0,P.z/CS|0)];let[mx,mz]=G.mv;const ml=Math.min(1,Math.hypot(mx,mz));
 const run=G.in.run&&!G.aim&&ml>.5&&!P.drag;if(run&&P.crouch)P.crouch=0;
 G.aim=(G.in.aim||P.last>0)&&!P.drag;
 if(P.air){P.air+=dt;const T=.72,k=P.air/T;P.airY=Math.max(0,Math.sin(Math.min(1,k)*Math.PI)*.62);const sp=6.4*(k<1?1:.6);collide(P,P.x+P.dx*sp*dt,P.z+P.dz*sp*dt,.22,true);const c=ix(P.x/CS|0,P.z/CS|0);for(const q of[c,ix((P.x+P.dx*.35)/CS|0,(P.z+P.dz*.35)/CS|0)])if(L.win[q]>=0)breakWin(L.windows[L.win[q]],P.dx,P.dz);
   for(const f of G.foes)if(!f.dead&&Math.hypot(f.x-P.x,f.z-P.z)<.6&&!f.boss&&f.stun<=0){f.stun=1;f.hurt(15,P.dx,P.dz)}
   if(k>=1&&(!L.mv[c]||k>1.5)){if(L.mv[c]){const n=nearNode(P.x,P.z);if(n>=0){P.x=n%GW*CS;P.z=Math.floor(n/GW)*CS}}P.air=0;P.airY=0;P.low=1;G.shake=.3;SND.step_(P.x,P.z,.9);noise(P.x,P.z,7,'noise');dust(P.x,.1,P.z,8,1.2);if(!G.slow)SND.slow(false)}P.spd=5}
 else if(P.last>0){P.last-=rdt;const f=P.killer;if(P.last<=0||f.dead){if(!f.dead)P.die()}}
 else if(P.low){if(ml>.3||P.getup>0){P.getup+=dt;P.lie=damp(P.lie,0,9,dt);if(P.getup>.38){P.low=0;P.getup=0;P.lie=0}}P.spd=0}
 else{let sp=(P.drag?1.05:P.crouch?1.45:run?5:G.aim?2.1:2.9)*ml;if(P.hold>0)sp=Math.min(sp,1.5);if(P.swing>0)sp*=.6;const s=Math.sin(G.yaw),c=Math.cos(G.yaw),tx=(s*mz-c*mx)*sp/(ml||1),tz=(c*mz+s*mx)*sp/(ml||1);const q=Math.hypot(mx,mz)||1;P.vx=damp(P.vx,tx*ml/q*1,12,dt);P.vz=damp(P.vz,tz*ml/q*1,12,dt);const ox=P.x,oz=P.z;collide(P,P.x+P.vx*dt,P.z+P.vz*dt,.25);for(const f of G.foes)if(!f.dead){const a=P.x-f.x,b=P.z-f.z,d=Math.hypot(a,b);if(d<.48&&d>.01){collide(P,P.x+a/d*(.48-d),P.z+b/d*(.48-d),.25)}}
  P.spd=Math.hypot(P.vx,P.vz);P.stepT-=P.spd*dt;if(P.stepT<0&&P.spd>.4){P.stepT=run?1.15:.8;SND.step_(undefined,undefined,run?.5:P.crouch?.07:.2);noise(P.x,P.z,run?9:P.crouch?1:3.6,'noise');if(run)for(const o of L.doors)if(!o.want&&Math.hypot(o.x-P.x,o.z-P.z)<.95){o.want=1;o.side=o.v?Math.sign(o.z-P.z)||1:Math.sign(o.x-P.x)||1;SND.boom&&SND.hit(o.x,o.z);noise(o.x,o.z,11,'noise');G.shake=.25}}
  const face=G.aim||P.aimT>0||P.hold>0;let ty=P.yaw;if(face)ty=G.yaw;else if(P.drag)ty=Math.atan2(P.drag.x-P.x,P.drag.z-P.z);else if(P.spd>.3)ty=Math.atan2(P.vx,P.vz);P.yaw+=wrap(ty-P.yaw)*(1-Math.exp(-(face?20:11)*rdt))}
 P.y=damp(P.y,floorY(P.x,P.z),18,dt);
 if(P.drag){const f=P.drag,a=f.x-P.x,b=f.z-P.z,d=Math.hypot(a,b)||1;if(d>1.05)collide(f,P.x+a/d*1.05,P.z+b/d*1.05,.2);if(P.spd>.3&&Math.random()<dt*5)DEC.add(f.x,0,f.z,0,1,0,.16,30)}
 // melee swing
 if(P.swing>0){P.swing-=dt;const m=W[P.swM.k];if(!P.swHit&&P.swing<m.rate*.55){P.swHit=1;let b=null,bd=m.reach;for(const f of G.foes){if(f.dead)continue;const d=Math.hypot(f.x-P.x,f.z-P.z);if(d<bd&&Math.abs(wrap(Math.atan2(f.x-P.x,f.z-P.z)-G.yaw))<1){bd=d;b=f}}
   if(b){const dx=(b.x-P.x)/bd,dz=(b.z-P.z)/bd;blood(b.x,1.4,b.z,dx,dz,9);SND.hit(b.x,b.z);G.shake=.3;b.stun=.35;b.hurt(b.st!='fight'?m.dmg*2.2:m.dmg,dx,dz);noise(b.x,b.z,5,'noise')}else{const d=camDir(),t=ray(P.x,1.3,P.z,Math.sin(G.yaw),0,Math.cos(G.yaw),1.1);if(t<1.05){const w_=HC>=0?L.win[HC]:-1;if(w_>=0)breakWin(L.windows[w_],d.x,d.z);else{sparks(P.x+Math.sin(G.yaw)*t,1.3,P.z+Math.cos(G.yaw)*t,6);SND.n({f:1800,f2:300,d:.1,v:.5});noise(P.x,P.z,6,'noise')}}}}}
 // reload
 if(P.rl>0){P.rl-=dt;if(P.rl<=0){const c=w.cal,need=P.cap(g)-g.ammo;if(w.shell){if(P.am[c]>0){g.ammo++;P.am[c]--;SND.click(.4);if(g.ammo<P.cap(g)&&P.am[c]>0)P.rl=P.rlm=w.rl}}else{const n=Math.min(need,P.am[c]);g.ammo+=n;P.am[c]-=n;SND.click(.5)}}}
 if(G.in.fire&&!(P.low&&P.getup>0)){if(w.auto||!G.fired){fire();G.fired=1}}else if(!G.in.fire)G.fired=0;
 // visibility
 const tl=g.att.light&&P.flashOn;P.visT=(P.visT||0)-rdt;if(P.visT<=0){P.visT=.08;let v=lum(P.x,P.y+(P.low?.3:P.crouch?.7:1.2),P.z);if(tl)v=Math.max(v,.8);if(P.expose>0)v=1;P.visG=v}P.vis=damp(P.vis,P.visG,7,rdt);
 const sw=P.swing>0;r.setGun(sw?P.swM.k:g.k,sw?P.swM.att:g.att);const ap=aimPoint(),o=v3(P.x,P.y+P.eyeY,P.z);const s=Math.sin(P.yaw),c=Math.cos(P.yaw);const aiming=G.aim||P.aimT>0||P.air>0;
 r.root.position.set(P.x,P.y+P.airY,P.z);r.root.rotation.y=P.yaw;P.lie0=P.air?P.lie:P.low||P.last>0?P.lie:0;
 r.pose(dt,{vf:P.vx*s+P.vz*c,vs:P.vx*c-P.vz*s,crouch:P.crouch||P.drag,aiming,dir:ap.sub(o).normalize(),lie:P.lie0,fly:P.air>0,swing:sw?1-P.swing/W[P.swM.k].rate:0,kick:P.kick,reload:P.rl>0?1-P.rl/P.rlm:0,throw_:P.throwT>0?P.throwT/.35:0});
 G.laser=g.att.dot&&aiming&&w.cal;
 // prey for takedown
 G.prey=null;if(!P.air&&!P.low&&!P.last&&!P.drag){let bd=P.hold>0?1.7:1.45;for(const f of G.foes){if(f.dead||f.st=='fight'||f.boss)continue;const dx=f.x-P.x,dz=f.z-P.z,d=Math.hypot(dx,dz);if(d<bd&&Math.abs(wrap(Math.atan2(dx,dz)-f.yaw))<1.15&&Math.abs(wrap(Math.atan2(dx,dz)-G.yaw))<1.2&&los(P.x,1.2,P.z,f.x,1.2,f.z)){bd=d;G.prey=f}}}
 if(P.hold>0){if(G.prey)P.hold+=rdt;else if(P.hold>.35)P.hold=0;else P.hold+=rdt}
 // things in reach
 let u=null,ud=1.35;if(P.drag)u={t:'body',o:P.drag,n:'DROP BODY'};else{for(const i of G.items.slice()){const d=Math.hypot(i.x-P.x,i.z-P.z);if(d<.75&&!P.air&&!i.own&&take(i,false))continue;if(d>1)i.own=0;if(d<ud&&W[i.k]&&P.guns[W[i.k].slot]?.k!=i.k){ud=d;u={t:'item',o:i,n:'TAKE '+W[i.k].n}}}
  for(const o of L.fuses){const d=Math.hypot(o.x-P.x,o.z-P.z);if(d<1.05&&d<ud+.2){ud=d;u={t:'fuse',o,n:G.power>.5?'CUT POWER':'RESTORE POWER'}}}
  for(const o of L.doors){const d=Math.hypot(o.x-P.x,o.z-P.z);if(d<1.25&&d<ud+.1){ud=d;u={t:'door',o,n:o.want?'CLOSE':'OPEN'}}}
  if(!u)for(const f of G.foes)if(f.dead>1.2){const d=Math.hypot(f.x-P.x,f.z-P.z);if(d<1){u={t:'body',o:f,n:'DRAG BODY'};break}}}
 G.use=u;if(stairs&&P.y<-1.45)descend()}
// ================= camera
let camP=null;const CS_={yaw:0,pitch:0};
function updCam(dt){const e=P.exec,k=G.kc;let fov=66;
 if(e){CAM.position.copy(e.cam);CAM.position.x+=Math.sin(G.t*1.3)*.03;CAM.lookAt(e.f.x,1.15,e.f.z);fov=52}
 else if(k){k.a+=dt*.55;const f=k.f,d=ray(f.x,1.1,f.z,Math.sin(k.a)*.95,.3,Math.cos(k.a)*.95,2.6)-.25;CAM.position.set(f.x+Math.sin(k.a)*.95*d,Math.min(L.ch-.15,1.1+.3*d),f.z+Math.cos(k.a)*.95*d);CAM.lookAt(f.x,1,f.z);fov=50}
 else{if(P.last>0){const f=P.killer,a=Math.atan2(f.x-P.x,f.z-P.z);if(!G.moused){G.yaw+=wrap(a-G.yaw)*(1-Math.exp(-7*dt));G.pitch=damp(G.pitch,Math.atan2(.5,Math.hypot(f.x-P.x,f.z-P.z)+.8),7,dt)}}
  const aim=G.aim,ty=P.y+P.airY+(P.dead?.4:P.low||P.air||P.last>0?.62:P.crouch?1.08:1.52),want=P.dead?3:aim?1.25:P.air?2.5:run_()?2.7:2.25,sh=(aim?.42:.36)*P.shoulder;G.ty=G.ty===undefined?ty:damp(G.ty,ty,13,dt);G.want=damp(G.want||want,want,10,dt);
  const d=camDir(),rx=-Math.cos(G.yaw),rz=Math.sin(G.yaw);let s=ray(P.x,G.ty,P.z,rx*Math.sign(sh),0,rz*Math.sign(sh),Math.abs(sh)+.2)-.2;s=Math.max(0,Math.min(Math.abs(sh),s))*Math.sign(sh);const x=P.x+rx*s,z=P.z+rz*s,y=Math.min(G.ty,L.ch-.25);
  let t=G.want+.2;for(const[a,b]of[[0,0],[.14,.08],[-.14,.08],[0,-.12]]){t=Math.min(t,ray(x,y,z,...(()=>{const q=_a.set(-d.x*G.want+rx*a,-d.y*G.want+b,-d.z*G.want+rz*a).normalize();return[q.x,q.y,q.z]})(),G.want+.2))}t=Math.max(.12,t-.2);G.cd=t<(G.cd||t)?t:damp(G.cd||t,t,6,dt);
  CAM.position.set(x-d.x*G.cd,Math.max(P.y>-.1&&!L.stair[ix(x/CS|0,z/CS|0)]?.12:-2,y-d.y*G.cd),z-d.z*G.cd);CAM.rotation.set(0,0,0);CAM.lookAt(CAM.position.x+d.x,CAM.position.y+d.y,CAM.position.z+d.z);fov=aim?50:P.air?74:run_()?72:66}
 P.rig.root.visible=e||k||P.dead||G.cd>.5;
 G.shake=damp(G.shake,0,8,dt);const q=G.shake*.05;CAM.position.x+=rs(q);CAM.position.y+=rs(q);CAM.rotation.z+=rs(q)+(P.air?P.shoulder*.07:0);G.fov=damp(G.fov||fov,fov,e?99:9,dt);if(Math.abs(CAM.fov-G.fov)>.05){CAM.fov=G.fov;CAM.updateProjectionMatrix()}CAM.updateMatrixWorld()}
const run_=()=>G.in.run&&P.spd>3.5;
function startKillcam(f,dx,dz){if(G.kcT>0)return;G.kcT=14;G.kc={f,t:1.5,a:Math.atan2(P.x-f.x,P.z-f.z)+.9};SND.slow(true)}
// ================= render pipeline: low-res buffer -> ghost feedback -> grade
let RTA,RTB,RTC,QS,QC,QM1,QM2,QG;
function initRender(){RN=new THREE.WebGLRenderer({canvas:$('c'),antialias:false,powerPreference:'high-performance'});THREE.ColorManagement.enabled=false;RN.outputColorSpace=THREE.LinearSRGBColorSpace;RN.autoClear=true;scene=new THREE.Scene();CAM=window.CAM=new THREE.PerspectiveCamera(66,1,.05,60);
 QS=new THREE.Scene();QC=new THREE.OrthographicCamera(-1,1,1,-1,0,1);const vs='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
 QM1=new THREE.ShaderMaterial({depthTest:false,uniforms:{a:{value:null},b:{value:null},k:{value:0}},vertexShader:vs,fragmentShader:'uniform sampler2D a,b;uniform float k;varying vec2 u;void main(){vec3 p=texture2D(b,(u-.5)*(1.-k*.018)+.5).rgb;gl_FragColor=vec4(mix(texture2D(a,u).rgb,p,k),1.);}'});
 QM2=new THREE.ShaderMaterial({depthTest:false,uniforms:{a:{value:null},t:{value:0},rs:{value:new THREE.Vector2()},slow:{value:0},dmg:{value:0},vhs:{value:0},low:{value:0},fade:{value:1}},vertexShader:vs,fragmentShader:`uniform sampler2D a;uniform float t,slow,dmg,vhs,low,fade;uniform vec2 rs;varying vec2 u;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23))+t*7.)*43758.5);}
  void main(){vec2 p=u;if(vhs>0.){float l=floor(p.y*rs.y);p.x+=(h(vec2(l,1.))-.5)*.004*vhs;float b=fract(p.y*1.-t*.37);p.x+=smoothstep(.06,0.,abs(b-.5))*.03*vhs*(h(vec2(l,3.))-.3);}
  float ca=(.0006+slow*.0022+vhs*.003+dmg*.004)*(1.+2.*length(p-.5));vec3 c=vec3(texture2D(a,p+vec2(ca,0.)).r,texture2D(a,p).g,texture2D(a,p-vec2(ca,0.)).b);
  vec3 bl=vec3(0.);for(int i=0;i<12;i++){float f=float(i);vec2 o=vec2(cos(f*2.4),sin(f*2.4))*(2.+f*1.3)/rs;bl+=max(texture2D(a,p+o).rgb-.42,0.);}c+=bl*.075*(1.+slow*.6);
  float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,.86-slow*.3-vhs*.35-low*.45);c=mix(c,c*vec3(.93,1.03,.9),.6);c=mix(c,c*vec3(1.16,1.08,.84)+.015,slow);c=mix(c,vec3(g*1.15,g*.98,g*.9)*1.1,vhs*.45);
  c=pow(max(c,0.),vec3(.9))*1.2-.018;c=c/(1.+max(c-.75,0.)*.7);
  float gr=(h(floor(u*rs))-.5);c+=gr*(.055+vhs*.09+slow*.03);vec2 q=u-.5;c*=1.-dot(q,q)*(1.05+slow*.5);c=mix(c,vec3(.45,.02,.01)*(g+.25),clamp(dmg*dot(q,q)*3.2+low*dot(q,q)*1.1,0.,.8));
  float d=mod(floor(u.x*rs.x)+floor(u.y*rs.y)*2.,4.)/4.-.375;c=floor(c*48.+d+.5)/48.;c*=.94+.06*sin(u.y*rs.y*3.14159*1.);if(vhs>0.)c*=.9+.1*mod(floor(u.y*rs.y),2.);
  gl_FragColor=vec4(max(c,0.)*fade,1.);}`});QG=new THREE.Mesh(new THREE.PlaneGeometry(2,2),QM1);QG.frustumCulled=false;QS.add(QG);resize();addEventListener('resize',resize)}
function resize(){const w=innerWidth,h=innerHeight,H=OPT.res,Wd=Math.round(H*w/h/2)*2;RN.setPixelRatio(1);const q=Math.min(devicePixelRatio||1,2,1600/Math.max(w,h)*1.2);RN.setSize(Math.round(w*q),Math.round(h*q),false);for(const r of[RTA,RTB,RTC])r&&r.dispose();const mk=d=>new THREE.WebGLRenderTarget(Wd,H,{depthBuffer:d,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});RTA=mk(true);RTB=mk(false);RTC=mk(false);CAM.aspect=w/h;CAM.updateProjectionMatrix();QM2.uniforms.rs.value.set(Wd,H);PH.value=H}
function draw(){const u=QM2.uniforms;RN.setRenderTarget(RTA);RN.setClearColor(DYN.uFog.value);RN.render(scene,CAM);QG.material=QM1;QM1.uniforms.a.value=RTA.texture;QM1.uniforms.b.value=RTB.texture;QM1.uniforms.k.value=G.sl*.62;RN.setRenderTarget(RTC);RN.render(QS,QC);QG.material=QM2;u.a.value=RTC.texture;u.t.value=G.t%60;u.slow.value=G.sl;u.dmg.value=P.dmgT;u.vhs.value=P.exec?1:0;u.low.value=G.state=='menu'?0:P.dead||P.last>0?1:cl((35-P.hp)/35);u.fade.value=G.fade;RN.setRenderTarget(null);RN.render(QS,QC);[RTB,RTC]=[RTC,RTB]}
// ================= HUD
const toasts=[];function toast(t,c='black'){const e=mkTape(t,24,c);$('toast').prepend(e);setTimeout(()=>e.remove(),2300);while($('toast').children.length>4)$('toast').lastChild.remove()}
let subT=0,subQ=[];function say(t,f){if(f){const d=Math.hypot(f.x-P.x,f.z-P.z);if(d>20||G.state!='play')return;if(subQ.length)return}tape($('sub'),t,26,f?'black':'red');subT=f?2.2:3.4}
function pa(lines){subQ=lines.slice();G.paT=1.6;subT=0;$('toast').replaceChildren()}
function hitMark(h){G.hm=h?.28:.14;G.hmh=h}
let radT=0;function hud(dt){const g=P.gun,w=P.w;tape($('ammo'),w.cal?`${g.ammo}/${P.am[w.cal]}`:w.n,30);tape($('gl'),g.att.gl?`40MM ${P.am['40MM']}`:'',18);tape($('pill'),`PILLS ${P.pills}`,18,P.hp<40&&P.pills?'red':'black');tape($('bot'),`BOTTLE ${P.bottles}`,18);
 $('hp').style.height=P.hp/P.max*100+'%';$('ad').style.height=P.adr*100+'%';const F=$('fig'),v=P.vis;F.style.setProperty('--v',v.toFixed(2));F.dataset.p=P.low||P.air?'low':P.crouch?'cr':'st';
 subT-=dt;if(subT<0){tape($('sub'),'',26)}if(G.paT>0){G.paT-=dt;if(G.paT<=0&&subQ.length){SND.pa();say(subQ.shift());G.paT=subQ.length?3.4:0}}
 const pr=G.prey?(P.hold>.35?['QUICK - LOUD','QUIET','SILENT'][P.hold>1.5?2:P.hold>.7?1:0]:'HOLD F - TAKEDOWN'):G.use?'E '+G.use.n:'';tape($('prompt'),G.kc||P.exec||P.dead?'':G.touch?pr.replace('HOLD F','HOLD KILL').replace(/^E /,''):pr,26,G.prey?(P.hold>1.5?'red':P.hold>.7?'yellow':'black'):'black');
 const x=$('x');G.hm=(G.hm||0)-dt;x.style.opacity=P.exec||G.kc||P.dead||P.drag?0:w.cal&&(G.aim||P.aimT>0||P.air)?1:.28;x.className=G.hm>0?(G.hmh?'h head':'h'):G.onFoe&&w.cal?'on':'';
 const ly=$('lock');if(G.prey&&!P.exec){const p=v3(G.prey.x,1.25,G.prey.z).project(CAM);ly.style.display='block';ly.style.left=(p.x*.5+.5)*100+'%';ly.style.top=(-p.y*.5+.5)*100+'%';ly.style.color=P.hold>1.5?'#d3261a':P.hold>.7?'#e0b32a':'#e8e8e0';const s=1.25-Math.min(1,P.hold/1.5)*.4;ly.style.transform=`translate(-50%,-50%) scale(${s})`}else ly.style.display='none';
 tape($('last'),P.last>0?'KILL HIM':'',44,'red');$('rec').style.display=P.exec?'block':'none';if(P.exec)tape($('recT'),'CAM '+(7+P.exec.tier)+'  REC',22);
 radT-=dt;if(radT>0)return;radT=.05;const c=$('rad'),q=c.getContext('2d'),S=c.width/2,M=S-7,sc=M/13;q.clearRect(0,0,S*2,S*2);q.fillStyle='rgba(6,8,6,.5)';q.beginPath();q.arc(S,S,M,0,7);q.fill();q.save();q.clip();const sy=Math.sin(G.yaw),cy=Math.cos(G.yaw),pt=(x,z)=>{const a=x-P.x,b=z-P.z;return[S+(-a*cy+b*sy)*sc,S-(a*sy+b*cy)*sc]};
 // faint floor plan around the player
 q.fillStyle='rgba(190,196,178,.16)';const R0=26,pcx=P.x/CS|0,pcz=P.z/CS|0;q.save();q.translate(S,S);q.transform(-cy*sc,-sy*sc,sy*sc,-cy*sc,0,0);for(let j=-R0;j<=R0;j+=1)for(let i=-R0;i<=R0;i++){const X=pcx+i,Z=pcz+j;if(X<0||Z<0||X>=GW||Z>=GH)continue;const k=ix(X,Z);if(L.rid[k]>=0&&(!L.mv[k]||L.doorCell[k]))q.fillRect(X*CS-P.x,Z*CS-P.z,CS,CS)}q.restore();
 for(const f of G.foes){if(f.dead)continue;const d=Math.hypot(f.x-P.x,f.z-P.z);const seen=f.st=='fight'||f.heard>0||d<13&&(f.lv=G.t%.3<.06?los(P.x,1.4,P.z,f.x,1.5,f.z):f.lv);if(!seen||d>13)continue;const[a,b]=pt(f.x,f.z);q.save();q.translate(a,b);q.rotate(-(f.yaw-G.yaw));q.fillStyle=f.st=='fight'?'#d3261a':f.st=='sus'||f.st=='search'?'#e08a1e':'#e0cf3a';q.beginPath();q.moveTo(0,-7);q.lineTo(5,5);q.lineTo(0,2.5);q.lineTo(-5,5);q.fill();q.restore()}
 q.restore();q.strokeStyle='rgba(232,234,226,.55)';q.lineWidth=1.5;q.beginPath();q.arc(S,S,M,0,7);q.stroke();const[ex,ey]=pt(L.exit.x+L.exit.dx,L.exit.z+L.exit.dz),ea=Math.atan2(ey-S,ex-S),ed=Math.min(M,Math.hypot(ex-S,ey-S));q.save();q.translate(S+Math.cos(ea)*ed,S+Math.sin(ea)*ed);q.fillStyle='#d3261a';q.fillRect(-5,-5,10,10);q.fillStyle='#fff';q.beginPath();q.moveTo(-3,-2);q.lineTo(3,-2);q.lineTo(0,3);q.fill();q.restore();
 q.save();q.translate(S,S);q.rotate(-(P.yaw-G.yaw));q.fillStyle='#f0f0ea';q.beginPath();q.moveTo(0,-7);q.lineTo(5,6);q.lineTo(0,3);q.lineTo(-5,6);q.fill();q.restore()}
// ================= flow
function snap(){return{guns:P.guns,am:P.am,stash:P.stash,pills:P.pills,bottles:P.bottles,slot:P.slot,adr:P.adr,hp:P.hp}}
function loadFloor(fi,seed,inv){clearWorld();if(P&&P.rig)P.rig.dispose();G.fi=fi;G.seed=seed;P=Player();if(inv){const c=JSON.parse(JSON.stringify(inv));Object.assign(P,c);P.hp=Math.max(c.hp||100,70)}G.inv=JSON.parse(JSON.stringify(snap()));
 genLevel(fi,seed);const F=L.F;DYN.uFog.value.set(F.fog);DYN.uFD.value=F.dark?.085:.052;WU.uAmb.value.set(F.dark?'#161a20':F.neon?'#2c2536':'#302e28');
 Object.assign(G,{bul:[],nades:[],fl:[0,0,0].map(()=>({x:0,y:0,z:0,l:0,I:0,r:1,m:1,c:new THREE.Color()})),kills:0,heads:0,execs:0,shots:0,power:F.dark?0:1,powerOff:0,pwT:F.dark?22:110+Math.random()*90,surge:0,slow:0,ts:1,sl:0,shake:0,kc:null,kcT:0,prey:null,use:null,yaw:0,pitch:-.06,fade:0,ty:undefined,cd:0,time:0});
 P.x=L.start.x;P.z=L.start.z;P.rig=new Rig('player');buildWorld();DEC.p.fill(0);DEC.g.attributes.position.needsUpdate=true;for(const s of[FXA,FXN])s.d.forEach(d=>d.l=0);let bt=0;for(let a=0;a<6.3;a+=.4){const t=ray(P.x,1.4,P.z,Math.sin(a),0,Math.cos(a),9);if(t>bt){bt=t;G.yaw=P.yaw=a}}
 updLights(.016,0);relight(P.rig.mat,P.x,1.2,P.z,1);G.foes.forEach(f=>relight(f.rig.mat,f.x,1.2,f.z,1));for(const o of G.lit)relight(o.m,o.x,o.y,o.z,1);G.items.forEach(i=>relight(i.mesh.material,i.x,.3,i.z,1))}
function card(rows){const e=$('card');e.replaceChildren(...rows.map(([t,h,c])=>mkTape(t,h,c)))}
function startFloor(fi,seed,inv,stats){setState('load');const F=FLOORS[fi];card([...(stats||[]).map(s=>[s,24,'black']),[F.n=='G'?'GROUND FLOOR':'FLOOR '+F.n,64,'red'],[F.name,34,'black'],[F.gname,24,'black']]);
 setTimeout(()=>{loadFloor(fi,seed,inv);store.set('save',{fi,seed,inv:G.inv});setTimeout(()=>{setState('play');pa(F.pa);if(fi==0)G.tips=['WASD MOVE - C SNEAK','GET BEHIND THEM - HOLD F','STAY OUT OF THE LIGHT','FIND THE STAIRS - RED MARK']},stats?900:500)},120)}
function descend(){if(G.state!='play')return;const st=[`KILLED ${G.kills}`,`TAKEDOWNS ${G.execs}`,`TIME ${G.time/60|0}:${String(G.time%60|0).padStart(2,'0')}`];SND.door();if(G.fi==7){setState('win');store.set('save',null);card([['STREET LEVEL',64,'blue'],['YOU ARE OUT',34,'black'],...st.map(s=>[s,24,'black']),['LEASE TERMINATED',24,'red']]);return}startFloor(G.fi+1,(Math.random()*1e6)|0,snap(),st)}
function setState(s){G.state=s;document.body.dataset.s=s;const pl=s=='play';if(!pl&&document.pointerLockElement)document.exitPointerLock();if(pl&&!G.touch)lock();for(const k in KEY)KEY[k]=0;for(const k in G.in)G.in[k]=0;if(P)P.hold=0;
 if(s=='menu')menu();if(s=='pause'){const b=(t,f,c)=>{const e=mkTape(t,34,c,'button');e.onclick=f;return e};const m=$('menu');m.replaceChildren(mkTape('PAUSED',54,'red'),b('RESUME',()=>setState('play')),b('RESTART FLOOR',()=>startFloor(G.fi,G.seed,G.inv)),b('SENS '+Math.round(OPT.sens*10),()=>{OPT.sens=OPT.sens>=2?.4:+(OPT.sens+.2).toFixed(1);saveOpt();setState('pause')}),b('SOUND '+Math.round(OPT.vol*10),()=>{OPT.vol=OPT.vol>=.99?0:+(OPT.vol+.2).toFixed(1);saveOpt();setState('pause')}),b('MUSIC '+Math.round((OPT.mus??.8)*10),()=>{OPT.mus=(OPT.mus??.8)>=.99?0:+((OPT.mus??.8)+.2).toFixed(1);saveOpt();setState('pause')}),b('LINES '+OPT.res,()=>{OPT.res=OPT.res==448?720:OPT.res==720?320:448;saveOpt();resize();setState('pause')}),b('QUIT',()=>setState('menu')));keysHelp()}
 if(s=='dead'){const m=$('menu');const b=(t,f)=>{const e=mkTape(t,34,'black','button');e.onclick=f;return e};m.replaceChildren(mkTape('EVICTED',72,'red'),b('TRY AGAIN',()=>startFloor(G.fi,G.seed,G.inv)),b('QUIT',()=>setState('menu')))}
 if(s=='win'){setTimeout(()=>{const e=mkTape('MAIN MENU',34,'black','button');e.onclick=()=>setState('menu');$('card').append(e)},1800)}
 if(s=='inv')invUI()}
function saveOpt(){store.set('opt',OPT);SND.vol=OPT.vol;if(SND.out)SND.out.gain.value=OPT.vol}
const HELP=[['WASD','MOVE'],['MOUSE','LOOK - AIM RMB - FIRE LMB'],['F','HOLD BEHIND - TAKEDOWN'],['SPACE','SHOOT DIVE'],['Q','SLOW TIME'],['C','SNEAK'],['SHIFT','RUN'],['E','USE - DRAG BODY'],['R','RELOAD'],['Z','LAUNCHER'],['X','KNOCK'],['G','THROW BOTTLE'],['T','FLASHLIGHT'],['H','PAINKILLERS'],['V','SWAP SHOULDER'],['1 2 3','WEAPONS'],['TAB','ATTACHMENTS']];
function keysHelp(){$('keys').replaceChildren(...HELP.map(([k,t])=>{const d=document.createElement('div');d.append(mkTape(k,20,'red'),mkTape(t,20));return d}))}
function menu(){const s=store.get('save'),m=$('menu');const b=(t,f)=>{const e=mkTape(t,36,'black','button');e.onclick=()=>{SND.init();SND.click(.5);f()};return e};
 const T=document.createElement('div');T.className='ttl';T.append(mkTape('GROUND',86),mkTape('FLOOR',86,'red'),mkTape('EIGHT FLOORS DOWN. RENT IS DUE.',22));
 m.replaceChildren(T,...(s&&(s.fi||s.inv.guns[1])?[b('CONTINUE FLOOR '+FLOORS[s.fi].n,()=>startFloor(s.fi,s.seed,s.inv))]:[]),b('NEW GAME',()=>startFloor(0,(Math.random()*1e6)|0,null)),b('CREDITS',()=>$('keys').replaceChildren(...[['PEOPLE + MOTION','MICROSOFT ROCKETBOX - MIT'],['MP5','GINTOKI1234 - CC BY 4.0'],['M4A1','FIREWARDEN - CC BY 4.0'],['REMINGTON','8SIANDUDE - CC BY 4.0'],['AK','LAMOOT - CC0'],['GLOCK','TMC - CC0'],['3D','THREE.JS - MIT']].map(([k,t])=>{const d=document.createElement('div');d.append(mkTape(k,20,'red'),mkTape(t,20));return d}))));keysHelp();
 if(!G.world||G.fi!==0||P.dead){loadFloor(s?s.fi:0,s?s.seed:7,s?.inv)}G.fade=1;G.menuH=null}
function invUI(){const m=$('inv');const row=[];P.guns.forEach((g,i)=>{if(!g)return;const w=W[g.k],d=document.createElement('section');const h=mkTape((i+1)+' '+w.n+(w.cal?` ${g.ammo}/${P.am[w.cal]}`:''),34,P.slot==i?'red':'black','button');h.onclick=()=>{P.slot=i;invUI()};d.append(h);const c=document.createElement('div');(w.at||[]).forEach(a=>{const on=g.att[a],have=P.stash.includes(a);const e=mkTape(on?ATT[a]+' *':have?'+ '+ATT[a]:ATT[a],24,on?'green':have?'blue':'black','button');e.disabled=!on&&!have;e.onclick=()=>{SND.click(.5);if(on){const n={...g.att};delete n[a];g.att=n;P.stash.push(a);g.ammo=Math.min(g.ammo,P.cap(g))}else{P.stash.splice(P.stash.indexOf(a),1);fit(g,a)}invUI()};c.append(e)});d.append(c);row.push(d)});
 const f=document.createElement('section'),c=document.createElement('div');for(const k in P.am)if(P.am[k])c.append(mkTape(`${k} ${P.am[k]}`,22));P.stash.forEach(a=>c.append(mkTape('SPARE '+ATT[a],22,'blue')));f.append(c);const b=mkTape('BACK',34,'black','button');b.onclick=()=>setState('play');m.replaceChildren(mkTape('WHAT YOU CARRY',44,'red'),...row,f,b)}
// ================= input
function lock(){const c=$('c');try{const p=c.requestPointerLock&&c.requestPointerLock();if(p&&p.catch)p.catch(()=>{})}catch{}}
function look(dx,dy){const s=.0022*OPT.sens*(G.aim?.62:1);G.yaw=wrap(G.yaw-dx*s);G.pitch=cl(G.pitch-dy*s,-1.15,1.05);if(Math.abs(dx)+Math.abs(dy)>2)G.moused=1}
function initInput(){addEventListener('keydown',e=>{const a=MAP[e.code];if(!a)return;if(G.state=='play'||a=='inv'||a=='pause')e.preventDefault();if(e.repeat)return;KEY[a]=1;press(a)});addEventListener('keyup',e=>{const a=MAP[e.code];if(a){KEY[a]=0;release(a)}});
 const c=$('c');addEventListener('mousemove',e=>{if(G.state=='play'&&!G.touch)look(e.movementX,e.movementY)});c.addEventListener('mousedown',e=>{if(G.state!='play'||G.touch)return;if(!document.pointerLockElement)lock();if(e.button==0)G.in.fire=1;if(e.button==2)G.in.aim=1;if(e.button==1){e.preventDefault();launch()}});addEventListener('mouseup',e=>{if(e.button==0)G.in.fire=0;if(e.button==2)G.in.aim=0});addEventListener('contextmenu',e=>e.preventDefault());
 addEventListener('wheel',e=>{if(G.state=='play'){let s=P.slot;for(let i=0;i<3;i++){s=(s+(e.deltaY>0?1:2))%3;if(P.guns[s])break}press('s'+s)}},{passive:true});
 let had=0;document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement)had=1;else if(had&&G.state=='play'){had=0;setState('pause')}else had=0});addEventListener('blur',()=>{if(G.state=='play'&&!G.test)setState('pause')});
 // touch
 addEventListener('touchstart',()=>{if(!G.touch){G.touch=1;document.body.classList.add('touch')}},{passive:true,once:true});const TB=[['fire','FIRE'],['aim','AIM'],['dive','DIVE'],['slow','SLOW'],['crouch','SNEAK'],['use','USE'],['exec','KILL'],['reload','LOAD'],['gun','GUN'],['pause','MENU']];const box=$('tb');for(const[a,t]of TB){const b=mkTape(t,30,a=='fire'||a=='exec'?'red':'black','button');b.className='t-'+a;b.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();if(a=='fire')G.in.fire=1;else if(a=='aim'){G.in.aim=G.in.aim?0:1}else if(a=='gun'){let s=P.slot;for(let i=0;i<3;i++){s=(s+1)%3;if(P.guns[s])break}press('s'+s)}else press(a)},{passive:false});b.addEventListener('touchend',e=>{e.preventDefault();if(a=='fire')G.in.fire=0;else release(a)},{passive:false});box.append(b)}
 let ls=null,lk=null;c.addEventListener('touchstart',e=>{e.preventDefault();for(const t of e.changedTouches){if(t.clientX<innerWidth*.42)ls={id:t.identifier,x:t.clientX,y:t.clientY};else lk={id:t.identifier,x:t.clientX,y:t.clientY}}},{passive:false});c.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches){if(ls&&t.identifier==ls.id){const a=(t.clientX-ls.x)/52,b=-(t.clientY-ls.y)/52,l=Math.hypot(a,b);G.tm=l>1?[a/l,b/l]:[a,b];G.in.run=l>1.5?1:0}else if(lk&&t.identifier==lk.id){look((t.clientX-lk.x)*2.6,(t.clientY-lk.y)*2.6);lk.x=t.clientX;lk.y=t.clientY}}},{passive:false});const end=e=>{for(const t of e.changedTouches){if(ls&&t.identifier==ls.id){ls=null;G.tm=null;G.in.run=0}if(lk&&t.identifier==lk.id)lk=null}};c.addEventListener('touchend',end);c.addEventListener('touchcancel',end)}
const PB={0:'dive',1:'crouch',2:'reload',3:'use',4:'slow',5:'exec',8:'inv',9:'pause',10:'torch',11:'swap',12:'heal',13:'throw',14:'knock',15:'gun'},pbs={};
function pad(dt){const p=navigator.getGamepads&&[...navigator.getGamepads()].find(Boolean);if(!p)return null;for(const i in PB){const d=p.buttons[i]?.pressed;if(d&&!pbs[i]){if(PB[i]=='gun'){let s=P.slot;for(let k=0;k<3;k++){s=(s+1)%3;if(P.guns[s])break}press('s'+s)}else press(PB[i])}if(!d&&pbs[i])release(PB[i]);pbs[i]=d}
 if(G.state!='play')return null;const z=v=>Math.abs(v)<.15?0:v,a=z(p.axes[0]),b=-z(p.axes[1]),q=z(p.axes[2]),r=z(p.axes[3]);if(q||r)look(q*Math.abs(q)*1500*dt,r*Math.abs(r)*1000*dt);const f=p.buttons[7]?.value>.3,m=p.buttons[6]?.value>.3;if(f!=pbs.f){G.in.fire=f?1:0;pbs.f=f}if(m!=pbs.m){G.in.aim=m?1:0;pbs.m=m}if(a||b){G.in.run=Math.hypot(a,b)>.95&&!G.in.aim?1:0;return[a,b]}return null}
// ================= frame
let lt=0;
function tick(rdt){G.t+=rdt;const st=G.state,play=st=='play';if(st=='load')return;const pm=pad(rdt);if(st=='pause'||st=='inv')return;
 G.moused=0;if(play){const k=KEY;G.mv=pm||G.tm||[(k.rt?1:0)-(k.lf?1:0),(k.up?1:0)-(k.dn?1:0)];if(!G.touch&&!pm)G.in.run=k.run}else G.mv=[0,0];
 G.fade=damp(G.fade,1,2.4,rdt);
 // time control
 if(play){G.time+=rdt;G.kcT-=rdt;if(G.slow){P.adr-=rdt*.15;if(P.adr<=0){P.adr=0;G.slow=0;if(!P.air)SND.slow(false)}}else P.adr=cl(P.adr+rdt*.004);if(G.kc){G.kc.t-=rdt;if(G.kc.t<=0){G.kc=null;SND.slow(G.slow)}}}
 const tt=G.kc?.13:P.last>0?.16:P.exec?.25:P.air?.3:G.slow?.32:1;G.ts=damp(G.ts,tt,11,rdt);SND.ts=G.ts;const sl=P.exec?0:cl((1-G.ts)*1.45);G.sl=damp(G.sl,sl,10,rdt);const dt=rdt*G.ts,pdt=rdt*(G.ts>.95?1:Math.min(1,G.ts*1.35));
 // mains power
 G.powerOff-=dt;G.pwT-=dt;const F=L.F;if(F.dark){if(G.pwT<0){G.surge=7+Math.random()*4;G.pwT=45+Math.random()*30;SND.spark()}G.surge-=dt}else if(G.pwT<0){G.pwT=150+Math.random()*120;if(G.powerOff<=0){G.powerOff=5+Math.random()*7;SND.o({t:'sawtooth',f:120,f2:22,d:1.1,v:.2})}}
 const on=F.dark?G.surge>0:G.powerOff<=0;G.power=damp(G.power,on?1:0,on?1.6:3.5,dt);
 updLights(dt,G.t);WU.uT.value=G.t;
 for(const d of L.doors){const o=damp(d.open,d.want?1:0,9,dt);if(Math.abs(o-d.open)>.0005){d.open=o;d.piv.rotation.y=d.base+o*1.62*(d.v?-(d.side||1):(d.side||1));if(d.want&&o>.35)d.cells.forEach(c=>{L.mv[c]=0;L.vh[c]=0})}}
 if(play){updPlayer(pdt,rdt);if(G.state=='load')return;for(const f of G.foes)f.update(P.exec&&P.exec.f===f?0:dt);stepBullets(dt);stepNades(dt);for(const t of L.tanks)if(t.fuse!==undefined&&t.fuse>0){t.fuse-=dt;if(t.fuse<=0){t.mesh.visible=false;L.mv[t.cell]=0;L.vh[t.cell]=0;explode(t.x,.5,t.z,null)}}
  G.tipT=(G.tipT||6)-rdt;if(G.tips&&G.tips.length&&G.tipT<0&&!G.touch){toast(G.tips.shift(),'blue');G.tipT=9}
  updCam(rdt);let h=0;for(const f of G.foes)if(!f.dead){if(f.st=='fight')h=2;else if(f.st!='idle'&&f.st!='patrol')h=Math.max(h,1)}SND.heat=h;if(P.hp<35){G.hb=(G.hb||0)-rdt;if(G.hb<0){G.hb=1;SND.heart()}}hud(rdt)}
 else{// attract mode: slow push through the building
  const m=G.menuH;if(!m||(m.t+=rdt)>11){const hs=L.rooms.filter(q=>q.kind=='hall'),h=hs[Math.random()*hs.length|0],v=h.h>h.w;G.menuH={t:0,h,v,s:Math.random()<.5?1:-1};G.fade=0}const q=G.menuH,h=q.h,len=(q.v?h.h:h.w)*CS,k=q.s>0?q.t*.45+1:len-1-q.t*.45,mx=(h.x0+h.x1+1)/2*CS,mz=(h.z0+h.z1+1)/2*CS;CAM.position.set(q.v?mx+Math.sin(G.t*.4)*.25:h.x0*CS+k,1.45+Math.sin(G.t*.7)*.04,q.v?h.z0*CS+k:mz+Math.sin(G.t*.4)*.25);const s=q.s*(len<q.t*.45+3?-1:1);CAM.lookAt(CAM.position.x+(q.v?Math.sin(G.t*.23)*.25:s),1.4,CAM.position.z+(q.v?s:Math.sin(G.t*.23)*.25));CAM.updateMatrixWorld();P.rig.root.visible=st=='dead';for(const f of G.foes)f.dead||(P.dead=P.dead||1,f.update(dt));SND.heat=0;if(st=='menu')P.hp=100,P.dmgT=0}
 // lights that move: flashlights, muzzle flashes
 const SP=DYN.uSP.value,SD=DYN.uSD.value,SC=DYN.uSC.value;for(const c of SC)c.set(0,0,0);let n=0;const g=P.gun;if(play&&g.att.light&&P.flashOn&&!P.dead&&!P.swing){const m=muzzle(P.rig,P.w,g.att);SP[0].copy(m);const a=P.rig.aim;SD[0].copy(camDir()).multiplyScalar(a+.35);SD[0].add(_a.set(0,0,1).transformDirection(P.rig.gun.matrixWorld).multiplyScalar(1-a*.8)).normalize();SC[0].set(1.7,1.65,1.45)}n=1;
 const fl=G.foes.filter(f=>!f.dead&&f.att.light).map(f=>[Math.hypot(f.x-CAM.position.x,f.z-CAM.position.z),f]).sort((a,b)=>a[0]-b[0]);for(const[d,f]of fl){if(n>2||d>22)break;f.rig.gun.updateWorldMatrix(true,false);const m=muzzle(f.rig,W[f.gun],f.att);SP[n].copy(m);SD[n].set(0,0,1).transformDirection(f.rig.gun.matrixWorld);SD[n].lerp(f.dir,.75).normalize();SC[n].set(1.35,1.35,1.25);if(los(CAM.position.x,CAM.position.y,CAM.position.z,m.x,m.y,m.z))FXA.add(m.x,m.y,m.z,0,0,0,.03,.7,.9,.9,.8,.5);n++}
 G.fl.forEach((f,i)=>{f.l-=dt;const k=Math.max(0,f.l/f.m);DYN.uPP.value[i].set(f.x,f.y,f.z);DYN.uPC.value[i].set(f.c.r*f.I*k,f.c.g*f.I*k,f.c.b*f.I*k,f.r)});
 if(play&&G.laser){const p=aimPoint();_a.copy(CAM.position).sub(p).normalize();FXA.add(p.x+_a.x*.04,p.y+_a.y*.04,p.z+_a.z*.04,0,0,0,.025,.12,1,.05,.03,1)}
 // relight movers a few per frame
 G.fr++;relight(P.rig.mat,P.x,P.y+1.1,P.z,.35);G.foes.forEach((f,i)=>{if((i+G.fr)%4==0&&f.dead<6)relight(f.rig.mat,f.x,f.dead?.3:1.2,f.z,.6);f.rig.root.visible=(f.x-CAM.position.x)**2+(f.z-CAM.position.z)**2<900});
 for(let i=0;i<4;i++){const o=G.lit[(G.fr*4+i)%G.lit.length];if((o.x-CAM.position.x)**2+(o.z-CAM.position.z)**2<500)relight(o.m,o.x,o.y,o.z,.8)}for(const w of L.windows)if(w.ok)w.mesh.material.uniforms.uG.value=.06+w.glow*.75*G.power;
 const it=G.items[G.fr%Math.max(1,G.items.length)];if(it)relight(it.mesh.material,it.x,.3,it.z,.8);for(const i of G.items)i.mesh.material.uniforms.uG.value=.14+.14*Math.sin(G.t*4);
 if(Math.random()<rdt*14){const a=Math.random()*6.28,d=1+Math.random()*7;FXN.add(CAM.position.x+Math.sin(a)*d,Math.random()*L.ch,CAM.position.z+Math.cos(a)*d,rs(.08),.03,rs(.08),4,.025,.7,.68,.6,.3)}
 FXA.update(dt);FXN.update(dt)}
function frame(t){requestAnimationFrame(frame);const d=Math.min(.05,(t-lt)/1000||.016);lt=t;if(G.test)return;tick(d);if(G.state!='load')draw()}
async function boot(){try{card([['LOADING',34,'black']]);await loadPics();makeTextures();
  G={state:'load',mats:{},in:{fire:0,aim:0,run:0},mv:[0,0],t:0,fr:0,fade:0,ts:1,sl:0,shake:0};SND.vol=OPT.vol;initRender();FXA=new Parts(700,true);FXN=new Parts(700,false);GLOW=new Parts(NL,true);DEC=new Decals();
  const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(600*3),3));TRC=new THREE.LineSegments(tg,new THREE.LineBasicMaterial({color:'#ffe2a0',transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}));TRC.frustumCulled=false;scene.add(TRC);
  initInput();for(const e of['pointerdown','keydown'])addEventListener(e,()=>SND.init(),{once:true});setState('menu');requestAnimationFrame(frame)}catch(e){console.error(e);document.body.dataset.s='menu';$('keys').replaceChildren();$('menu').replaceChildren(mkTape('NEEDS WEBGL 2',44,'red'))}}
setTimeout(boot,30);
