// ---- blood. on a surface it has thickness: it catches the lamps, spreads, runs, and dries. in the air it is drops with a shape, not dots
let BLD=null,FXB=null;
function initBlood(){
 class Wet extends Decals{constructor(n){super(n);const g=this.g;this.a1=new Float32Array(n*12);this.a2=new Float32Array(n*12);this.a3=new Float32Array(n*8);g.setAttribute('normal',new THREE.BufferAttribute(this.a1,3));g.setAttribute('ld',new THREE.BufferAttribute(this.a2,3));g.setAttribute('tm',new THREE.BufferAttribute(this.a3,2));this.now={value:0};
   this.m.material=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{...DYN,...WU,map:{value:TEX.blood},nmap:{value:NRM.blood},uNY:{value:1},uN:this.now},
    vertexShader:`attribute vec3 color,ld;attribute vec2 tm;varying vec3 vW,vN,vC,vL;varying vec2 vU,vT;void main(){vW=position;vN=normal;vU=uv;vC=color;vL=ld;vT=tm;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D map;uniform vec3 uRP[6],uRC[6],uAmb;uniform float uN;varying vec3 vL;varying vec2 vT;
${DYNF}
 void main(){vec4 t=texture2D(map,vU),nt=texture2D(nmap,vU);float age=max(0.,uN-vT.x),g=clamp(age/vT.y,0.,1.);g=1.-(1.-g)*(1.-g);
 // it gets to the middle first and the ends of the runs last
 float th=1.-g*1.04,e=smoothstep(th,th+.05,nt.a);t.a*=e;if(t.a<.015)discard;
 // the thin edge dries before the middle does
 float dry=smoothstep(12.,95.,age*(1.+1.6*(1.-t.a)));vec3 k=mix(t.rgb*1.12,t.rgb*vec3(.62,.60,.58)+vec3(.012,.006,.004),dry);float ro=mix(nt.b,.62,dry*.85);
 vec3 v=normalize(vW-cameraPosition),N=normalize(vN);if(dot(N,v)>0.)N=-N;vec3 n=bend(N,nt,1.25*(1.-.3*dry));
 vec3 L=normalize(vL+N*.05);float g0=max(dot(N,L),0.),q=clamp((max(dot(n,L),0.)+.25)/(g0+.25),.3,2.2);vec3 sp,d=dyn(n,v,ro,sp);
 vec3 c=k*(vC*q+uAmb*.9+d);float sh=mix(1.5,.1,ro);c+=vC*pow(max(dot(n,normalize(L-v)),0.),mix(160.,9.,ro))*sh*.75+sp*.8;
 vec3 r=reflect(v,n);float f=.05+.95*pow(1.-max(0.,-dot(v,n)),5.);for(int i=0;i<6;i++){vec3 l=uRP[i]-vW;float dd=length(l);l/=dd;float a=max(0.,dot(r,l));c+=uRC[i]*(pow(a,mix(420.,14.,ro))*mix(1.7,.05,ro)+pow(a,14.)*.05*(1.-ro))*max(0.,1.-dd/12.)*(.35+f);}
 gl_FragColor=vec4(fogit(c),t.a);}`});this.m.renderOrder=1}
  pu(c){return BU(c)}
  more(i,nx,ny,nz,l,cell,s){const T=cell==31?5+s*16:cell>=33&&cell<=38?3.6+Math.random()*2:cell==40||cell==32?.02:.16;for(let j=0;j<4;j++){this.a1.set([nx,ny,nz],(i*4+j)*3);this.a2.set([l[3]||0,l[4]||1,l[5]||0],(i*4+j)*3);this.a3.set([this.now.value,T],(i*4+j)*2);this.c.set([Math.min(1.5,l[0]*.9),Math.min(1.5,l[1]*.9),Math.min(1.5,l[2]*.9)],(i*4+j)*3)}}}
 BLD=new Wet(1500);
 // drops: drawn out along the way they are going, lit from above, with a glint. mist: torn, thin, gone
 class Drops extends Parts{constructor(n){super(n,false);scene.remove(this.m);const q=new THREE.InstancedBufferGeometry(),I=(a,k)=>new THREE.InstancedBufferAttribute(a,k);q.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));q.setIndex([0,1,2,0,2,3]);this.v=new Float32Array(n*4);q.setAttribute('o',I(this.p,3));q.setAttribute('col',I(this.c,4));q.setAttribute('sz',I(this.s,1));q.setAttribute('vel',I(this.v,4));q.instanceCount=n;this.g=q;
   this.m=new THREE.Mesh(q,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{pf:{value:TEX.puff}},vertexShader:`attribute vec3 o;attribute vec4 col,vel;attribute float sz;varying vec4 vC;varying vec2 q;varying float vM,vS,vK;void main(){vC=col;q=position.xy;vM=step(.5,vel.w);vS=fract(o.x*7.1+o.z*3.7);vec4 m=viewMatrix*vec4(o,1.);vec3 w=mat3(viewMatrix)*vel.xyz;float l=length(w.xy);vec2 a=l>.05?w.xy/l:vec2(0.,1.),b=vec2(a.y,-a.x);vK=vM>.5?1.+min(.8,l*.12):1.+min(5.5,l*.62);float r=sz*(vM>.5?1.:mix(.62,.42,clamp((vK-1.)/4.,0.,1.)));if(vM<.5)r=max(r,-m.z*.0009);m.xy+=b*position.x*r+a*position.y*r*vK;gl_Position=projectionMatrix*m;if(col.a<=0.)gl_Position=vec4(9.,9.,9.,1.);}`,
    fragmentShader:`uniform sampler2D pf;varying vec4 vC;varying vec2 q;varying float vM,vS,vK;void main(){if(vM>.5){float d=length(q),n=texture2D(pf,q*.23+vS*3.).r*.6+texture2D(pf,q.yx*.61+vS).r*.4;float a=smoothstep(1.,.15,d+(n-.5)*1.5)*smoothstep(.34,.66,n);gl_FragColor=vec4(vC.rgb*(.8+.5*n),vC.a*a);return;}
 // a fast one is a string about to break into beads
 float s=clamp((vK-1.5)/3.,0.,1.),w=mix(1.,.55+.45*sin(q.y*(5.+vS*6.)+vS*20.),s*.75)*mix(1.,.72+.28*q.y,s);float x=q.x/max(.08,w),d=sqrt(x*x+pow(abs(q.y),mix(2.,3.4,s)));if(d>1.)discard;float z=sqrt(max(0.,1.-x*x));float up=.55+.45*clamp(z*.8-x*.4+q.y*.25,0.,1.);vec3 c=vC.rgb*up+vC.a*vC.r*vec3(1.5,1.3,1.2)*pow(max(0.,z*.86-abs(x+.38)*1.1),6.)*.9;gl_FragColor=vec4(c,vC.a*smoothstep(1.,.86,d));}`}));this.m.frustumCulled=false;this.m.layers.set(2);scene.add(this.m);this.lt=-9}
  add(x,y,z,vx,vy,vz,l,s,r,g,b,a,o={}){if(BLD.now.value!==this.lt||Math.abs(x-this.lx)+Math.abs(z-this.lz)>1.5){this.lt=BLD.now.value;this.lx=x;this.lz=z;const q=lightAt(x,Math.max(.1,y),z);this.L=[.20+Math.min(1.15,q[0]*.85),.20+Math.min(1.15,q[1]*.85),.20+Math.min(1.15,q[2]*.85)]}const L_=this.L,mist=o.gw>0;
   if(mist){super.add(x,y,z,vx,vy,vz,l*1.1,s*1.15,(.24)*L_[0],.016*L_[1],.012*L_[2],a*.55,o);this.v[this.i*4+3]=1;return}
   for(let k=0;k<3;k++){const f=k?.35+Math.random()*.35:.45+Math.random()*.35;super.add(x,y,z,vx*(k?1.12:1)+rs(k*.5),vy+rs(k*.4),vz*(k?1.12:1)+rs(k*.5),l*(k?.9:1.1),s*f*.42,(.20+Math.random()*.10)*L_[0],.012*L_[1],.009*L_[2],1,o);this.v[this.i*4+3]=0}}
  update(dt){super.update(dt);let n=0;for(let i=0;i<this.n;i++){const d=this.d[i];if(d.l>0){n++;const j=i*4;this.v[j]=d.vx;this.v[j+1]=d.vy;this.v[j+2]=d.vz}}this.m.visible=n>0}}
 FXB=new Drops(1800);
 const add=FXN.add;FXN.add=function(x,y,z,vx,vy,vz,l,s,r,g,b,a,o){r>.3&&g<.04&&b<.04?FXB.add(x,y,z,vx,vy,vz,l,s,r,g,b,a,o):add.call(FXN,x,y,z,vx,vy,vz,l,s,r,g,b,a,o)}}
