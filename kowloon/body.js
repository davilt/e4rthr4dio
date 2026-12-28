// Skinned people. One continuous mesh per character, photo textures, mocap legs, arms solved to the weapon, ragdoll when they go down.
// Everything here works in "character space": +z forward, +y up, +x the character's left. Bones rest with no rotation.
const BP_=CAST.P,NB=BP_.length,BX={};CAST.B.forEach((n,i)=>BX[n.replace(' ','')]=i);
const {Pelvis:bP,Spine:bS,Spine1:bS1,Spine2:bS2,Neck:bN,Head:bH,LUpperArm:bLU,LForearm:bLF,LHand:bLH,RUpperArm:bRU,RForearm:bRF,RHand:bRH,LThigh:bLT,LCalf:bLC,LFoot:bLA,RThigh:bRT,RCalf:bRC,RFoot:bRA}=BX;
const unb=s=>{const a=atob(s),b=new Uint8Array(a.length);for(let i=0;i<a.length;i++)b[i]=a.charCodeAt(i);return b.buffer};
const CLIP={};for(const k in CAST.clips){const c=CAST.clips[k],q=new Int16Array(unb(c.q)),f=new Float32Array(q.length);for(let i=0;i<q.length;i++)f[i]=q[i]/32767;CLIP[k]={n:c.n,dur:c.dur,dist:c.dist,q:f,p:c.p}}
const V3=THREE.Vector3,Q4=THREE.Quaternion,_bm=new THREE.Matrix4(),_bx=new V3(),_by=new V3(),_bz=new V3();
// quaternion whose x axis is dir and whose y axis leans to pole
function frameQ(dir,pole,out){_bx.copy(dir).normalize();_by.copy(pole).addScaledVector(_bx,-pole.dot(_bx));if(_by.lengthSq()<1e-6)_by.set(_bx.y,_bx.z,_bx.x).addScaledVector(_bx,-_by.dot(_bx));_by.normalize();_bz.crossVectors(_bx,_by);return out.setFromRotationMatrix(_bm.makeBasis(_bx,_by,_bz))}
const MODEL={};
function model(k){if(MODEL[k])return MODEL[k];const c=CAST.m[k],b=unb(c.b),n=c.nv;let o=0;const take=(T,m)=>{const a=new T(b.slice(o,o+n*m*T.BYTES_PER_ELEMENT));o+=n*m*T.BYTES_PER_ELEMENT;return a};
 const pq=take(Uint16Array,3),p=new Float32Array(n*3);for(let i=0;i<p.length;i++)p[i]=pq[i]/65535*3-1;const g=new THREE.BufferGeometry(),A=(m,a,s,z)=>g.setAttribute(m,new THREE.BufferAttribute(a,s,z));A('position',p,3);A('normal',take(Int8Array,3),3,true);A('uv',take(Uint16Array,2),2,true);A('skinIndex',take(Uint8Array,4),4);A('skinWeight',take(Uint8Array,4),4,true);const ao=take(Uint8Array,1),col=new Float32Array(n*3);for(let i=0;i<n;i++)col[i*3]=col[i*3+1]=col[i*3+2]=.25+.8*ao[i]/255;A('color',col,3);g.setIndex(new THREE.BufferAttribute(new Uint16Array(b.slice(o,o+c.nf*6)),1));
 const J=c.J.map(j=>new V3(...j)),D=(a,b)=>J[b].clone().sub(J[a]),inv=q=>q.clone().invert();
 const limb=(u,l,e,pole)=>({u,l,e,a:D(u,l).length(),b:D(l,e).length(),fu:frameQ(D(u,l),pole,new Q4()).invert(),fl:frameQ(D(l,e),pole,new Q4()).invert()});
 const hand=(h,s)=>{const f=c.hf[s],u=new V3(...f.u),v=new V3(...f.v),gr=new V3(...f.g).sub(J[h]);const pn=new V3().crossVectors(v,u).normalize();if(s=='L')pn.negate();return{fi:frameQ(v,u,new Q4()).invert(),g:gr.multiplyScalar(.93).addScaledVector(pn,.024),v:v.normalize(),u:u.addScaledVector(v,-u.dot(v)).normalize()}};
 return MODEL[k]={g,J,off:J.map((j,i)=>BP_[i]<0?j.clone():D(BP_[i],i)),arm:[limb(bLU,bLF,bLH,new V3(0,-.2,-1)),limb(bRU,bRF,bRH,new V3(0,-.2,-1))],leg:[limb(bLT,bLC,bLA,new V3(0,0,1)),limb(bRT,bRC,bRA,new V3(0,0,1))],hand:[hand(bLH,'L'),hand(bRH,'R')],H:J[0].y/.895}}
// scratch
const gq=Array.from({length:NB},()=>new Q4()),gp=Array.from({length:NB},()=>new V3()),lq=Array.from({length:NB},()=>new Q4()),acc=new Float32Array(NB*4),pel=new V3();
function mix(c,t,w){if(w<=.001)return;const x=((t%1)+1)%1*c.n,i=Math.floor(x)%c.n,j=(i+1)%c.n,f=x-Math.floor(x),a=i*NB*4,b=j*NB*4,q=c.q;for(let k=0;k<NB;k++){const o=k*4;let d=0;const v=mix.v;for(let m=0;m<4;m++){v[m]=q[a+o+m]*(1-f)+q[b+o+m]*f;d+=v[m]*acc[o+m]}const s=d<0?-w:w;for(let m=0;m<4;m++)acc[o+m]+=v[m]*s}const P0=c.p[i],P1=c.p[j];pel.x+=(P0[0]*(1-f)+P1[0]*f)*w;pel.y+=(P0[1]*(1-f)+P1[1]*f)*w;pel.z+=(P0[2]*(1-f)+P1[2]*f)*w}mix.v=[0,0,0,0];
const QX=new Q4(),qa=new Q4(),qb=new Q4(),qc=new Q4(),XA=new V3(1,0,0),YA=new V3(0,1,0),ZA=new V3(0,0,1),ta=new V3(),tb=new V3(),tc=new V3(),td=new V3(),te=new V3(),rhT=new V3(),lhT=new V3(),gunP=new V3(),gunQ=new Q4(),gP2=new V3(),gQ2=new Q4(),dirL=new V3();
const IDQ=new Q4();
class Rig{constructor(key,scale=1){this.key=key;const M=this.M=model(key),mt=this.mat=charMat(SKTEX[key]);this.root=new THREE.Group();this.bones=M.off.map((o,i)=>{const b=new THREE.Bone();b.position.copy(o);return b});this.bones.forEach((b,i)=>BP_[i]<0?this.root.add(b):this.bones[BP_[i]].add(b));
  const m=this.mesh=new THREE.SkinnedMesh(M.g,mt);m.boundingSphere=new THREE.Sphere(new V3(0,.9,0),1.7);m.bind(new THREE.Skeleton(this.bones,M.J.map(j=>new THREE.Matrix4().makeTranslation(-j.x,-j.y,-j.z))),new THREE.Matrix4());this.root.add(m);
  this.gmat=charMat(TEX.guns);for(const u of['uA','uKd','uKc'])this.gmat.uniforms[u]=mt.uniforms[u];this.gun=new THREE.Mesh(gunGeo('hammer'),this.gmat);this.gun.frustumCulled=false;this.root.add(this.gun);this.root.scale.setScalar(scale);this.s=scale;
  this.ph=Math.random();this.t=Math.random()*20;this.aim=0;this.cr=0;this.lie=0;this.ly=0;this.flinch=0;this.mv=0;this.gk='';this.fw=Math.random()<.5?1:-1;const r=Math.random();this.idle=key=='player'?'idle':r<.35?'look':r<.7?'stand':r<.85?'tense':'idle';this.walk=key=='player'?'walk':r<.4?'cool':r<.75?'walk':'slow';scene.add(this.root)}
 setGun(k,a){const key=k+JSON.stringify(a||0);if(this.gk!==key){this.gk=key;if(k)this.gun.geometry=gunGeo(k,a)}this.k=k;this.att=a||{}}
 fk(from=0){const M=this.M;for(let b=from;b<NB;b++){const p=BP_[b];if(p<0){gq[b].copy(lq[b]);continue}gq[b].copy(gq[p]).multiply(lq[b]);gp[b].copy(M.off[b]).applyQuaternion(gq[p]).add(gp[p])}}
 sub(b){// refresh everything under bone b, which already has its global set
  for(let c=b+1;c<NB;c++){let p=BP_[c];while(p>b)p=BP_[p];if(p!==b)continue;const q=BP_[c];gq[c].copy(gq[q]).multiply(lq[c]);gp[c].copy(this.M.off[c]).applyQuaternion(gq[q]).add(gp[q])}}
 setG(b){lq[b].copy(gq[BP_[b]]).invert().multiply(gq[b])}
 solve(L,T,pole,keepEnd){const S=gp[L.u];ta.copy(T).sub(S);const d=ta.length()||.01,D=Math.min(d,(L.a+L.b)*.998);ta.multiplyScalar(1/d);const x=(L.a*L.a-L.b*L.b+D*D)/(2*D),h=Math.sqrt(Math.max(0,L.a*L.a-x*x));tb.copy(pole).addScaledVector(ta,-pole.dot(ta)).normalize();tc.copy(ta).multiplyScalar(x).addScaledVector(tb,h);td.copy(ta).multiplyScalar(D).sub(tc);
  if(keepEnd)qc.copy(gq[L.e]);frameQ(tc,tb,gq[L.u]).multiply(L.fu);this.setG(L.u);gp[L.l].copy(S).add(tc);frameQ(td,tb,gq[L.l]).multiply(L.fl);this.setG(L.l);gp[L.e].copy(gp[L.l]).add(td);if(keepEnd)gq[L.e].copy(qc);else gq[L.e].copy(gq[L.l]).multiply(lq[L.e]);this.setG(L.e)}
 // put hand i (0 left, 1 right) so that its fist closes on point p, knuckle line along v, fingers along u
 grab(i,p,v,u,pole,w=1){const L=this.M.arm[i],h=this.M.hand[i];frameQ(v,u,qa).multiply(h.fi);if(w<1)qa.slerp(gq[L.e],1-w);te.copy(h.g).applyQuaternion(qa);te.subVectors(p,te);if(w<1)te.lerp(gp[L.e],1-w);qb.copy(qa);this.solve(L,te,pole);gq[L.e].copy(qb);this.setG(L.e)}
 write(){for(let b=0;b<NB;b++)this.bones[b].quaternion.copy(lq[b]);this.bones[0].position.copy(gp[0])}
 // s: vf,vs local velocity | crouch | aiming | dir world aim | lie | swing 0..1 | kick | reload 0..1 | exec | choke | throw_ | look
 pose(dt,s){if(s.dead)return this.ragStep(dt);const M=this.M,w=W[this.k]||W.hammer,vf=s.vf||0,vs=s.vs||0,sp=Math.hypot(vf,vs);this.t+=dt;this.aim=damp(this.aim,s.aiming?1:0,13,dt);this.cr=damp(this.cr,s.crouch?1:0,9,dt);this.lie=damp(this.lie,s.lie||0,11,dt);this.flinch=damp(this.flinch,0,6,dt);this.mv=damp(this.mv,sp,12,dt);
  const A=this.aim,cr=this.cr,ld=Math.min(1,Math.abs(this.lie)/1.35),v=this.mv;
  // ---- legs from motion capture, turned toward travel
  let md=sp>.25?Math.atan2(vs,vf):0,back=1;if(Math.abs(md)>1.85){md=wrap(md-Math.PI);back=-1}this.ly+=wrap(cl(md,-1.35,1.35)-this.ly)*(1-Math.exp(-9*dt));this.bk=damp(this.bk??1,back,10,dt);
  const wi=(1-cl(v/.75))*(1),wr=cl((v-1.5)/1.6)*(1-cr),ws=cl((v-3.4)/1.7)*(1-cr),wk=(1-wi),W_=wk*(1-wr),R_=wk*wr*(1-ws),S_=wk*wr*ws,CW=CLIP[this.walk],dist=(CW.dist*(1-cr*.25)*(1-wr)+CLIP.run.dist*wr*(1-ws)+CLIP.sprint.dist*wr*ws)*this.s*(v>1.2&&wr<1?1+Math.min(.35,(v-1.2)*.22)*(1-wr):1);
  this.ph=((this.ph+v*dt/dist*back)%1+1)%1;acc.fill(0);pel.set(0,0,0);const ic=CLIP[A>.5||cr>.5?'idle':this.idle];mix(ic,this.t/ic.dur,wi);mix(CW,this.ph,W_);mix(CLIP.run,this.ph,R_);mix(CLIP.sprint,this.ph,S_);
  for(let b=0;b<NB;b++){const o=b*4;lq[b].set(acc[o],acc[o+1],acc[o+2],acc[o+3]).normalize()}
  // steady the trunk while aiming
  if(A>.01)for(const b of[bS,bS1,bS2,bN])lq[b].slerp(IDQ,A*.65);
  lq[bP].premultiply(qa.setFromAxisAngle(YA,this.ly*(1-ld)));
  const long=w.long&&this.k,dy=s.dir?cl(s.dir.y,-.95,.95):0,pit=-Math.asin(dy)*.55*A,lean=cr*(.62-A*.18)+pit*(1-ld)+(s.exec?.12:0)-(s.choke?.1:0),tw=-this.ly*(1-ld)-(long?.62*A*(1-ld*.6):A*.1)+this.flinch*.3*this.fw,fl=this.flinch*.28+(ld?(this.lie>0?-.5:.42)*ld*A:0);
  for(const[b,k]of[[bS,.3],[bS1,.35],[bS2,.35]])lq[b].premultiply(qa.setFromAxisAngle(YA,tw*k)).premultiply(qb.setFromAxisAngle(XA,lean*k+fl*k));
  // whole body laid out for dives and prone
  if(ld>.001){QX.setFromAxisAngle(XA,this.lie);lq[bP].slerp(IDQ,ld).premultiply(QX)}
  const drop=cr*.33+(s.choke?.06:0);gp[0].set(pel.x*M.H,lerp(pel.y*M.H-drop,(this.lie>0?.13:.12),ld),pel.z*M.H);this.fk();
  // knees fold to keep the feet planted when the hips come down
  if(ld<.9&&drop>.01)for(const[i,sd]of[[0,1],[1,-1]]){const L=M.leg[i];ta.copy(gp[L.e]);const st=cr*(1-cl(v/.5))*(1-ld);const T=te.set(ta.x+sd*.035*cr,ta.y+drop*(1-ld),ta.z+sd*.13*st);tb.set(sd*.22+Math.sin(this.ly),0,Math.cos(this.ly));this.solve(L,te.clone(),tb.clone(),true)}
  if(ld>.05&&s.air!==undefined);if(ld>.3){const k=ld*.35*(s.fly?1:.35);for(const[i,m]of[[bLC,1.5],[bRC,.6]]){lq[i].premultiply(qa.setFromAxisAngle(XA,k*m));gq[i].copy(gq[BP_[i]]).multiply(lq[i]);this.sub(i)}for(const[i,m]of[[bLT,-.35],[bRT,.25]]){lq[i].premultiply(qa.setFromAxisAngle(XA,k*m*(this.lie>0?1:-1)));gq[i].copy(gq[BP_[i]]).multiply(lq[i]);this.sub(i)}}
  // head looks where the gun looks
  dirL.copy(s.dir||ZA).applyAxisAngle(YA,-this.root.rotation.y);{const la=Math.max(A,ld*.9)*.85;if(la>.02){const y=cl(Math.atan2(dirL.x,dirL.z),-1.2,1.2),p=-Math.asin(cl(dirL.y,-1,1));qa.setFromAxisAngle(YA,y).multiply(qb.setFromAxisAngle(XA,p*.9)).multiply(qb.setFromAxisAngle(ZA,long?-.13*A:0));gq[bH].slerp(qa,la);this.setG(bH);lq[bN].slerp(IDQ,.0)}else if(s.look||cr>.1){gq[bH].premultiply(qa.setFromAxisAngle(XA,-lean*.75));this.setG(bH)}}
  this.arms(dt,s,w,A,ld);this.write();return this}
 arms(dt,s,w,A,ld){const M=this.M,C2=gp[bS2],Q2=gq[bS2],at=(x,y,z,o)=>o.set(x,y-.42,z).multiplyScalar(M.H).applyQuaternion(Q2).add(C2),G_=this.gun,hR=M.hand[1],pR=tb0.set(-.5,-.85,-.35).applyQuaternion(Q2),pL=tb1.set(.55,-.8,-.25).applyQuaternion(Q2),sw=s.swing||0;G_.visible=!!this.k&&!s.nogun;
  if(s.choke){at(.06,.46,.2,lhT);at(-.07,.44,.21,rhT);this.solve(M.arm[0],lhT,pL);this.solve(M.arm[1],rhT,pR);return}
  if(w.slot===0||!this.k){// club, blade: the arm leads and the tool follows the fist
   let on=0;if(s.exec){at(-.12,lerp(.78,.36,s.exec),lerp(.02,.52,s.exec),rhT);at(.05,.44,.44,lhT);on=1}
   else if(sw>0){let k=sw<.38?sw/.38:1-(sw-.38)/.62;if(sw<.38)at(lerp(-.26,-.34,k),lerp(.1,.72,k),lerp(.2,-.08,k),rhT);else at(lerp(.2,-.34,k),lerp(-.02,.72,k*k),.56-.62*k*k,rhT);on=1}
   else if(A>.02){at(-.25,.3,.24,rhT);rhT.lerp(gp[bRH],1-A);on=1;at(.17,.3,.32,lhT);lhT.lerp(gp[bLH],1-A);this.solve(M.arm[0],lhT,pL)}
   if(s.exec)this.solve(M.arm[0],lhT,pL);if(on){this.solve(M.arm[1],rhT,pR);if(sw>0||s.exec){const k=s.exec?s.exec:cl((sw-.38)*4);gq[bRH].premultiply(qa.setFromAxisAngle(ta.set(1,0,0).applyQuaternion(Q2),lerp(-.5,.7,k)));this.setG(bRH)}}
   ta.copy(hR.v).applyQuaternion(gq[bRH]);tc.copy(hR.u).applyQuaternion(gq[bRH]);frameQ(ta,tc,qa);G_.quaternion.copy(qa).multiply(ZX);G_.position.copy(hR.g).applyQuaternion(gq[bRH]).add(gp[bRH]);if(s.throw_>0)this.toss(s,at,pL);return}
  // ---- firearm
  const d=dirL,long=w.long,kick=(s.kick||0)*(long?.035:.05);if(long){// stock in the shoulder
    at(-.135,.505,.11,gunP);gunP.addScaledVector(d,(w.st||.28)-kick)}
  else{ta.copy(gp[bLU]).add(gp[bRU]).multiplyScalar(.5);gunP.copy(ta).addScaledVector(d,.44-kick);gunP.y+=.075*(1-ld)+.05*ld}
  tc.set(0,1,0);if(Math.abs(d.y)>.96)tc.set(0,0,1);frameQ(d,tc,gunQ).multiply(XZ);
  if((s.kick||0)>.02){ta.set(-1,0,0).applyQuaternion(gunQ);gunQ.premultiply(qa.setFromAxisAngle(ta,(s.kick)*(long?.05:.13)))}
  if(A<.995){if(long){at(-.16,.2,.2,gP2);ta.set(.62,-.5,.6).normalize().applyQuaternion(Q2);tc.set(.1,.8,.5).applyQuaternion(Q2);frameQ(ta,tc,gQ2).multiply(XZ)}else{// pistol hangs in the walking hand
     gP2.copy(hR.g).applyQuaternion(gq[bRH]).add(gp[bRH]);ta.copy(hR.u).applyQuaternion(gq[bRH]);tc.copy(hR.v).applyQuaternion(gq[bRH]);frameQ(ta,tc,gQ2).multiply(XZ);ta.set(0,.045,0).applyQuaternion(gQ2);gP2.add(ta)}
   gunP.lerp(gP2,1-A);gunQ.slerp(gQ2,1-A)}
  const rl=s.reload>0?Math.sin(s.reload*Math.PI):0;if(rl)gunQ.multiply(qa.setFromAxisAngle(ZA,rl*.4)).multiply(qb.setFromAxisAngle(XA,-rl*.18));
  G_.position.copy(gunP);G_.quaternion.copy(gunQ);const L2=(x,y,z,o)=>o.set(x,y,z).applyQuaternion(gunQ);
  // right hand on the grip
  L2(0,-.045,-.012,te2).add(gunP);if(long||A>.02)this.grab(1,te2,L2(0,.95,.28,v1_),L2(.12,-.2,.97,v2_),pR,long?1:A);
  // left hand on the fore-end, or cupping the pistol hand
  if(long){L2(0,(w.fy??-.03)+.012,w.fz,te2).add(gunP);L2(.5,.12,.85,v1_);L2(-.8,.35,.45,v2_)}else{L2(.022,-.062,.012,te2).add(gunP);L2(-.1,.93,.3,v1_);L2(-.35,-.1,.92,v2_)}
  const lw=long?1:A;if(rl){at(.17,.0,.14,ta2);te2.lerp(ta2,rl)}if(lw>.02&&!(s.throw_>0))this.grab(0,te2,v1_,v2_,pL,lw);if(s.throw_>0)this.toss(s,at,pL)}
 toss(s,at,pL){at(.3,lerp(.42,.86,s.throw_),lerp(.5,-.18,s.throw_),lhT);this.solve(this.M.arm[0],lhT,pL)}
 // ---- ragdoll: fifteen points, verlet, sticks
 ragStart(vx,vz,hit){this.root.updateMatrixWorld(true);const w=b=>new V3().setFromMatrixPosition(this.bones[b].matrixWorld),h=new V3(0,.17,.02).applyMatrix4(this.bones[bH].matrixWorld),P_=[w(bP),w(bS2),h,w(bLU),w(bLF),w(bLH),w(bRU),w(bRF),w(bRH),w(bLT),w(bLC),w(bLA),w(bRT),w(bRC),w(bRA)];const J=this.M.J,rp=[J[bP],J[bS2],J[bH].clone().add(new V3(0,.17,.02)),J[bLU],J[bLF],J[bLH],J[bRU],J[bRF],J[bRH],J[bLT],J[bLC],J[bLA],J[bRT],J[bRC],J[bRA]];
  const mass=[1,1.4,1.2,.9,.6,.4,.9,.6,.4,.9,.5,.4,.9,.5,.4],St=[[0,1],[1,2],[1,3],[1,6],[3,6],[2,3],[2,6],[0,9],[0,12],[9,12],[1,9],[1,12],[3,12],[6,9],[3,9],[6,12],[3,4],[4,5],[6,7],[7,8],[9,10],[10,11],[12,13],[13,14]].map(([a,b])=>[a,b,rp[a].distanceTo(rp[b])*this.s]);
  const mn=[[2,0,.6],[9,11,.42],[12,14,.42],[3,5,.24],[6,8,.24],[10,13,.13],[11,14,.13],[5,0,.17],[8,0,.17]].map(([a,b,d])=>[a,b,d*this.s]);
  const f=Math.min(3.6,Math.hypot(vx,vz)*.9),n=Math.hypot(vx,vz)||1,k=1/60;const old=P_.map((p,i)=>{const up=i==2?1.25:i==1||i==3||i==6?1:i<9?.75:.25;const u=hit&&i==2?1.5:up;return p.clone().sub(new V3(vx/n*f*u+(Math.random()-.5)*.5,(hit?.5:0)*(i==2)+(Math.random()-.4)*.35,vz/n*f*u+(Math.random()-.5)*.5).multiplyScalar(k))});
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
 dispose(){scene.remove(this.root);this.mesh.skeleton.dispose();this.mat.dispose();this.gmat.dispose()}}
const tb0=new V3(),tb1=new V3(),te2=new V3(),ta2=new V3(),v1_=new V3(),v2_=new V3();
// frameQ gives x=direction, y=up. guns point down +z, so rotate into place
const XZ=new Q4().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3(0,0,-1),new V3(0,1,0),new V3(1,0,0))),ZX=XZ;
