// DYMO 1570 embossed tape lettering, drawn as single-stroke glyphs (4 wide x 6 high)
const GLYPH={A:'M0 6L2 0 4 6M.75 4H3.25',B:'M0 0H2.4A1.45 1.45 0 0 1 2.4 2.9H0M2.4 2.9A1.55 1.55 0 0 1 2.4 6H0V0',C:'M3.9 1.4A2 2 0 0 0 0 2V4A2 2 0 0 0 3.9 4.6',D:'M0 0H2A2 2 0 0 1 4 2V4A2 2 0 0 1 2 6H0Z',E:'M3.6 0H0V6H3.6M0 3H3',F:'M3.6 0H0V6M0 3H3',G:'M3.9 1.4A2 2 0 0 0 0 2V4A2 2 0 0 0 4 4V3.3H2.3',H:'M0 0V6M4 0V6M0 3H4',I:'M2 0V6',J:'M3.4 0V4.3A1.6 1.7 0 0 1 .2 4.3',K:'M0 0V6M3.8 0L0 3.8M1.3 2.6L4 6',L:'M0 0V6H3.6',M:'M0 6V0L2 3.6 4 0V6',N:'M0 6V0L4 6V0',O:'M0 2A2 2 0 0 1 4 2V4A2 2 0 0 1 0 4Z',P:'M0 6V0H2.3A1.6 1.6 0 0 1 2.3 3.2H0',Q:'M0 2A2 2 0 0 1 4 2V4A2 2 0 0 1 0 4ZM2.4 4.4L4 6.2',R:'M0 6V0H2.3A1.6 1.6 0 0 1 2.3 3.2H0M2 3.2L3.9 6',S:'M3.7 1.2A1.8 1.5 0 1 0 2 3A1.8 1.5 0 1 1 .2 4.7',T:'M0 0H4M2 0V6',U:'M0 0V4A2 2 0 0 0 4 4V0',V:'M0 0L2 6 4 0',W:'M0 0L1 6 2 1.8 3 6 4 0',X:'M0 0L4 6M4 0L0 6',Y:'M0 0L2 3 4 0M2 3V6',Z:'M0 0H4L0 6H4',
0:'M.3 2A1.7 2 0 0 1 3.7 2V4A1.7 2 0 0 1 .3 4Z',1:'M.9 1.1L2.2 0V6',2:'M.2 1.6A1.8 1.7 0 0 1 3.7 1.7C3.7 3.2 .6 4.4 .1 6H3.9',3:'M.3 .9A1.7 1.5 0 1 1 1.8 2.9A1.8 1.55 0 1 1 .1 5',4:'M3 6V0L0 4.2H4',5:'M3.5 0H.7L.4 2.7A1.9 1.8 0 1 1 .1 5',6:'M3.2 .3C1 1 .1 2.6 .1 4.1A1.9 1.9 0 1 0 .3 3.4',7:'M0 0H4L1.4 6',8:'M2 2.8A1.4 1.4 0 1 1 2.01 2.8A1.75 1.6 0 1 1 1.99 2.8',9:'M.8 5.7C3 5 3.9 3.4 3.9 1.9A1.9 1.9 0 1 0 3.7 2.6',
'.':'M2 5.8V6',',':'M2.1 5.6L1.6 6.8','!':'M2 0V4M2 5.8V6','?':'M.3 1.4A1.7 1.6 0 1 1 2.6 3Q2 3.3 2 4.2M2 5.8V6','-':'M.8 3H3.2','/':'M.4 6.4L3.6 -.4',':':'M2 1.8V2M2 4.6V4.8',"'":'M2 0V1.4','+':'M.5 3H3.5M2 1.5V4.5','%':'M3.8 0L.2 6M.7 .9V1M3.3 5V5.1','(':'M2.8 -.3Q.8 3 2.8 6.3',')':'M1.2 -.3Q3.2 3 1.2 6.3','#':'M1.2 0L.8 6M3.2 0L2.8 6M0 2H4M0 4H4','*':'M2 1V5M.4 2L3.6 4M3.6 2L.4 4','>':'M.8 1L3.4 3 .8 5','<':'M3.2 1L.6 3 3.2 5','\u2193':'M2 0V6M.3 4.2L2 6 3.7 4.2'};
const TAPE={black:['#17171a','#08080a'],red:['#a81d16','#7e0f0c'],blue:['#17458f','#0d2d66'],green:['#1d6b3a','#0f4524'],yellow:['#c79a12','#98720a']};
const P2={};
// every strip is its own strip: own length of blank tape at each end, own bad cuts, own wear
// scale follows a real 9 mm tape: letters a little under half the tape high, one wheel click apart
const PITCH=.6,hash=t=>{let s=7;for(const c of String(t))s=(s*31+c.charCodeAt(0))%99991;return s+3};
const rnd_=s=>{s=(s*48271+11)%2147483647;return()=>(s=(s*16807+7)%2147483647)/2147483647};
function strip(text,h,seed=hash(text)){const r=rnd_(seed);r();const lead=h*(.42+r()*r()*1.5),trail=h*(.42+r()*r()*1.7);return{lead,trail,w:Math.ceil(lead+trail+text.length*h*PITCH-h*(PITCH-.36))}}
const tapeWidth=(t,h,seed)=>strip(t,h,seed).w;
function drawTape(g,text,x,y,h,color='black',bare,seed=hash(text)){
  const S=strip(text,h,seed),w=S.w,[a,b]=TAPE[color],r=rnd_(seed*7+13),n=(k=1)=>(r()-.5)*2*k;g.save();g.translate(x,y);
  if(!bare){
    // two scissor or lever cuts, never square, sometimes with a second bite or a torn corner
    const cut=(d)=>{const sl=n(h*.13),k=r(),p=[];const st=k<.3?3:2;for(let i=0;i<=st;i++){const t=i/st;p.push([sl*(t-.5)*2+(i&&i<st?n(h*.09):0),t*h])}if(k>.72)p.splice(1,0,[p[0][0]+d*h*(.05+r()*.12),h*(.1+r()*.12)]);if(k>.45&&k<.6)p.splice(p.length-1,0,[p[p.length-1][0]+d*h*(.06+r()*.12),h*(.8+r()*.12)]);return p};
    const L=cut(1),R_=cut(-1),pad=h*.15,P=new Path2D();const wob=[n(h*.012),n(h*.012),n(h*.012),n(h*.012)];L.forEach(([u,v],i)=>i?P.lineTo(pad*.5+u,v):P.moveTo(pad*.5+u,v));P.quadraticCurveTo(w*.5,h+wob[0],w-pad*.5+R_[R_.length-1][0],h);for(let i=R_.length-2;i>=0;i--)P.lineTo(w-pad*.5+R_[i][0],R_[i][1]);P.quadraticCurveTo(w*.5,wob[1],pad*.5+L[0][0],0);P.closePath();
    const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,b);gr.addColorStop(.07,a);gr.addColorStop(.55,a);gr.addColorStop(1,b);g.fillStyle=gr;g.fill(P);g.save();g.clip(P);
    // vinyl sheen: a soft band where it catches light, dying out along the strip
    const gx=r()*w,sh=g.createRadialGradient(gx,h*.2,0,gx,h*.2,w*.45+h);sh.addColorStop(0,'rgba(255,255,255,.17)');sh.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=sh;for(let q=0;q<5;q++){g.globalAlpha=.3;g.fillRect(0,0,w,h*(.18+q*.09))}g.globalAlpha=1;
    g.fillStyle='rgba(255,255,255,.12)';g.fillRect(0,h*.035,w,Math.max(.7,h*.022));g.fillStyle='rgba(0,0,0,.45)';g.fillRect(0,h*.95,w,h*.05);
    // stress lines where it was bent: thin, white, not quite straight
    for(let i=0;i<1+w/h*.35;i++){const cx=r()*w,al=.07+r()*r()*.42;g.strokeStyle=`rgba(235,235,230,${al})`;g.lineWidth=Math.max(.5,h*(.008+r()*.018));g.beginPath();g.moveTo(cx+n(h*.05),r()<.7?0:h*r());g.quadraticCurveTo(cx+n(h*.09),h*.5,cx+n(h*.12),r()<.6?h:h*(.3+r()*.7));g.stroke()}
    // scuffs and grit
    for(let i=0;i<w/h*3.2;i++){g.fillStyle=r()<.6?`rgba(255,255,255,${r()*.13})`:`rgba(0,0,0,${r()*.35})`;const q=r()*h*.05+.4;g.fillRect(r()*w,r()*h,q*(1+r()*7),q*.6)}
    // cut ends go pale where the blade strained the plastic
    for(const[E,d]of[[L,1],[R_,-1]]){g.strokeStyle='rgba(225,225,220,.34)';g.lineWidth=h*.03;g.beginPath();E.forEach(([u,v],i)=>{const X=d>0?pad*.5+u:w-pad*.5+u;i?g.lineTo(X,v):g.moveTo(X,v)});g.stroke()}
  }
  g.lineCap='round';g.lineJoin='round';let px=S.lead;const sx=h*.0885,sy=h*.0775,drift=n(h*.018);
  for(let i=0;i<text.length;i++,px+=h*PITCH){const p=GLYPH[text[i]];if(!p)continue;const path=P2[text[i]]||(P2[text[i]]=new Path2D(p)),press=.55+r()*.45;
    g.save();g.translate(px+n(h*.014),h*.267+n(h*.022)+drift*(i/text.length-.5));g.rotate(n(.016));g.scale(sx,sy);
    if(!bare){// the wheel pushes the letter up: shadow below, strained halo round it, whiter at the ends of strokes
      g.save();g.translate(.1,.24);g.strokeStyle='rgba(0,0,0,.65)';g.lineWidth=1.5;g.stroke(path);g.restore();
      g.strokeStyle=`rgba(255,255,255,${.09+r()*.1})`;g.lineWidth=2.3;g.globalAlpha=.6;g.stroke(path);g.lineWidth=1.85;g.stroke(path);g.globalAlpha=1;g.strokeStyle=`rgba(255,255,255,${.17+r()*.16})`;g.lineWidth=1.45;g.stroke(path);
      if(r()<.3){g.fillStyle=`rgba(240,240,235,${.12+r()*.2})`;g.beginPath();g.ellipse(r()*4,r()*6,.5+r()*1.1,.3+r()*.5,r()*3,0,7);g.fill()}}
    g.strokeStyle=`rgba(232,233,227,${.72+press*.28})`;g.lineWidth=.62+press*.2;g.stroke(path);g.strokeStyle=`rgba(255,255,255,${press*.8})`;g.lineWidth=.26;g.stroke(path);
    if(!bare&&press<.61){g.save();g.globalCompositeOperation='source-atop';g.strokeStyle=a;g.globalAlpha=.4;g.lineWidth=.3;g.beginPath();const q=r()*6;g.moveTo(-.4,q);g.lineTo(4.4,q+n(1.4));g.stroke();g.restore()}
    g.restore()}
  if(!bare)g.restore();g.restore();return w}
// DOM: set a canvas to show tape. each element keeps its own seed, so no two labels match
let _ts=17;function tape(el,text,h=26,color='black'){
  text=String(text).toUpperCase();const k=text+h+color;if(el._k===k)return el;el._k=k;el._s=el._s||(_ts=(_ts*7919+Math.floor(Math.random()*9973))%99991+5);
  const d=Math.min(2,window.devicePixelRatio||1),w=text?tapeWidth(text,h,el._s):0;
  el.width=w*d;el.height=h*d;el.style.width=w+'px';el.style.height=h+'px';el.style.rotate=((el._s%19)-9)*.075+'deg';el.setAttribute('role','img');el.setAttribute('aria-label',text);
  const g=el.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);if(text)drawTape(g,text,0,0,h,color,false,el._s);return el}
function mkTape(text,h,color,tag){const c=tape(document.createElement('canvas'),text,h,color);if(!tag)return c;const b=document.createElement(tag);b.append(c);b.setAttribute('aria-label',text);return b}
