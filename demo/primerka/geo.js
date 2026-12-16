/* Геометрия манекена и одежды. Тело и вещи заданы функциями расстояния, сетка строится методом surface nets. */
'use strict';
const {min,max,abs,sqrt,sin,cos,exp,PI,floor,hypot}=Math;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, mix=(a,b,t)=>a+(b-a)*t, st=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25}, smax=(a,b,k)=>-smin(-a,-b,k);
const DY=.01,NY=151;
function curve(keys){const t=new Float32Array(NY);for(let i=0;i<NY;i++){const y=i*DY;let k=0;while(k<keys.length-2&&y>keys[k+1][0])k++;
  const p=j=>keys[clamp(j,0,keys.length-1)],[x1,v1]=p(k),[x2,v2]=p(k+1),[x0,v0]=p(k-1),[x3,v3]=p(k+2);const u=clamp((y-x1)/(x2-x1),0,1),h=x2-x1;
  const m1=x2!==x0?(v2-v0)/(x2-x0)*h:0,m2=x3!==x1?(v3-v1)/(x3-x1)*h:0,u2=u*u,u3=u2*u;
  t[i]=(2*u3-3*u2+1)*v1+(u3-2*u2+u)*m1+(-2*u3+3*u2)*v2+(u3-u2)*m2}return t}
const at=(t,y)=>{const f=clamp(y/DY,0,NY-1.001),i=f|0;return t[i]+(t[i+1]-t[i])*(f-i)};
/* шум */
const hsh=(x,y,z)=>{let h=(x*374761393+y*668265263+z*2147483647)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967295};
function noise(x,y,z){const i=floor(x),j=floor(y),k=floor(z);let u=x-i,v=y-j,w=z-k;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);
  return mix(mix(mix(hsh(i,j,k),hsh(i+1,j,k),u),mix(hsh(i,j+1,k),hsh(i+1,j+1,k),u),v),mix(mix(hsh(i,j,k+1),hsh(i+1,j,k+1),u),mix(hsh(i,j+1,k+1),hsh(i+1,j+1,k+1),u),v),w)*2-1}
/* ключи: y, полуширина, вперёд, назад */
const K={f:[[.70,.02,.02,.03],[.78,.125,.070,.092],[.86,.172,.092,.120],[.93,.166,.096,.108],[1.04,.126,.086,.076],[1.12,.132,.090,.078],[1.20,.148,.098,.088],[1.27,.160,.090,.092],[1.325,.168,.074,.086],[1.365,.140,.058,.074],[1.395,.080,.048,.062],[1.43,.050,.040,.056],[1.465,.022,.018,.034],[1.50,.012,.010,.014]],
 m:[[.70,.02,.02,.03],[.78,.125,.076,.090],[.86,.160,.096,.112],[.93,.156,.098,.100],[1.04,.145,.096,.088],[1.12,.158,.106,.094],[1.20,.180,.118,.104],[1.27,.195,.112,.108],[1.325,.206,.088,.102],[1.365,.168,.066,.086],[1.395,.098,.055,.072],[1.43,.062,.046,.062],[1.465,.026,.022,.036],[1.50,.012,.010,.014]]};
const SZ={f:[['XS',84,66,92],['S',88,70,96],['M',92,74,100],['L',96,78,104],['XL',100,82,108],['2XL',106,88,114],['3XL',112,94,120],['4XL',118,102,126],['5XL',126,110,134]],
 m:[['S',92,80,94],['M',97,85,98],['L',102,90,103],['XL',107,96,108],['2XL',112,103,113],['3XL',118,110,119],['4XL',125,118,126],['5XL',133,127,134]]};
let B=null;
function body(p){const m=p.sex==='m',bmi=p.weight/((p.height/100)**2),f=clamp((bmi-(m?22.5:21))/10,-.4,1.7),b=p.belly,h=p.hips;
  const k=K[p.sex].map(([y,a,zf,zb])=>{const w=exp(-(((y-1.0)/.11)**2)),hp=exp(-(((y-.87)/.09)**2)),ch=exp(-(((y-1.2)/.1)**2)),neck=y>1.38?.3:1;
    return[y,a+neck*f*(.014+.036*w+(m?.012:.021)*hp+.012*ch)+b*.016*w+h*.024*hp, zf+neck*f*(.010+.048*w+.012*ch)+b*(.115*exp(-(((y-.995)/.105)**2))), zb+neck*f*(.012+.014*w+(m?.012:.024)*hp+.008*ch)+h*.030*hp]});
  const A=curve(k.map(q=>[q[0],q[1]])),F=curve(k.map(q=>[q[0],q[2]])),R=curve(k.map(q=>[q[0],q[3]]));
  const bust=m?0:1+f*.16,out=p.arms||0;
  const ww=max(at(A,1.0),at(A,1.08),at(A,1.15));
  const sx=at(A,1.325)-.008,ar=(m?.0455:.039)+f*.009,er=(m?.037:.031)+f*.007,wr=(m?.0255:.0215)+f*.003;
  const arm=[sx,1.322,-.008, max(sx+.048,ww+.052+er*.6)+out,1.075,-.022, max(at(A,.88)+.052,ww+.05)+out*1.5+.02,.845,.035];
  const th=(m?.083:.084)+f*.021+h*.010,lx=max(.086,th*.96)+.004,kr=(m?.056:.052)+f*.009,cr=(m?.054:.050)+f*.009;
  B={m,f,A,F,R,bust,arm,ar,er,wr,leg:[lx,.83,.0,th, lx+.004,.475,.006,kr, lx+.006,.335,-.014,cr, lx+.006,.075,-.018,m?.037:.033],LG:legs(m,f,h,th,lx),bx:.070+f*.006,by:1.205-f*.012,br:m?0:.057*bust,bz:at(F,1.2)-.026,bmi};
  /* огибающая: то, на чём висит ткань */
  const eA=new Float32Array(NY),eF=new Float32Array(NY),eR=new Float32Array(NY);
  for(let i=0;i<NY;i++){const y=i*DY;let a=at(A,y),zf=at(F,y),zb=at(R,y);if(y<.72){a=zf=zb=0}
    if(y<.84){const r=legR(y);a=max(a,r[0]+r[1]);zf=max(zf,r[1]+r[2]);zb=max(zb,r[1]-r[2])}
    if(B.br){const q=1-((y-B.by)/B.br)**2;if(q>0){zf=max(zf,B.bz+B.br*Math.pow(q,.8)*.98);a=max(a,B.bx+B.br*sqrt(q)*.9)}}
    eA[i]=a;eF[i]=zf;eR[i]=zb}
  B.E=[eA,eF,eR];
  const per=(y,c)=>{const a=at(eA,y),d=(at(eF,y)+at(eR,y))/2;return 2*PI*sqrt((a*a+d*d)/2)*c*p.height/170*100};
  B.meas=[per(1.2,m?.97:1.10),per(1.04,m?1.0:1.05),per(.87,1.03)].map(v=>Math.round(v));
  if(b>.25)B.meas[1]=Math.round(max(B.meas[1],per(1.0,.985)));
  return B}
function legs(m,f,h,th,lx){const c=m?1.04:1,q=f*.011,k=[[.02,m?.037:.033,-.018],[.09,m?.0385:.034,-.018],[.17,(m?.043:.0385)+q*.3,-.018],[.30,(m?.057:.054)+q,-.020],[.37,(m?.0575:.0545)+q,-.016],[.455,(m?.053:.050)+q*.8,.000],[.53,(m?.060:.0575)+q,.006],[.68,th*.90,.006],[.80,th,.000],[.90,th,.000]];
  return[curve(k.map(v=>[v[0],v[1]])),curve(k.map(v=>[v[0],v[2]])),curve([[.0,lx+.006],[.3,lx+.005],[.45,lx+.004],[.85,lx]])]}
function legR(y){return[at(B.LG[2],y),at(B.LG[0],y),at(B.LG[1],y)]}
function legOld(y){const L=B.leg;for(let i=0;i<8;i+=4)if(y>=L[i+5]){const t=clamp((y-L[i+5])/(L[i+1]-L[i+5]),0,1);return[mix(L[i+4],L[i],t),mix(L[i+7],L[i+3],t),mix(L[i+6],L[i+2],t)]}
  const t=clamp((y-L[13])/(L[9]-L[13]),0,1);return[mix(L[12],L[8],t),mix(L[15],L[11],t),mix(L[14],L[10],t)]}
let T=0;
function cone(x,y,z,ax,ay,az,r1,bx,by,bz,r2){const dx=bx-ax,dy=by-ay,dz=bz-az,px=x-ax,py=y-ay,pz=z-az;T=clamp((px*dx+py*dy+pz*dz)/(dx*dx+dy*dy+dz*dz),0,1);
  return hypot(px-T*dx,py-T*dy,pz-T*dz)-(r1+(r2-r1)*T)}
function ell(x,y,z,cx,cy,cz,a,b,c){x-=cx;y-=cy;z-=cz;const k0=hypot(x/a,y/b,z/c),k1=hypot(x/(a*a),y/(b*b),z/(c*c));return k1<1e-6?-min(a,b,c):k0*(k0-1)/k1}
function loft(x,z,a,f,r){const b=z>0?f:r;if(a<.004||b<.004)return hypot(x,z)+.002;const k0=hypot(x/a,z/b),k1=hypot(x/(a*a),z/(b*b));return k0<.05?-min(a,b)*.9:k0*(k0-1)/k1}
/* части тела: рука (dA, координата sA 0..2), нога */
let sA=0;
function dArm(x,y,z){const a=B.arm,d1=cone(x,y,z,a[0],a[1],a[2],B.ar,a[3],a[4],a[5],B.er),t1=T,d2=cone(x,y,z,a[3],a[4],a[5],B.er,a[6],a[7],a[8],B.wr),t2=T;
  sA=d1<d2?t1:1+t2;return smin(d1,d2,.010)}
function dArmC(x,y,z){const a=B.arm,E=1.3,ex=a[3]+(a[6]-a[3])*E,ey=a[4]+(a[7]-a[4])*E,ez=a[5]+(a[8]-a[5])*E,d1=cone(x,y,z,a[0],a[1],a[2],B.ar,a[3],a[4],a[5],B.er),t1=T,d2=cone(x,y,z,a[3],a[4],a[5],B.er,ex,ey,ez,B.wr-(B.er-B.wr)*.3),t2=T*E;
  sA=d1<d2?t1:1+t2;return smin(d1,d2,.012)}
function dLeg(x,y,z){const q=legR(y);return (hypot(x-q[0],z-q[2],max(0,y-.80))-q[1])*.96;const L=B.leg;return smin(smin(cone(x,y,z,L[0],L[1],L[2],L[3],L[4],L[5],L[6],L[7]),cone(x,y,z,L[4],L[5],L[6],L[7],L[8],L[9],L[10],L[11]),.05),cone(x,y,z,L[8],L[9],L[10],L[11],L[12],L[13],L[14],L[15]),.05)}
function dTorso(x,y,z){let d=max(loft(x,z,at(B.A,y),at(B.F,y),at(B.R,y)),.725-y,y-1.47);
  if(B.br)d=smin(d,ell(x,y,z,B.bx,B.by,B.bz,B.br*.98,B.br*1.04,B.br*.95),.062);return d}
function dBody(X,y,z){const x=abs(X);let d=9;
  if(y>.66&&y<1.55){d=dTorso(x,y,z);const a=dArm(x,y,z);d=smin(d,a,.006+.05*st(1.21,1.34,y));
    const A=B.arm,h=cone(x,y,z,A[6],A[7],A[8],B.wr,A[6]+.004,A[7]-.05,A[8]+.012,.015),h2=ell(x,y,z,A[6]+.005,A[7]-.082,A[8]+.022,.0165,.076,.033),h3=cone(x,y,z,A[6]+.002,A[7]-.045,A[8]+.034,.012,A[6]-.004,A[7]-.095,A[8]+.056,.0085);d=min(d,smin(a,smin(smin(h,h2,.03),h3,.014),.02))}
  if(y<.95){d=smin(d,dLeg(x,y,z),.05);const L=B.leg;d=smin(d,smin(cone(x,y,z,L[12],.052,-.032,.036,L[12]+.012,.024,.115,.022),ell(x,y,z,L[12]+.010,.022,.090,.040,.020,.060),.03),.03);d=max(d,-y)}
  if(y>1.26){const n=cone(x,y,z,0,1.37,-.014,B.m?.058:.048,0,1.52,.002,B.m?.052:.0405);let h=ell(x,y,z,0,1.605,.008,.073,.098,.090);h=smin(h,ell(x,y,z,0,1.545,.034,.047,.062,.054),.045);d=smin(d,smin(n,h,.022),.05)}
  return d}
/* ткань свисает с самых широких мест */
function drape(ease,tight,lo,o={}){const out=[];for(let c=0;c<3;c++){const e=B.E[c],t=new Float32Array(NY);let h=0;for(let i=NY-1;i>=0;i--){const y=i*DY,ez=typeof ease==='function'?ease(y,c):ease,tg=typeof tight==='function'?tight(y):tight;const own=e[i]+ez;h=max(own,h-tg*DY);t[i]=h}
    for(let n=0;n<3;n++){let pr=t[0];for(let i=1;i<NY-1;i++){const v=(pr+2*t[i]+t[i+1])/4;pr=t[i];t[i]=max(v,e[i]+.004)}}
    if(o.flare)for(let i=0;i<NY;i++){const y=i*DY;t[i]+=o.flare*max(0,(o.from||.95)-y)}
    if(o.cinch)for(let i=0;i<NY;i++){const y=i*DY;t[i]=max(e[i]+.005,t[i]-o.cinch*exp(-(((y-(o.cy||1.045))/.05)**2)))}
    out.push(t)}return out}
let fit=[0,0,0];
const fe=y=>y>1.12?fit[0]:y>1.04?mix(fit[1],fit[0],(y-1.04)/.08):y>.87?mix(fit[2],fit[1],(y-.87)/.17):fit[2];
/* верхняя вещь: рукава, горловина, застёжка */
function top(o){const tb=drape(y=>o.ease+fe(y)*(o.fit??1),o.tight,0,o),se=o.se,sl=o.sleeve;const g={y0:o.hem-.02,y1:o.y1||1.5,tb,o};
  g.raw=(X,y,z)=>{const x=abs(X);let d=loft(x,z,at(tb[0],y),at(tb[1],y),at(tb[2],y));
    let n=0;if(o.fold){n=noise(X*13+o.seed,y*3.2,z*13)*o.fold*(.35+1.5*st(1.25,.8,y))+noise(X*9,y*20+X*8,z*9+o.seed)*o.fold*.45}
    if(o.pleat)n+=sin(Math.atan2(X,z)*o.pleat+sin(y*5)*.6)*o.pa*st(.98,.5,y);
    if(o.puff)n-=o.puff*Math.pow(sqrt(sin((y-.02)*PI/o.pw)**2+.02),.7);
    d-=n;
    if(sl){const a=dArmC(x,y,z),s=sA;let e=se*mix(.45,1,st(0,.45,s))+(o.cuff?-o.cuff*st(1.86,1.94,s)+o.cuff*.6*st(1.5,1.82,s):0)+(o.bell||0)*st(.2,2,s);
      let q=a-e;q-=noise(X*9+3,y*(sl>1?24:12),z*9)*(o.fold||0)*.8;if(o.puff)q+=o.puff*.8*Math.pow(sqrt(sin(s*PI*3.2)**2+.02),.7);
      q=smax(q,(s-sl)*.24,.006);if(sl<1)q=max(q,(a-e)*1);
      d=smin(d,q,.005+.06*st(1.2,1.345,y))}
    return rib?d+rib(y):d};
  const rib=o.rib?(y=>st(o.hem+.065,o.hem+.048,y)*o.rib):null;
  g.d=(X,y,z)=>{const x=abs(X);let d=g.raw(X,y,z);
    const w=o.v?(y-o.vy)*o.v:-1;let cut=y-(o.neck-(o.ns??.34)*z);
    if(o.v){if(z>-.01)cut=max(cut,w-x);if(o.lapel&&z>0){const e=x-w,lw=min(o.lapel,(y-o.vy)*.42);if(e>-.01&&y>o.vy)d-=.0065*st(lw,lw-.009,e)*st(1.385,1.375,y+x*.25-.02)}}
    if(o.open!=null&&z>0){const u=o.open+(o.ow||0)*max(0,1.1-y);d=smax(d,u-x,.005)}
    else if(o.zip&&z>0)d+=.005*exp(-((x/.007)**2));
    else if(o.placket&&z>0)d-=.0022*exp(-((x/.015)**4));
    d=smax(d,cut,o.v?.013:.006);
    if(o.collar&&y>1.3){const q=hypot(x,(z+.004)*1.02),ct=o.ct||.0088;let c=smax(abs(q-(o.cr||.060)-.15*max(0,1.40-y))-ct,max(y-((o.ch||1.437)-.30*z),1.345-y),ct*.8);if(o.v&&z>-.02)c=smax(c,w-x,.013);if(o.zip&&z>0)c+=.005*exp(-((x/.007)**2));d=smin(d,c,.010)}
    if(o.turtle&&y>1.3){const c=smax(abs(hypot(x,z+.002)-(B.m?.066:.057))-.009,max(y-(1.475-.12*z),1.36-y),.008);d=smin(d,c,.02)}
    if(o.hood&&y>1.2){const c=smax(cone(x,y,z,0,1.385,-.085,.052,.078,1.395,-.030,.034),-(hypot(x,y-1.44,z+.01)-.066),.015);d=smin(d,c,.025)}
    d=smax(d,o.hem-y,.006);
    return d};
  g.cover=(X,y,z)=>max(o.hem+.003-y,y-(o.neck-(o.ns??.34)*z-.010),o.open!=null&&z>0?o.open+(o.ow||0)*max(0,1.1-y)+.012-abs(X):-1,o.v&&z>0?(y-o.vy)*o.v+.012-abs(X):-1,0*z);
  g.covArm=sl;return g}
function pants(o){const L=B.leg,tb=drape(y=>o.ease+fe(y)*(o.fit??1),o.tight??.9,0);const N=NY,r=new Float32Array(N);let h=0;for(let i=N-1;i>=0;i--){const y=i*DY;if(y>.84){h=0;continue}const q=legR(y)[1]+o.ease+fe(.87)*.5;h=max(q,h-o.lt*DY);r[i]=h+(o.flare||0)*max(0,.6-y)}
  for(let i=0;i<N;i++)if(i*DY>.80)r[i]=r[80]||r[79];
  const g={y0:o.hem-.02,y1:o.waist+.03,o};
  g.raw=(X,y,z)=>{const x=abs(X);let d=9;if(y>.70){d=loft(x,z,at(tb[0],max(y,.86)),at(tb[1],max(y,.84)),at(tb[2],max(y,.84)));d=smax(d,.775-y,.06)}
    if(y<.92){const q=legR(y),rr=at(r,y),cx=q[0]+max(0,rr-q[0]+.002)*st(.82,.55,y),n=noise(X*12+7,y*10,z*12)*o.fold*(1+1.3*st(.25,.06,y)+.8*exp(-(((y-.47)/.07)**2)));
      let l=hypot(x-cx,z-q[2]*.6,max(0,y-.79))-rr-n;if(o.crease)l-=.004*exp(-(((x-cx)/.010)**2));d=smin(d,l,.045*st(.60,.8,y)+.004)}
    return d};
  g.d=(X,y,z)=>{let d=g.raw(X,y,z);const x=abs(X);if(y>o.waist-.042)d-=.0028;
    if(z>0&&y>.80&&y<o.waist-.042)d+=.002*exp(-(((X-.004-.0*y)/.004)**2));
    if(o.pocket&&y>.86&&y<o.waist-.045&&z>0){const q=abs((x-.085-(y-.9)*-.55))-.0;d+=.0025*exp(-((q/.005)**2))}
    return smax(smax(d,y-o.waist,.005),o.hem-y,.005)};g.cover=(X,y)=>max(o.hem+.012-y,y-o.waist+.008);return g}
function skirt(o){const tb=drape(y=>o.ease+fe(y),.12,0,{flare:o.flare,from:.9});const g={y0:o.hem-.02,y1:o.waist+.02,o};
  g.raw=(X,y,z)=>{const th=Math.atan2(X,z),w=st(.97,.45,y);return loft(abs(X),z,at(tb[0],y),at(tb[1],y),at(tb[2],y))-sin(th*o.n+noise(X*4,y*2,z*4)*1.6)*o.pa*w-noise(X*10,y*3,z*10)*.004*w};
  g.d=(X,y,z)=>{let d=g.raw(X,y,z);if(y>o.waist-.035)d-=.003;return smax(smax(d,y-o.waist,.005),o.hem-y,.005)};g.cover=(X,y)=>max(o.hem+.012-y,y-o.waist+.008);return g}
const cone2=(x,z,ax,az,r1,bx,bz,r2)=>{const dx=bx-ax,dz=bz-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1);return hypot(x-ax-t*dx,z-az-t*dz)-(r1+(r2-r1)*t)};
function shoes(o){const cx=B.leg[12],g={y0:-.005,y1:o.h+.03,o},k=B.m?1.06:1;
  const sole=(x,z)=>{x=(x-cx)/k;z/=k;return k*smin(cone2(x,z,0,-.046,.0335,.010,.078,.0415),cone2(x,z,.010,.078,.0415,.004,.128,.0305),.02)};
  const tp=z=>{z/=k;return z>.055?mix(.064,.040,st(.055,.160,z)):mix(.112,.064,st(-.02,.055,z))};
  g.raw=(X,y,z)=>{const x=abs(X),f=sole(x,z),in2=max(0,y-.018);
    let d=smax(f+in2*.16*st(.02,.10,z)+in2*in2*2.2,(y-(o.low?min(tp(z),o.h+.02*st(-.02,-.07,z)):tp(z)))*.8,.030);
    if(!o.low){const r=o.r+B.f*.005,s=max(hypot((x-cx)*1.04,z+.020+.02*max(0,y-.08))-r-.10*max(0,y-.14),y-o.h,.05-y);d=smin(d,s,.035)}
    if(o.low){const u=abs(x-cx-.004);if(z>.004&&z<.075&&u<.017)d-=.0026*max(0,sin((z+y*.5)*2*PI/.0165))*st(.017,.013,u);if(z>.118)d-=.002*st(.118,.124,z)*st(.046,.036,y)}
    if(y<o.sole)d=min(d,f)-.0048;return max(d,-y)};
  g.d=(X,y,z)=>{let d=g.raw(X,y,z);if(o.heel&&y<o.sole)d=max(d,min(.008-y,z+.028,.062-z+9*0,9)>0?min(z+.024,.050-z,.011-y):-1);return d};
  g.cover=(X,y)=>y-o.h+.012;return g}
function beanie(o){const g={y0:1.57,y1:1.76,o};g.raw=g.d=(X,y,z)=>{y+=.022;const x=abs(X);const yy=y+z*.16;let d=ell(x,y,z,0,1.622,.004,.083,.104,.099);const th=Math.atan2(X,z);d-=.0016*sin(th*34)*st(1.735,1.69,y);const c=ell(x,y,z,0,1.61,.006,.090,.135,.106);d=smin(d,max(c,abs(yy-1.647)-.020),.008);return smax(d,1.629-yy,.008)};return g}
function scarf(o,outer){const tb=outer?outer.tb:drape(.02,.2,0),g={y0:.86,y1:1.50,o};const e=outer?.012:.006;
  g.raw=g.d=(X,y,z)=>{const fold=noise(X*16,y*22+X*14,z*16)*.005;const R=.076+(B.m?.012:0),q=hypot(X,(z-.004)*.94)-R;const yy=y-(1.405-.22*z);let d=hypot(max(abs(q)-.006,0),max(abs(yy)-.026,0))-.020;
    const q2=hypot(X,(z-.014)*.9)-R-.016,y2=y-(1.375-.30*z);d=smin(d,hypot(max(abs(q2)-.004,0),max(abs(y2)-.016,0))-.017,.012);
    for(const[s,b]of[[-1,.93],[1,1.03]]){const cx=s*(.040+.10*(1.38-y)*.35),zf=loftZ(tb,cx,y)+e+(s>0?.006:0);if(z>-.02){const t=hypot(max(abs(X-cx)-.034,0),max(abs(z-zf-.004)-.004,0))-.008;d=smin(d,smax(smax(t,y-1.39,.01),b-y,.006),.014)}}
    return d-fold};return g}
const loftZ=(tb,x,y)=>{const a=at(tb[0],y),f=at(tb[1],y);return f*sqrt(max(.1,1-(x/a)**2))};
const G={
 tee:()=>top({ease:.016,tight:.28,hem:.845,neck:1.392,sleeve:.60,se:.017,bell:.02,fold:.0045,seed:1}),
 knit:()=>top({ease:.028,tight:.16,hem:.835,neck:1.45,ns:.12,sleeve:1.97,se:.022,cuff:.014,rib:.009,fold:.006,seed:4,turtle:1}),
 shirt:()=>top({ease:.018,tight:.2,hem:.80,neck:1.42,sleeve:1.97,se:.016,cuff:.008,fold:.006,seed:9,collar:1,v:.42,vy:1.325,placket:1}),
 hoodie:()=>top({ease:.032,tight:.14,hem:.83,neck:1.40,sleeve:1.97,se:.027,cuff:.018,rib:.011,fold:.007,seed:14,hood:1}),
 jeans:()=>pants({ease:.010,lt:.16,hem:.075,waist:1.0,fold:.004,pocket:1}),
 wide:()=>pants({ease:.014,lt:.0,flare:.045,hem:.035,waist:1.045,fold:.005,crease:1}),
 skirt:()=>skirt({ease:.008,flare:.20,hem:.40,waist:1.05,n:11,pa:.009}),
 dress:()=>top({ease:.009,tight:.42,hem:.43,neck:1.45,ns:.12,sleeve:1.97,se:.009,fold:.0035,seed:21,flare:.16,from:.86,pleat:9,pa:.006,turtle:1}),
 coat:()=>top({ease:.044,tight:y=>y>1.0?.10:.02,hem:.36,neck:1.435,sleeve:2.17,se:.033,bell:.006,fold:.004,seed:30,open:.030,ow:.055,v:.23,vy:1.08,lapel:.066,collar:1,cr:.074,flare:.035,from:.9,fit:.6}),
 puffer:()=>top({ease:.034,tight:.12,hem:.80,neck:1.45,ns:.10,sleeve:2.06,se:.028,fold:.003,seed:41,puff:-.018,pw:.082,collar:1,cr:.086,ct:.012,ch:1.478,zip:1,fit:.6}),
 jacket:()=>top({ease:.034,tight:.22,hem:.775,neck:1.435,sleeve:2.08,se:.024,bell:.004,fold:.003,seed:52,open:.012,ow:.07,v:.23,vy:1.06,lapel:.058,collar:1,cr:.072,fit:.6}),
 boots:()=>shoes({h:.20,r:.040,sole:.022,heel:1}),
 sneakers:()=>shoes({h:.078,r:.024,sole:.026,low:1}),
 beanie:()=>beanie({}),scarf:o=>scarf({},o)};
const OUT={coat:1,puffer:1,jacket:1},UP={tee:1,knit:1,shirt:1,hoodie:1,dress:1};
function covered(inner,outer,m){return(x,y,z)=>{const d=inner(x,y,z);if(d>.03||d<-.05)return d;let c=outer.cover(x,y,z);const ax=abs(x);if(y>.66&&ax>.1&&dArmC(ax,y,z)<dTorso(ax,y,z)){if(!outer.covArm)return d;c=(sA-outer.covArm)*.24+.008}return max(d,min(-c,outer.raw(x,y,z)+m))}}
/* surface nets */
function mesh(fn,bb,h){const[x0,y0,z0,x1,y1,z1]=bb,nx=Math.ceil((x1-x0)/h)+1,ny=Math.ceil((y1-y0)/h)+1,nz=Math.ceil((z1-z0)/h)+1,S=nx*ny,V=new Float32Array(S*nz).fill(9);
  const C=4,far=h*C*1.15+.014;
  for(let k=0;k<nz;k+=C)for(let j=0;j<ny;j+=C)for(let i=0;i<nx;i+=C){const c=fn(x0+(i+1.5)*h,y0+(j+1.5)*h,z0+(k+1.5)*h);const k1=min(k+C,nz),j1=min(j+C,ny),i1=min(i+C,nx);
    if(abs(c)>far){if(c<0)for(let c3=k;c3<k1;c3++)for(let b=j;b<j1;b++)for(let a=i;a<i1;a++)V[a+b*nx+c3*S]=-9;continue}
    for(let c3=k;c3<k1;c3++)for(let b=j;b<j1;b++)for(let a=i;a<i1;a++)V[a+b*nx+c3*S]=fn(x0+a*h,y0+b*h,z0+c3*h)}
  const id=new Int32Array(S*nz).fill(-1),P=[],I=[];
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const o=i+j*nx+k*S;let m=0;const v=[V[o],V[o+1],V[o+nx],V[o+nx+1],V[o+S],V[o+S+1],V[o+S+nx],V[o+S+nx+1]];for(let q=0;q<8;q++)if(v[q]<0)m|=1<<q;if(!m||m===255)continue;
    let n=0,sx=0,sy=0,sz=0;for(let q=0;q<8;q++)for(let a=0;a<3;a++){const w=q|(1<<a);if(w===q)continue;const p=v[q],r=v[w];if((p<0)===(r<0))continue;const t=p/(p-r);sx+=(q&1)+(a===0?t:0);sy+=(q>>1&1)+(a===1?t:0);sz+=(q>>2&1)+(a===2?t:0);n++}
    id[o]=P.length/3;P.push(x0+(i+sx/n)*h,y0+(j+sy/n)*h,z0+(k+sz/n)*h)}
  const quad=(a,b,c,d,f)=>{if(a<0||b<0||c<0||d<0)return;f?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const o=i+j*nx+k*S,s=V[o]<0;
    if(s!==(V[o+1]<0))quad(id[o-nx-S],id[o-S],id[o],id[o-nx],s);
    if(s!==(V[o+nx]<0))quad(id[o-1-S],id[o-1],id[o],id[o-S],s);
    if(s!==(V[o+S]<0))quad(id[o-1-nx],id[o-nx],id[o],id[o-1],s)}
  const n=P.length/3,pos=new Float32Array(P),nor=new Float32Array(P.length);const e=.0022;
  for(let i=0;i<n;i++){let x=pos[3*i],y=pos[3*i+1],z=pos[3*i+2];
    for(let q=0;q<2;q++){const v0=q?0:fn(x,y,z);let gx,gy,gz;if(q){gx=fn(x+e,y,z)-fn(x-e,y,z);gy=fn(x,y+e,z)-fn(x,y-e,z);gz=fn(x,y,z+e)-fn(x,y,z-e)}else{gx=2*(fn(x+e,y,z)-v0);gy=2*(fn(x,y+e,z)-v0);gz=2*(fn(x,y,z+e)-v0)}const l=hypot(gx,gy,gz)||1;
      if(q===1){nor[3*i]=gx/l;nor[3*i+1]=gy/l;nor[3*i+2]=gz/l;break}
      if(l/(2*e)<.6)continue;const d=clamp(v0/(l/(2*e)),-h*.4,h*.4);x-=gx/l*d;y-=gy/l*d;z-=gz/l*d;pos[3*i]=x;pos[3*i+1]=y;pos[3*i+2]=z}}
  return{pos,nor,idx:new Uint32Array(I)}}
function front(fn,x,y,far){let z=far||.45;for(let i=0;i<60;i++){const d=fn(x,y,z);if(d<.0008)break;z-=max(d*.7,.0006);if(z<-.1)return null}return z}
function build(p,worn,size,q,only){const wo=worn.outer;body({...p,arms:wo?(wo==='puffer'?.040:.026):worn.top==='hoodie'?.014:.004});
  const tab=SZ[p.sex],ms=B.meas;let rec=tab.findIndex(s=>s[1]>=ms[0]-2&&s[2]>=ms[1]-3&&s[3]>=ms[2]-2);if(rec<0)rec=tab.length-1;
  let si=size==null?rec:clamp(size,0,tab.length-1);const ez=[0,1,2].map(i=>tab[si][i+1]-ms[i]);const k=170/p.height/100/(2*PI);fit=ez.map(e=>clamp((e-1)*k*1.25,-.005,.045));
  const bx=B.arm[6]+.10,h=q,res=[],tr=[];const add=(name,g,fn,bb,h=q)=>{if(only&&g&&'topbottomdressoutershoes'.includes(name)){const q=g.d;fn=name==='shoes'?(x,y,z)=>max(q(x,y,z),-max(hypot(abs(x)-B.leg[12],(z+.020+.02*max(0,y-.08))*(g.o.low?.72:1))-(g.o.low?.026:.033)-.10*max(0,y-.14),.045-y)):(x,y,z)=>max(q(x,y,z),-(g.raw(x,y,z)+(name==='outer'?.016:.011)))}const m=mesh(fn||g.d,bb,h);m.name=name;res.push(m);tr.push(m.pos.buffer,m.nor.buffer,m.idx.buffer);return m};
  const bd=max(...B.E[1])+.12,bk=max(...B.E[2])+.13,box=(g,w)=>[-w,g.y0-.02,-bk,w,g.y1+.03,bd];
  const g={};for(const s in worn)if(worn[s]&&s!=='scarf')g[s]=G[worn[s]]();if(worn.scarf)g.scarf=G.scarf(g.outer||g.top||g.dress);
  const up=g.top||g.dress;
  let bf=dBody;for(const s of['shoes','bottom','top','dress','outer'])if(g[s])bf=covered(bf,g[s],s==='outer'?.018:.010);
  if(!only)add('body',null,bf,[-bx,-.02,-bk,bx,1.74,bd]);
  const wl=max(...B.E[0])+.20;
  if(g.bottom){let f=g.bottom.d;if(g.top)f=covered(f,g.top,.010);if(g.outer)f=covered(f,g.outer,.010);add('bottom',g.bottom,f,box(g.bottom,wl))}
  for(const s of['top','dress'])if(g[s]){let f=g[s].d;if(g.outer)f=covered(f,g.outer,.010);add(s,g[s],f,box(g[s],bx),worn[s]==='shirt'&&q<.01?q*.85:q)}
  if(g.outer)add('outer',g.outer,null,box(g.outer,bx+.05));
  if(g.shoes){let f=g.shoes.d;if(g.bottom&&g.bottom.o.hem<.2)f=covered(f,g.bottom,.006);const c=B.leg[12];add('shoes',g.shoes,f,[-c-.09,-.02,-.12,c+.09,g.shoes.y1+.01,.21],q<.012?q*.62:q*.8)}
  if(g.hat)add('hat',g.hat,null,[-.13,1.55,-.15,.13,1.77,.15]);
  if(g.scarf)add('scarf',g.scarf,null,[-.17,.84,-.17,.17,1.51,bd]);
  const bt=[];const btn=(s,x,y,r)=>{const z=front(g[s].d,x,y);if(z)bt.push({s,x,y,z,r})};
  if(worn.top==='shirt'&&!only||worn.top==='shirt')for(let y=1.30;y>.84;y-=.083)btn('top',0,y,.0055);
  if(worn.bottom==='jeans')btn('bottom',0,.981,.0075);
  if(wo==='coat')for(const y of[1.03,.90,.77])btn('outer',.075+(1.1-y)*.055,y,.0115);
  if(wo==='jacket')for(const y of[1.02,.93])btn('outer',.046+(1.1-y)*.07,y,.009);
  if(wo==='puffer')btn('outer',0,1.385,.007);
  return[{meshes:res,buttons:bt,meas:ms,rec,si,ez,sizes:tab.map(s=>s[0]),bmi:B.bmi,far:bd},tr]}
onmessage=e=>{const m=e.data,t0=performance.now();const[r,t]=build(m.p,m.worn,m.size,m.q,m.only);r.id=m.id;r.ms=performance.now()-t0|0;r.q=m.q;postMessage(r,t)};
