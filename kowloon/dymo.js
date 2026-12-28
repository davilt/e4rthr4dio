// DYMO 1570 embossed tape lettering, drawn as single-stroke glyphs (4 wide x 6 high)
const GLYPH={A:'M0 6L2 0 4 6M.75 4H3.25',B:'M0 0H2.4A1.45 1.45 0 0 1 2.4 2.9H0M2.4 2.9A1.55 1.55 0 0 1 2.4 6H0V0',C:'M3.9 1.4A2 2 0 0 0 0 2V4A2 2 0 0 0 3.9 4.6',D:'M0 0H2A2 2 0 0 1 4 2V4A2 2 0 0 1 2 6H0Z',E:'M3.6 0H0V6H3.6M0 3H3',F:'M3.6 0H0V6M0 3H3',G:'M3.9 1.4A2 2 0 0 0 0 2V4A2 2 0 0 0 4 4V3.3H2.3',H:'M0 0V6M4 0V6M0 3H4',I:'M2 0V6',J:'M3.4 0V4.3A1.6 1.7 0 0 1 .2 4.3',K:'M0 0V6M3.8 0L0 3.8M1.3 2.6L4 6',L:'M0 0V6H3.6',M:'M0 6V0L2 3.6 4 0V6',N:'M0 6V0L4 6V0',O:'M0 2A2 2 0 0 1 4 2V4A2 2 0 0 1 0 4Z',P:'M0 6V0H2.3A1.6 1.6 0 0 1 2.3 3.2H0',Q:'M0 2A2 2 0 0 1 4 2V4A2 2 0 0 1 0 4ZM2.4 4.4L4 6.2',R:'M0 6V0H2.3A1.6 1.6 0 0 1 2.3 3.2H0M2 3.2L3.9 6',S:'M3.7 1.2A1.8 1.5 0 1 0 2 3A1.8 1.5 0 1 1 .2 4.7',T:'M0 0H4M2 0V6',U:'M0 0V4A2 2 0 0 0 4 4V0',V:'M0 0L2 6 4 0',W:'M0 0L1 6 2 1.8 3 6 4 0',X:'M0 0L4 6M4 0L0 6',Y:'M0 0L2 3 4 0M2 3V6',Z:'M0 0H4L0 6H4',
0:'M.3 2A1.7 2 0 0 1 3.7 2V4A1.7 2 0 0 1 .3 4Z',1:'M.9 1.1L2.2 0V6',2:'M.2 1.6A1.8 1.7 0 0 1 3.7 1.7C3.7 3.2 .6 4.4 .1 6H3.9',3:'M.3 .9A1.7 1.5 0 1 1 1.8 2.9A1.8 1.55 0 1 1 .1 5',4:'M3 6V0L0 4.2H4',5:'M3.5 0H.7L.4 2.7A1.9 1.8 0 1 1 .1 5',6:'M3.2 .3C1 1 .1 2.6 .1 4.1A1.9 1.9 0 1 0 .3 3.4',7:'M0 0H4L1.4 6',8:'M2 2.8A1.4 1.4 0 1 1 2.01 2.8A1.75 1.6 0 1 1 1.99 2.8',9:'M.8 5.7C3 5 3.9 3.4 3.9 1.9A1.9 1.9 0 1 0 3.7 2.6',
'.':'M2 5.8V6',',':'M2.1 5.6L1.6 6.8','!':'M2 0V4M2 5.8V6','?':'M.3 1.4A1.7 1.6 0 1 1 2.6 3Q2 3.3 2 4.2M2 5.8V6','-':'M.8 3H3.2','/':'M.4 6.4L3.6 -.4',':':'M2 1.8V2M2 4.6V4.8',"'":'M2 0V1.4','+':'M.5 3H3.5M2 1.5V4.5','%':'M3.8 0L.2 6M.7 .9V1M3.3 5V5.1','(':'M2.8 -.3Q.8 3 2.8 6.3',')':'M1.2 -.3Q3.2 3 1.2 6.3','#':'M1.2 0L.8 6M3.2 0L2.8 6M0 2H4M0 4H4','*':'M2 1V5M.4 2L3.6 4M3.6 2L.4 4','>':'M.8 1L3.4 3 .8 5','<':'M3.2 1L.6 3 3.2 5','\u2193':'M2 0V6M.3 4.2L2 6 3.7 4.2'};
const TAPE={black:['#17171a','#08080a'],red:['#a81d16','#7e0f0c'],blue:['#17458f','#0d2d66'],green:['#1d6b3a','#0f4524'],yellow:['#c79a12','#98720a']};
const P2={};
// draws a strip of tape on ctx at x,y with height h; returns its width
function tapeWidth(t,h){return Math.ceil(t.length*h*.5+h*.7)}
function drawTape(g,text,x,y,h,color='black',bare){
  const w=tapeWidth(text,h),[a,b]=TAPE[color],s=h*.072;let seed=7;for(const c of text)seed=(seed*31+c.charCodeAt(0))%9973;
  const rnd=()=>(seed=(seed*16807+11)%2147483647)/2147483647;
  g.save();g.translate(x,y);
  if(!bare){
    g.beginPath();g.moveTo(rnd()*s,0);g.lineTo(w-rnd()*s,0);for(let i=1;i<=5;i++)g.lineTo(w-(i%2)*s*.5,h*i/5);g.lineTo(0,h);for(let i=4;i>0;i--)g.lineTo((i%2)*s*.5,h*i/5);g.closePath();
    const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,a);gr.addColorStop(.12,a);gr.addColorStop(1,b);g.fillStyle=gr;g.fill();g.clip();
    g.fillStyle='rgba(255,255,255,.13)';g.fillRect(0,h*.045,w,Math.max(1,h*.035));g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,h*.93,w,h*.07);
    for(let i=0;i<w/h*1.5;i++){g.fillStyle=`rgba(255,255,255,${rnd()*.05})`;g.fillRect(rnd()*w,0,rnd()*h*.5,h)}
  }
  g.lineCap='round';g.lineJoin='round';
  for(let i=0;i<text.length;i++){const p=GLYPH[text[i]];if(!p)continue;const path=P2[text[i]]||(P2[text[i]]=new Path2D(p));
    g.save();g.translate(h*.45+i*h*.5+(rnd()-.5)*h*.018,h*.27+(rnd()-.5)*h*.05);g.scale(s,s*1.04);
    if(!bare){g.save();g.translate(.12,.22);g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=1.6;g.stroke(path);g.restore();
      g.strokeStyle='rgba(255,255,255,.2)';g.lineWidth=1.75;g.stroke(path)}
    g.strokeStyle=`rgba(236,238,234,${.86+rnd()*.14})`;g.lineWidth=.86;g.stroke(path);
    g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=.3;g.stroke(path);g.restore()}
  g.restore();return w}
// DOM: set a canvas to show tape. cached by text+colour so per-frame calls are free
function tape(el,text,h=26,color='black'){
  text=String(text).toUpperCase();const k=text+h+color;if(el._k===k)return el;el._k=k;
  const d=Math.min(2,window.devicePixelRatio||1),w=tapeWidth(text,h);
  el.width=w*d;el.height=h*d;el.style.width=w+'px';el.style.height=h+'px';el.setAttribute('role','img');el.setAttribute('aria-label',text);
  const g=el.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);if(text)drawTape(g,text,0,0,h,color);return el}
function mkTape(text,h,color,tag){const c=tape(document.createElement('canvas'),text,h,color);if(!tag)return c;const b=document.createElement(tag);b.append(c);b.setAttribute('aria-label',text);return b}
