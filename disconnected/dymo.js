// DYMO 1570 embossed tape lettering, drawn as single-stroke glyphs (4 wide x 6 high)
const GLYPH={A:'M0 6L1.65 0H2.35L4 6M.75 4.1H3.25',B:'M0 0H2.5Q3.8 0 3.8 1.45Q3.8 2.9 2.5 2.9H0M2.5 2.9Q4 2.9 4 4.45Q4 6 2.5 6H0V0',C:'M4 1.5Q4 0 2.5 0H1.5Q0 0 0 1.5V4.5Q0 6 1.5 6H2.5Q4 6 4 4.5',D:'M0 0H2.5Q4 0 4 1.5V4.5Q4 6 2.5 6H0Z',E:'M3.7 0H0V6H3.7M0 3H3.2',F:'M3.7 0H0V6M0 3H3.2',G:'M4 1.5Q4 0 2.5 0H1.5Q0 0 0 1.5V4.5Q0 6 1.5 6H2.5Q4 6 4 4.5V3.3H2.4',H:'M0 0V6M4 0V6M0 3H4',I:'M2 0V6',J:'M3.4 0V4.3A1.6 1.7 0 0 1 .2 4.3',K:'M0 0V6M3.8 0L0 3.8M1.3 2.6L4 6',L:'M0 0V6H3.5',M:'M0 6V0L2 3.9 4 0V6',N:'M0 6V0L4 6V0',O:'M0 1.5Q0 0 1.5 0H2.5Q4 0 4 1.5V4.5Q4 6 2.5 6H1.5Q0 6 0 4.5Z',P:'M0 6V0H2.5Q4 0 4 1.65Q4 3.3 2.5 3.3H0',Q:'M0 1.5Q0 0 1.5 0H2.5Q4 0 4 1.5V4.5Q4 6 2.5 6H1.5Q0 6 0 4.5ZM2.5 4.5L4.1 6.2',R:'M0 6V0H2.5Q4 0 4 1.6Q4 3.2 2.5 3.2H0M2.6 3.2Q3.9 3.4 3.9 6',S:'M3.9 1.3Q3.8 0 2.4 0H1.6Q.1 0 .1 1.45Q.1 2.9 1.6 2.9H2.4Q3.95 2.9 3.95 4.45Q3.95 6 2.4 6H1.6Q.1 6 0 4.7',T:'M0 0H4M2 0V6',U:'M0 0V4.5Q0 6 1.5 6H2.5Q4 6 4 4.5V0',V:'M0 0L2 6 4 0',W:'M0 0L1 6 2 1.8 3 6 4 0',X:'M0 0L4 6M4 0L0 6',Y:'M0 0L2 3 4 0M2 3V6',Z:'M0 0H4L0 6H4',
0:'M.2 1.6Q.2 0 1.6 0H2.4Q3.8 0 3.8 1.6V4.4Q3.8 6 2.4 6H1.6Q.2 6 .2 4.4Z',1:'M.9 1.1L2.2 0V6',2:'M.2 1.6A1.8 1.7 0 0 1 3.7 1.7C3.7 3.2 .6 4.4 .1 6H3.9',3:'M.3 .9A1.7 1.5 0 1 1 1.8 2.9A1.8 1.55 0 1 1 .1 5',4:'M3 6V0L0 4.2H4',5:'M3.5 0H.7L.4 2.7A1.9 1.8 0 1 1 .1 5',6:'M3.2 .3C1 1 .1 2.6 .1 4.1A1.9 1.9 0 1 0 .3 3.4',7:'M0 0H4L1.4 6',8:'M2 2.8A1.4 1.4 0 1 1 2.01 2.8A1.75 1.6 0 1 1 1.99 2.8',9:'M.8 5.7C3 5 3.9 3.4 3.9 1.9A1.9 1.9 0 1 0 3.7 2.6',
'.':'M2 5.8V6',',':'M2.1 5.6L1.6 6.8','!':'M2 0V4M2 5.8V6','?':'M.3 1.4A1.7 1.6 0 1 1 2.6 3Q2 3.3 2 4.2M2 5.8V6','-':'M.8 3H3.2','/':'M.4 6.4L3.6 -.4',':':'M2 1.8V2M2 4.6V4.8',"'":'M2 0V1.4','+':'M.5 3H3.5M2 1.5V4.5','%':'M3.8 0L.2 6M.7 .9V1M3.3 5V5.1','(':'M2.8 -.3Q.8 3 2.8 6.3',')':'M1.2 -.3Q3.2 3 1.2 6.3','#':'M1.2 0L.8 6M3.2 0L2.8 6M0 2H4M0 4H4','*':'M2 1V5M.4 2L3.6 4M3.6 2L.4 4','>':'M.8 1L3.4 3 .8 5','<':'M3.2 1L.6 3 3.2 5','\u2193':'M2 0V6M.3 4.2L2 6 3.7 4.2'};
const TAPE={black:['#08080a','#050506'],red:['#a81d16','#7e0f0c'],blue:['#17458f','#0d2d66'],green:['#1d6b3a','#0f4524'],yellow:['#c79a12','#98720a']};
const P2={};
// measured off the real thing (a 1570 on black 9 mm tape): capitals are .62 of the tape high, strokes .12, letters .667 apart.
// ends are cut square. the lever leaves the far edge very slightly toothed, nothing more
const PITCH=.667,GW_=.41,GH_=.5,hash=t=>{let s=7;for(const c of String(t))s=(s*31+c.charCodeAt(0))%99991;return s+3};
const rnd_=s=>{s=(s*48271+11)%2147483647;return()=>(s=(s*16807+7)%2147483647)/2147483647};
function strip(text,h,seed=hash(text)){const r=rnd_(seed);r();const lead=h*(.45+r()*r()*1.1),trail=h*(.45+r()*r()*1.2);return{lead,trail,w:Math.ceil(lead+trail+(text.length-1)*h*PITCH+h*GW_)}}
const tapeWidth=(t,h,seed)=>strip(t,h,seed).w;
function drawTape(g,text,x,y,h,color='black',bare,seed=hash(text)){
  const S=strip(text,h,seed),w=S.w,[a,b]=TAPE[color],r=rnd_(seed*7+13),n=(k=1)=>(r()-.5)*2*k,cx=i=>S.lead+i*h*PITCH+h*GW_/2;g.save();g.translate(x,y);
  if(!bare){
    const P=new Path2D(),sl=n(h*.008),sr=n(h*.012);P.moveTo(sl,0);P.lineTo(w-h*.02+sr,0);const m=9;for(let i=1;i<m;i++)P.lineTo(w-h*.02+sr*(1-2*i/m)-(i%2?h*(.002+r()*.006):0),h*i/m);P.lineTo(w-h*.02-sr,h);P.lineTo(-sl,h);P.closePath();
    g.fillStyle=a;g.fill(P);g.save();g.clip(P);
    const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(255,255,255,.07)');gr.addColorStop(.06,'rgba(255,255,255,.015)');gr.addColorStop(.9,'rgba(0,0,0,.05)');gr.addColorStop(1,'rgba(0,0,0,.5)');g.fillStyle=gr;g.fillRect(0,0,w,h);
    // the glossy face throws back soft upright bands
    for(let i=0;i<1+w/h*.22;i++){const X=r()*w,q=h*(.06+r()*.28),al=.04+r()*r()*.17,v=g.createLinearGradient(X-q,0,X+q,0);v.addColorStop(0,'rgba(255,255,255,0)');v.addColorStop(.5,`rgba(255,255,255,${al})`);v.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=v;g.fillRect(X-q,0,q*2,h)}
    // now and then the blank end was bent peeling the backing off: a fan of fine creases
    if(r()<.22&&S.lead>h*.6)for(let i=0;i<6;i++){g.strokeStyle=`rgba(225,230,230,${.05+r()*.13})`;g.lineWidth=Math.max(.5,h*.012);g.beginPath();g.moveTo(h*(.05+i*.05),h);g.lineTo(h*(.25+i*.1),0);g.stroke()}
    // pressing a letter strains the plastic above and below it: short pale ticks from the edge of the tape
    for(let i=0;i<text.length;i++){if(text[i]==' ')continue;for(const e of[0,1]){if(r()>.42)continue;const X=cx(i)+n(h*.07),l=h*(.11+r()*.05),t=g.createLinearGradient(0,e?h:0,0,e?h-l:l);t.addColorStop(0,`rgba(190,205,205,${.22+r()*.4})`);t.addColorStop(1,'rgba(190,205,205,.05)');g.fillStyle=t;const u=Math.max(.6,h*.016);g.beginPath();g.moveTo(X-u*.5,e?h:0);g.lineTo(X+u*.5,e?h:0);g.lineTo(X+u*1.3,e?h-l:l);g.lineTo(X-u*1.3,e?h-l:l);g.fill()}}
    for(let i=0;i<w/h*.5;i++){g.fillStyle=`rgba(255,255,255,${.06+r()*.16})`;const q=Math.max(.5,h*.014);g.fillRect(r()*w,r()*h,q,q)}
    g.strokeStyle='rgba(200,215,210,.16)';g.lineWidth=Math.max(.6,h*.018);g.stroke(P)}
  g.lineCap='round';g.lineJoin='round';const sx=h*GW_/4,sy=h*GH_/6;
  for(let i=0;i<text.length;i++){const p=GLYPH[text[i]];if(!p)continue;const path=P2[text[i]]||(P2[text[i]]=new Path2D(p)),k=.94+r()*.12;
    g.save();g.translate(S.lead+i*h*PITCH+n(h*.007),h*(.5-GH_/2)+n(h*.012));g.rotate(n(.008));g.scale(sx,sy);
    if(!bare){g.save();g.translate(.07,.16);g.strokeStyle='rgba(0,0,0,.7)';g.lineWidth=1.5;g.stroke(path);g.restore();
      // grey flank of the raised letter, then its white crown
      g.strokeStyle='rgba(150,148,146,.55)';g.lineWidth=1.34*k;g.stroke(path)}
    g.strokeStyle='#dedbd7';g.lineWidth=1.12*k;g.stroke(path);g.save();g.translate(-.05,-.07);g.strokeStyle='#fbfaf7';g.lineWidth=.78*k;g.stroke(path);g.restore();g.restore()}
  if(!bare)g.restore();g.restore();return w}
// DOM: set a canvas to show tape. each element keeps its own seed, so no two labels match
let _ts=17;function tape(el,text,h=26,color='black'){
  text=String(text).toUpperCase();const k=text+h+color;if(el._k===k)return el;el._k=k;el._s=el._s||(_ts=(_ts*7919+Math.floor(Math.random()*9973))%99991+5);
  const d=Math.min(2,window.devicePixelRatio||1),w=text?tapeWidth(text,h,el._s):0;
  el.width=w*d;el.height=h*d;el.style.width=w+'px';el.style.height=h+'px';el.style.rotate=((el._s%13)-6)*.05+'deg';el.setAttribute('role','img');el.setAttribute('aria-label',text);
  const g=el.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);if(text)drawTape(g,text,0,0,h,color,false,el._s);return el}
function mkTape(text,h,color,tag){const c=tape(document.createElement('canvas'),text,h,color);if(!tag)return c;const b=document.createElement(tag);b.append(c);b.setAttribute('aria-label',text);return b}
