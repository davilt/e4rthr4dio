// All textures are painted here at PS2-like sizes. No image files.
const TEX={};
function cv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d',{willReadFrequently:true}),w,h);return c}
function mkTex(c,rep=true){const t=new THREE.CanvasTexture(c);if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=2;return t}
const R=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
function grain(g,w,h,amt,al){const d=g.getImageData(0,0,w,h),p=d.data;for(let i=0;i<p.length;i+=4){const n=(Math.random()-.5)*amt;p[i]+=n;p[i+1]+=n;p[i+2]+=n;if(al!==undefined)p[i+3]=al}g.putImageData(d,0,0)}
function blot(g,x,y,r,c){for(const ox of[-256,0,256]){const q=g.createRadialGradient(x+ox,y,0,x+ox,y,r);q.addColorStop(0,c);q.addColorStop(1,'transparent');g.fillStyle=q;g.fillRect(x+ox-r,y-r,2*r,2*r)}}
function grime(g,n=26,dark='rgba(20,14,6,.35)'){for(let i=0;i<n;i++)blot(g,R(256),R(256),R(12,55),dark);
  for(let i=0;i<n;i++){const x=R(256),y=R(150),l=R(30,130),q=g.createLinearGradient(0,y,0,y+l);q.addColorStop(0,'rgba(18,12,5,.5)');q.addColorStop(1,'transparent');g.fillStyle=q;g.fillRect(x,y,R(1,5),l)}}
function base(name,f,wrap){TEX[name]=mkTex(cv(256,256,(g,w,h)=>f(g,w,h)),wrap)}
function wallBottom(g){const q=g.createLinearGradient(0,170,0,256);q.addColorStop(0,'transparent');q.addColorStop(1,'rgba(8,6,3,.8)');g.fillStyle=q;g.fillRect(0,170,256,86);const t=g.createLinearGradient(0,0,0,50);t.addColorStop(0,'rgba(8,6,3,.7)');t.addColorStop(1,'transparent');g.fillStyle=t;g.fillRect(0,0,256,50)}
function peel(g,n,c){for(let i=0;i<n;i++){g.fillStyle=c;let x=R(256),y=R(20,240);g.beginPath();for(let a=0;a<9;a++)g.lineTo(x+Math.cos(a*.7)*R(3,20),y+Math.sin(a*.7)*R(3,16));g.fill()}}
function cracks(g,n){g.strokeStyle='rgba(10,8,5,.7)';for(let i=0;i<n;i++){let x=R(256),y=R(256);g.lineWidth=R(.6,1.6);g.beginPath();g.moveTo(x,y);for(let k=0;k<9;k++)g.lineTo(x+=R(-16,16),y+=R(3,18));g.stroke()}}
function makeTextures(){
 base('conc',g=>{g.fillStyle='#837c6a';g.fillRect(0,0,256,256);grime(g,34);peel(g,9,'rgba(170,160,135,.35)');peel(g,6,'rgba(50,42,30,.5)');cracks(g,5);wallBottom(g);grain(g,256,256,34)});
 base('paint',g=>{g.fillStyle='#a39a7c';g.fillRect(0,0,256,256);g.fillStyle='#3c6f63';g.fillRect(0,138,256,118);g.fillStyle='#23443d';g.fillRect(0,135,256,4);peel(g,20,'rgba(120,112,95,.9)');peel(g,14,'rgba(74,64,48,.8)');grime(g,30);cracks(g,4);wallBottom(g);grain(g,256,256,30)});
 base('tile',g=>{g.fillStyle='#b9bba6';g.fillRect(0,0,256,256);for(let y=0;y<16;y++)for(let x=0;x<16;x++){const s=R(-18,12)|0;g.fillStyle=Math.random()<.04?'#3c382e':`rgb(${178+s},${182+s},${160+s})`;g.fillRect(x*16+1,y*16+1,14,14);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x*16+2,y*16+2,12,2)}grime(g,34,'rgba(60,40,10,.4)');wallBottom(g);grain(g,256,256,20)});
 base('paper',g=>{g.fillStyle='#8a7350';g.fillRect(0,0,256,256);for(let y=0;y<8;y++)for(let x=0;x<8;x++){g.strokeStyle='rgba(110,40,28,.55)';g.lineWidth=2;g.beginPath();g.arc(x*32+16+(y%2)*16,y*32+16,9,0,7);g.moveTo(x*32+8+(y%2)*16,y*32+16);g.lineTo(x*32+24+(y%2)*16,y*32+16);g.stroke()}peel(g,16,'rgba(130,122,100,.95)');grime(g,36);wallBottom(g);grain(g,256,256,26)});
 base('brick',g=>{g.fillStyle='#3a332a';g.fillRect(0,0,256,256);for(let y=0;y<16;y++)for(let x=-1;x<8;x++){const s=R(-22,16)|0;g.fillStyle=`rgb(${112+s},${66+s},${48+s})`;g.fillRect(x*32+(y%2)*16+1,y*16+1,30,14)}peel(g,12,'rgba(120,112,95,.8)');grime(g,30);wallBottom(g);grain(g,256,256,30)});
 base('corr',g=>{for(let x=0;x<256;x++){const s=Math.sin(x/256*Math.PI*2*16)*.5+.5,v=62+s*74;g.fillStyle=`rgb(${v|0},${v*.94|0},${v*.82|0})`;g.fillRect(x,0,1,256)}for(let i=0;i<34;i++)blot(g,R(256),R(256),R(8,46),`rgba(${R(90,130)|0},${R(45,60)|0},20,.6)`);g.fillStyle='rgba(0,0,0,.5)';g.fillRect(0,126,256,3);grime(g,18);wallBottom(g);grain(g,256,256,24)});
 base('shut',g=>{for(let y=0;y<256;y++){const s=(y%14)/14,v=70+Math.sin(s*Math.PI)*70;g.fillStyle=`rgb(${v*.86|0},${v|0},${v*.88|0})`;g.fillRect(0,y,256,1)}for(let i=0;i<26;i++)blot(g,R(256),R(256),R(8,40),'rgba(98,52,20,.55)');grime(g,22);wallBottom(g);grain(g,256,256,22)});
 base('ceil',g=>{g.fillStyle='#55503f';g.fillRect(0,0,256,256);grime(g,60,'rgba(12,9,4,.5)');peel(g,12,'rgba(120,112,92,.4)');cracks(g,7);grain(g,256,256,34)});
 // floors: alpha channel holds wetness (255 dry .. 128 wet)
 const wet=(g)=>{const d=g.getImageData(0,0,256,256),p=d.data,B=[];for(let i=0;i<11;i++)B.push([R(256),R(256),R(18,62)]);for(let y=0;y<256;y++)for(let x=0;x<256;x++){let m=0;for(const b of B){let dx=Math.abs(x-b[0]),dy=Math.abs(y-b[1]);dx=Math.min(dx,256-dx);dy=Math.min(dy,256-dy);m=Math.max(m,1-Math.hypot(dx,dy*1.4)/b[2])}m=Math.min(1,Math.max(0,m*2.4));const i=(y*256+x)*4,k=1-m*.45;p[i]*=k;p[i+1]*=k;p[i+2]*=k;p[i+3]=255-m*127}g.putImageData(d,0,0)};
 base('floorC',g=>{g.fillStyle='#6a6353';g.fillRect(0,0,256,256);grime(g,50,'rgba(10,8,4,.4)');cracks(g,9);g.fillStyle='rgba(0,0,0,.4)';g.fillRect(0,0,256,2);g.fillRect(0,0,2,256);peel(g,20,'rgba(150,140,115,.18)');grain(g,256,256,40);wet(g)});
 base('floorT',g=>{for(let y=0;y<8;y++)for(let x=0;x<8;x++){const s=R(-14,10)|0,o=(x+y)%2;g.fillStyle=o?`rgb(${120+s},${108+s},${84+s})`:`rgb(${74+s},${46+s},${36+s})`;g.fillRect(x*32,y*32,32,32);g.strokeStyle='rgba(0,0,0,.5)';g.strokeRect(x*32,y*32,32,32)}grime(g,50,'rgba(10,8,4,.42)');grain(g,256,256,26);wet(g)});
 base('wood',g=>{g.fillStyle='#6d4a2a';g.fillRect(0,0,256,256);for(let x=0;x<256;x++){g.fillStyle=`rgba(${R()<.5?'20,10,2':'150,110,70'},${R(.22)})`;g.fillRect(x,0,1,256)}for(let i=0;i<4;i++){g.fillStyle='rgba(10,5,0,.8)';g.fillRect(i*64,0,2,256)}grime(g,18);grain(g,256,256,22)});
 base('metal',g=>{g.fillStyle='#6d6f68';g.fillRect(0,0,256,256);for(let i=0;i<22;i++)blot(g,R(256),R(256),R(8,40),'rgba(105,56,24,.6)');grime(g,18);cracks(g,2);grain(g,256,256,22)});
 base('plain',g=>{g.fillStyle='#dcdcd6';g.fillRect(0,0,256,256);grime(g,24,'rgba(30,22,10,.3)');grain(g,256,256,30)});
 // 8x8 atlas of 128px stickers: posters, notices, screens, hardware
 TEX.post=mkTex(cv(1024,1024,g=>{const cell=(i,f)=>{g.save();g.translate((i%8)*128,(i>>3)*128);g.beginPath();g.rect(0,0,128,128);g.clip();f();g.restore()};
  const han=(s,x,y,z,c,ft='serif')=>{g.fillStyle=c;g.font=`900 ${z}px "Noto Serif CJK TC","Songti TC","PMingLiU","Noto Sans CJK TC",${ft}`;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y)};
  const paper=(c)=>{g.fillStyle=c;g.beginPath();g.moveTo(6,5);for(let i=1;i<9;i++)g.lineTo(6+i*13+R(-2,2),4+R(4));g.lineTo(122,120);for(let i=8;i>0;i--)g.lineTo(6+i*13,122-R(9));g.lineTo(6,118);g.fill()};
  const age=()=>{g.globalCompositeOperation='source-atop';for(let i=0;i<14;i++){g.fillStyle=`rgba(40,26,8,${R(.3)})`;g.beginPath();g.arc(R(128),R(128),R(6,30),0,7);g.fill()}g.globalCompositeOperation='source-over'};
  [['#a32018','福'],['#a32018','出入平安'],['#c9b98c','招租'],['#c9b98c','牙醫'],['#b9a23a','危險'],['#7a8f8a','按摩'],['#c9b98c','搬屋'],['#9c2a1c','財']].forEach(([c,t],i)=>cell(i,()=>{paper(c);const dk=c[1]=='a'||c[1]=='9';if(t.length==1)han(t,64,64,78,dk?'#e2b84a':'#2a1a10');else if(t.length==2){han(t[0],64,38,48,dk?'#e2b84a':'#7a1a12');han(t[1],64,88,48,dk?'#e2b84a':'#7a1a12')}else [...t].forEach((k,j)=>han(k,36+(j>>1)*54,38+(j%2)*50,42,'#e2b84a'));age()}));
  ['RENT DUE','NO EXIT','LANDLORD SEES','7-19','PAY OR GO DOWN','KEEP SHUT','DANGER','LIFT DEAD'].forEach((t,i)=>cell(8+i,()=>{const wd=t.split(' '),L=[];wd.forEach(w=>L.push(w));L.forEach((w,j)=>{const h=Math.min(30,118/(w.length*.5+.7));drawTape(g,w,4+R(4),64-L.length*17+j*34,h,i%3==1?'red':'black')})}));
  cell(16,()=>{g.fillStyle='#0b1420';g.fillRect(0,0,128,128);for(let y=0;y<128;y+=2)for(let x=0;x<128;x+=3){const v=R(60,235)|0;g.fillStyle=`rgb(${v*.8|0},${v*.92|0},${v})`;g.fillRect(x,y,3,2)}});
  cell(17,()=>{g.fillStyle='#120820';g.fillRect(0,0,128,128);g.fillStyle='#d43d7a';for(let i=0;i<9;i++)g.fillRect(R(10,110),R(20,90),14,8);g.fillStyle='#4fd8e0';g.fillRect(50,100,28,9);drawTape(g,'INSERT COIN',4,52,19,'black',true)});
  cell(18,()=>{const q=g.createLinearGradient(0,0,0,128);q.addColorStop(0,'#c8fbff');q.addColorStop(1,'#5cc4d0');g.fillStyle=q;g.fillRect(0,0,128,128);for(let r=0;r<4;r++){g.fillStyle='#174a52';g.fillRect(0,r*32+28,128,4);for(let k=0;k<10;k++){g.fillStyle=['#c2312a','#e0a52e','#2d7a3f','#e8e6dc','#2a4fa0'][R(5)|0];g.fillRect(k*12.6+3,r*32+8,8,20)}}});
  cell(19,()=>{g.fillStyle='#4d5048';g.fillRect(4,4,120,120);g.fillStyle='#33352f';g.fillRect(14,14,100,100);for(let i=0;i<4;i++){g.fillStyle='#c9c4ad';g.fillRect(24+i*22,28,14,34);g.fillStyle='#111';g.fillRect(28+i*22,34,6,12)}g.fillStyle='#b9a23a';g.fillRect(24,74,80,32);han('電',42,90,26,'#201505');drawTape(g,'FUSE',62,80,18,'red')});
  cell(20,()=>{g.fillStyle='#2b2a26';g.fillRect(6,20,116,88);for(let i=0;i<9;i++){g.fillStyle='#0a0a09';g.fillRect(14,28+i*9,100,5)}});
  cell(21,()=>{g.strokeStyle='#8e1a14';g.lineWidth=9;g.lineCap='round';g.beginPath();g.moveTo(62,14);g.lineTo(66,100);g.moveTo(30,66);g.lineTo(66,102);g.lineTo(98,62);g.stroke();for(let i=0;i<7;i++){g.fillStyle='#8e1a14';g.fillRect(R(36,92),84,2,R(8,38))}});
  cell(22,()=>{han('不准吐痰',64,46,30,'#8e1a14');han('龍城',64,92,46,'#8e1a14')});
  cell(23,()=>{g.fillStyle='#5a0d08';g.fillRect(10,4,108,120);g.fillStyle='#d8a531';g.fillRect(18,12,92,6);han('神',64,66,66,'#ffcf5a');g.fillStyle='#ff5a2a';g.fillRect(28,108,8,10);g.fillRect(92,108,8,10)});
  cell(24,()=>{g.fillStyle='#14150f';g.fillRect(0,0,128,128);for(let y=0;y<3;y++)for(let x=0;x<4;x++){const v=R(.6,1);const c=R()<.25?[230,190,90]:R()<.25?[200,140,90]:[176,206,226];const q=g.createLinearGradient(0,y*42,0,y*42+40);q.addColorStop(0,`rgb(${c.map(k=>k*v|0)})`);q.addColorStop(1,`rgb(${c.map(k=>k*v*.66|0)})`);g.fillStyle=q;g.fillRect(x*32+2,y*42+3,28,38);for(let k=0;k<6;k++){g.fillStyle='rgba(60,80,95,.2)';g.fillRect(x*32+2+k*5,y*42+3,2,38)}}});
  cell(25,()=>{g.fillStyle='#39403a';g.fillRect(0,0,128,128);g.fillStyle='#b9b49a';g.fillRect(8,8,112,60);drawTape(g,'9MM',20,20,34,'black');g.fillStyle='#20231f';g.fillRect(8,76,112,44)});
  cell(26,()=>{g.fillStyle='#d9d6c8';g.fillRect(0,0,128,128);g.fillStyle='#a32018';g.fillRect(50,14,28,60);g.fillRect(34,30,60,28);drawTape(g,'PILLS',18,86,30,'black')});
  cell(27,()=>{g.fillStyle='rgba(12,10,8,.95)';g.beginPath();g.arc(64,64,16,0,7);g.fill();for(let i=0;i<12;i++){g.fillStyle='rgba(60,52,42,.8)';g.fillRect(64+Math.cos(i)*R(14,40),64+Math.sin(i)*R(14,40),R(3,9),R(3,9))}});
  for(let k=0;k<3;k++)cell(28+k,()=>{g.fillStyle='#4a0806';g.beginPath();g.arc(64,64,R(20,32),0,7);g.fill();for(let i=0;i<34;i++){const a=R(7),r=R(16,58);g.beginPath();g.arc(64+Math.cos(a)*r,64+Math.sin(a)*r,R(1.5,k?8:11)*(1-r/90),0,7);g.fill()}});
 }),false);
 // 2x8 atlas of 512x128 shop signs
 TEX.sign=mkTex(cv(1024,1024,g=>{const S=[['牙科醫生','#d9d3bd','#a32018'],['燒臘飯店','#a81a12','#f0d23c'],['麻雀耍樂','#0f3d30','#e8d9a0'],['九龍藥房','#d9d3bd','#1c3f7a'],['魚蛋食品','#d8a521','#7a120c'],['五金電器','#d9d3bd','#1a1a18'],['冰室','#153f66','#f2ead0'],['理髮中心','#a81a12','#f2ead0'],['押','#7a120c','#f0d23c'],['中醫跌打','#d9d3bd','#a32018'],['樓梯','#a81a12','#fff'],['電子遊戲','#26103a','#ff6fa8']];
  S.forEach(([t,b,c],i)=>{const x=(i%2)*512,y=(i>>1)*128;g.fillStyle=b;g.fillRect(x,y,512,128);g.strokeStyle=c;g.lineWidth=4;g.strokeRect(x+8,y+8,496,112);g.fillStyle=c;g.font='900 84px "Noto Serif CJK TC","Songti TC","PMingLiU","Noto Sans CJK TC",serif';g.textAlign='center';g.textBaseline='middle';[...t].forEach((k,j)=>g.fillText(k,x+256+(j-(t.length-1)/2)*108,y+66));for(let k=0;k<16;k++){const X=x+R(512),q=g.createLinearGradient(0,y,0,y+128);q.addColorStop(0,'rgba(70,34,10,.55)');q.addColorStop(1,'transparent');g.fillStyle=q;g.fillRect(X,y,R(2,9),R(40,128))}});
  // dymo floor plates, two per row, rows 6-7
  ['FLOOR 7','FLOOR 6','FLOOR 5','FLOOR 4','FLOOR 3','FLOOR 2','FLOOR 1','GROUND'].forEach((t,i)=>{const x=(i%4)*256,y=768+(i>>2)*128;g.fillStyle='#8b8676';g.fillRect(x,y,256,128);drawTape(g,t,8,y%1+0,1,'black');drawTape(g,t,x+(256-tapeWidth(t,56))/2,y+36,56,i==7?'red':'black')});
 }),false);
 TEX.dot=mkTex(cv(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.25,'rgba(255,255,255,.45)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64)}),false);
}
// character skins: 256 atlas. face 0,0,128 | torso 128,0,128 | arm 0,128 64x128 | leg 64,128 64x128 | boot 128,128,64 | white 192,128,64
function skinTex(o){return mkTex(cv(256,256,g=>{
 const f=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},sk=o.skin||'#a8795a';
 f(sk,0,0,128,128);f(o.hair,0,0,128,34);f(o.hair,0,0,34,96);f(o.hair,94,0,34,96);// hair wraps the back
 f('rgba(0,0,0,.28)',0,104,128,24);f('rgba(60,25,10,.25)',36,58,56,6);
 f('#15100c',47,52,12,3);f('#15100c',69,52,12,3);f('#e4ddcf',48,57,10,5);f('#e4ddcf',70,57,10,5);f('#120c08',52,57,4,5);f('#120c08',73,57,4,5);
 f('rgba(70,30,14,.45)',61,58,6,20);f('rgba(70,30,14,.6)',58,76,12,4);f('#5e2c22',53,87,22,4);f('rgba(40,20,10,.35)',42,90,44,14);
 if(o.mask=='tiger'){f('#d8d0b8',34,36,60,72);f('#120c08',45,54,14,9);f('#120c08',69,54,14,9);f('#b5641c',38,38,52,8);g.strokeStyle='#1b120a';g.lineWidth=4;g.beginPath();for(const s of[-1,1])for(let k=0;k<4;k++){g.moveTo(64+s*30,46+k*14);g.lineTo(64+s*(17-k*2),50+k*13)}g.moveTo(64,38);g.lineTo(64,50);g.stroke();f('#7a1a12',52,84,24,10);f('#eee5cc',55,84,4,7);f('#eee5cc',69,84,4,7);f('rgba(110,14,8,.7)',78,74,9,32)}
 if(o.mask=='hood'){f('#7d1711',0,0,128,128);for(let i=0;i<20;i++)f(`rgba(20,0,0,${R(.35)})`,R(128),0,R(2,8),128);f('#0a0504',44,54,15,10);f('#0a0504',69,54,15,10);f('#0a0504',52,86,24,4);g.strokeStyle='#d8a531';g.lineWidth=3;g.beginPath();g.moveTo(64,20);g.lineTo(64,44);g.moveTo(52,30);g.lineTo(76,30);g.stroke()}
 if(o.mask=='surg'){f('#93b8ac',34,70,60,38);f('rgba(20,50,45,.4)',34,78,60,3);f('rgba(20,50,45,.4)',34,90,60,3);f('#20302e',38,48,52,16);f('#8fe0d2',42,51,18,10);f('#8fe0d2',68,51,18,10);f('rgba(120,10,6,.75)',66,82,20,14)}
 if(o.mask=='bala'){f('#17181a',0,0,128,128);f(sk,42,50,44,13);f('#0b0806',48,54,10,5);f('#0b0806',70,54,10,5);f('#c9c3ae',52,84,3,12);f('#c9c3ae',60,84,3,12);f('#c9c3ae',68,84,3,12);f('#c9c3ae',76,84,3,12)}
 if(o.mask=='boss'){f('#c39a35',32,34,64,76);f('#0c0703',44,54,15,8);f('#0c0703',69,54,15,8);f('#6e4c10',60,56,8,24);f('#6e4c10',46,84,36,5);g.strokeStyle='#7a120c';g.lineWidth=4;g.beginPath();g.arc(64,42,7,0,7);g.stroke()}
 // torso
 f(o.top,128,0,128,128);for(let i=0;i<26;i++)f(`rgba(0,0,0,${R(.2)})`,128+R(128),R(128),R(3,16),R(10,50));
 if(o.style=='tank'){f(sk,128,0,128,20);f(sk,148,20,20,22);f(sk,216,20,20,22);f(o.top,176,12,8,14);f(o.top,200,12,8,14)}
 if(o.style=='open'){f('#b8b2a0',180,0,24,128);f('rgba(0,0,0,.4)',178,0,3,128);f('rgba(0,0,0,.4)',203,0,3,128)}
 if(o.style=='apron'){f('#cfd3c4',164,22,56,106);for(let i=0;i<9;i++)f('rgba(110,12,8,.7)',168+R(44),40+R(70),R(3,14),R(4,22))}
 if(o.style=='vest'){f('#26282a',146,16,92,92);for(let k=0;k<4;k++)f('#3a3d3f',156+k*19,62,15,30);f('#0d0e0f',146,54,92,3)}
 if(o.style=='tat'){f(sk,128,0,128,128);g.strokeStyle='rgba(18,34,40,.85)';g.lineWidth=4;g.beginPath();for(let k=0;k<8;k++){g.arc(150+k*13,30+(k%3)*28,11,k,k+4)}g.stroke()}
 if(o.style=='suit'){f('#ded8c6',182,0,20,60);f('#7a120c',189,0,6,58);f('rgba(0,0,0,.5)',190,60,3,68)}
 f(o.pants,128,112,128,16);f('#1a1410',128,109,128,6);f('#9a8a50',188,109,8,6);
 f(o.sleeve||sk,0,128,64,128);if(o.style!='tank'&&o.style!='tat')f('rgba(0,0,0,.25)',0,178,64,4);if(o.sleeve2)f(o.sleeve2,0,180,64,76);if(o.style=='tat'){g.strokeStyle='rgba(18,34,40,.8)';g.lineWidth=3;for(let k=0;k<7;k++){g.beginPath();g.arc(R(64),134+k*16,9,k,k+4);g.stroke()}}
 f(o.pants,64,128,64,128);for(let i=0;i<14;i++)f(`rgba(0,0,0,${R(.25)})`,64+R(64),128+R(128),R(3,12),R(8,40));
 f(o.boot||'#1d1814',128,128,64,64);f(sk,128,192,64,64);f('#ffffff',192,128,64,128);
 grain(g,256,256,22)}),false)}
const SKINS={player:{hair:'#17110d',top:'#6a7276',style:'tank',pants:'#33404a',boot:'#2a211a',skin:'#b08361'},
 tiger:[{mask:'tiger',hair:'#1a1310',top:'#4a3a24',style:'tat',pants:'#2f2c26'},{mask:'tiger',hair:'#120d0b',top:'#6d3214',style:'open',sleeve:'#6d3214',sleeve2:'#a8795a',pants:'#2a3140'}],
 hood:[{mask:'hood',hair:'#7d1711',top:'#d0c8b0',style:'apron',pants:'#2b2622',sleeve:'#5d5a4c'},{mask:'hood',hair:'#7d1711',top:'#2c2a28',style:'tank',pants:'#4a4234'}],
 surg:[{mask:'surg',hair:'#1a1a18',top:'#4d7a70',style:'apron',pants:'#4d7a70',sleeve:'#4d7a70'},{mask:'surg',hair:'#2a211a',top:'#c9ccbd',style:'open',sleeve:'#c9ccbd',pants:'#26282a'}],
 bala:[{mask:'bala',hair:'#17181a',top:'#2f3330',style:'vest',sleeve:'#2f3330',pants:'#23261f'},{mask:'bala',hair:'#17181a',top:'#3b2f26',style:'vest',sleeve:'#3b2f26',pants:'#1f2022'}],
 boss:[{mask:'boss',hair:'#cfcabc',top:'#5a1210',style:'suit',sleeve:'#5a1210',pants:'#1a1414',boot:'#0d0a08'}]};
