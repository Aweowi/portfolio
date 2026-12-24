'use strict';
const $=i=>document.getElementById(i),B=document.body,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,tall=matchMedia('(max-aspect-ratio:1/1)');
const rub=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'\u00a0')+'\u00a0₽',dec=n=>String(Math.round(n*10)/10).replace('.',',');
/* Магазин: для нового дилера меняется только это */
const Q=new URLSearchParams(location.search),SHOP={name:(Q.get('name')||'Печной двор').slice(0,28)};
$('logo').textContent=SHOP.name;if(Q.get('name'))document.title=SHOP.name+': печи для бани EASYSTEAM';
/* у завода указан только верхний предел, нижний берём у соседней модели */
const LO={yu16:9,yu22:16,yu35:22};
const ST={zm:'змеевик',talk:'талькохлорит',piro:'пироксенит'};
const K=['id','n','sub','min','max','p','img','size','m','heat','wood','cin','cout','u','steel','dm'];
const P=[
['ya15','Ялта 15','стальной кожух-сетка',0,15,99000,'ym15','460 × 795 × 920',73,'110 / 80','4–10',25,150,1,3,120],
['ya25','Ялта 25','стальной кожух-сетка',15,25,110000,'ym25','490 × 855 × 920',84,'110 / 80','5–12',40,200,1,3,120],
['ya35','Ялта 35','стальной кожух-сетка',25,35,139000,'ym35','530 × 905 × 970',96,'110 / 80','5–16',60,240,1,3,120],
['an','Анапа','без кожуха',8,16,139700,'an','420 × 730 × 890',120,'110 / 80','5–12',55,0,0,4,120],
['ys15','Ялта 15 в камне','натуральный камень',0,15,148100,'*ys15','460 × 795 × 920',73,'110 / 80','4–10',25,20,1,3,120],
['so','Сочи','без кожуха',16,22,156200,'so','420 × 730 × 1040',135,'110 / 80','5–16',75,0,0,4,120],
['ya40','Ялта 40','стальной кожух-сетка',30,40,162000,'ym40','530 × 905 × 1120',110,'110 / 80','10–20',80,280,1,3,120],
['ys25','Ялта 25 в камне','натуральный камень',15,25,174300,'*ys25','490 × 855 × 920',84,'110 / 80','5–12',40,25,1,3,120],
['ys35','Ялта 35 в камне','натуральный камень',25,35,198500,'*ys35','530 × 905 × 970',96,'110 / 80','5–16',60,30,1,3,120],
['ge','Геленджик','без кожуха',22,35,204600,'ge','450 × 810 × 1140',170,'120 / 80','10–20',105,0,0,4,150],
['ys40','Ялта 40 в камне','натуральный камень',30,40,230000,'*ys40','530 × 905 × 1120',110,'110 / 80','10–20',80,30,1,3,120],
['yu9','Южная 9','натуральный камень',0,9,264600,'*yu9','520 × 880 × 930',100,'120 / 90','4–6',40,25,0,3,120],
['yu16','Южная 16','натуральный камень',0,16,302000,'*yu16','560 × 920 × 980',115,'120 / 90','5–10',60,30,0,3,120],
['yu22','Южная 22','натуральный камень',0,22,359200,'*yu22','560 × 920 × 1130',132,'120 / 90','5–14',80,30,0,3,120],
['yu35','Южная 35','натуральный камень',0,35,484000,'*yu35','600 × 1000 × 1230',188,'120 / 90','6–18',110,35,0,4,150]
].map(a=>Object.fromEntries(a.map((v,i)=>[K[i],v])));
P.forEach(p=>{if(p.img[0]==='*'){p.s='zm';p.img=p.img.slice(1)}});
const ST321={an:115100,so:127600,ge:162800,yu9:108300,yu16:123700,yu22:140200,yu35:190300,ys15:58800,ys25:75600,ys35:84000,ys40:99700,ya15:56000,ya25:72000,ya35:80000,ya40:95000};
const src=p=>'i/'+p.img+(p.s?'-'+p.s:'')+'.webp',cap=p=>p.min?`от ${p.min} до ${p.max} м³`:`до ${p.max} м³`;

/* ---------- парная: свет, огонь, пар ---------- */
const hero=$('top'),cv=$('gl');let lit=0,litT=0,steam=0,steamT=0,fogOn=false,gl,U={},ready=0,vis=true,scale=1,raf=0,last=0,slow=0,t0=performance.now(),mask,mx,mtex,fogT;
const G={l:{w:1760,h:990,fx:.62,fy:.6,q:{"glass":[[0.6152,0.6737],[0.7372,0.6623],[0.7339,0.8918],[0.6135,0.9107]],"stones":[0.622,0.401]}},p:{w:900,h:1600,fx:.5,fy:.7,q:{"glass":[[0.4741,0.6713],[0.6799,0.6639],[0.6794,0.7866],[0.4741,0.7989]],"stones":[0.5027,0.527]}}};
let cur=tall.matches?'p':'l';
const FS=`precision highp float;varying vec2 v;uniform sampler2D c,f,m,d;uniform vec4 cv;uniform mat3 H;uniform vec2 gc,sc;uniform float a,t,lit,st;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h(i),h(i+vec2(1,0)),q.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),q.x),q.y);}
float fb(vec2 p){float s=0.,k=.5;for(int i=0;i<4;i++){s+=k*n(p);p=p*2.03+vec2(1.7,9.2);k*=.5;}return s;}
vec3 door(vec2 p){float M=smoothstep(.36,.47,p.x)*smoothstep(.845,.79,p.x)*smoothstep(.11,.17,p.y)*smoothstep(.7,.5,p.y);
vec2 w=vec2(fb(vec2(p.x*7.,p.y*5.+t*1.7))-.47,fb(vec2(p.x*6.+9.,p.y*4.+t*1.4))-.47);vec3 o=texture2D(d,p+w*vec2(.13,.2)*M).rgb;o*=o;
float k=fb(vec2(p.x*9.,p.y*6.+t*2.6));return o*mix(1.,.5+1.15*k,M);}
void main(){vec2 u=v*cv.xy+cv.zw;vec3 C=texture2D(c,u).rgb,F=texture2D(f,u).rgb;C*=C;F*=F;
float fl=.84+.2*(fb(vec2(t*2.3,3.))-.5)*2.+.05*sin(t*9.);float on=smoothstep(0.,1.,lit);
vec2 dg=(u-gc)*vec2(a,1.);float near=exp(-dot(dg,dg)*7.);
vec3 col=C*mix(1.12,.34,on)+F*on*mix(1.,fl,.45+.55*near)*1.12;
vec3 g=H*vec3(u,1.);vec2 q=g.xy/g.z;float in_=step(.0,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.);
if(in_>.5){vec3 fr=door(q)*(.75+.35*fl);col=mix(col,fr*1.15,smoothstep(0.,.6,lit*1.6-.6*(1.-q.y)));}
col+=vec3(1.,.34,.07)*exp(-dot(dg,dg)*26.)*.16*on*fl;
vec2 s=(u-sc)*vec2(a,1.);float up=-s.y;float wp=fb(vec2(s.x*7.+fb(vec2(s.x*3.,up*3.-t*.3))*2.,up*5.-t*.55));float wisp=smoothstep(.45,.85,wp)*exp(-s.x*s.x*60./(1.+max(up,0.)*9.))*smoothstep(-.01,.06,up)*smoothstep(.55,.05,up);col+=vec3(.5,.42,.36)*wisp*.3*on;
if(st>.001){float r=length(s);vec2 w=vec2(v.x*a,v.y)*2.1;float d=fb(w+vec2(fb(w+vec2(0.,t*.22))*1.6,t*.32));float k=smoothstep(0.,.75,st*2.3-r*1.05+(d-.5)*.7);k*=.72+.5*d;
float wi=texture2D(m,v).r;k=clamp(k,0.,1.)*(1.-.93*wi);vec3 fg=mix(vec3(.5,.46,.42),vec3(.95,.88,.79),d)*(.68+.38*fl*exp(-dot(dg,dg)*1.2));col=mix(col,fg,min(k,.97));}
col+=(h(v*917.+fract(t))-.5)*.006;gl_FragColor=vec4(sqrt(max(col,0.)),1.);}`;
/* матрица: точка картинки -> точка стекла топки */
function homo(q){const[[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=q,dx1=x1-x2,dx2=x3-x2,dx3=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,dy3=y0-y1+y2-y3,D=dx1*dy2-dx2*dy1,g=(dx3*dy2-dx2*dy3)/D,h=(dx1*dy3-dx3*dy1)/D;
const a=x1-x0+g*x1,b=x3-x0+h*x3,c=x0,d=y1-y0+g*y1,e=y3-y0+h*y3,f=y0;
const A=e-f*h,Bb=c*h-b,Cc=b*f-c*e,Dd=f*g-d,Ee=a-c*g,Ff=c*d-a*f,Gg=d*h-e*g,Hh=b*g-a*h,I=a*e-b*d;return new Float32Array([A,Dd,Gg,Bb,Ee,Hh,Cc,Ff,I])}
const img=u=>new Promise((ok,no)=>{const i=new Image;i.decoding='async';i.onload=()=>(i.decode?i.decode().catch(()=>{}):Promise.resolve()).then(()=>ok(i));i.onerror=no;i.src=u});
let IM={};const load=k=>IM[k]||(IM[k]=Promise.all([img(`hero/${k}-cold.webp`),img(`hero/${k}-fire.webp`)]));
function tex(unit,el){const x=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,x);for(const[p,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,p,v);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,el);return x}
let TX=[];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function scene(){const k=cur=tall.matches?'p':'l';const[i,j]=await load(k);if(k!==cur)return;TX.forEach(x=>gl.deleteTexture(x));TX=[tex(0,i),tex(1,j)];gl.uniformMatrix3fv(U.H,false,homo(G[k].q.glass));
const q=G[k].q.glass;gl.uniform2f(U.gc,(q[0][0]+q[2][0])/2,(q[0][1]+q[2][1])/2);gl.uniform2f(U.sc,...G[k].q.stones);gl.uniform1f(U.a,G[k].w/G[k].h);ready=1;size();cv.classList.add('on');go()}
function size(){if(!gl)return;const w=hero.clientWidth,h=hero.clientHeight,r=Math.min(devicePixelRatio||1,tall.matches?1.6:1.35)*scale;cv.width=Math.round(w*r);cv.height=Math.round(h*r);gl.viewport(0,0,cv.width,cv.height);
const g=G[cur],A=w/h,I=g.w/g.h,sx=A>I?1:A/I,sy=A>I?I/A:1;gl.uniform4f(U.cv,sx,sy,(1-sx)*g.fx,(1-sy)*g.fy)}
async function start(){gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});if(!gl||!gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT).precision)return flat();
const par=gl.getExtension('KHR_parallel_shader_compile'),pr=gl.createProgram();for(const[ty,s]of[[gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}'],[gl.FRAGMENT_SHADER,FS]]){const o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);gl.attachShader(pr,o)}
gl.linkProgram(pr);if(par)while(!gl.getProgramParameter(pr,par.COMPLETION_STATUS_KHR))await wait(16);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){console.error(gl.getProgramInfoLog(pr));gl=null;return flat()}gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
for(const k of['c','f','m','d','cv','H','gc','sc','a','t','lit','st'])U[k]=gl.getUniformLocation(pr,k);gl.uniform1i(U.c,0);gl.uniform1i(U.f,1);gl.uniform1i(U.m,2);gl.uniform1i(U.d,3);
mask=document.createElement('canvas');mask.width=mask.height=128;mx=mask.getContext('2d',{willReadFrequently:true});mx.fillRect(0,0,128,128);mtex=tex(2,mask);const dr=await img('hero/door.webp').catch(()=>null);if(!gl)return;if(dr)tex(3,dr);
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();cv.classList.remove('on');gl=null;flat()});scene().catch(flat);tall.addEventListener('change',()=>scene().catch(()=>{}));addEventListener('resize',()=>{size();go()});go()}
function flat(){hero.classList.add('flat');if(hero.querySelector('.fire'))return;const p=document.createElement('picture');p.className='fire';p.innerHTML='<source media="(max-aspect-ratio:1/1)" srcset="hero/p-fire.webp"><img src="hero/l-fire.webp" alt="">';hero.insertBefore(p,cv)}
function go(){if(!raf&&gl&&ready&&vis&&!document.hidden){last=0;raf=requestAnimationFrame(frame)}}
function frame(now){raf=0;if(!gl||!vis||document.hidden)return;const dt=last?Math.min(now-last,100):16;
if(last&&dt<21&&lit===litT&&steam===steamT){raf=requestAnimationFrame(frame);return}last=now;
lit+=Math.max(-dt/900,Math.min(dt/2600,litT-lit));steam+=Math.max(-dt/2600,Math.min(dt/1700,steamT-steam));
if(fogOn){gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,mtex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,mask)}
gl.uniform1f(U.t,((now-t0)/1000)%600);gl.uniform1f(U.lit,lit);gl.uniform1f(U.st,steam);gl.drawArrays(gl.TRIANGLES,0,3);
if(dt>45){if(++slow>14&&scale>.6){scale*=.8;slow=0;size()}}else if(slow>0)slow-=.5;
if(litT||lit||steam)raf=requestAnimationFrame(frame)}
new IntersectionObserver(e=>{vis=e[0].isIntersecting;go()}).observe(hero);document.addEventListener('visibilitychange',go);
let deg=12,degI;function heat(to,ms){clearInterval(degI);const a=deg,s=performance.now();degI=setInterval(()=>{const k=Math.min(1,(performance.now()-s)/ms);deg=Math.round(a+(to-a)*(1-(1-k)**2));$('deg').textContent=deg+'°';if(k===1)clearInterval(degI)},60)}
$('light').onclick=()=>{litT=1;B.classList.add('lit');go();heat(64,6500);setTimeout(()=>$('water').focus({preventScroll:true}),1500)};
function clear(){clearTimeout(fogT);if(!fogOn)return;steamT=0;hero.classList.remove('fog');go();setTimeout(()=>{fogOn=false;mx.fillStyle='#000';mx.fillRect(0,0,128,128);cv.style.touchAction=''},2700)}
$('water').onclick=()=>{if(fogOn)return;if(!gl){heat(72,900);return}fogOn=true;steamT=1;hero.classList.add('fog');go();heat(Math.min(deg+8,88),2500);fogT=setTimeout(clear,9000)};
let wiped=0,px,py;hero.addEventListener('pointermove',e=>{if(!fogOn||!steamT)return;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*128,y=(e.clientY-r.top)/r.height*128,rx=128*70/r.width,ry=128*70/r.height;
if(px==null||Math.hypot(x-px,y-py)>50){px=x;py=y}const s=Math.ceil(Math.hypot((x-px)/rx,(y-py)/ry)*3)+1;for(let i=1;i<=s;i++){mx.save();mx.translate(px+(x-px)*i/s,py+(y-py)*i/s);mx.scale(rx,ry);const g=mx.createRadialGradient(0,0,.35,0,0,1);g.addColorStop(0,'#fff');g.addColorStop(1,'#fff0');mx.fillStyle=g;mx.fillRect(-1,-1,2,2);mx.restore()}
wiped+=Math.hypot(x-px,y-py);px=x;py=y;if(wiped>420){wiped=0;clear()}});hero.addEventListener('pointerup',()=>px=null);
/* сначала страница, потом эффекты */
const idle=f=>'requestIdleCallback'in window?requestIdleCallback(f,{timeout:1200}):setTimeout(f,200);
/* огонь готовим при первом движении, касании или прокрутке: до этого страница лёгкая */
const awake=new Promise(ok=>{const E=['pointermove','pointerdown','touchstart','keydown','wheel','scroll'],f=()=>{E.forEach(e=>removeEventListener(e,f));ok()};E.forEach(e=>addEventListener(e,f,{passive:true}));$('light').addEventListener('click',f)});
awake.then(start);if(document.readyState==='complete')idle(()=>load(cur));else addEventListener('load',()=>idle(()=>load(cur).catch(()=>{})));

/* ---------- печь можно крутить и разбирать ---------- */
/* a: угол 0..95, e: разбор 0..32. Гладкий поворот есть у собранной и разобранной печи, гладкий разбор под углом AX */
const NA=96,NE=9,AX=20,EM=32,core=$('core'),sp=$('sp'),lb=$('lb'),xc=sp.getContext('2d'),FR=new Map,small=innerWidth*Math.min(devicePixelRatio||1,2)<900,IA=832/683,M8=matchMedia('(max-width:820px)');
const two=n=>String(n).padStart(2,'0'),mod=(n,m)=>((n%m)+m)%m,W3={a:4,e:0,et:0,va:0,auto:!calm,key:'',hold:0};
let Qe=[],busy=0;function frameOf(a,e){const k=a*40+e;let f=FR.get(k);if(!f){f={k,a,e,ok:0,go:0};FR.set(k,f)}return f}
function ask(a,e,top){const f=frameOf(mod(a,NA),e);if(f.go)return f;if(top)Qe.unshift(f);else Qe.push(f);pump();return f}
function pump(){while(busy<6&&Qe.length){const f=Qe.shift();if(f.go)continue;f.go=1;busy++;const m=new Image,end=()=>{busy--;pump()};m.src=`x/${small?'s':'b'}${two(f.a)}_${two(f.e)}.webp`;m.decode().then(()=>{f.ok=1;f.i=m;W3.key='';paint();if(FIT.on)fit();end()},end)}}
function near(a,e){let b,bd=1e9;for(const f of FR.values())if(f.ok){let da=Math.abs(f.a-a);da=Math.min(da,NA-da);const d=da*.28+Math.abs(f.e-e)*.4;if(d<bd){bd=d;b=f}}return b}
function fitc(){const r=M8.matches?640/760:IA,h=small?683:1024;sp.height=h;sp.width=Math.round(h*r);W3.key='';paint();lay()}
const zoom=()=>{const z0=Math.min(.86,sp.width/sp.height/IA*1.03),k=W3.e/(NE-1);return{z:1.5-(1.5-z0)*Math.pow(k,.7),o:.62-.12*k}};
const sharp=t=>Math.max(0,Math.min(1,(t-.5)*1.7+.5));
/* два соседних кадра и доля второго */
function pair(){const e=W3.e*4,a=mod(W3.a,NA);let A,B,t;if(e<.02||e>EM-.02){const E=e<1?0:EM;A=[Math.floor(a),E];B=[mod(A[0]+1,NA),E];t=a-A[0]}
else if(Math.abs(a-AX)<.02){A=[AX,Math.floor(e)];B=[AX,Math.min(EM,A[1]+1)];t=e-A[1]}
else{const E=Math.round(e/4)*4;A=[Math.floor(a/4)*4,E];B=[mod(A[0]+4,NA),E];t=(a-A[0])/4}return{A,B,t:sharp(t)}}
function put(f,al){xc.globalAlpha=al;const{z,o}=zoom(),h=sp.height*z,w=h*IA;xc.drawImage(f.i,(sp.width-w)/2,(sp.height-h)*o,w,h)}
function paint(){if(!lb)return;const{A,B,t}=pair(),fa=ask(A[0],A[1],1),fb=t>0?ask(B[0],B[1],1):fa,key=[A,B,t.toFixed(2),W3.e.toFixed(3)].join();if(key===W3.key)return;W3.key=key;
xc.globalCompositeOperation='source-over';if(fa.ok&&fb.ok&&t>0&&t<1){xc.clearRect(0,0,sp.width,sp.height);put(fa,1-t);xc.globalCompositeOperation='lighter';put(fb,t)}else{const w=t<.5?fa:fb,f=w.ok?w:fa.ok?fa:fb.ok?fb:near(A[0],A[1]);if(!f)return;xc.clearRect(0,0,sp.width,sp.height);put(f,1)}}
let vr=0,vl=0,seen=false,drag=null;function spin(){if(!vr&&seen){vl=0;vr=requestAnimationFrame(tickv)}}
function tickv(n){vr=0;if(!seen)return;const dt=Math.min(50,vl?n-vl:16)/16.7;vl=n;let on=false;
if(W3.at!=null){const d=W3.at-W3.a,s=Math.min(Math.abs(d),Math.max(.12,Math.abs(d)*.09)*dt);W3.a+=Math.sign(d)*s;on=true;if(Math.abs(W3.at-W3.a)<.01){W3.a=W3.at;W3.at=null}}
else if(W3.hold){W3.va+=(W3.hold*.34-W3.va)*(1-Math.pow(.88,dt));W3.a+=W3.va*dt;on=true}
else if(drag)on=true;
else if(W3.auto){W3.va=.11;W3.a+=W3.va*dt;on=true}
else if(Math.abs(W3.va)>.02){W3.a+=W3.va*dt;W3.va*=Math.pow(.93,dt);on=true;if(Math.abs(W3.va)<=.02){W3.va=0;const g=W3.e>.01&&W3.e<NE-1.01?4:1;W3.at=Math.round(W3.a/g)*g}}
/* сначала печь поворачивается боком, потом расходится: так всё движется гладко */
if(W3.at==null&&W3.e!==W3.et){const d=W3.et-W3.e;W3.e+=W3.slow?Math.sign(d)*Math.min(Math.abs(d),Math.max(.012,Math.min(.075,Math.abs(d)*.05,.02+Math.abs(W3.e-W3.e0)*.06))*dt):d*(1-Math.pow(.8,dt));if(Math.abs(W3.et-W3.e)<.012)W3.e=W3.et;on=true}
paint();names(on);if(on)spin()}
const side=()=>{const d=mod(AX-W3.a+NA/2,NA)-NA/2;if(Math.abs(d)>.01)W3.at=W3.a+d;else W3.a=AX;W3.auto=false;W3.va=0};
const ex=$('ex'),rail=$('rail'),secs=[...$('say2').children],bars=[];for(let i=0;i<13;i++){const b=document.createElement('i');rail.insertBefore(b,ex);bars.push(b)}
function setE(v,slow){W3.et=v;W3.slow=slow;W3.e0=W3.e;ex.value=v;const k=v/(NE-1),n=k<.04?0:k<.42?1:k<.75?2:3;secs.forEach((e,i)=>e.classList.toggle('on',i===n));const gap=2+k*10,w=100/13;bars.forEach((b,i)=>{b.style.cssText=`left:calc(${i*w}% + ${gap/2}px);width:calc(${w}% - ${gap}px)`;b.className=i/12<k?'f':''});$('play').textContent=k>.5?'Собрать обратно':'Разобрать печь';ex.setAttribute('aria-valuetext',Math.round(k*100)+'%');spin()}
let more=0;const all=()=>{if(more)return;more=1;for(let e=0;e<=EM;e++)ask(AX,e);for(let a=0;a<NA;a++)ask(a,0)};let ring=0;const wide=()=>{if(ring||W3.et<NE-1)return;ring=1;for(let a=0;a<NA;a+=4)ask(AX+a,EM);for(let a=0;a<NA;a+=2)ask(AX+a,EM);for(let a=0;a<NA;a++)ask(AX+a,EM)};
ex.oninput=()=>{all();side();setE(Math.round(ex.value*4)/4)};$('play').onclick=()=>{all();side();setE(W3.et>(NE-1)/2?0:NE-1,1)};
const stage=$('stage'),hand=()=>{W3.auto=false;W3.at=null;all();wide()};
stage.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;hand();drag={x:e.clientX,a:W3.a,t:e.timeStamp};W3.va=0;stage.setPointerCapture(e.pointerId);spin()});
stage.addEventListener('pointermove',e=>{if(!drag)return;const n=drag.a-(e.clientX-drag.x)/stage.clientWidth*NA*.8,dt=Math.max(8,e.timeStamp-drag.t);W3.va=(n-W3.a)/dt*16;W3.a=n;drag.t=e.timeStamp});
const drop=()=>{if(drag){drag=null;const v=Math.max(-2,Math.min(2,W3.va));W3.va=Math.abs(v)<.03?.03:v;spin()}};stage.addEventListener('pointerup',drop);stage.addEventListener('pointercancel',drop);
/* кнопки: держите, и печь крутится, пока не отпустите */
const nudge=d=>{hand();W3.va=d*.42;spin()};
[['.l',-1],['.r',1]].forEach(([s,d])=>{const b=stage.querySelector(s),off=()=>{if(W3.hold===d){W3.hold=0;if(Math.abs(W3.va)<.25)W3.va=d*.25;spin()}};b.addEventListener('pointerdown',e=>{if(e.button)return;hand();W3.hold=d;try{b.setPointerCapture(e.pointerId)}catch{}spin()});['pointerup','pointercancel','lostpointercapture'].forEach(t=>b.addEventListener(t,off));addEventListener('blur',off);b.oncontextmenu=e=>e.preventDefault();b.onclick=e=>{if(!e.detail)nudge(d)}});
sp.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();nudge(e.key==='ArrowLeft'?-1:1)}};
/* подписи: точки взяты из заводской 3D-модели, положение считаем той же камерой */
const PARTS=[['Открытая каменка','25 кг камней сверху',[[-.04,.26,1.24]]],['Облицовка','природный камень 20 мм',[[.61,.42,.66],[.61,.1,.66],[-.7,.42,.66],[-.7,.1,.66]],'x'],['Кожух','нержавейка',[[.24,-.53,.66],[-.32,-.53,.66],[.17,.82,.7],[-.25,.82,.7]]],['Дверца','стекло 37 × 37 см',[[-.04,-.27,.3]],[0,-1]],['Корпус печи','жаропрочная сталь 3 мм',[[.13,.06,.74],[-.21,.06,.74],[.13,.46,.74],[-.21,.46,.74]]],['Закрытая каменка','40 кг камней внутри',[[-.04,.4,.86]]],['Дымоход','диаметр 120 мм',[[-.04,.19,.84]]]];
function proj(p){const an=(-118+360*W3.a/NA)*Math.PI/180,cx=Math.cos(an)*4.35,cy=Math.sin(an)*4.35,l=Math.hypot(cx,cy,.95),f=[-cx/l,-cy/l,-.95/l],rl=Math.hypot(f[0],f[1]),r=[f[1]/rl,-f[0]/rl,0],u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]],v=[p[0]+.04-cx,p[1]-.26-cy,p[2]-.45-1],D=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],d=D(v,f),F=80/36*683,{z,o}=zoom(),H=sp.height*z,W=H*IA;return{x:((sp.width-W)/2+(416+F*D(v,r)/d)/832*W)/sp.width,y:((sp.height-H)*o+(341.5-F*D(v,u)/d)/683*H)/sp.height,d}}
let lbOn=false,lbT=0;function names(moving){const want=W3.e>NE-1.05&&!moving;if(want===lbOn)return;clearTimeout(lbT);lbOn=want;if(want){lay();lbT=setTimeout(()=>lb.classList.add('on'),30)}else lb.classList.remove('on')}
function lay(){if(!lbOn)return;const W=lb.clientWidth||sp.clientWidth,H=lb.clientHeight||sp.clientHeight,an=(-118+360*W3.a/NA)*Math.PI/180,L=[];lb.setAttribute('viewBox',`0 0 ${W} ${H}`);
for(const[n,s,P,q]of PARTS){if(Array.isArray(q)&&q[0]*Math.cos(an)+q[1]*Math.sin(an)<.3)continue;const c=P.map(proj),b=q==='x'?c.filter(p=>p.d<4.75).sort((a,b)=>b.x-a.x)[0]||c[0]:c.sort((a,b)=>a.d-b.d)[0];L.push({n,s,x:b.x*W,y:b.y*H})}
let h='';const T=(x,y,a,p,i)=>`<g style="--i:${i}"><text x="${x}" y="${y}" text-anchor="${a}">${p.n}</text>`;
if(M8.matches){L.sort((a,b)=>a.y-b.y);const m=Math.ceil(L.length/2),up=L.slice(0,m).sort((a,b)=>a.x-b.x),dn=L.slice(m).sort((a,b)=>a.x-b.x);let i=0;
for(const[R,y0,dir]of[[up,0,1],[dn,H,-1]])R.forEach((p,j)=>{const w=W/R.length,x=w*j+2,ty=dir>0?y0+14:y0-24+4,ws=p.n.split(' '),ly=dir>0?ty+(R.some(q=>q.n.includes(' '))?24:8):ty-17;h+=`<g style="--i:${i++}"><text x="${x}" y="${ty}">${ws.map((t,k)=>`<tspan x="${x}" dy="${k?16:0}">${t}</tspan>`).join('')}</text><path pathLength="1" d="M${x} ${ly}H${x+w-14}M${Math.max(x,Math.min(x+w-14,p.x))} ${ly}L${p.x} ${p.y}"/><circle cx="${p.x}" cy="${p.y}" r="3.5"/></g>`})}
else{const mid=W/2,Ls=L.filter(p=>p.x<mid),Rs=L.filter(p=>p.x>=mid);while(Ls.length>4)Rs.push(Ls.sort((a,b)=>a.x-b.x).pop());while(Rs.length>4)Ls.push(Rs.sort((a,b)=>b.x-a.x).pop());let i=0;
for(const[C,l]of[[Ls,1],[Rs,0]]){C.sort((a,b)=>a.y-b.y);const gap=66,top=34,bot=H*.8;C.forEach((p,j)=>{p.t=Math.max(j?C[j-1].t+gap:top,p.y-34)});for(let j=C.length-1;j>=0;j--)C[j].t=Math.min(C[j].t,bot-(C.length-1-j)*gap);
C.forEach(p=>{const w=Math.max(112,p.n.length*8.8,p.s.length*7.7),x0=l?(innerWidth>1250?-44:-18):W+18,x1=l?x0+w:x0-w;h+=T(x0,p.t-9,l?'start':'end',p,i++)+`<text class="s" x="${x0}" y="${p.t+18}" text-anchor="${l?'start':'end'}">${p.s}</text><path pathLength="1" d="M${x0} ${p.t}H${x1}L${p.x} ${p.y}"/><circle cx="${p.x}" cy="${p.y}" r="4"/></g>`})}}
lb.innerHTML=h}
queueMicrotask(()=>{fitc();M8.onchange=fitc});addEventListener('resize',lay);
new IntersectionObserver(e=>{if(e[0].isIntersecting)paint()},{rootMargin:'300px'}).observe(core);
awake.then(()=>new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen){for(let a=0;a<NA;a+=4)ask(a+4,0);for(let a=0;a<NA;a+=2)ask(a,0);spin()}},{rootMargin:'120px'}).observe(stage));

/* ---------- примерка на своём фото ---------- */
const FIT={on:0,x:.6,y:.56,s:.56,a:4,bg:null},fc=$('fc'),fx=fc.getContext('2d');
function fit(){const w=fc.width,h=fc.height;fx.clearRect(0,0,w,h);if(FIT.bg)fx.drawImage(FIT.bg,0,0,w,h);const e=ask(FIT.a,0,1),f=e.ok?e:near(FIT.a,0);if(!f||f.e)return;const S=Math.min(w,h)*FIT.s*1.75;fx.drawImage(f.i,FIT.x*w-S*IA/2,FIT.y*h-S*.53,S*IA,S)}
new IntersectionObserver((e,o)=>{if(!e[0].isIntersecting)return;o.disconnect();FIT.on=1;fit();img('hero/empty.webp').then(i=>{if(!FIT.own){FIT.bg=i;fit()}}).catch(()=>{})},{rootMargin:'400px'}).observe(fc);
$('fs').oninput=e=>{FIT.s=+e.target.value;fit()};$('fa').oninput=e=>{FIT.a=+e.target.value;fit()};
$('ph').onchange=async e=>{const f=e.target.files[0];if(!f)return;const u=URL.createObjectURL(f);try{const i=await img(u),k=Math.min(1,1600/Math.max(i.naturalWidth,i.naturalHeight));fc.width=i.naturalWidth*k;fc.height=i.naturalHeight*k;FIT.bg=i;FIT.own=1;fit()}catch{alert('Не получилось открыть это фото. Попробуйте JPG или PNG.')}};
let fd=null;fc.onpointerdown=e=>{fd=[e.clientX,e.clientY,FIT.x,FIT.y];fc.setPointerCapture(e.pointerId)};fc.onpointermove=e=>{if(!fd)return;const r=fc.getBoundingClientRect();FIT.x=Math.max(0,Math.min(1,fd[2]+(e.clientX-fd[0])/r.width));FIT.y=Math.max(0,Math.min(1,fd[3]+(e.clientY-fd[1])/r.height));fit()};fc.onpointerup=fc.onpointercancel=()=>fd=null;
$('sv').onclick=()=>fc.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='печь в моей бане.jpg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)},'image/jpeg',.9);

/* ---------- размеры парной ---------- */
const R={w:3,d:2.8,h:2.3,u:0,all:0};let sel=null;
function room(){const W=R.w,D=R.d,H=R.h,a=.866,b=.5,s=Math.min(500/((W+D)*a),420/((W+D)*b+H)),ox=280+(D-W)*a*s/2,oy=440-(W+D)*b*s+0;const p=(x,y,z)=>`${(ox+(x-y)*a*s).toFixed(1)} ${(oy+(x+y)*b*s-z*s).toFixed(1)}`,pl=(q,f,e='')=>`<path d="M${q.map(c=>p(...c)).join('L')}Z" fill="${f}" ${e}/>`;
let o=pl([[0,0,0],[W,0,0],[W,D,0],[0,D,0]],'#d8c5ab');for(let x=.2;x<W;x+=.2)o+=`<path d="M${p(x,0,0)}L${p(x,D,0)}" stroke="#bfa787"/>`;
o+=pl([[0,0,0],[W,0,0],[W,0,H],[0,0,H]],'#c99b66')+pl([[0,0,0],[0,D,0],[0,D,H],[0,0,H]],'#b38350');for(let z=.2;z<H;z+=.2)o+=`<path d="M${p(0,D,z)}L${p(0,0,z)}L${p(W,0,z)}" fill="none" stroke="#8d6237" stroke-opacity=".6"/>`;
const bx=(x,y,z,w,d,h,c)=>pl([[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+h],[x,y+d,z+h]],c[0])+pl([[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h]],c[1])+pl([[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]],c[2]);
const wd=['#d9b887','#c7a470','#efd6ad'],bl=Math.min(W-1.05,2.4);if(bl>.4){o+=bx(W-bl,.02,0,bl,.55,.95,wd);o+=bx(W-bl,.57,0,bl,.42,.48,wd)}
const f=(P.find(z=>z.id===sel)||fits()[0]||P[7]).size.split(' × ').map(z=>z/1000);o+=bx(.12,.2,0,f[0],f[1],f[2],['#23594a','#1c4a3d','#cfd8d4']);
const gx=.12+f[0]*.18,gy=.2+f[1]+.005;o+=pl([[gx,gy,.12],[gx+f[0]*.64,gy,.12],[gx+f[0]*.64,gy,.5],[gx,gy,.5]],'#ff8038');o+=bx(.12+f[0]/2-.06,.35,f[2],.12,.12,Math.max(.05,H-f[2]),['#8d989c','#778388','#aab4b7']);
const tx=(q,t,an,dx,dy)=>{const[X,Y]=p(...q).split(' ');return`<text x="${+X+dx}" y="${+Y+dy}" text-anchor="${an}" font-family="S,sans-serif" font-size="25" font-weight="700" fill="#131b1e">${t} м</text>`};
o+=tx([W/2,D,0],dec(W),'end',-8,24)+tx([W,D/2,0],dec(D),'start',8,24)+tx([0,D,H],dec(H),'start',-4,-10);$('room').innerHTML=o}
const V=()=>R.w*R.d*R.h,ok=p=>{const v=V();return v<=p.max+.05&&v>=(p.min||LO[p.id]||0)-.05&&(!R.u||p.u)},fits=()=>P.filter(ok);
const pech=n=>n%10===1&&n%100!==11?'печь':n%10>1&&n%10<5&&(n%100<12||n%100>14)?'печи':'печей';
const cards=new Map,CMP=new Set;let kind='all',down=false;const ofKind=p=>kind==='all'||(kind==='stone'?!!p.s:kind==='net'?p.id.startsWith('ya'):!p.s&&!p.id.startsWith('ya'));
P.forEach(p=>{const li=document.createElement('li');li.innerHTML=`<button class="ph" aria-label="${p.n}, подробнее"><img src="${src(p)}" width="480" height="677" loading="lazy" decoding="async" alt="Печь ${p.n}"></button><h4>${p.n}</h4><p>${cap(p)}, ${p.sub}</p><span class="price">${rub(p.p)}</span>`+(p.s?`<div class="st">${stones(p)}</div>`:'')+`<label class="cmp"><input type="checkbox">Сравнить</label>`;
li.querySelector('.cmp input').onchange=e=>{e.target.checked?CMP.add(p.id):CMP.delete(p.id);if(CMP.size>3){const f=[...CMP][0];CMP.delete(f);cards.get(f).querySelector('.cmp input').checked=false}dock()};
li.querySelector('.ph').onclick=()=>open(p);wire(li,p);cards.set(p.id,li)});
function stones(p){return Object.keys(ST).map(k=>`<button data-s="${k}" aria-label="${ST[k]}" title="${ST[k]}" aria-pressed="${k===p.s}"><i style="background-image:url(i/t-${k}.webp)"></i></button>`).join('')}
function wire(el,p){el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{p.s=b.dataset.s;for(const e of[cards.get(p.id),$('dl')])if(e===cards.get(p.id)||e.dataset.id===p.id){e.querySelector('img').src=src(p);e.querySelectorAll('[data-s]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.s===p.s))}if(KIT.id===p.id){$('ki').src=src(p);$('kst').querySelectorAll('[data-s]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.s===p.s))}const c=$('dl').querySelector('.sn');if(c&&$('dl').dataset.id===p.id)c.textContent=ST[p.s];say()})}
let sig='';function shelf(){const L=(R.all?[...P]:fits()).filter(ofKind).sort((a,b)=>down?b.p-a.p:a.p-b.p),k=L.map(p=>p.id).join()+R.all;const n=fits().length;$('cnt').textContent=R.all?'Все печи':n?`Вам ${n%10===1&&n!==11?'подойдёт':'подойдут'} ${n} ${pech(n)}`:'Такой печи в наборе нет';$('allb').textContent=R.all?'Только подходящие':'Показать все печи';
$('none').hidden=!!L.length;$('none').textContent=V()>40?'Для парной больше 40 м³ нужны печи для коммерческих бань. Оставьте заявку, подскажем модель.':'Под ваш выбор печи нет. Уберите фильтр или посмотрите все печи.';
if(k===sig)return;const u=$('ul'),old=new Map([...u.children].map(e=>[e,e.getBoundingClientRect()]));const first=!sig;sig=k;u.replaceChildren(...L.map(p=>cards.get(p.id)));if(first||calm)return;for(const e of u.children){const a=old.get(e),b=e.getBoundingClientRect();if(b.top>innerHeight*1.5)continue;e.animate(a?[{transform:`translate(${a.left-b.left}px,${a.top-b.top}px)`},{transform:'none'}]:[{opacity:0,transform:'translateY(26px)'},{opacity:1,transform:'none'}],{duration:380,easing:'cubic-bezier(.2,.8,.2,1)'})}}
function upd(){for(const k of['w','d','h']){const e=$(k);$('o'+k).textContent=dec(R[k])+' м';e.style.setProperty('--p',(R[k]-e.min)/(e.max-e.min)*100+'%');e.setAttribute('aria-valuetext',dec(R[k])+' метра')}
const v=V();$('vol').textContent=dec(v)+' м³';$('vtx').textContent=v>40?'Это уже большая баня.':'Много стекла или кирпича? Напишите об этом в заявке, посоветуем с запасом.';room();shelf();say()}
for(const k of['w','d','h'])$(k).oninput=e=>{R[k]=+e.target.value;upd()};
document.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{R.u=+b.dataset.u;document.querySelectorAll('.seg button').forEach(x=>x.setAttribute('aria-pressed',x===b));upd()});
$('allb').onclick=()=>{R.all^=1;shelf()};document.querySelector('nav a[href="#shelf"]').addEventListener('click',()=>{R.all=1;shelf()});

document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{kind=b.dataset.f;document.querySelectorAll('[data-f]').forEach(x=>x.setAttribute('aria-pressed',x===b));shelf()});$('sort').onclick=()=>{down=!down;$('sort').setAttribute('aria-pressed',down);shelf()};
let inKit=false;new IntersectionObserver(e=>{inKit=e[0].isIntersecting;dock()},{rootMargin:'-30% 0px -30% 0px'}).observe($('kit'));
function dock(){const n=CMP.size;$('dock').classList.toggle('on',n>0&&!inKit);$('dkt').textContent=n<2?'Выберите ещё печь':`В сравнении: ${n}`;$('dkb').disabled=n<2;$('dkb').style.opacity=n<2?.45:1}
$('dkx').onclick=()=>{CMP.clear();cards.forEach(c=>c.querySelector('.cmp input').checked=false);dock()};
$('dkb').onclick=()=>{const L=[...CMP].map(i=>P.find(p=>p.id===i)),lo=f=>Math.min(...L.map(f)),rows=[['Цена',p=>rub(p.p),p=>p.p],['Объём парной',cap],['Для чего',p=>p.u?'баня и сауна':'русская баня'],['Нагрев зимой / летом',p=>p.heat+' мин',p=>parseInt(p.heat)],['Дрова',p=>p.wood+' кг/ч',p=>parseInt(p.wood)],['Камни внутри',p=>p.cin+' кг'],['Камни сверху',p=>p.cout?p.cout+' кг':'нет'],['Корпус',p=>p.steel+' мм'],['Размеры, Ш × Г × В',p=>p.size+' мм']];
$('ct').innerHTML=`<h3>Сравнение</h3><table><thead><tr><td></td>${L.map(p=>`<td><img src="${src(p)}" alt=""><b>${p.n}</b><button class="under" data-k="${p.id}">Собрать комплект</button></td>`).join('')}</tr></thead><tbody>${rows.map(([t,f,v])=>`<tr><th>${t}</th>${L.map(p=>`<td${v&&v(p)===lo(v)&&L.some(q=>v(q)!==v(p))?' class="best"':''}>${f(p)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;$('ct').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{$('cd').close();take(b.dataset.k)});$('cd').showModal()};
$('cd').querySelector('.x').onclick=()=>$('cd').close();$('cd').onclick=e=>{if(e.target===$('cd'))$('cd').close()};

/* ---------- комплект ---------- */
const KIT={id:'ys25',steel:0,rock:'0',ch:0,za:0,ko:0,w:0,h:3},RK={0:['Без камней',0,'Уже есть свои'],q:['Малиновый кварцит',1200,''],j:['Жадеит колотый',5700,''],jp:['Жадеит шлифованный, отборный',8700,'']};
const kp=()=>P.find(p=>p.id===KIT.id),packs=p=>Math.ceil((p.cin+(p.id.startsWith('ya')?0:p.cout))/20);
function lines(){const p=kp(),L=[[p.n+(p.s?', '+ST[p.s]:''),p.p]];if(KIT.steel)L.push(['Сталь AISI 321',ST321[p.id]]);if(KIT.rock!=='0')L.push([`${RK[KIT.rock][0]}, ${packs(p)*20} кг`,RK[KIT.rock][1]*packs(p)]);if(KIT.ch)L.push(['Комплект дымохода',44000]);if(KIT.za)L.push(['Запарник',10800]);if(KIT.ko)L.push(['Ковш',6100]);return L}
let shownT=0,tr;function total(){const T=lines().reduce((a,l)=>a+l[1],0),a=shownT||T,s=performance.now();cancelAnimationFrame(tr);const f=n=>{const k=calm?1:Math.min(1,Math.max(0,(n-s)/450));shownT=Math.round(a+(T-a)*(1-(1-k)**3));$('tot').textContent=rub(shownT);if(k<1)tr=requestAnimationFrame(f)};f(s);if(!calm)tr=requestAnimationFrame(f)}
$('ks').innerHTML=P.map(p=>`<option value="${p.id}">${p.n}, ${cap(p)}</option>`).join('');$('ks').onchange=e=>{KIT.id=e.target.value;kit()};
function kit(){const p=kp(),n=packs(p);$('ks').value=p.id;$('ki').src=src(p);$('ki').alt='Печь '+p.n;$('kst').innerHTML=p.s?stones(p):'';$('kst').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{cards.get(p.id).querySelector(`[data-s=${b.dataset.s}]`).click();kit()});
const o=(t,nm,v,on,a,b,c)=>`<label class="opt"><input type="${t}" name="${nm}" value="${v}"${on?' checked':''}><span>${a}${b?`<small>${b}</small>`:''}</span><em>${c}</em></label>`,plus=x=>x?'+ '+rub(x):'в цене';
$('ko').innerHTML=`<fieldset><legend>Сталь</legend>${o('radio','steel',0,!KIT.steel,'AISI 430','Для частной бани хватает',plus(0))}${o('radio','steel',1,KIT.steel,'AISI 321','Лучше переносит частый сильный нагрев',plus(ST321[p.id]))}</fieldset><fieldset><legend>Камни в печь</legend>${Object.entries(RK).map(([k,r])=>o('radio','rock',k,KIT.rock===k,r[0],k==='0'?r[2]:`${n*20} кг, ${n} ${n<5?'упаковки':'упаковок'} по 20 кг`,k==='0'?'0\u00a0₽':plus(r[1]*n))).join('')}</fieldset><fieldset><legend>К печи</legend>${o('checkbox','ch',1,KIT.ch,'Комплект дымохода','Ориентир завода, точно считают под вашу баню',plus(44000))}${o('checkbox','za',1,KIT.za,'Запарник для трав','Ставится прямо на печь',plus(10800))}${o('checkbox','ko',1,KIT.ko,'Фирменный ковш','500 мл, ручка из липы 80 см',plus(6100))}</fieldset>`;
$('ko').querySelectorAll('input').forEach(i=>i.onchange=()=>{const k=i.name;KIT[k]=i.type==='checkbox'?+i.checked:k==='rock'?i.value:+i.value;total();say()});total();wood();say()}
function wood(){const p=kp(),[z,l]=p.heat.split(' / ').map(Number),[a,b]=p.wood.split('–').map(Number),t=(KIT.w?l:z)/60+KIT.h;$('wo').textContent=dec(KIT.h)+' ч';$('wh').style.setProperty('--p',(KIT.h-1)/5*100+'%');$('wk').textContent=`${Math.round(a*t)}–${Math.round(b*t)} кг`;$('wt').textContent=`Вместе с нагревом, это ${KIT.w?l:z} минут. Чем больше парная, тем ближе к верхней цифре.`}
$('wh').oninput=e=>{KIT.h=+e.target.value;wood()};document.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{KIT.w=+b.dataset.w;document.querySelectorAll('[data-w]').forEach(x=>x.setAttribute('aria-pressed',x===b));wood()});
function take(id){KIT.id=id;sel=id;kit();room();$('kit').scrollIntoView()}
$('kgo').addEventListener('click',()=>{sel=KIT.id;say()});

/* ---------- карточка и заявка ---------- */
const dlg=$('dlg');function open(p){const d=$('dl');d.dataset.id=p.id;const rows=[['Объём парной',cap(p)],['Размеры, Ш × Г × В',p.size+' мм'],['Нагрев зимой / летом',p.heat+' мин'],['Дрова',p.wood+' кг/ч'],['Закрытая каменка',p.cin+' кг камней'],p.cout&&['Открытая каменка',p.cout+' кг камней'],['Корпус','сталь '+p.steel+' мм'],['Дымоход',p.dm+' мм'],['Масса печи',p.m+' кг без камней'+(p.s?' и кожуха':'')]].filter(Boolean);
d.innerHTML=`<div class="im"><img src="${src(p)}" alt="Печь ${p.n}"></div><div><h3 id="dt">${p.n}</h3><p>Для русской бани${p.u?' и сауны':''}, ${p.sub}</p><div class="price">${rub(p.p)}</div>${p.s?`<div>Камень: <b class="sn">${ST[p.s]}</b></div><div class="st">${stones(p)}</div>`:''}<button class="btn take">Собрать комплект</button><dl>${rows.map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}</dl></div>`;
wire(d,p);d.querySelector('.take').onclick=()=>{dlg.close();take(p.id)};dlg.showModal();dlg.scrollTop=0}
dlg.querySelector('.x').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
function say(){const L=sel?lines():[],n=$('nm').value.trim(),t=$('tl').value.trim();$('msg').textContent=`Здравствуйте!${n?' Меня зовут '+n+'.':''}\n${sel?'Хочу комплект:\n'+L.map(l=>`${l[0]}: ${rub(l[1])}`).join('\n')+`\nВсего: ${rub(L.reduce((a,l)=>a+l[1],0))}`:'Помогите выбрать печь.'}\nПарная ${dec(R.w)} × ${dec(R.d)} × ${dec(R.h)} м, это ${dec(V())} м³.${t?'\nМой телефон: '+t:''}`}
$('nm').oninput=$('tl').oninput=say;$('f').onsubmit=e=>{e.preventDefault();const bad=$('tl').value.replace(/\D/g,'').length<10;$('nt').textContent=bad?'Проверьте телефон: не хватает цифр.':'Это пример, поэтому заявка никуда не ушла. На рабочем сайте она сразу придёт продавцу в мессенджер.';if(bad)$('tl').focus()};
upd();kit();setE(0);
