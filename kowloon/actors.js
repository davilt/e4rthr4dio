// ---- weapons. z is barrel direction, grip at origin
const W={
 fists:{n:'BARE HANDS',slot:0,dmg:26,reach:1.15,spd:1.3,kg:0,fist:1},
 hammer:{n:'HAMMER',slot:0,dmg:62,reach:1.45,spd:1.22,kg:1.1},crowbar:{n:'CROWBAR',slot:0,dmg:58,reach:1.7,spd:1.12,kg:1.9},wrench:{n:'PIPE WRENCH',slot:0,dmg:68,reach:1.55,spd:1.08,kg:2.2},
 hatchet:{n:'HATCHET',slot:0,dmg:90,reach:1.5,spd:1.18,kg:1.1,edge:1},machete:{n:'MACHETE',slot:0,dmg:95,reach:1.85,spd:1.2,kg:.8,edge:1},katana:{n:'KATANA',slot:0,dmg:130,reach:2.1,spd:1.28,kg:1.1,edge:1},
 axe:{n:'AXE',slot:0,dmg:150,reach:1.9,spd:.92,kg:2.8,edge:1,big:1},sledge:{n:'SLEDGEHAMMER',slot:0,dmg:180,reach:1.9,spd:.8,kg:5.5,big:1},
 glock:{n:'GLOCK 17',slot:1,cal:'9MM',mag:17,ext:33,dmg:44,rpm:340,sp:.012,rec:0.024,at:['sup','light','dot','ext'],mz:.139,rl:1.35,kg:.9},
 m9:{n:'SIG M17',slot:1,cal:'9MM',mag:17,ext:21,dmg:46,rpm:320,sp:.011,rec:0.026,at:['sup','light','dot','ext'],mz:.137,rl:1.35,kg:1},
 m1911:{n:'MK23 .45',slot:1,cal:'.45',mag:12,ext:16,dmg:68,rpm:250,sp:.011,rec:0.042,at:['sup','light','dot','ext'],mz:.195,rl:1.45,boom:1.3,kg:1.4},
 python:{n:'RHINO .357',slot:1,cal:'.357',mag:6,dmg:140,rpm:105,sp:.008,rec:0.085,at:['light','dot'],mz:.216,rl:2.3,boom:2,kg:1.2,gore:1},
 uzi:{n:'PM-9',slot:2,cal:'9MM',mag:25,ext:40,dmg:30,rpm:820,auto:1,sp:.034,rec:0.019,at:['sup','light','ext'],mz:.308,rl:1.7,long:1,fz:.2,kg:2.8},
 mp5:{n:'H+K MP5',slot:2,cal:'9MM',mag:30,ext:40,dmg:36,rpm:700,auto:1,sp:.016,rec:0.016,at:['sup','light','dot','grip','ext'],mz:.38,rl:1.8,long:1,fz:.23,kg:3},
 r870:{n:'REMINGTON 870',slot:2,cal:'12GA',mag:6,ext:8,dmg:28,pel:9,rpm:62,sp:.055,rec:0.1,at:['light','dot','ext'],mz:.648,rl:.5,shell:1,pump:1,long:1,fz:.235,boom:2.6,kg:3.6,gore:2},
 saiga:{n:'SAIGA 12K',slot:2,cal:'12GA',mag:7,ext:10,dmg:25,pel:9,rpm:165,sp:.062,rec:0.088,at:['light','dot','ext','grip'],mz:.572,rl:2.1,long:1,fz:.245,boom:2.5,kg:3.9,gore:2},
 ak:{n:'AK',slot:2,cal:'7.62',mag:30,ext:40,dmg:64,rpm:560,auto:1,sp:.018,rec:0.034,at:['sup','light','dot','grip','ext','gl'],mz:.573,rl:2,long:1,fz:.24,boom:1.8,kg:4.2,gore:1},
 m4:{n:'COLT M4A1',slot:2,cal:'5.56',mag:30,ext:60,dmg:54,rpm:700,auto:1,sp:.012,rec:0.022,at:['sup','light','dot','grip','ext','gl'],mz:.541,rl:1.9,long:1,fz:.22,boom:1.6,kg:3.5,gore:1}};
const ATT={sup:'SUPPRESSOR',light:'FLASHLIGHT',dot:'LASER SIGHT',ext:'EXTENDED MAG',grip:'FOREGRIP',gl:'M203 LAUNCHER'};
const AMMO={'9MM':34,'.45':16,'.357':12,'12GA':10,'7.62':40,'5.56':45,'40MM':2};
const K=[.09,.09,.1],GR=[.2,.2,.21],WD=[.42,.22,.1],ST=[.62,.62,.6];
// geometry helper: textured with the skin atlas so one material per character is enough
const WHITE=[.1,2064/2112,.9,2100/2112];
class GB{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[]}
 q(P,N,U,c){const b=this.p.length/3;for(let k=0;k<4;k++){this.p.push(...P[k]);this.n.push(...(N[0].length?N[k]:N));this.u.push(...U[k]);this.c.push(...c)}this.i.push(b,b+1,b+2,b,b+2,b+3);return this}
 box(x,y,z,w,h,d,c=[1,1,1],r=WHITE){const a=x-w/2,b=x+w/2,e=y-h/2,t=y+h/2,f=z-d/2,g=z+d/2,U=[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]],s=(k)=>c.map(v=>v*k);
  this.q([[a,e,g],[b,e,g],[b,t,g],[a,t,g]],[0,0,1],U,c);this.q([[b,e,f],[a,e,f],[a,t,f],[b,t,f]],[0,0,-1],U,c);this.q([[b,e,g],[b,e,f],[b,t,f],[b,t,g]],[1,0,0],U,c);this.q([[a,e,f],[a,e,g],[a,t,g],[a,t,f]],[-1,0,0],U,c);this.q([[a,t,g],[b,t,g],[b,t,f],[a,t,f]],[0,1,0],U,s(1.1));this.q([[a,e,f],[b,e,f],[b,e,g],[a,e,g]],[0,-1,0],U,s(.7));return this}
 // a converted gun: real mesh, own sheet
 raw(k){const c=CAST.guns[k],b=unb(c.b),n=c.nv,p=new Uint16Array(b,0,n*3),nn=new Int8Array(b,n*6,n*3),u=new Uint16Array(b.slice(n*9,n*13)),f=new Uint16Array(b.slice(n*13,n*13+c.nf*6)),o=this.p.length/3;for(let i=0;i<n*3;i++){this.p.push(p[i]/65535*3-1);this.n.push(nn[i]/127);this.c.push(.8)}for(let i=0;i<n*2;i++)this.u.push(u[i]/65535);for(const i of f)this.i.push(i+o);const pt=new Uint8Array(b,n*13+c.nf*6,n);this.pt=Array.from(pt);this.base=n;return this}
 // lowest or highest point of the gun around z
 at(z,top,d=.035){let y=top?-9:9;for(let i=0;i<this.base;i++)if(Math.abs(this.p[i*3+2]-z)<d)y=top?Math.max(y,this.p[i*3+1]):Math.min(y,this.p[i*3+1]);return y}
 // stacked ellipses. rings: [y,rx,rz,ox,oz]
 loft(rs,uv,c=[1,1,1],n=8){const[u0,v0,u1,v1]=uv,y0=rs[0][0],y1=rs[rs.length-1][0];const P=(r,i)=>{const a=i/n*6.2832;return[(r[3]||0)-Math.sin(a)*r[1],r[0],(r[4]||0)-Math.cos(a)*r[2]]},Nn=(r,i)=>{const a=i/n*6.2832;const x=-Math.sin(a)/r[1],z=-Math.cos(a)/r[2],l=Math.hypot(x,z);return[x/l,0,z/l]},V=y=>v0+(y-y0)/(y1-y0)*(v1-v0),U=i=>u0+(u1-u0)*i/n;
  for(let k=0;k<rs.length-1;k++)for(let i=0;i<n;i++){const a=rs[k],b=rs[k+1];this.q([P(a,i),P(a,i+1),P(b,i+1),P(b,i)],[Nn(a,i),Nn(a,i+1),Nn(b,i+1),Nn(b,i)],[[U(i),V(a[0])],[U(i+1),V(a[0])],[U(i+1),V(b[0])],[U(i),V(b[0])]],c)}
  for(const[k,s]of[[0,-1],[rs.length-1,1]]){const r=rs[k],ce=[r[3]||0,r[0],r[4]||0];for(let i=0;i<n;i++)this.q([ce,P(r,i),P(r,i+1),ce],[0,s,0],[[U(i),V(r[0])],[U(i),V(r[0])],[U(i+1),V(r[0])],[U(i),V(r[0])]],c)}return this}
 done(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));if(this.pt){const a=new Float32Array(this.p.length/3);a.set(this.pt);g.setAttribute('part',new THREE.BufferAttribute(a,1))}g.setIndex(this.i);return g}}
const GUNC={};
function gunGeo(k,a={}){const key=k+Object.keys(a).filter(q=>a[q]).sort();if(GUNC[key])return GUNC[key];const g=new GB(),w=W[k],real=CAST.guns[k];if(real){g.raw(k);if(w.my===undefined){let y=0,m=0,mm=[9,-9],mz=-9;for(let i=0;i<g.base;i++)mz=Math.max(mz,g.p[i*3+2]);if(w.cal)w.mz=mz;w.tip=mz;for(let i=0;i<g.base;i++)if(g.p[i*3+2]>mz-.012){y+=g.p[i*3+1];m++}w.my=y/m;let gy=0,gn=0;for(let i=0;i<g.base;i++)if(g.pt[i]==2){gy+=g.p[i*3+1];gn++}w.mgy=gn?gy/gn:-.1;if(w.long){let y=9;for(let i=0;i<g.base;i++)if(g.pt[i]!=2&&Math.abs(g.p[i*3+2]-w.fz)<.03&&Math.abs(g.p[i*3])>.006)y=Math.min(y,g.p[i*3+1]);w.fy=y>8?-.02:Math.max(y,w.my-.075)}let z=0;for(let i=0;i<g.base;i++)z=Math.min(z,g.p[i*3+2]);w.st=-z}}
 if(real&&w.slot==1){const my=w.my;if(a.ext){g.box(0,g.at(-.03,0,.03)-.02,-.035,.02,.06,.034,GR);while(g.pt.length<g.p.length/3)g.pt.push(2)}if(a.light)g.box(0,my-.036,.095,.022,.024,.06,[.1,.1,.11]).box(0,my-.036,.127,.017,.017,.006,[1.6,1.55,1.3]);if(a.dot)g.box(.019,my-.012,.06,.011,.015,.04,[.5,.06,.05])}
 if(w.long){const F=w.fz,lo=real?g.at(F+.08,0):-.02,hi=real?g.at(.06,1):.07;if(a.light)g.box(real?.034:.04,(real?w.my:.01),F+.06,.026,.026,.1,[.11,.11,.12]).box(real?.034:.04,(real?w.my:.01),F+.112,.021,.021,.006,[1.6,1.55,1.3]);if(a.dot)g.box(0,hi+.012,.05,.026,.03,.055,[.1,.1,.1]).box(0,hi+.014,.079,.015,.015,.004,[2,.1,.1]);if(a.grip)g.box(0,lo-.045,F+.09,.024,.095,.026,K);if(a.gl)g.box(0,lo-.022,F+.07,.046,.046,.24,GR).box(0,lo-.06,F-.05,.016,.05,.018,K);if(a.ext&&real)while(g.pt.length<g.p.length/3)g.pt.push(0);if(a.ext&&real)g.box(0,g.at(k=='r870'?.4:.1,0,.05)-.02,k=='r870'?.42:.115,k=='r870'?.02:.022,.05,k=='r870'?.2:.05,GR)}
 if(a.sup&&w.cal)g.box(0,w.my??(w.slot==1?.02:.018),w.mz+.075,.034,.034,.16,K).box(0,w.my??.02,w.mz+.156,.026,.026,.004,[.03,.03,.03]);
 return GUNC[key]=g.done()}
// ---- rig
const v3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),DN=v3(0,-1,0),_a=v3(),_b=v3(),_c=v3(),_d=v3(),_e=v3(),_q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_m=new THREE.Matrix4(),UP=v3(0,1,0);
const lerp=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,damp=(a,b,k,dt)=>b+(a-b)*Math.exp(-k*dt),wrap=a=>{while(a>Math.PI)a-=6.28319;while(a<-Math.PI)a+=6.28319;return a};
const _v1=v3(),_v2=v3(),_v3=v3(),_v4=v3(),_v5=v3(),_v6=v3(),_v7=v3(),_v8=v3();
