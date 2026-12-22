/* Переключатель языка. Русский текст лежит в HTML, перевод в словаре window.EN ("русская строка": "english").
   Проверка непереведённого: включить EN и посмотреть window.i18nMiss в консоли. */
(function(){
var EN=window.EN||{},CYR=/[А-Яа-яЁё₽]/,ATTR=['placeholder','alt','aria-label','title','content'];
var RATE=window.EN_RATE||50,miss=window.i18nMiss={},texts=new Map(),lang='ru',obs;
function norm(s){return s.replace(/[\s\u00a0]+/g,' ').replace(/\u2011/g,'-').trim()}
function tr(s){var n=norm(s);if(!n)return s;var r=EN[n];
 if(r===undefined){if(!CYR.test(n))return s;
  r=n;(window.EN_RULES||[]).forEach(function(x){r=r.replace(x[0],x[1])});
  r=r.replace(/(\d[\d ]*) ?₽/g,function(_,d){return '$'+Math.round(+d.replace(/ /g,'')/RATE)});
  if(CYR.test(r))miss[n]=1}
 return s.match(/^\s*/)[0]+r+s.match(/\s*$/)[0]}
function text(n){var p=n.parentNode;if(!p||/^(SCRIPT|STYLE|NOSCRIPT)$/.test(p.nodeName))return;
 if(p.closest&&p.closest('[data-keep]'))return;
 var o=texts.get(n);if(!o||n.data!==o.en)o={ru:n.data};o.en=tr(o.ru);
 if(o.en!==o.ru){texts.set(n,o);if(n.data!==o.en)n.data=o.en}}
function attrs(e){ATTR.forEach(function(a){if(!e.hasAttribute(a)||a=='content'&&e.name!='description'&&!/^og:(title|description)$/.test(e.getAttribute('property')||''))return;
 var k='data-ru-'+a,ru=e.getAttribute(k);if(ru===null)ru=e.getAttribute(a);var en=tr(ru);if(en!==ru){e.setAttribute(k,ru);e.setAttribute(a,en)}});
 if(e.dataset&&e.dataset.en&&e.tagName=='IMG'){if(!e.dataset.ruSrc)e.dataset.ruSrc=e.getAttribute('src');e.src=e.dataset.en}}
function walk(root){if(root.nodeType==3)return text(root);if(root.nodeType!=1)return;attrs(root);
 var w=document.createTreeWalker(root,5),n;while(n=w.nextNode())n.nodeType==3?text(n):attrs(n)}
function links(){document.querySelectorAll('a[data-lang-link]').forEach(function(a){a.href=a.getAttribute('href').split('?')[0]+(lang=='en'?'?lang=en':'?lang=ru')})}
function set(l,save){if(l=='en'&&!window.EN&&window.EN_SRC){var sc=document.createElement('script');sc.src=window.EN_SRC;sc.onload=function(){EN=window.EN;set(l,save)};document.head.appendChild(sc);return}lang=l=='en'?'en':'ru';if(obs)obs.disconnect();
 if(lang=='en'){walk(document.documentElement);
  obs=obs||new MutationObserver(function(ms){ms.forEach(function(m){if(m.type=='characterData')text(m.target);else m.addedNodes.forEach(walk)})});
  obs.observe(document.documentElement,{childList:true,characterData:true,subtree:true})}
 else{texts.forEach(function(o,n){if(n.data===o.en)n.data=o.ru});texts.clear();
  document.querySelectorAll('*').forEach(function(e){ATTR.forEach(function(a){var v=e.getAttribute('data-ru-'+a);if(v!==null)e.setAttribute(a,v)});if(e.dataset.ruSrc)e.src=e.dataset.ruSrc})}
 document.documentElement.lang=lang;links();
 document.querySelectorAll('[data-set-lang]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.setLang==lang)});
 if(save){try{localStorage.setItem('lang',lang)}catch(e){}
  var u=new URL(location.href);u.searchParams.set('lang',lang);try{history.replaceState(null,'',u)}catch(e){}}
 window.siteLang=lang;document.dispatchEvent(new CustomEvent('langchange',{detail:lang}))}
window.setLang=function(l){set(l,true)};
document.addEventListener('click',function(e){var b=e.target.closest('[data-set-lang]');if(b)set(b.dataset.setLang,true)});
var q=new URLSearchParams(location.search).get('lang'),st=null;try{st=localStorage.getItem('lang')}catch(e){}
var nav=/^(ru|uk|be|kk|ky|uz|tg|tt|ba)/i.test(navigator.language||'')?'ru':'en';
set(/^(ru|en)$/.test(q||'')?q:st||nav,false)})();
