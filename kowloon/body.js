// Skinned people. One continuous mesh per character, photo textures, mocap legs, arms solved to the weapon, ragdoll when they go down.
// Everything here works in "character space": +z forward, +y up, +x the character's left. Bones rest with no rotation.
const BP_=CAST.P,NB=BP_.length,BX={};CAST.B.forEach((n,i)=>BX[n.replace(' ','')]=i);
const {Pelvis:bP,Spine:bS,Spine1:bS1,Spine2:bS2,Neck:bN,Head:bH,LUpperArm:bLU,LForearm:bLF,LHand:bLH,RUpperArm:bRU,RForearm:bRF,RHand:bRH,LThigh:bLT,LCalf:bLC,LFoot:bLA,RThigh:bRT,RCalf:bRC,RFoot:bRA}=BX;
const unb=s=>{const a=atob(s),b=new Uint8Array(a.length);for(let i=0;i<a.length;i++)b[i]=a.charCodeAt(i);return b.buffer};
const CLIP={};for(const k in CAST.clips){const c=CAST.clips[k],q=new Int16Array(unb(c.q)),f=new Float32Array(q.length);for(let i=0;i<q.length;i++)f[i]=q[i]/32767;CLIP[k]={n:c.n,dur:c.dur,dist:c.dist,once:c.once,q:f,p:c.p}}
const V3=THREE.Vector3,Q4=THREE.Quaternion,_bm=new THREE.Matrix4(),_bx=new V3(),_by=new V3(),_bz=new V3();
// quaternion whose x axis is dir and whose y axis leans to pole
function frameQ(dir,pole,out){_bx.copy(dir).normalize();_by.copy(pole).addScaledVector(_bx,-pole.dot(_bx));if(_by.lengthSq()<1e-6)_by.set(_bx.y,_bx.z,_bx.x).addScaledVector(_bx,-_by.dot(_bx));_by.normalize();_bz.crossVectors(_bx,_by);return out.setFromRotationMatrix(_bm.makeBasis(_bx,_by,_bz))}
const MODEL={};
function model(k){if(MODEL[k])return MODEL[k];const c=CAST.m[k],b=unb(c.b),n=c.nv;let o=0;const take=(T,m)=>{const a=new T(b.slice(o,o+n*m*T.BYTES_PER_ELEMENT));o+=n*m*T.BYTES_PER_ELEMENT;return a};
 const pq=take(Uint16Array,3),p=new Float32Array(n*3);for(let i=0;i<p.length;i++)p[i]=pq[i]/65535*3-1;const g=new THREE.BufferGeometry(),A=(m,a,s,z)=>g.setAttribute(m,new THREE.BufferAttribute(a,s,z));A('position',p,3);A('normal',take(Int8Array,3),3,true);A('uv',take(Uint16Array,2),2,true);A('skinIndex',take(Uint8Array,4),4);A('skinWeight',take(Uint8Array,4),4,true);const ao=take(Uint8Array,1),col=new Float32Array(n*3);for(let i=0;i<n;i++)col[i*3]=col[i*3+1]=col[i*3+2]=.25+.8*ao[i]/255;A('color',col,3);g.setIndex(new THREE.BufferAttribute(new Uint16Array(b.slice(o,o+c.nf*6)),1));
 // the same body with hands shaped for a gun: trigger finger out, the other palm open under the fore-end
 let gG=g;if(c.hd){const[ho,hn]=c.hd,vi=new Uint16Array(b.slice(ho,ho+hn*2)),dp=new Int16Array(b.slice(ho+hn*2,ho+hn*8)),nn=new Int8Array(b.slice(ho+hn*8,ho+hn*11)),p2=p.slice(),n2=g.attributes.normal.array.slice();for(let i=0;i<hn;i++)for(let k=0;k<3;k++){p2[vi[i]*3+k]+=dp[i*3+k]/32767*.16;n2[vi[i]*3+k]=nn[i*3+k]}gG=new THREE.BufferGeometry();for(const a in g.attributes)gG.setAttribute(a,g.attributes[a]);gG.setAttribute('position',new THREE.BufferAttribute(p2,3));gG.setAttribute('normal',new THREE.BufferAttribute(n2,3,true));gG.setIndex(g.index)}
 const J=c.J.map(j=>new V3(...j)),D=(a,b)=>J[b].clone().sub(J[a]),inv=q=>q.clone().invert();
 const limb=(u,l,e,pole)=>({u,l,e,a:D(u,l).length(),b:D(l,e).length(),fu:frameQ(D(u,l),pole,new Q4()).invert(),fl:frameQ(D(l,e),pole,new Q4()).invert()});
 const hand=(h,s)=>{const f=c.hf[s],u=new V3(...f.u),v=new V3(...f.v),gr=new V3(...f.g).sub(J[h]);const pn=new V3().crossVectors(v,u).normalize();if(s=='L')pn.negate();return{fi:frameQ(v,u,new Q4()).invert(),g:gr.multiplyScalar(.93).addScaledVector(pn,.024),v:v.normalize(),u:u.addScaledVector(v,-u.dot(v)).normalize()}};
 return MODEL[k]={g,gG,J,off:J.map((j,i)=>BP_[i]<0?j.clone():D(BP_[i],i)),arm:[limb(bLU,bLF,bLH,new V3(0,-.2,-1)),limb(bRU,bRF,bRH,new V3(0,-.2,-1))],leg:[limb(bLT,bLC,bLA,new V3(0,0,1)),limb(bRT,bRC,bRA,new V3(0,0,1))],hand:[hand(bLH,'L'),hand(bRH,'R')],H:J[0].y/.895}}
// scratch
const gq=Array.from({length:NB},()=>new Q4()),gp=Array.from({length:NB},()=>new V3()),lq=Array.from({length:NB},()=>new Q4()),acc=new Float32Array(NB*4),pel=new V3();
function mix(c,t,w){if(w<=.001)return;const x=((t%1)+1)%1*c.n,i=Math.floor(x)%c.n,j=(i+1)%c.n,f=x-Math.floor(x),a=i*NB*4,b=j*NB*4,q=c.q;for(let k=0;k<NB;k++){const o=k*4;let d=0;const v=mix.v;for(let m=0;m<4;m++){v[m]=q[a+o+m]*(1-f)+q[b+o+m]*f;d+=v[m]*acc[o+m]}const s=d<0?-w:w;for(let m=0;m<4;m++)acc[o+m]+=v[m]*s}const P0=c.p[i],P1=c.p[j];pel.x+=(P0[0]*(1-f)+P1[0]*f)*w;pel.y+=(P0[1]*(1-f)+P1[1]*f)*w;pel.z+=(P0[2]*(1-f)+P1[2]*f)*w}mix.v=[0,0,0,0];
// one-shot clips do not wrap
function mixAt(c,t){const x=cl(t/c.dur)*(c.n-1),i=Math.min(c.n-2,Math.floor(x)),f=x-i,a=i*NB*4,b=a+NB*4,q=c.q;for(let o=0;o<NB*4;o++)acc[o]=q[a+o]*(1-f)+q[b+o]*f;const A=c.p[i],B=c.p[i+1];pel.set(A[0]*(1-f)+B[0]*f,A[1]*(1-f)+B[1]*f,A[2]*(1-f)+B[2]*f)}
const PEL0=new THREE.Vector3(),FADE=.09;
const qcl=new V3(),dn_=new V3(),qci=new Q4(),QX=new Q4(),qa=new Q4(),qb=new Q4(),qc=new Q4(),XA=new V3(1,0,0),YA=new V3(0,1,0),ZA=new V3(0,0,1),ta=new V3(),tb=new V3(),tc=new V3(),td=new V3(),te=new V3(),rhT=new V3(),lhT=new V3(),gunP=new V3(),gunQ=new Q4(),gP2=new V3(),gQ2=new Q4(),dirL=new V3();
const IDQ=new Q4();
class Rig{constructor(key,scale=1){this.key=key;const M=this.M=model(key),mt=this.mat=charMat(SKTEX[key],NRM[key]);this.root=new THREE.Group();this.bones=M.off.map((o,i)=>{const b=new THREE.Bone();b.position.copy(o);return b});this.bones.forEach((b,i)=>BP_[i]<0?this.root.add(b):this.bones[BP_[i]].add(b));
  const m=this.mesh=new THREE.SkinnedMesh(M.g,mt);m.boundingSphere=new THREE.Sphere(new V3(0,.9,0),1.7);m.bind(new THREE.Skeleton(this.bones,M.J.map(j=>new THREE.Matrix4().makeTranslation(-j.x,-j.y,-j.z))),new THREE.Matrix4());this.root.add(m);
  this.gmat=charMat(TEX.guns,NRM.guns);for(const u of['uA','uKd','uKc'])this.gmat.uniforms[u]=mt.uniforms[u];this.gun=new THREE.Mesh(gunGeo('hammer'),this.gmat);this.gun.frustumCulled=false;this.root.add(this.gun);m.layers.enable(1);this.gun.layers.enable(1);this.root.scale.setScalar(scale);this.s=scale;
  this.hl=new V3();this.ph=Math.random();this.t=Math.random()*20;this.aim=0;this.cr=0;this.lie=0;this.ly=0;this.flinch=0;this.mv=0;this.gk='';this.fw=Math.random()<.5?1:-1;const r=Math.random();this.idle=key=='player'?'idle':r<.35?'look':r<.7?'stand':r<.85?'tense':'idle';this.walk=key=='player'?'walk':r<.4?'cool':r<.75?'walk':'slow';scene.add(this.root)}
 setGun(k,a){const key=k+JSON.stringify(a||0);if(this.gk!==key){this.gk=key;if(k)this.gun.geometry=gunGeo(k,a);const q=k&&W[k]&&W[k].cal?this.M.gG:this.M.g;if(this.mesh.geometry!==q)this.mesh.geometry=q}this.k=k;this.att=a||{}}
 // take over the body with a clip. rate, start, end, fade; up = arms and trunk only
 play(name,o={}){const c=CLIP[name];if(!c)return null;this.snapQ=this.snapQ||new Float32Array(NB*4);for(let b=0;b<NB;b++){const q=this.bones[b].quaternion,i=b*4;this.snapQ[i]=q.x;this.snapQ[i+1]=q.y;this.snapQ[i+2]=q.z;this.snapQ[i+3]=q.w}this.snapP=this.bones[0].position.clone();this.snapT=this.snapD=o.fade??FADE;return this.act={name,c,t:o.from||0,to:o.to??c.dur,rate:o.rate||1,up:o.up,legs:o.legs,rec:o.rec,hold:o.hold,out:o.out??.16,w:1,loop:!c.once}}
 stop(fade=.14){if(this.act){const a=this.act;this.play(a.name,{fade});this.act=null}}
 fk(from=0){const M=this.M;for(let b=from;b<NB;b++){const p=BP_[b];if(p<0){gq[b].copy(lq[b]);continue}gq[b].copy(gq[p]).multiply(lq[b]);gp[b].copy(M.off[b]).applyQuaternion(gq[p]).add(gp[p])}}
 sub(b){// refresh everything under bone b, which already has its global set
  for(let c=b+1;c<NB;c++){let p=BP_[c];while(p>b)p=BP_[p];if(p!==b)continue;const q=BP_[c];gq[c].copy(gq[q]).multiply(lq[c]);gp[c].copy(this.M.off[c]).applyQuaternion(gq[q]).add(gp[q])}}
 setG(b){lq[b].copy(gq[BP_[b]]).invert().multiply(gq[b])}
 solve(L,T,pole,keepEnd){const S=gp[L.u];ta.copy(T).sub(S);const d=ta.length()||.01,D=Math.min(d,(L.a+L.b)*.998);ta.multiplyScalar(1/d);const x=(L.a*L.a-L.b*L.b+D*D)/(2*D),h=Math.sqrt(Math.max(0,L.a*L.a-x*x));tb.copy(pole).addScaledVector(ta,-pole.dot(ta)).normalize();tc.copy(ta).multiplyScalar(x).addScaledVector(tb,h);if(L===this.M.arm[0]||L===this.M.arm[1]){const sd=L===this.M.arm[0]?1:-1,Qc=gq[bS2];qcl.copy(tc).add(S).sub(gp[bS2]).applyQuaternion(qci.copy(Qc).invert());const lim=.235*this.M.H,out=qcl.x*sd;if(out<lim&&qcl.y<.12&&qcl.z>-.24&&qcl.z<.2){tb.addScaledVector(qcl.set(sd,0,0).applyQuaternion(Qc),(lim-out)*7);tb.addScaledVector(ta,-tb.dot(ta)).normalize();tc.copy(ta).multiplyScalar(x).addScaledVector(tb,h)}}
  td.copy(ta).multiplyScalar(D).sub(tc);
  if(keepEnd)qc.copy(gq[L.e]);frameQ(tc,tb,gq[L.u]).multiply(L.fu);this.setG(L.u);gp[L.l].copy(S).add(tc);frameQ(td,tb,gq[L.l]).multiply(L.fl);this.setG(L.l);gp[L.e].copy(gp[L.l]).add(td);if(keepEnd)gq[L.e].copy(qc);else gq[L.e].copy(gq[L.l]).multiply(lq[L.e]);this.setG(L.e)}
 // put hand i (0 left, 1 right) so that its fist closes on point p, knuckle line along v, fingers along u
 grab(i,p,v,u,pole,w=1){const L=this.M.arm[i],h=this.M.hand[i];frameQ(v,u,qa).multiply(h.fi);if(w<1)qa.slerp(gq[L.e],1-w);te.copy(h.g).applyQuaternion(qa);te.subVectors(p,te);if(w<1)te.lerp(gp[L.e],1-w);qb.copy(qa);this.solve(L,te,pole);gq[L.e].copy(qb);this.setG(L.e)}
 write(){for(let b=0;b<NB;b++)this.bones[b].quaternion.copy(lq[b]);this.bones[0].position.copy(gp[0])}
 // s: vf,vs local velocity | crouch | aiming | dir world aim | lie | swing 0..1 | kick | reload 0..1 | exec | choke | throw_ | look
 pose(dt,s){if(s.dead)return this.ragStep(dt);const M=this.M,w=W[this.k]||W.hammer,vf=s.vf||0,vs=s.vs||0,sp=Math.hypot(vf,vs);this.t+=dt;this.aim=damp(this.aim,s.aiming?1:0,13,dt);this.cr=damp(this.cr,s.crouch?1:0,9,dt);this.lie=damp(this.lie,s.lie||0,11,dt);this.flinch=damp(this.flinch,0,6,dt);this.mv=damp(this.mv,sp,12,dt);
  const A=this.aim,cr=this.cr,ld=Math.min(1,Math.abs(this.lie)/1.35),v=this.mv;
  // ---- legs from motion capture, turned toward travel
  let md=sp>.25?Math.atan2(vs,vf):0,back=1;if(Math.abs(md)>1.85){md=wrap(md-Math.PI);back=-1}{const st=A*(1-cl(v/.9))*(1-ld);if(st>.01&&W[this.k]&&W[this.k].cal)md-=st*(w.long?.55:.2)}this.ly+=wrap(cl(md,-1.35,1.35)-this.ly)*(1-Math.exp(-9*dt));this.bk=damp(this.bk??1,back,10,dt);
  // trained movement: hips low, knees soft, feet apart, long even steps, everything above the belt quiet
  this.tc=damp(this.tc??(s.tac?1:0),s.tac&&!s.choke&&s.exec===undefined?1:0,6,dt);const TC=this.tc*(1-ld)*(1-cl((v-3.6)/1.5)*(1-cr));
  const cw=cr*(1-ld),wi=(1-cl(v/.75)),wr=cl((v-lerp(1.5,2.1,TC))/lerp(1.6,2.2,TC))*(1-cr),ws=cl((v-3.4)/1.7)*(1-cr),wk=(1-wi),W_=wk*(1-wr),R_=wk*wr*(1-ws),S_=wk*wr*ws,CW=CLIP[this.walk],dist=(lerp(CW.dist,CLIP.crFwd.dist,cw*(1-TC))*(1-wr)+CLIP.run.dist*wr*(1-ws)+CLIP.sprint.dist*wr*ws)*this.s*lerp(v>1.2&&wr<1?1+Math.min(.35,(v-1.2)*.22)*(1-wr):1,1,TC),ss=1+.24*TC*cl((v-.7)/1.5)*(1-cw*.6);
  this.ph=((this.ph+v*dt/(dist*ss)*back)%1+1)%1;acc.fill(0);pel.set(0,0,0);const gl=cw*TC*wk,cwk=cw-gl,ic=CLIP[s.stance&&A<.5?'swIdle':A>.5||cr>.5?'idle':this.idle];{const st=1-cw;mix(ic,this.t/ic.dur,wi*st);mix(CW,this.ph,W_*st+gl);mix(CLIP.run,this.ph,R_*st);mix(CLIP.sprint,this.ph,S_*st);if(cw>.01){mix(CLIP.crIdle,this.t/CLIP.crIdle.dur,wi*cw);mix(CLIP.crFwd,this.ph,wk*cw*(1-TC))}}
  for(let b=0;b<NB;b++){const o=b*4;lq[b].set(acc[o],acc[o+1],acc[o+2],acc[o+3]).normalize()}
  // an action clip over the top
  let aw=0,af=0;const ac=this.act;if(ac){ac.t+=dt*ac.rate;if(ac.t>=ac.to){if(ac.loop)ac.t=0;else if(ac.hold)ac.t=ac.to;else{ac.w-=dt/ac.out;ac.t=ac.to}}if(ac.w<=0)this.act=null;else{aw=ac.w*ac.w*(3-2*ac.w);PEL0.copy(pel);mixAt(ac.c,ac.t);for(let b=0;b<NB;b++){if(ac.up&&(b<1||b>13)||ac.legs&&b>0&&b<14)continue;const o=b*4;qa.set(acc[o],acc[o+1],acc[o+2],acc[o+3]).normalize();lq[b].slerp(qa,aw)}if(ac.up)pel.copy(PEL0);else{pel.lerp(PEL0,1-aw);af=aw}}}
  // jackets have bulk: hold the upper arms off the ribs
  {const k=.11*(1-aw*.6);lq[bLU].premultiply(qa.setFromAxisAngle(ZA,k));lq[bRU].premultiply(qa.setFromAxisAngle(ZA,-k))}
  // steady the trunk while aiming
  if(A>.01&&aw<.5)for(const b of[bS,bS1,bS2,bN])lq[b].slerp(IDQ,A*(.65+cw*.2));if(A*cw>.01&&aw<.5)lq[bP].slerp(IDQ,A*cw*.6);
  const qt=TC*(1-aw)*(1-A)*(1-cw);if(qt>.01)for(const b of[bS,bS1,bS2,bN])lq[b].slerp(IDQ,qt*.6);
  // crouched with a gun: back up straighter, so there is room for it in front of the chest
  if(gl>.01&&aw<.5)for(const b of[bS,bS1,bS2,bN])lq[b].slerp(IDQ,gl*.65);
  const cg=s.choke?0:cw*(1-A)*(1-aw)*(this.k&&w.cal&&!s.nogun?1:TC);if(cg>.01){for(const b of[bS,bS1,bS2,bN])lq[b].slerp(IDQ,cg*.6);lq[bP].slerp(IDQ,cg*.5)}
  lq[bP].premultiply(qa.setFromAxisAngle(YA,this.ly*(1-ld)*(1-af)));
  const long=w.long&&this.k,dy=s.dir?cl(s.dir.y,-.95,.95):0,pit=-Math.asin(dy)*.55*A,lm=s.limp?Math.min(1,.8+.25*Math.max(s.limp[0],s.limp[1]))*cl(v/.5):0,ls=s.limp&&s.limp[1]>s.limp[0]?1:0,lk=lm?Math.max(0,Math.sin(this.ph*6.283+(ls?0:Math.PI))):0,lean=((cw*.1+(long?.13:.07))*A*(1-ld)+pit*(1-ld)+qt*(.09+.07*wk)+gl*(1-A)*.42+gl*A*.1)*(1-aw)+(s.exec?.12:0)-(s.choke?.1:0)+(s.grab?s.grab.w*(s.grab.z[0]=='l'?.72:s.grab.z=='gut'?.58:.14)*(1-ld):0),tw=(-this.ly*(1-ld)-(long?.72*A*(1-ld*.6)+(w.cal?.34*TC*(1-A)*(1-cw*.5):0):A*.16))*(1-aw)+this.flinch*.3*this.fw,fl=this.flinch*.28+(ld?(this.lie>0?-.5:.42)*ld*A:0);
  for(const[b,k]of[[bS,.3],[bS1,.35],[bS2,.35]])lq[b].premultiply(qa.setFromAxisAngle(YA,tw*k)).premultiply(qb.setFromAxisAngle(XA,lean*k+fl*k));
  if(lm){lq[bS].premultiply(qa.setFromAxisAngle(ZA,(ls?-1:1)*.2*lk*lm));lq[bS1].premultiply(qa.setFromAxisAngle(XA,.12*lm))}
  // whole body laid out for dives and prone
  if(ld>.001){QX.setFromAxisAngle(XA,this.lie);lq[bP].slerp(IDQ,ld).premultiply(QX)}
  this.py=damp(this.py??pel.y,pel.y,4,dt);pel.y=lerp(pel.y,this.py,Math.min(.9,.65*TC*(1-cw)+gl*.85));const drop=s.choke?.06:(TC*(1-cw)*(1-af)*(.05+.025*wk)+gl*(1-af)*.285)*M.H+(lk*lm*.075+(s.grab?s.grab.w*(s.grab.z[0]=='l'?.12:s.grab.z=='gut'?.1:.03):0))*M.H*(1-ld);gp[0].set(pel.x*M.H,Math.max(.115,lerp(pel.y*M.H-drop,(this.lie>0?.13:.12),ld)),pel.z*M.H);
  // ease out of whatever pose came before
  if(this.snapT>0){this.snapT-=dt;const k=Math.max(0,this.snapT/this.snapD),w_=k*k*(3-2*k);for(let b=0;b<NB;b++){const i=b*4;qa.set(this.snapQ[i],this.snapQ[i+1],this.snapQ[i+2],this.snapQ[i+3]);lq[b].slerp(qa,w_)}gp[0].lerp(this.snapP,w_)}
  this.fk();
  // knees fold to keep the feet planted when the hips come down
  const fy=s.fy;if(ld<.9&&(drop>.01||fy))for(const[i,sd]of[[0,1],[1,-1]]){const L=M.leg[i];ta.copy(gp[L.e]);const st=cr*(1-cl(v/.5))*(1-ld);const T=te.set(ta.x+sd*.035*cr,s.choke?ta.y+drop*(1-ld):ta.y,ta.z+sd*.13*st);
    if(TC>.01&&!s.choke){const fx=Math.sin(this.ly),fz=Math.cos(this.ly),al=(ta.x*fx+ta.z*fz)*(ss-1),q=TC*(1-cwk)*(1-af)*(1+gl*1.1);T.x+=fx*al+fz*sd*.034*q;T.z+=fz*al-fx*sd*.034*q+sd*.1*q*wi*(1-A*.6);T.y+=drop}else if(!s.choke)T.y+=drop;if(lm&&i==ls){T.z*=.55;T.y=Math.min(T.y,gp[L.e].y*.35+T.y*.5+.04)}
    // each foot finds its own tread
    if(fy){const e=this.root.rotation.y,a=Math.sin(e),c=Math.cos(e),X=this.root.position.x+(T.x*c+T.z*a+a*.04)*this.s,Z=this.root.position.z+(T.z*c-T.x*a+c*.04)*this.s;this.fo=this.fo||[0,0];this.fo[i]=damp(this.fo[i],cl(fy(X,Z),-.22,.3),16,dt);T.y+=this.fo[i]}
    tb.set(sd*.22+Math.sin(this.ly),0,Math.cos(this.ly));this.solve(L,te.clone(),tb.clone(),true)}
  if(ld>.05&&s.air!==undefined);if(ld>.3){const cr_=s.crawl?Math.sin(s.crawl*4.6)*.55:0,k=ld*.35*(s.fly?1:.35);for(const[i,m]of[[bLC,1.5+cr_*3],[bRC,.6-cr_*3+(s.crawl?.9:0)]]){lq[i].premultiply(qa.setFromAxisAngle(XA,k*m));gq[i].copy(gq[BP_[i]]).multiply(lq[i]);this.sub(i)}for(const[i,m]of[[bLT,-.35],[bRT,.25]]){lq[i].premultiply(qa.setFromAxisAngle(XA,k*m*(this.lie>0?1:-1)));gq[i].copy(gq[BP_[i]]).multiply(lq[i]);this.sub(i)}}
  if(s.leg>0){const L=M.leg[1],k=s.leg,low=s.legLow;ta.set(-.06,low?lerp(.55,.12,k):lerp(.35,1.02,k),lerp(.1,low?.5:.98,k)).multiplyScalar(M.H);te.copy(gp[L.e]).lerp(ta,Math.min(1,k*3));tb.set(-.15,.6,.8);this.solve(L,te.clone(),tb.clone());gq[L.e].premultiply(qa.setFromAxisAngle(XA,low?0:-1.1*k));this.setG(L.e);this.sub(L.e)}
  // head looks where the gun looks
  dirL.copy(s.dir||ZA).applyAxisAngle(YA,-this.root.rotation.y);{const gy=Math.abs(Math.atan2(dirL.x,dirL.z)),la=Math.max(A,ld*.9,Math.max(cg*.8,qt*.75,gl*.85)*(1-cl((gy-1.3)/.5)*.9))*.85;if((this.ru||0)>.05){gq[bH].premultiply(qa.setFromAxisAngle(XA,this.ru*.3));this.setG(bH)}if(la>.02){if(long&&W[this.k].cal&&A>.02&&aw<.5){const q=A*(1-(this.ru||0))*(1-ld);gq[bN].premultiply(qa.setFromAxisAngle(XA,.3*q)).premultiply(qa.setFromAxisAngle(ZA,.34*q));this.setG(bN);this.sub(bN)}const y=cl(Math.atan2(dirL.x,dirL.z),-1.2,1.2),p=-Math.asin(cl(dirL.y,-1,1))+(this.ru||0)*.34;qa.setFromAxisAngle(YA,y).multiply(qb.setFromAxisAngle(XA,p*.9)).multiply(qb.setFromAxisAngle(ZA,long?.2*A*(1-(this.ru||0)):0)).multiply(qb.setFromAxisAngle(XA,long?.1*A:.03*A));gq[bH].slerp(qa,la);this.setG(bH);lq[bN].slerp(IDQ,.0)}else if(s.look){gq[bH].premultiply(qa.setFromAxisAngle(YA,s.look));this.setG(bH)}}
  this.arms(dt,s,w,aw>.5&&!ac.legs?0:A,ld,ac&&ac.legs?0:aw);this.write();return this}
 arms(dt,s,w,A,ld,aw=0){this.arms_(dt,s,w,A,ld,aw);if(s.grab&&s.grab.w>.01)this.hold_(s.grab,!!this.k&&this.k!='fists'&&!s.nogun)}
 // a hand goes to where it hurts
 hold_(g,gun){const M=this.M,Q2=gq[bS2],k=g.z,w=g.w*g.w*(3-2*g.w),H=M.H,at=(x,y,z,o)=>o.set(x,y-.42,z).multiplyScalar(H).applyQuaternion(Q2).add(gp[bS2]),
   // palm flat to the wound: v up through the knuckles, u along the fingers
   go=(h,p,v,u,q)=>{v1_.set(...v).applyQuaternion(q||Q2);v2_.set(...u).applyQuaternion(q||Q2);tb1.set(h?-.8:.8,-.55,-.3).applyQuaternion(Q2);this.grab(h,p,v1_,v2_,tb1,w)},tr=Math.sin(this.t*23)*.004;
  if(k=='leg0'||k=='leg1'){const i=+k[3],a=i?bRT:bLT,b=i?bRC:bLC,on=(x,y)=>{ta2.set(x,0,.085*H).applyQuaternion(gq[a]);return ta3.copy(gp[a]).lerp(gp[b],y).add(ta2)};on(i?.0:.025,.55);go(0,ta3,[-.8,.6,0],[-.55,-.83,-.1],gq[a]);if(!gun){on(i?-.03:-.02,.36);go(1,ta3,[.8,.6,0],[.55,-.83,-.1],gq[a])}return}
  if(k=='arm1'){ta2.set(.02,0,.062).applyQuaternion(Q2);ta3.copy(gp[bRU]).lerp(gp[bRF],.78).add(ta2);go(0,ta3,[0,1,.1],[-.93,.05,-.35]);return}
  if(k=='arm0'&&!gun){ta2.set(-.02,0,.062).applyQuaternion(Q2);ta3.copy(gp[bLU]).lerp(gp[bLF],.78).add(ta2);go(1,ta3,[0,1,.1],[.93,.05,-.35]);return}
  const c=k=='chest',b=c?bS2:bS1,pt=(x,y,z)=>ta3.set(x,y+tr,z).multiplyScalar(H).applyQuaternion(gq[b]).add(gp[b]),y=c?-.03:-.02;pt(.035,y,c?.17:.18);go(0,ta3,[.1,1,0],[-1,.05,-.08],gq[b]);if(!gun){pt(-.03,y-.06,c?.19:.195);go(1,ta3,[-.1,1,0],[1,.05,-.08],gq[b])}}
 arms_(dt,s,w,A,ld,aw=0){const M=this.M,C2=gp[bS2],Q2=gq[bS2],at=(x,y,z,o)=>o.set(x,y-.42,z).multiplyScalar(M.H).applyQuaternion(Q2).add(C2),G_=this.gun,hR=M.hand[1],pR=tb0.set(-.5+.22*(this.tc||0),-.85,-.35).applyQuaternion(Q2),pL=tb1.set(.55,-.8,-.25).applyQuaternion(Q2),sw=s.swing||0;G_.visible=!!this.k&&!s.nogun;
  if(s.hands){at(.3,.86,.12,lhT);at(-.3,.88,.12,rhT);this.solve(M.arm[0],lhT,tb1.set(.9,-.2,-.2).applyQuaternion(Q2));this.solve(M.arm[1],rhT,tb0.set(-.9,-.2,-.2).applyQuaternion(Q2));G_.visible=false;return}
  if(s.crawl&&s.nogun){// elbow over elbow
   const q=Math.sin(s.crawl*2.6),e=Math.cos(s.crawl*2.6);at(.2,.66+.17*q,.1-.05*Math.max(0,e),lhT);at(-.2,.66-.17*q,.1-.05*Math.max(0,-e),rhT);this.solve(M.arm[0],lhT,tb1.set(1,-.3,.1).applyQuaternion(Q2));this.solve(M.arm[1],rhT,tb0.set(-1,-.3,.1).applyQuaternion(Q2));G_.visible=false;return}
  if(s.choke){at(.06,.46,.2,lhT);at(-.07,.44,.21,rhT);this.solve(M.arm[0],lhT,pL);this.solve(M.arm[1],rhT,pR);return}
  if(w.slot===0||!this.k){// club, blade: the arm leads and the tool follows the fist
   if(s.exec!==undefined&&s.exec!==false){at(-.12,lerp(.78,.36,s.exec),lerp(.02,.52,s.exec),rhT);at(.05,.44,.44,lhT);this.solve(M.arm[0],lhT,pL);this.solve(M.arm[1],rhT,pR);gq[bRH].premultiply(qa.setFromAxisAngle(ta.set(1,0,0).applyQuaternion(Q2),lerp(-.5,.7,s.exec)));this.setG(bRH)}
   // sneaking: tool low and forward off the hip, the free hand out in front to feel the way
   {const c=this.cr*(1-ld)*(1-aw)*(this.tc||0)*(s.guard?0:1);if(c>.01){const q=Math.sin(this.ph*6.283)*cl(this.mv/1.2),y=Math.atan2(0,1);td.set(0,0,1).applyQuaternion(Q2);qc.setFromAxisAngle(YA,Math.atan2(td.x,td.z));const F=new Q4().copy(Q2).slerp(qc,.7),pt=(sd,x,yy,z,o)=>o.set(x,yy,z).multiplyScalar(M.H).applyQuaternion(F).add(gp[sd>0?bLU:bRU]),dv=(x,yy,z,o)=>o.set(x,yy,z).applyQuaternion(F);
     if(w.big){pt(-1,.05,-.36,.2+q*.015,rhT);dv(.62,.5,.6,v1_);dv(.35,-.75,.55,v2_);this.grab(1,rhT,v1_,v2_,dv(-.6,-.8,-.3,tb0),c);dv(.62,.5,.6,v1_).normalize();lhT.copy(rhT).addScaledVector(v1_,.3*M.H);dv(.62,.5,.6,v1_);dv(-.5,.1,.45,v2_);this.grab(0,lhT,v1_,v2_,dv(.6,-.8,-.2,tb1),c)}
     else{pt(-1,.02,-.37,.17-q*.03,rhT);dv(.12,.42,.9,v1_);dv(.1,-.9,.42,v2_);this.grab(1,rhT,v1_,v2_,dv(-.45,-.6,-.7,tb0),c);pt(1,-.05,-.2,.34+q*.03,lhT);dv(-.15,.86,.42,v1_);dv(-.3,-.38,.86,v2_);this.grab(0,lhT,v1_,v2_,dv(.5,-.8,-.3,tb1),c)}}}
   if(s.draw>0){const k=s.draw*s.draw*(3-2*s.draw);rhT.copy(gp[bRH]);if(w.big)at(.02,.74,-.06,ta3);else at(.13,-.03,.17,ta3);rhT.lerp(ta3,k);qb.copy(gq[bRH]);this.solve(M.arm[1],rhT,pR);gq[bRH].copy(qb);this.setG(bRH)}
   ta.copy(hR.v).applyQuaternion(gq[bRH]);tc.copy(hR.u).applyQuaternion(gq[bRH]);ta.addScaledVector(tc,.22).normalize();frameQ(ta,tc,qa);G_.quaternion.copy(qa).multiply(ZX);G_.position.copy(hR.g).applyQuaternion(gq[bRH]).add(gp[bRH]);if(s.throw_>0)this.toss(s,at,pL);return}
  // ---- firearm
  let d=dirL;const long=w.long,kick=(s.kick||0)*(long?.035:.05);if(long){// stock in the shoulder
    this.butt(gunP);gunP.addScaledVector(d,Math.max(w.st||.28,.33)-kick)}
  else{ta.copy(gp[bLU]).add(gp[bRU]).multiplyScalar(.5);gunP.copy(ta).addScaledVector(d,.505-kick);gunP.y+=.105*(1-ld)+.05*ld}
  if(s.near>.01){ta.set(long?.1:0,1,.35).normalize();dn_.copy(d).lerp(ta,s.near*.85).normalize();gunP.addScaledVector(d,-s.near*(long?.2:.16));gunP.y+=s.near*(long?-.1:-.02);d=dn_}
  tc.set(0,1,0);if(Math.abs(d.y)>.96)tc.set(0,0,1);frameQ(d,tc,gunQ).multiply(XZ);
  if((s.kick||0)>.02){ta.set(-1,0,0).applyQuaternion(gunQ);gunQ.premultiply(qa.setFromAxisAngle(ta,(s.kick)*(long?.045:.15)*Math.min(1.6,w.boom||1)))}
  // not aiming: butt high on the ribs, muzzle down across the body. running: brought up across the chest
  const rn=this.rn=damp(this.rn||0,cl((this.mv-lerp(2.2,3.7,this.tc||0))/1.3)*(1-this.cr),8,dt),bb=Math.sin(this.ph*12.566)*rn;
  if(A<.995){if(long){const st=w.st||.28,sh=cl((.3-st)/.12);ta.set(lerp(.66,.52,rn),lerp(-.47,.62,rn),lerp(.56,.42,rn)).normalize();at(lerp(-.2,-.16,rn),lerp(.42,.16,rn)-sh*.06+bb*.012,lerp(.07,.17,rn)+sh*.05,gP2);ta.applyQuaternion(Q2);gP2.addScaledVector(ta,lerp(st,.1,rn));tc.set(-.12,.8,.5).applyQuaternion(Q2);frameQ(ta,tc,gQ2).multiply(XZ)}
   else{at(lerp(-.05,-.17,rn),lerp(.2,.27,rn)+bb*.02,lerp(.36,.27,rn)+Math.sin(this.ph*6.283)*.07*rn,gP2);ta.set(lerp(.16,.3,rn),lerp(-.72,.35,rn),lerp(.7,.85,rn)).normalize().applyQuaternion(Q2);tc.set(0,1,.35).applyQuaternion(Q2);frameQ(ta,tc,gQ2).multiply(XZ)}
   // crouched: measured from the shoulders and the way he faces, not from the bent chest. muzzle out over the front knee
   const cr_=this.cr*(1-ld),cq=Math.max(cr_,(this.tc||0)*(1-ld)*(1-rn)),mo=cl(this.mv/1.5);if(cq>.01){td.set(0,0,1).applyQuaternion(Q2);qc.setFromAxisAngle(YA,Math.atan2(td.x,td.z)+(1-cr_)*.2);const br=Math.sin(this.t*1.7)*.006*(1-mo),sw=Math.sin(this.ph*6.283)*.012*mo,up=dirL.y*.45;
    if(long){ta.set(lerp(lerp(.4,.24,mo),.42,cr_)+sw,lerp(lerp(-.62,-.44,mo),-.3,cr_)+up+br,lerp(lerp(.68,.87,mo),.85,cr_)).normalize().applyQuaternion(qc);te.set(lerp(.06,.035,cr_),lerp(-.055,-.13,cr_),lerp(.015,Math.max(-.01,.38-Math.max(w.st||.28,.33))*.6,cr_)).multiplyScalar(M.H).applyQuaternion(qc).add(gp[bRU]).addScaledVector(ta,Math.max(w.st||.28,.33))}
    else{ta.set(.1+sw,lerp(lerp(-.62,-.4,mo),-.42,cr_)+up+br,.9).normalize().applyQuaternion(qc);te.copy(gp[bLU]).add(gp[bRU]).multiplyScalar(.5).add(tb.set(-.03,lerp(lerp(-.25,-.17,mo),-.2,cr_),.36).multiplyScalar(M.H).applyQuaternion(qc))}tc.set(0,1,0);frameQ(ta,tc,qb).multiply(XZ);gP2.lerp(te,cq);gQ2.slerp(qb,cq)}
   gunP.lerp(gP2,1-A);gunQ.slerp(gQ2,1-A)}
  // ---- reload: the gun comes in to the chest, canted, and the off hand does the work
  const R_=s.rl,D_=R_&&R_.d,e=R_?R_.e:0,busy=R_&&e<(D_===RT.shell?9:R_.T-.24);this.ru=damp(this.ru||0,busy?1:0,busy?11:9,dt);const ru=this.ru,rc=this.cr*(1-ld);
  {const U=this.gmat.uniforms.uPt.value,own=D_&&D_.own,emp=s.empty;let bolt=0;if(R_&&R_.empty&&D_.he){const a=D_.ee[0][0],b=D_.ee[1][0];bolt=w.key=='m4'?(e<b?1:0):e>a-.06&&e<b?cl((e-a+.06)/.09):0}const open=emp&&!long&&w.key!='python'&&!(R_&&R_.empty&&D_.ee.length&&e>D_.ee[1][0]);
   U.x=w.key=='python'||w.shell?0:Math.max(cl(((s.kick||0)-.3)/.45)*(long?.055:.034),open?.032:0,bolt*(long?.07:.036));U.z=s.pump>0?Math.sin(cl(s.pump)*Math.PI)*.088:0;
   U.y=own&&D_!==RT.shell&&w.key!='python'&&MAGG[w.key]&&w.key!='uzi'?(e<D_.gone-.07?0:e<D_.gone?(e-D_.gone+.07)/.07*.05:e<own[1]?1:0):0}
  if(ru>.004){if(long)at(-.15,.37,.22,gP2);else at(-.185,.475,.36,gP2);ta.set(long?.5:.34,long?.3:.34,.86).normalize().applyQuaternion(Q2);tc.set(0,1,0).applyQuaternion(Q2);frameQ(ta,tc,gQ2).multiply(XZ).multiply(qa.setFromAxisAngle(ZA,(w.shell?-.75:.5)*(R_&&w.key=='python'?-1.1:1)));
   // crouched: work higher, clear of the knee
   if(rc>.01){td.set(0,0,1).applyQuaternion(Q2);qc.setFromAxisAngle(YA,Math.atan2(td.x,td.z));te.copy(gp[bLU]).add(gp[bRU]).multiplyScalar(.5).add(tb.set(long?-.14:-.17,long?-.07:-.05,long?.24:.34).multiplyScalar(M.H).applyQuaternion(qc));ta.set(long?.5:.34,long?.42:.38,.86).normalize().applyQuaternion(qc);tc.set(0,1,0);frameQ(ta,tc,qb).multiply(XZ).multiply(qa.setFromAxisAngle(ZA,(w.shell?-.75:.5)*(R_&&w.key=='python'?-1.1:1)));gP2.lerp(te,rc);gQ2.slerp(qb,rc)}
   let jx=0,jp=0;if(R_)for(const[t,,a]of(R_.empty?[...D_.ev,...D_.ee]:D_.ev)){const q=e-t;if(q>0&&q<.5){const f=Math.exp(-q*15)*Math.sin(Math.min(1.57,q*60));if(a=='seat'){jx+=f*.022;jp-=f*.13}else if(a=='fwd'){jp+=f*.1}else if(a=='out'){jx-=f*.02;jp+=f*.1}else if(!a||a=='dump'){jp-=f*.06}}}
   gP2.y+=jx;gQ2.multiply(qb.setFromAxisAngle(XA,jp+Math.sin(this.t*2.1)*.012));gunP.lerp(gP2,ru);gunQ.slerp(gQ2,ru)}
  if(s.draw>0){const q=s.draw*s.draw*(3-2*s.draw);if(long){at(-.2,.72,-.1,ta);tc.set(.25,.75,-.6).applyQuaternion(Q2);td.set(.3,.5,.8).applyQuaternion(Q2)}else{at(-.24,-.02,.0,ta);tc.set(-.06,-1,.06).applyQuaternion(Q2);td.set(0,.06,1).applyQuaternion(Q2)}frameQ(tc,td,gQ2).multiply(XZ);gunP.lerp(ta,q);gunQ.slerp(gQ2,q)}
  G_.position.copy(gunP);G_.quaternion.copy(gunQ);if(aw>.5&&!long){}const L2=(x,y,z,o)=>o.set(x,y,z).applyQuaternion(gunQ);
  // right hand on the grip
  L2(0,w.gy??-.045,w.gz??-.012,te2).add(gunP);const gt=w.gt||.28;this.grab(1,te2,L2(0,1,gt,v1_),L2(.12,-gt,1,v2_),pR,1);
  // left hand on the fore-end, or cupping the pistol hand
  if(long){L2(0,(w.fy??-.03)+.004,w.fz-.045*(1-A)*(1-rn),te2).add(gunP);L2(.5,.12,.85,v1_);L2(-.8,.35,.45,v2_)}else{L2(.022,-.062,.012,te2).add(gunP);L2(-.1,.93,.3,v1_);L2(-.35,-.1,.92,v2_)}
  const lw=(long?1:Math.max(ru,1-rn*(1-A)))*(1-cl((s.draw||0)*3.5)),mm=this.magM;if(mm)mm.visible=false;
  if(ru>.004){const g=magGeo(w.key),mc=g.mc,lo=g.lo,m4=w.key=='m4',bz=w.key=='mp5'?.3:m4?.085:.13,by=w.key=='mp5'?w.my+.045:w.my+(m4?-.005:.012),bx=w.key=='mp5'?.03:m4?.05:-.028;
   const place=(k,o)=>{switch(k){case'grip':return o.copy(te2g);case'look':return at(long?.05:.04,long?.33:.36,.33,o);case'mag':return L2(0,lo+.018,mc.z,o).add(gunP);case'out':return L2(.03,lo-.12,mc.z+.015,o).add(gunP);case'away':return at(lerp(.3,.34,rc),lerp(.02,.16,rc),lerp(.24,.12,rc),o);case'belt':return at(lerp(.2,.26,rc),lerp(-.1,-.03,rc),lerp(.1,.02,rc),o);case'top':return L2(.004,w.my+.018,-.012,o).add(gunP);case'topB':return L2(.004,w.my+.02,-.055,o).add(gunP);case'bolt':return L2(bx,by,bz,o).add(gunP);case'boltB':return L2(m4?.028:bx,by,m4?bz:bz-.085,o).add(gunP);case'port':return L2(0,-.025,.1,o).add(gunP);case'portO':return L2(.03,-.1,.06,o).add(gunP);case'cyl':return L2(.03,.02,.045,o).add(gunP);case'cylO':return L2(.075,-.03,.02,o).add(gunP)}};
   {const z=this.gmat.uniforms.uPt.value.z;if(z>0)te2.add(L2(0,0,-z,ta))}te2g.copy(te2);if(R_){const H=R_.empty&&D_.he?[...D_.hand.filter(h=>h[0]<D_.he[0][0]),...D_.he]:D_.hand;let a=H[0],b=H[H.length-1];for(let i=0;i<H.length-1;i++)if(e>=H[i][0]&&e<=H[i+1][0]){a=H[i];b=H[i+1];break}if(e>H[H.length-1][0])a=b;if(e<H[0][0])b=a;const q=a===b?1:cl((e-a[0])/(b[0]-a[0])),k=q*q*(3-2*q);place(a[1],ta3);place(b[1],te3);te2.copy(ta3).lerp(te3,k);if(a!==b){const ar=Math.sin(k*Math.PI)*Math.min(.05,ta3.distanceTo(te3)*.16);te2.addScaledVector(ta.set(.5,-.2,.8).applyQuaternion(Q2),ar)}}
   // the hand never jumps: it chases its mark
   if(this.hOn){this.hl.lerp(te2,1-Math.exp(-dt*(R_?34:15)));te2.copy(this.hl)}else{this.hl.copy(te2);this.hOn=1}
   if(R_){const o=D_.own,old=D_.old&&e>=D_.gone&&e<D_.old,nw=e>=o[0]&&e<o[1];if(old||nw){if(!this.magM){this.magM=new THREE.Mesh(g,this.gmat2=charMat(TEX.guns,NRM.guns));for(const u of['uA','uKd','uKc'])this.gmat2.uniforms[u]=this.mat.uniforms[u];this.magM.frustumCulled=false;this.magM.layers.enable(1);this.root.add(this.magM)}const m=this.magM;m.geometry=g;m.visible=true;
     if(D_===RT.shell){m.quaternion.copy(gunQ).multiply(qa.setFromAxisAngle(XA,1.5708));m.position.copy(te2).add(ta.set(0,.028,.03).applyQuaternion(gunQ))}
     else if(w.key=='python'){m.quaternion.copy(gunQ).multiply(qa.setFromAxisAngle(XA,1.5708));m.position.copy(te2).add(ta.set(-.02,.015,.02).applyQuaternion(gunQ))}
     else{const far=cl(te2.distanceTo(place('mag',ta3))/.3);m.quaternion.copy(gunQ).multiply(qa.setFromAxisAngle(XA,far*.5));m.position.copy(te2).sub(ta.set(0,lo+.018,mc.z).applyQuaternion(m.quaternion))}}}}else this.hOn=0;
if(lw>.02&&!(s.throw_>0))this.grab(0,te2,v1_,v2_,long&&A>.02?pL.lerp(ta.set(.12,-1,.1).applyQuaternion(Q2),A):pL,lw);if(s.throw_>0)this.toss(s,at,pL)}
 // where the butt goes: the pocket inside the shoulder joint
 butt(o){const H=this.M.H;return o.set(.095,.035,.07).multiplyScalar(H).applyQuaternion(gq[bS2]).add(gp[bRU])}
 toss(s,at,pL){at(.3,lerp(.42,.86,s.throw_),lerp(.5,-.18,s.throw_),lhT);this.solve(this.M.arm[0],lhT,pL)}
 behead(){if(this.headless)return;this.headless=1;this.bones[bH].scale.setScalar(.001);const m=this.stump=new THREE.Mesh(STUMP(),charMat(TEX.guns));for(const u of['uA','uKd','uKc'])m.material.uniforms[u]=this.mat.uniforms[u];m.position.copy(this.M.off[bH]);m.layers.enable(1);this.bones[bN].add(m)}
 arm_off(i){const b=i?bRF:bLF;this.bones[b].scale.setScalar(.001);const m=new THREE.Mesh(STUMP(),charMat(TEX.guns));m.scale.setScalar(.75);for(const u of['uA','uKd','uKc'])m.material.uniforms[u]=this.mat.uniforms[u];m.position.copy(this.M.off[b]);this.bones[i?bRU:bLU].add(m)}
 // ---- ragdoll: fifteen points, verlet, sticks
 ragStart(vx,vz,hit){this.root.updateMatrixWorld(true);const w=b=>new V3().setFromMatrixPosition(this.bones[b].matrixWorld),h=new V3(0,.17,.02).applyMatrix4(this.bones[bH].matrixWorld),P_=[w(bP),w(bS2),h,w(bLU),w(bLF),w(bLH),w(bRU),w(bRF),w(bRH),w(bLT),w(bLC),w(bLA),w(bRT),w(bRC),w(bRA)];const J=this.M.J,rp=[J[bP],J[bS2],J[bH].clone().add(new V3(0,.17,.02)),J[bLU],J[bLF],J[bLH],J[bRU],J[bRF],J[bRH],J[bLT],J[bLC],J[bLA],J[bRT],J[bRC],J[bRA]];
  const mass=[1,1.4,1.2,.9,.6,.4,.9,.6,.4,.9,.5,.4,.9,.5,.4],St=[[0,1],[1,2],[1,3],[1,6],[3,6],[2,3],[2,6],[0,9],[0,12],[9,12],[1,9],[1,12],[3,12],[6,9],[3,9],[6,12],[3,4],[4,5],[6,7],[7,8],[9,10],[10,11],[12,13],[13,14]].map(([a,b])=>[a,b,rp[a].distanceTo(rp[b])*this.s]);
  const mn=[[2,0,.6],[9,11,.42],[12,14,.42],[3,5,.24],[6,8,.24],[10,13,.13],[11,14,.13],[5,0,.17],[8,0,.17]].map(([a,b,d])=>[a,b,d*this.s]);
  const f=Math.min(6,Math.hypot(vx,vz)*.9),n=Math.hypot(vx,vz)||1,k=1/60;const old=P_.map((p,i)=>{const up=i==2?1.25:i==1||i==3||i==6?1:i<9?.75:.25;const u=hit&&i==2?1.5:up;return p.clone().sub(new V3(vx/n*f*u+(Math.random()-.5)*.5,(hit?.5:0)*(i==2)+(Math.random()-.4)*.35,vz/n*f*u+(Math.random()-.5)*.5).multiplyScalar(k))});
  this.rag={p:P_,o:old,St,mn,acc:0,still:0,gun:0,r:[.13,.12,.1,.08,.05,.045,.08,.05,.045,.1,.06,.055,.1,.06,.055]};this.gun.visible=false}
 ragStep(dt){const R=this.rag;if(!R)return;if(R.still>40&&!R.pin)return;R.acc=Math.min(R.acc+dt,.06);const h=1/60;let mvd=0;
  while(R.acc>=h){R.acc-=h;for(let i=0;i<15;i++){const p=R.p[i],o=R.o[i];ta.copy(p).sub(o).multiplyScalar(.988);if(ta.length()>.22)ta.setLength(.22);o.copy(p);p.add(ta);p.y-=9.8*h*h}
   if(R.pin)for(const i of[3,6]){R.p[i].x+=(R.pin.x-R.p[i].x)*.25;R.p[i].z+=(R.pin.z-R.p[i].z)*.25;R.p[i].y+=(.42-R.p[i].y)*.3}
   for(let it=0;it<9;it++){for(const[a,b,l]of R.St){const p=R.p[a],q=R.p[b];ta.copy(q).sub(p);const d=ta.length()||.001;ta.multiplyScalar((d-l)/d*.5);p.add(ta);q.sub(ta)}for(const[a,b,l]of R.mn){const p=R.p[a],q=R.p[b];ta.copy(q).sub(p);const d=ta.length()||.001;if(d<l){ta.multiplyScalar((d-l)/d*.5);p.add(ta);q.sub(ta)}}
    // knees only bend forward
    tb.copy(R.p[9]).sub(R.p[12]);tc.copy(R.p[1]).sub(R.p[0]);td.crossVectors(tb,tc).normalize();for(const[a,k,e]of[[9,10,11],[12,13,14]]){ta.copy(R.p[a]).add(R.p[e]).multiplyScalar(.5);const q=te.copy(R.p[k]).sub(ta).dot(td);if(q<.01)R.p[k].addScaledVector(td,(.01-q)*.35)}
    for(let i=0;i<15;i++){const p=R.p[i],r=R.r[i]*this.s;if(p.y<r+this.gy(p)){p.y=r+this.gy(p);const o=R.o[i];o.x+=(p.x-o.x)*.35;o.z+=(p.z-o.z)*.35}const a=Math.floor(p.x/CS),b=Math.floor(p.z/CS);if(a<1||b<1||a>=GW-1||b>=GH-1)continue;for(let j=-1;j<=1;j++)for(let q=-1;q<=1;q++){const c=ix(a+q,b+j),hh=L.vh[c];if(hh<=0||p.y>hh+r*.5)continue;const nx=cl(p.x,(a+q)*CS,(a+q+1)*CS),nz=cl(p.z,(b+j)*CS,(b+j+1)*CS),dx=p.x-nx,dz=p.z-nz,d=Math.hypot(dx,dz);if(d<r){if(d>1e-5){p.x=nx+dx/d*r;p.z=nz+dz/d*r}else if(hh<1.2&&p.y>hh-.2)p.y=hh+r*.5;else{const o=R.o[i];p.x=o.x;p.z=o.z}}}}}
   for(let i=0;i<15;i++)mvd=Math.max(mvd,R.p[i].distanceToSquared(R.o[i]))}
  if(mvd<4e-6&&dt>0)R.still++;else if(mvd>1e-5)R.still=0;this.ragPose()}
 gy(p){const a=Math.floor(p.x/CS),b=Math.floor(p.z/CS);return a>0&&b>0&&a<GW&&b<GH&&L.stair[ix(a,b)]?floorY(p.x,p.z):0}
 ragPose(){const R=this.rag,M=this.M,p=R.p,r=this.root;r.rotation.set(0,0,0);r.position.set(p[0].x,0,p[0].z);const loc=(i,o)=>o.copy(p[i]).sub(r.position).divideScalar(this.s);
  const basis=(x,y,o)=>{_by.copy(y).normalize();_bx.copy(x).addScaledVector(_by,-x.dot(_by)).normalize();_bz.crossVectors(_bx,_by);return o.setFromRotationMatrix(_bm.makeBasis(_bx,_by,_bz))};
  for(let b=0;b<NB;b++)lq[b].identity();ta.copy(p[9]).sub(p[12]);tb.copy(p[1]).sub(p[0]);basis(ta,tb,lq[bP]);loc(0,gp[0]);gq[bP].copy(lq[bP]);const qp=qa.copy(lq[bP]);ta.copy(p[3]).sub(p[6]);tc.copy(p[2]).sub(p[1]).normalize().multiplyScalar(.35).add(tb.normalize());basis(ta,tc,qb);
  const Qc=qb.clone(),Qp=qp.clone();gq[bS].copy(Qp).slerp(Qc,.33);this.setG(bS);gq[bS1].copy(Qp).slerp(Qc,.7);this.setG(bS1);gq[bS2].copy(Qc);this.setG(bS2);ta.copy(p[3]).sub(p[6]);tb.copy(p[2]).sub(p[1]);basis(ta,tb,gq[bH]);gq[bN].copy(Qc).slerp(gq[bH],.5);this.setG(bN);this.setG(bH);this.fk(1);
  const F=new V3(0,0,1).applyQuaternion(Qc),Fp=new V3(0,0,1).applyQuaternion(Qp);const limb=(L,a,k,e,pole)=>{tc.copy(p[k]).sub(p[a]);td.copy(p[e]).sub(p[k]);ta.copy(p[a]).add(p[e]).multiplyScalar(.5);tb.copy(p[k]).sub(ta);tb.multiplyScalar(8).add(pole);frameQ(tc,tb,gq[L.u]).multiply(L.fu);this.setG(L.u);frameQ(td,tb,gq[L.l]).multiply(L.fl);this.setG(L.l);gq[L.e].copy(gq[L.l]).multiply(lq[L.e])};
  limb(M.arm[0],3,4,5,F.clone().negate());limb(M.arm[1],6,7,8,F.clone().negate());limb(M.leg[0],9,10,11,Fp);limb(M.leg[1],12,13,14,Fp);this.write()}
 dispose(){scene.remove(this.root);this.mesh.skeleton.dispose();this.mat.dispose();this.gmat.dispose();this.lmat&&(this.lmat.dispose(),this.cmat.dispose())}}
const te2g=new V3(),ta3=new V3(),te3=new V3(),tb0=new V3(),tb1=new V3(),te2=new V3(),ta2=new V3(),v1_=new V3(),v2_=new V3();
// frameQ gives x=direction, y=up. guns point down +z, so rotate into place
const XZ=new Q4().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3(0,0,-1),new V3(0,1,0),new V3(1,0,0))),ZX=XZ;

let STG=null;function STUMP(){if(STG)return STG;const g=new GB();g.loft([[-.045,.05,.055],[-.005,.062,.066],[.018,.052,.056],[.03,.03,.034]],WHITE,[.3,.02,.015],9);g.loft([[.0,.017,.017,0,-.018],[.055,.013,.014,0,-.02]],WHITE,[.62,.5,.4],6);for(let i=0;i<7;i++){const a=i*.9;g.box(Math.cos(a)*.045,.02+(i%3)*.008,Math.sin(a)*.048,.018,.03+(i%2)*.02,.016,[.36,.03,.02])}return STG=g.done()}
