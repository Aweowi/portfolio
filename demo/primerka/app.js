import * as T from './three.module.min.js';
const $=s=>document.querySelector(s),rub=n=>n.toLocaleString('ru-RU')+' ₽';
const ITEMS=[
 ['coat','outer','Пальто',14900,'wool',[['Верблюжий','#b98a5a'],['Графит','#3a3d42'],['Молочный','#e6dccb']]],
 ['puffer','outer','Пуховик',11900,'nylon',[['Вишня','#7a1426'],['Чёрный','#1b1c1f'],['Лёд','#a9bccb']]],
 ['jacket','outer','Жакет',7900,'check',[['Серый','#8b8a86'],['Шоколад','#4c352a'],['Чёрный','#202124']]],
 ['knit','top','Свитер с горлом',4200,'knit',[['Сливки','#eee6d6'],['Изумруд','#1d5a48'],['Чёрный','#222326']]],
 ['hoodie','top','Худи',3900,'jersey',[['Серый','#a3a5a8'],['Синий','#24406e'],['Хаки','#5d6146']]],
 ['shirt','top','Рубашка',3400,'cotton',[['Белый','#f4f4f2'],['Голубой','#a9c3de'],['Чёрный','#25262a']]],
 ['tee','top','Футболка',1490,'jersey',[['Белый','#f1f1ee'],['Чёрный','#232427'],['Красный','#b3262a']]],
 ['jeans','bottom','Джинсы',4500,'denim',[['Синий','#3d5878'],['Голубой','#8ba6c0'],['Чёрный','#2a2c31']]],
 ['wide','bottom','Брюки со стрелками',4900,'cotton',[['Графит','#3b3d42'],['Песок','#c9b698'],['Чёрный','#1f2023']]],
 ['skirt','bottom','Юбка миди',3800,'satin',[['Шоколад','#5a3826'],['Шампань','#d8c3a0'],['Чёрный','#202023']],'f'],
 ['dress','dress','Платье-водолазка',5600,'fine',[['Бордо','#6a1a2a'],['Чёрный','#1f2023'],['Мокко','#9a7c66']],'f'],
 ['boots','shoes','Ботинки',8500,'leather',[['Чёрный','#1a1a1c'],['Коньяк','#7c4422']]],
 ['sneakers','shoes','Кеды',5200,'canvas',[['Белый','#f2f2f0'],['Чёрный','#26272b']]],
 ['scarf','scarf','Шарф',1900,'wool',[['Красный','#a8222b'],['Серый','#8e9297'],['Молочный','#ece4d4']]],
 ['beanie','hat','Шапка',1600,'knit',[['Чёрный','#26272a'],['Красный','#a8222b'],['Молочный','#ece4d4']]]
].map(([id,slot,name,price,fab,colors,sex])=>({id,slot,name,price,fab,colors,sex}));
const IT=Object.fromEntries(ITEMS.map(i=>[i.id,i]));
const CATS=[['all','Всё'],['outer','Куртки'],['top','Кофты'],['bottom','Низ и платья'],['acc','Обувь']];
const inCat=(i,c)=>c==='all'||c===i.slot||c==='bottom'&&i.slot==='dress'||c==='acc'&&['shoes','scarf','hat'].includes(i.slot);
const DEF={f:{p:{sex:'f',height:168,weight:60,belly:0,hips:.1},worn:{outer:'coat',top:'knit',bottom:'wide',shoes:'boots'}},m:{p:{sex:'m',height:180,weight:78,belly:0,hips:0},worn:{outer:'puffer',top:'hoodie',bottom:'jeans',shoes:'sneakers'}}};
const qs=new URLSearchParams(location.search),thumb=qs.get('thumb');
let S={p:{...DEF.f.p},worn:{...DEF.f.worn},col:{},size:null};
try{const h=location.hash.slice(1);if(h){const o=JSON.parse(decodeURIComponent(h));if(o.p&&DEF[o.p.sex]){const c=(v,a,b,d)=>Number.isFinite(+v)?Math.min(b,Math.max(a,+v)):d;S.p={sex:o.p.sex,height:c(o.p.height,150,200,170),weight:c(o.p.weight,42,140,65),belly:c(o.p.belly,0,1,0),hips:c(o.p.hips,0,1,0)};S.worn={};for(const k in o.worn||{})if(IT[o.worn[k]]?.slot===k)S.worn[k]=o.worn[k];for(const k in o.col||{})if(IT[k]?.colors[o.col[k]])S.col[k]=+o.col[k];S.size=Number.isInteger(o.size)?c(o.size,0,8,0):null}}}catch{}
if(thumb){S.p={sex:'f',height:170,weight:60,belly:0,hips:0};S.worn={[IT[thumb].slot]:thumb}}

/* ---------- сцена ---------- */
const cv=$('#cv'),R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});
R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.02;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(21,1,.5,20);
{const e=new T.Scene(),pan=(w,h,x,y,z,i,c=0xffffff)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
 e.add(new T.Mesh(new T.SphereGeometry(20,24,16),new T.MeshBasicMaterial({color:0x8d9298,side:T.BackSide})));
 pan(5,9,-8,3,5,4.6,0xfff6ea);pan(3,9,9,2,1,2.6,0xe4eefc);pan(9,4,0,10,0,2.4);pan(3,8,-5,2,-9,3.2);pan(3,8,6,2,-8,3.2);
 const g=new T.PMREMGenerator(R);sc.environment=g.fromScene(e,.03).texture;sc.environmentIntensity=.62}
const sun=new T.DirectionalLight(0xfff3e4,1.9);sun.position.set(-2.2,3.6,3.2);sun.target.position.set(0,.8,0);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0012;sun.shadow.normalBias=.03;sun.shadow.radius=6;
Object.assign(sun.shadow.camera,{left:-1.1,right:1.1,top:1.3,bottom:-1.2,near:1,far:9});sc.add(sun,sun.target);
const man=new T.Group();sc.add(man);
if(!thumb){ const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createRadialGradient(128,128,6,128,128,128);g.addColorStop(0,'rgba(20,24,30,.62)');g.addColorStop(.45,'rgba(20,24,30,.22)');g.addColorStop(1,'rgba(20,24,30,0)');x.fillStyle=g;x.fillRect(0,0,256,256);
 const b=new T.Mesh(new T.PlaneGeometry(1.15,.85),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));b.rotation.x=-Math.PI/2;b.position.y=.002;sc.add(b)}

/* ткани: рельеф и рисунок считаются в шейдере */
const FAB={wool:[1,{roughness:.95,sheen:.6,sheenRoughness:.6}],knit:[2,{roughness:.96,sheen:.5,sheenRoughness:.7}],jersey:[3,{roughness:.92,sheen:.25}],cotton:[3,{roughness:.82}],denim:[4,{roughness:.88}],check:[5,{roughness:.9,sheen:.3}],fine:[6,{roughness:.8,sheen:.4}],satin:[0,{roughness:.34,sheen:.5,sheenRoughness:.3}],nylon:[7,{roughness:.36,clearcoat:.25,clearcoatRoughness:.45}],leather:[8,{roughness:.36,clearcoat:.35,clearcoatRoughness:.35}],canvas:[3,{roughness:.8}],skin:[0,{roughness:.58}]};
function mat(fab,color,slot){const[t,o]=FAB[fab],c=new T.Color(color),m=new T.MeshPhysicalMaterial({color:c,side:slot==='body'?T.FrontSide:T.DoubleSide,shadowSide:T.FrontSide,...o});if(o.sheen)m.sheenColor=c.clone().lerp(new T.Color(1,1,1),.35);
 m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO;varying vec3 vON;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;vON=normal;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vO;varying vec3 vON;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fabH(vec3 p,vec3 n){float fd=1.-smoothstep(.5,1.3,length(fwidth(p))*480.);float w=smoothstep(.35,.65,abs(n.x)/(abs(n.x)+abs(n.z)+1e-4));
#if ${t}==1
return (n3(p*260.)+.6*n3(p*90.))*.0011;
#elif ${t}==2
float a=p.x,b=p.z;float k=${slot==='hat'||slot==='scarf'?'620.':'480.'};float ha=abs(sin(a*k*.5))*.0022+sin(p.y*700.+abs(sin(a*k*.5))*2.4)*.0003;float hb=abs(sin(b*k*.5))*.0022+sin(p.y*700.+abs(sin(b*k*.5))*2.4)*.0003;return mix(.0012,mix(ha,hb,w),fd);
#elif ${t}==3
return n3(p*vec3(300.,300.,300.))*.0004+n3(p*vec3(38.,20.,38.))*.0016;
#elif ${t}==4
return n3(p*330.)*.0006+n3(p*vec3(40.,60.,40.))*.0022;
#elif ${t}==5
return n3(p*240.)*.0007;
#elif ${t}==6
return mix(.55,mix(abs(sin(p.x*420.)),abs(sin(p.z*420.)),w),fd)*.0008;
#elif ${t}==7
return n3(p*vec3(34.,75.,34.))*.0042+n3(p*vec3(90.,60.,90.))*.0012;
#elif ${t}==8
return n3(p*170.)*.0005+n3(p*30.)*.0012;
#else
return 0.;
#endif
}`).replace('#include <color_fragment>',`#include <color_fragment>
{vec3 p=vO;vec3 n=normalize(vON);float w=smoothstep(.35,.65,abs(n.x)/(abs(n.x)+abs(n.z)+1e-4));
#if ${t}==4
float q=n3(p*vec3(9.,5.,9.))*.5+n3(p*vec3(70.,14.,70.))*.5;float wear=smoothstep(.34,.0,abs(p.y-.62))*smoothstep(.2,.9,n.z);diffuseColor.rgb=mix(diffuseColor.rgb*(.82+.3*q),diffuseColor.rgb*1.1+.10,wear*.5*q);
diffuseColor.rgb*=.95+.1*mix(sin((p.x+p.y*.8)*900.),sin((p.z+p.y*.8)*900.),w);
#elif ${t}==5
float sw=smoothstep(.46,.54,w);vec2 gx=abs(fract(vec2(p.x,p.z)*16.)-.5),gz=abs(fract(vec2(p.x,p.z)*16.+.27)-.5);float gy=abs(fract(p.y*14.)-.5),gw=abs(fract(p.y*14.+.27)-.5);float l=mix(smoothstep(.07,.03,gx.x),smoothstep(.07,.03,gx.y),sw)+smoothstep(.07,.03,gy);float l2=mix(smoothstep(.05,.02,gz.x),smoothstep(.05,.02,gz.y),sw)+smoothstep(.05,.02,gw);diffuseColor.rgb*=1.-.34*min(l,1.5);diffuseColor.rgb+=.055*l2;
#elif ${t}==1
diffuseColor.rgb*=.90+.2*n3(p*150.);
#elif ${t}==2||${t}==6
diffuseColor.rgb*=.80+.2*smoothstep(.0,.0012,fabH(p,n));
#endif
${slot==='shoes'?`float so=smoothstep(.0262,.0245,p.y);diffuseColor.rgb=mix(diffuseColor.rgb,${fab==='canvas'?'mix(vec3(.80,.78,.72),vec3(.42,.02,.03),smoothstep(.0115,.0125,p.y)*smoothstep(.0165,.0155,p.y))':'vec3(.018)'},so);`:''}
${slot==='body'?'':'diffuseColor.rgb*=mix(1.,.42,smoothstep(-.75,-.97,n.y));'}}`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
#if ${t}>0
{float H=fabH(vO,normalize(vON));vec3 X=dFdx(-vViewPosition),Y=dFdy(-vViewPosition);vec2 d=vec2(dFdx(H),dFdy(H));vec3 A=cross(Y,normal),B2=cross(normal,X);float D=dot(X,A)*faceDirection;vec3 G=sign(D)*(d.x*A+d.y*B2);normal=normalize(abs(D)*normal-G*.85);}
#endif`)};m.customProgramCacheKey=()=>fab+slot;return m}
const MB=mat('skin','#d9d4ce','body'),MAT={};
const colorOf=id=>IT[id].colors[S.col[id]||0];
const matOf=id=>{const k=id+(S.col[id]||0);return MAT[k]||=mat(IT[id].fab,colorOf(id)[1],IT[id].slot)};

/* ---------- расчёт в фоне ---------- */
const W=new Worker('geo.js');let busy=false,want=null,seq=0,info=null,fine=0,first=true;
const MOB=matchMedia('(max-width:860px)').matches,FINE=thumb?.0065:MOB?.0095:.0078;
function ask(q){want={id:++seq,p:{...S.p},worn:{...S.worn},size:S.size,q,only:!!thumb};pump()}
function pump(){if(busy||!want)return;busy=true;W.postMessage(want);want=null}
function rebuild(live){clearTimeout(fine);if(live){ask(MOB?.021:.017);fine=setTimeout(()=>ask(FINE),260)}else if(first)ask(FINE);else{ask(.0135);fine=setTimeout(()=>ask(FINE),60)}}
const bg=new T.SphereGeometry(1,20,14);
W.onmessage=({data:d})=>{busy=false;info=d;
 for(const c of[...man.children]){if(c.geometry!==bg)c.geometry.dispose();man.remove(c)}
 for(const m of d.meshes){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(m.pos,3));g.setAttribute('normal',new T.BufferAttribute(m.nor,3));g.setIndex(new T.BufferAttribute(m.idx,1));
  const o=new T.Mesh(g,m.name==='body'?MB:S.worn[m.name]?matOf(S.worn[m.name]):MB);o.userData.slot=m.name;o.castShadow=o.receiveShadow=true;man.add(o)}
 for(const b of d.buttons){const id=S.worn[b.s];if(!id||b.s==='bottom'&&(S.worn.top||S.worn.outer))continue;const dark=new T.Color(colorOf(id)[1]).getHSL({}).l>.6&&id!=='shirt';const o=new T.Mesh(bg,new T.MeshStandardMaterial({color:id==='jeans'?'#b08a52':id==='shirt'?'#b9b6ae':dark?'#5b4a3a':'#15161a',metalness:id==='jeans'?.8:0,roughness:.35}));o.scale.set(b.r,b.r,b.r*.45);o.position.set(b.x,b.y,b.z+.001);man.add(o)}
 man.scale.setScalar(S.p.height/170);dirty=true;sizeUI();
 if(first){first=false;document.body.classList.add('ready')}
 window.__i=d;if(thumb&&!want)document.title='ok';pump()};
const paint=()=>{for(const o of man.children)if(o.userData.slot&&S.worn[o.userData.slot])o.material=matOf(S.worn[o.userData.slot]);dirty=true};

/* ---------- камера ---------- */
let yaw=thumb?.32:qs.has('yaw')?+qs.get('yaw'):-.42,pit=.06,vy=0,drag=null,dirty=true,touched=!!thumb||qs.has('yaw'),zoom=+qs.get('zoom')||1,tz=zoom,t0=performance.now();
function frame(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;const a=w/h;
 if(thumb){const b={outer:[1.0,1.15],top:[1.13,.86],bottom:[.54,1.2],dress:[.95,1.25],shoes:[.09,.46],scarf:[1.17,.74],hat:[1.68,.34]}[IT[thumb].slot].slice();if(thumb==='puffer'||thumb==='jacket')b.splice(0,2,1.11,.92);if(thumb==='coat')b.splice(0,2,.88,1.3);if(thumb==='skirt')b.splice(0,2,.72,.86);if(thumb==='dress')b.splice(0,2,.95,1.3);if(thumb==='boots')b.splice(0,2,.11,.42);const D=b[1]/2/Math.tan(cam.fov*Math.PI/360);cam.position.set(Math.sin(yaw)*D,b[0]+D*(IT[thumb].slot==='shoes'?.35:.04),Math.cos(yaw)*D);cam.lookAt(0,b[0],0)}
 else{const H=Math.max(1.94,S.p.height/100*1.075),D=Math.max(H/2/Math.tan(cam.fov*Math.PI/360),1.02/2/Math.tan(cam.fov*Math.PI/360)/a)*zoom,cy=qs.has('cy')?+qs.get('cy'):H/2-.055+(1-zoom)*.75;cam.position.set(Math.sin(yaw)*Math.cos(pit)*D,cy+Math.sin(pit)*D,Math.cos(yaw)*Math.cos(pit)*D);cam.lookAt(0,cy-.02,0)}
 cam.aspect=a;cam.updateProjectionMatrix();sun.position.set(Math.sin(yaw-.62)*3.8,3.6,Math.cos(yaw-.62)*3.8)}
function size(){const w=cv.clientWidth,h=cv.clientHeight;if(w&&h){R.setSize(w,h,false);dirty=true}}new ResizeObserver(size).observe(cv);
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
function loop(t){requestAnimationFrame(loop);if(!touched&&!still&&!first){yaw=-.42+Math.sin((t-t0)/3800)*.5;dirty=true}
 if(!drag&&Math.abs(vy)>.0003){yaw+=vy;vy*=.94;dirty=true}if(Math.abs(tz-zoom)>.002){zoom+=(tz-zoom)*.14;dirty=true}
 if(turn!=null){const d=turn-yaw;yaw+=d*.12;dirty=true;if(Math.abs(d)<.004)turn=null}
 if(dirty&&!first){dirty=false;frame();R.render(sc,cam)}}
let turn=null;requestAnimationFrame(loop);
cv.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];touched=true;turn=null;vy=0;cv.setPointerCapture(e.pointerId);document.body.classList.add('spun')});
cv.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag[0],dy=e.clientY-drag[1];drag=[e.clientX,e.clientY];vy=-dx*.009;yaw+=vy;if(e.pointerType==='mouse')pit=Math.min(.42,Math.max(-.04,pit+dy*.004));dirty=true});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>drag=null);
cv.addEventListener('wheel',e=>{if(e.ctrlKey||!MOB){e.preventDefault();tz=Math.min(1,Math.max(.42,tz+Math.sign(e.deltaY)*.07))}},{passive:false});
cv.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){touched=true;turn=(turn??yaw)+(e.key==='ArrowLeft'?-.4:.4);e.preventDefault()}});
document.querySelectorAll('[data-yaw]').forEach(b=>b.onclick=()=>{touched=true;vy=0;const to=+b.dataset.yaw;const k=Math.round((yaw-to)/(2*Math.PI));turn=to+k*2*Math.PI});
$('#zoom').onclick=()=>{tz=tz>.8?.52:1;$('#zoom').textContent=tz>.8?'Ближе':'Дальше'};

/* ---------- интерфейс ---------- */
let cat='all';
const save=()=>{history.replaceState(null,'','#'+encodeURIComponent(JSON.stringify(S)))};
const RNG=[['height','Рост',150,200,1,v=>v+' см'],['weight','Вес',42,140,1,v=>v+' кг'],['belly','Животик',0,1,.05,v=>v<.05?'нет':v<.35?'чуть-чуть':v<.7?'есть':'солидный'],['hips','Бёдра',0,1,.05,v=>v<.2?'узкие':v<.6?'обычные':'широкие']];
$('#rng').innerHTML=RNG.map(([k,n,a,b,s])=>`<label class="rg"><span>${n}</span><output id="o-${k}"></output><input type="range" id="r-${k}" min="${a}" max="${b}" step="${s}"></label>`).join('');
for(const[k]of RNG)$('#r-'+k).addEventListener('input',e=>{S.p[k]=+e.target.value;S.size=null;bodyUI();rebuild(true);touched||=true});
for(const[k]of RNG)$('#r-'+k).addEventListener('change',save);
function bodyUI(){for(const[k,,a,b,,f]of RNG){const r=$('#r-'+k);r.value=S.p[k];r.style.setProperty('--v',(S.p[k]-a)/(b-a)*100+'%');$('#o-'+k).textContent=f(S.p[k]);r.setAttribute('aria-valuetext',f(S.p[k]))}
 document.querySelectorAll('[data-sex]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sex===S.p.sex))}
document.querySelectorAll('[data-sex]').forEach(b=>b.onclick=()=>{if(S.p.sex===b.dataset.sex)return;const d=DEF[b.dataset.sex];S.p={...d.p};S.worn={...d.worn};S.size=null;all()});
function sizeUI(){if(!info||thumb)return;$('#meas').innerHTML=['Грудь','Талия','Бёдра'].map((n,i)=>`<div><dt>${n}</dt><dd>${info.meas[i]}</dd></div>`).join('');
 $('#sizes').innerHTML=info.sizes.map((s,i)=>`<button type="button" data-i="${i}" aria-pressed="${i===info.si}"${i===info.rec?' class="rec"':''}>${s}</button>`).join('');
 const z=info.ez,N=['в груди','в талии','в бёдрах'];const tight=N.filter((_,i)=>z[i]<-3),loose=N.filter((_,i)=>z[i]>9);
 const last=info.sizes.length-1;$('#fit').innerHTML=`<b>${info.sizes[info.si]}</b> `+(info.si===info.rec?(tight.length?'самый близкий, но тесно '+tight.join(' и '):'скорее всего, подойдёт'+(loose.length?', свободно '+loose.join(' и '):'')):tight.length?'будет тесно '+tight.join(' и '):loose.length?'сядет свободно '+loose.join(' и '):'тоже сядет, посадка чуть другая')}
$('#sizes').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;S.size=i===info.rec?null:i;rebuild();save()};
$('#cats').innerHTML=CATS.map(([k,n])=>`<button type="button" data-c="${k}">${n}</button>`).join('');
$('#cats').onclick=e=>{const b=e.target.closest('button');if(b){cat=b.dataset.c;catUI();$('#grid').scrollTop=0}};
const on=i=>S.worn[i.slot]===i.id;
function catUI(){document.querySelectorAll('#cats button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===cat));
 $('#grid').innerHTML=ITEMS.filter(i=>(!i.sex||i.sex===S.p.sex)&&inCat(i,cat)).map(i=>`<article class="it${on(i)?' on':''}"><button type="button" class="pic" data-id="${i.id}" aria-pressed="${on(i)}" aria-label="${i.name}: ${on(i)?'снять':'надеть'}"><img src="img/${i.id}.webp" alt="" width="300" height="300" loading="lazy"><span class="act">${on(i)?'Снять':'Надеть'}</span></button><h3>${i.name}</h3><p>${rub(i.price)}</p><div class="sw">${i.colors.map((c,k)=>`<button type="button" data-id="${i.id}" data-k="${k}" style="--c:${c[1]}" aria-label="${i.name}, цвет: ${c[0]}" aria-pressed="${(S.col[i.id]||0)===k}"></button>`).join('')}</div></article>`).join('')}
function wear(id,force){const i=IT[id];if(on(i)&&!force)delete S.worn[i.slot];else{S.worn[i.slot]=id;if(i.slot==='dress'){delete S.worn.top;delete S.worn.bottom}if(i.slot==='top'||i.slot==='bottom')delete S.worn.dress}}
$('#grid').onclick=e=>{const b=e.target.closest('button');if(!b)return;const id=b.dataset.id;if(b.dataset.k!=null){S.col[id]=+b.dataset.k;const had=on(IT[id]);if(!had)wear(id,1);had?paint():rebuild()}else{wear(id);rebuild()}const f=b.dataset.k!=null?`[data-id="${id}"][data-k="${b.dataset.k}"]`:`.pic[data-id="${id}"]`;catUI();lookUI();save();$('#grid '+f)?.focus({preventScroll:true})};
const list=s=>['outer','dress','top','bottom','shoes','scarf','hat'].map(k=>s.worn[k]).filter(Boolean).map(id=>IT[id]);
const total=s=>list(s).reduce((a,i)=>a+i.price,0);
function lookUI(){const l=list(S);$('#look').innerHTML=l.length?l.map(i=>`<li><span>${i.name}<small>${colorOf(i.id)[0].toLowerCase()}</small></span><button type="button" data-off="${i.slot}" aria-label="Снять: ${i.name}">×</button></li>`).join(''):'<li class="none">Пока ничего не надето. Выберите вещь из каталога.</li>';
 $('#sum').textContent=rub(total(S));$('#send').disabled=$('#keep').disabled=!l.length}
$('#look').onclick=e=>{const b=e.target.closest('[data-off]');if(b){delete S.worn[b.dataset.off];rebuild();catUI();lookUI();save()}};
/* сохранённые образы */
let SV=[];try{SV=JSON.parse(localStorage.getItem('primerka')||'[]').filter(x=>x&&x.s&&DEF[x.s.p?.sex]).slice(0,6)}catch{}
function snap(){const a=[yaw,pit,zoom];yaw=-.3;pit=.05;zoom=1;frame();R.render(sc,cam);const c=document.createElement('canvas');c.width=180;c.height=240;const x=c.getContext('2d');x.fillStyle='#cfd6dc';x.fillRect(0,0,180,240);const k=240/cv.height;x.imageSmoothingQuality='high';x.drawImage(cv,90-cv.width*k/2,0,cv.width*k,240);[yaw,pit,zoom]=a;dirty=true;return c.toDataURL('image/jpeg',.85)}
function savedUI(){$('#saved').hidden=!SV.length;$('#sv').innerHTML=SV.map((x,i)=>`<div><button type="button" data-g="${i}" aria-label="Надеть сохранённый образ ${i+1}"><img src="${x.img}" alt="" width="90" height="120"></button><button type="button" class="x" data-x="${i}" aria-label="Удалить образ ${i+1}">×</button></div>`).join('')}
const store=()=>{try{localStorage.setItem('primerka',JSON.stringify(SV))}catch{}};
$('#keep').onclick=()=>{SV=[{s:JSON.parse(JSON.stringify(S)),img:snap()},...SV].slice(0,6);store();savedUI();$('#keep').textContent='Сохранено';setTimeout(()=>$('#keep').textContent='Сохранить',1400)};
$('#sv').onclick=e=>{const x=e.target.closest('[data-x]'),g=e.target.closest('[data-g]');if(x){SV.splice(+x.dataset.x,1);store();savedUI()}else if(g){S=JSON.parse(JSON.stringify(SV[+g.dataset.g].s));all()}};
/* заявка */
const dlg=$('#dlg');
$('#send').onclick=()=>{$('#msg').textContent=`Здравствуйте! Хочу этот образ:\n`+list(S).map(i=>`• ${i.name}, ${colorOf(i.id)[0].toLowerCase()}${['scarf','hat','shoes'].includes(i.slot)?'':', размер '+info.sizes[info.si]}, ${rub(i.price)}`).join('\n')+`\nВсего: ${rub(total(S))}\n\nМой рост ${S.p.height} см, вес ${S.p.weight} кг.`;$('#shot').src=snap();dlg.showModal()};
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText($('#msg').textContent);$('#copy').textContent='Скопировано'}catch{const r=document.createRange();r.selectNodeContents($('#msg'));getSelection().removeAllRanges();getSelection().addRange(r);$('#copy').textContent='Текст выделен'}setTimeout(()=>$('#copy').textContent='Скопировать текст',1600)};
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{document.body.dataset.t=b.dataset.tab;document.querySelectorAll('[data-tab]').forEach(q=>q.setAttribute('aria-pressed',q===b))});
function all(){bodyUI();catUI();lookUI();savedUI();rebuild();if(!thumb)save()}
if(thumb)document.body.classList.add('thumb');all();window.__S=S;
