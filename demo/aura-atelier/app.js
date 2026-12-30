'use strict';
const categories=['Популярное','Волосы','Окрашивание','Ногти','Брови и ресницы','Макияж'];
const services=[
{id:'haircut',cat:'Волосы',name:'Стрижка и укладка',price:3200,min:75,desc:'Консультация, мытьё, индивидуальная форма и укладка.'},
{id:'style',cat:'Волосы',name:'Укладка',price:2200,min:45,desc:'Мягкий объём и форма на каждый день или особый случай.'},
{id:'care',cat:'Волосы',name:'Восстанавливающий уход',price:2900,min:60,desc:'Уход для блеска, мягкости и защиты волос.'},
{id:'tone',cat:'Окрашивание',name:'Тонирование',price:4300,min:90,desc:'Освежение оттенка и выразительный естественный блеск.'},
{id:'color',cat:'Окрашивание',name:'Сложное окрашивание',price:9500,min:180,desc:'Персональная цветовая карта и плавные переходы.'},
{id:'root',cat:'Окрашивание',name:'Окрашивание корней',price:4900,min:105,desc:'Мягкое выравнивание тона у корней.'},
{id:'manicure',cat:'Ногти',name:'Маникюр с покрытием',price:2600,min:75,desc:'Аккуратная обработка, форма и стойкое покрытие.'},
{id:'natural',cat:'Ногти',name:'Маникюр без покрытия',price:1800,min:45,desc:'Чистая форма, уход и натуральный финиш.'},
{id:'pedicure',cat:'Ногти',name:'Педикюр с покрытием',price:3400,min:90,desc:'Комплексный уход и выбранный оттенок.'},
{id:'brow',cat:'Брови и ресницы',name:'Архитектура бровей',price:1200,min:40,desc:'Подбор формы, моделирование и уход.'},
{id:'browtone',cat:'Брови и ресницы',name:'Брови · форма и цвет',price:1800,min:45,desc:'Естественный оттенок с учётом черт лица.'},
{id:'lash',cat:'Брови и ресницы',name:'Ламинирование ресниц',price:2800,min:60,desc:'Мягкий изгиб и выразительный взгляд.'},
{id:'makeup',cat:'Макияж',name:'Дневной макияж',price:2900,min:60,desc:'Свежий тон, деликатные акценты и естественный финиш.'},
{id:'evening',cat:'Макияж',name:'Вечерний образ',price:4100,min:90,desc:'Макияж с акцентами, подобранными к событию.'}
];
const masters=[{id:'any',name:'Любой свободный',initial:'A'},{id:'vera',name:'Вера',initial:'В'},{id:'mila',name:'Мила',initial:'М'},{id:'nina',name:'Нина',initial:'Н'}];
const q=s=>document.querySelector(s), qa=s=>Array.from(document.querySelectorAll(s));
const currency=n=>new Intl.NumberFormat('ru-RU').format(n)+' ₽';
const duration=n=>{const h=Math.floor(n/60),m=n%60;return [h?h+' ч':'',m?m+' мин':''].filter(Boolean).join(' ')||'0 мин'};
const escapeHTML=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const getService=id=>services.find(s=>s.id===id);
const getMaster=id=>masters.find(m=>m.id===id)?.name||'Любой свободный';
let selected=new Set(), activeCategory='Популярное';
let step=0,chosenDate='',chosenTime='',chosenMaster='any',customer={name:'',phone:'',consent:false},lastBooking=null;
let stored=[];try{const data=JSON.parse(localStorage.getItem('aura-visits-v1')||'[]');if(Array.isArray(data))stored=data.filter(b=>b&&typeof b.id==='string'&&Array.isArray(b.services));}catch(e){}
const sum=()=>Array.from(selected).reduce((a,id)=>a+(getService(id)?.price||0),0);
const totalMin=()=>Array.from(selected).reduce((a,id)=>a+(getService(id)?.min||0),0);
const checkIcon=q('#icon-check').innerHTML;
function toast(message){q('#toast').textContent=message;q('#toast').classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>q('#toast').classList.remove('show'),2100);}
function renderCatalog(){
q('#categories').innerHTML=categories.map(c=>'<button class="category-btn '+(activeCategory===c?'active':'')+'" data-cat="'+escapeHTML(c)+'" aria-pressed="'+(activeCategory===c)+'">'+escapeHTML(c)+'</button>').join('');
const visible=activeCategory==='Популярное'?['haircut','tone','manicure','brow','lash','makeup'].map(getService):services.filter(s=>s.cat===activeCategory);
q('#service-list').innerHTML=visible.map(s=>'<article class="service-row"><div><h3>'+s.name+'</h3><p>'+s.desc+'</p></div><div class="service-price"><strong>'+currency(s.price)+'</strong><small>'+duration(s.min)+'</small></div><button class="add-btn '+(selected.has(s.id)?'selected':'')+'" data-service="'+s.id+'" aria-label="'+(selected.has(s.id)?'Убрать ':'Добавить ')+s.name+'" aria-pressed="'+selected.has(s.id)+'">'+(selected.has(s.id)?'−':'+')+'</button></article>').join('')+(activeCategory==='Популярное'?'<p class="tiny">Полный список процедур — в категориях и при онлайн-записи.</p>':'');
renderBasket();}
function renderBasket(){
q('#basket-items').innerHTML=selected.size?Array.from(selected).map(id=>{const s=getService(id);return '<div class="basket-item"><span>'+s.name+'</span><button aria-label="Убрать '+s.name+'" data-service="'+id+'">×</button></div>'}).join(''):'<p class="empty">Добавьте процедуру, чтобы увидеть расчёт.</p>';
q('#basket-price').textContent=currency(sum());q('#basket-duration').textContent=selected.size?selected.size+' '+(selected.size===1?'услуга':selected.size<5?'услуги':'услуг')+' · '+duration(totalMin()):'Пока ничего не выбрано';
q('#mobile-total').textContent=selected.size?currency(sum()):'От 1 200 ₽';
const count=q('.visit-count');count.textContent=stored.length;count.hidden=!stored.length;
}
function toggleService(id){if(!getService(id))return;let added=!selected.has(id);added?selected.add(id):selected.delete(id);chosenTime='';renderCatalog();if(q('#booking').open&&step===1)renderModal();else toast(added?'Услуга добавлена':'Услуга удалена');}
const dateKey=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dates=()=>{let now=new Date();return Array.from({length:7},(_,i)=>{let d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i+1,12);return d;});};
const dateDisplay=key=>{if(!key)return 'Не выбрано';const d=new Date(key+'T12:00:00');return new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',weekday:'short'}).format(d)};
const toMinutes=t=>Number(t.slice(0,2))*60+Number(t.slice(3,5));
const fmtTime=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
function timeSlots(){const min=totalMin(), day=dates().findIndex(d=>dateKey(d)===chosenDate);const slots=[];for(let t=9*60;t+min<=21*60;t+=30){const virtualBusy=(day+Math.floor(t/30))%8===0;let conflict=stored.some(b=>b.date===chosenDate&&(chosenMaster==='any'||b.master==='any'||b.master===chosenMaster)&&toMinutes(b.time)<t+min&&toMinutes(b.time)+b.duration>t);slots.push({time:fmtTime(t),available:!virtualBusy&&!conflict})}return slots;}
function saveVisits(){try{localStorage.setItem('aura-visits-v1',JSON.stringify(stored));return true;}catch(e){return false;}}
function openBooking(){step=1;chosenDate='';chosenTime='';chosenMaster='any';customer={name:'',phone:'',consent:false};openModal();}
let previousFocus=null;
function openModal(){const dialog=q('#booking');if(!dialog.open){previousFocus=document.activeElement;dialog.showModal();document.body.style.overflow='hidden';}renderModal();q('.close-btn').focus();}
function closeModal(){q('#booking').close();}
function setStep(n){step=n;renderModal();q('#booking-content').scrollTop=0;const heading=q('#modal-title');if(heading){heading.tabIndex=-1;heading.focus();}}
function summaryHTML(){return '<div class="summary"><strong>'+currency(sum())+'</strong>'+duration(totalMin())+' · '+selected.size+' усл.</div>';}
function review(b){const price=b?.price??sum(),mins=b?.duration??totalMin(),ids=b?.services??Array.from(selected),date=b?.date??chosenDate,time=b?.time??chosenTime,master=b?.master??chosenMaster;return '<div class="review-box"><div><span>Услуги</span><strong>'+ids.map(id=>getService(id)?.name||'Услуга').map(escapeHTML).join(', ')+'</strong></div><div><span>Дата и время</span><strong>'+escapeHTML(dateDisplay(date))+' · '+escapeHTML(time||'—')+'</strong></div><div><span>Мастер</span><strong>'+escapeHTML(getMaster(master))+'</strong></div><div><span>Продолжительность</span><strong>'+duration(mins)+'</strong></div><div><span>Итого</span><strong>'+currency(price)+'</strong></div></div>';}
function renderModal(){
const content=q('#booking-content'),footer=q('#booking-footer'),kicker=q('#modal-kicker'),progress=q('#progress-fill');
kicker.textContent=step===0?'ЛИЧНЫЙ ВИЗИТ / AURA':step===4?'ГОТОВО / AURA':'ОНЛАЙН-ЗАПИСЬ · ШАГ '+step+' ИЗ 3';
progress.style.width=step===0||step===4?'100%':step*100/3+'%';
if(step===1){
content.innerHTML='<h2 id="modal-title">С чего начнём?</h2><p>Выберите одну или несколько процедур.</p>'+categories.slice(1).map(cat=>'<div class="booking-cat">'+cat+'</div>'+services.filter(s=>s.cat===cat).map(s=>'<button class="booking-service '+(selected.has(s.id)?'selected':'')+'" data-service="'+s.id+'" aria-pressed="'+selected.has(s.id)+'"><span><strong>'+s.name+'</strong><small>'+duration(s.min)+'</small></span><span>'+currency(s.price)+'<i class="check">'+(selected.has(s.id)?checkIcon:'+')+'</i></span></button>').join('')).join('');
footer.innerHTML=summaryHTML()+'<button class="btn dark" data-next="2" '+(!selected.size||totalMin()>12*60?'disabled':'')+'>Выбрать дату</button>';
if(totalMin()>720)content.insertAdjacentHTML('beforeend','<p class="error">Слишком много процедур для одного дня. Уберите часть из списка.</p>');
}else if(step===2){
if(!chosenDate)chosenDate=dateKey(dates()[0]);
content.innerHTML='<h2 id="modal-title">Когда удобно?</h2><p>Доступные окна для вашей продолжительности визита. Мастера и расписание условные.</p><span class="booking-label">Мастер</span><div class="master-grid">'+masters.map(m=>'<button class="master '+(m.id===chosenMaster?'active':'')+'" data-master="'+m.id+'" aria-pressed="'+(m.id===chosenMaster)+'"><span>'+m.initial+'</span>'+m.name+'</button>').join('')+'</div><span class="booking-label">Дата</span><div class="date-grid">'+dates().map(d=>'<button class="date '+(dateKey(d)===chosenDate?'active':'')+'" data-date="'+dateKey(d)+'" aria-label="'+dateDisplay(dateKey(d))+'" aria-pressed="'+(dateKey(d)===chosenDate)+'"><small>'+new Intl.DateTimeFormat('ru-RU',{weekday:'short'}).format(d)+'</small><strong>'+d.getDate()+'</strong><small>'+new Intl.DateTimeFormat('ru-RU',{month:'short'}).format(d)+'</small></button>').join('')+'</div><span class="booking-label">Время начала</span><div class="time-grid">'+timeSlots().map(s=>'<button class="time '+(s.time===chosenTime?'active':'')+'" data-time="'+s.time+'" aria-pressed="'+(s.time===chosenTime)+'" '+(!s.available?'disabled':'')+'>'+s.time+'</button>').join('')+'</div>';
footer.innerHTML='<button class="btn outline" data-next="1">Назад</button>'+summaryHTML()+'<button class="btn dark" data-next="3" '+(!chosenTime?'disabled':'')+'>Далее</button>';
}else if(step===3){
content.innerHTML='<h2 id="modal-title">Почти готово.</h2><p>Проверьте детали и оставьте тестовые данные. Они сохраняются только в вашем браузере.</p>'+review()+'<form id="visit-form"><label class="field"><span>Имя</span><input id="name" name="name" type="text" autocomplete="given-name" placeholder="Например, Анна" maxlength="70" required value="'+escapeHTML(customer.name)+'"></label><label class="field"><span>Телефон</span><input id="phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" placeholder="+7 (999) 000-00-00" maxlength="25" required value="'+escapeHTML(customer.phone)+'"></label><label class="check-label"><input id="consent" type="checkbox" '+(customer.consent?'checked':'')+' required><span>Я понимаю, что это демонстрационная запись, не отправляемая в реальный салон.</span></label><p class="error" id="form-error" role="alert"></p></form>';
footer.innerHTML='<button class="btn outline" data-next="2">Назад</button><button class="btn dark" type="submit" form="visit-form">Подтвердить демо</button>';
}else if(step===4){
content.innerHTML='<div class="success-icon">'+checkIcon+'</div><h2 id="modal-title">Время для себя.</h2><p>Демо-запись создана'+(lastBooking.persisted?' и сохранена в браузере.':' в текущем сеансе. Хранилище браузера недоступно.')+' Никаких сообщений не отправлено, оплата не списана.</p>'+review(lastBooking);
footer.innerHTML='<button class="btn outline" data-calendar="'+lastBooking.id+'">В календарь</button><button class="btn dark" data-visits>Мои записи</button>';
}else{
content.innerHTML='<h2 id="modal-title">Мои записи.</h2><p>Ваши демо-визиты хранятся только в этом браузере.</p>'+(stored.length?stored.map(b=>'<div class="booking-card"><h3>'+escapeHTML(dateDisplay(b.date))+' · '+escapeHTML(b.time)+'</h3><p>'+b.services.map(id=>escapeHTML(getService(id)?.name||'Услуга')).join(' · ')+'</p><p>'+duration(b.duration)+' · '+currency(b.price)+' · '+escapeHTML(getMaster(b.master))+'</p><div class="booking-card-buttons"><button data-calendar="'+escapeHTML(b.id)+'">Добавить в календарь</button><button data-cancel="'+escapeHTML(b.id)+'">Отменить демо-запись</button></div></div>').join(''):'<div class="empty-visits">У вас пока нет сохранённых визитов.</div>');
footer.innerHTML='<button class="btn outline" data-close>Закрыть</button><button class="btn dark" data-book>Новая запись</button>';
}}
function confirmVisit(e){e.preventDefault();const name=q('#name').value.trim(),phone=q('#phone').value.trim(),digits=phone.replace(/\D/g,'');if(name.length<2||digits.length<10||digits.length>15||!q('#consent').checked){q('#form-error').textContent='Укажите имя, номер из 10–15 цифр и подтвердите демо-режим.';return;}if(!chosenTime||!timeSlots().some(s=>s.time===chosenTime&&s.available)){q('#form-error').textContent='Это время больше недоступно. Вернитесь к выбору времени.';return;}
const b={id:'AURA-'+Date.now().toString(36),name,phone,services:Array.from(selected),price:sum(),duration:totalMin(),date:chosenDate,time:chosenTime,master:chosenMaster};stored.push(b);lastBooking={...b,persisted:saveVisits()};selected.clear();renderCatalog();setStep(4);}
function calendar(id){const b=stored.find(x=>x.id===id)||lastBooking;if(!b)return;const start=new Date(b.date+'T'+b.time+':00+05:00'),end=new Date(start.getTime()+b.duration*60000);const stamp=d=>d.toISOString().replace(/[-:]|\.\d{3}/g,'');const esc=s=>String(s).replace(/[,;\\]/g,m=>'\\'+m).replace(/\n/g,'\\n');const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//AURA Atelier Demo//RU','BEGIN:VEVENT','UID:'+b.id+'@aura-demo','DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(start),'DTEND:'+stamp(end),'SUMMARY:'+esc('AURA Atelier (демо-визит)'),'DESCRIPTION:'+esc(b.services.map(x=>getService(x)?.name).join(', ')+'; демонстрация, реального визита нет.'),'END:VEVENT','END:VCALENDAR'].join('\r\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar;charset=utf-8'}));a.download='aura-demo.ics';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000);toast('Файл календаря подготовлен');}
let cancelPending='';
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
if(b.matches('[data-cat]')){activeCategory=b.dataset.cat;renderCatalog();}
else if(b.matches('[data-service]')){toggleService(b.dataset.service);}
else if(b.matches('[data-book]'))openBooking();
else if(b.matches('[data-visits]')){step=0;openModal();}
else if(b.matches('[data-close]'))closeModal();
else if(b.matches('[data-next]')&&!b.disabled)setStep(Number(b.dataset.next));
else if(b.matches('[data-master]')){chosenMaster=b.dataset.master;chosenTime='';renderModal();}
else if(b.matches('[data-date]')){chosenDate=b.dataset.date;chosenTime='';renderModal();}
else if(b.matches('[data-time]')&&!b.disabled){chosenTime=b.dataset.time;renderModal();}
else if(b.matches('[data-calendar]'))calendar(b.dataset.calendar);
else if(b.matches('[data-cancel]')){
if(cancelPending!==b.dataset.cancel){cancelPending=b.dataset.cancel;b.textContent='Подтвердить отмену';setTimeout(()=>{if(cancelPending===b.dataset.cancel){cancelPending='';if(b.isConnected)b.textContent='Отменить демо-запись';}},5000);return;}
stored=stored.filter(x=>x.id!==b.dataset.cancel);saveVisits();cancelPending='';renderBasket();renderModal();toast('Демо-запись отменена');}
});
document.addEventListener('submit',e=>{if(e.target.id==='visit-form')confirmVisit(e)});
document.addEventListener('input',e=>{if(e.target.id==='name')customer.name=e.target.value;if(e.target.id==='phone')customer.phone=e.target.value;if(e.target.id==='consent')customer.consent=e.target.checked;});
q('#booking').addEventListener('close',()=>{document.body.style.overflow='';if(previousFocus?.isConnected)previousFocus.focus();previousFocus=null;});
q('#booking').addEventListener('click',e=>{if(e.target===q('#booking'))closeModal()});
const menu=q('.menu-btn');menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',!open);menu.setAttribute('aria-label',open?'Открыть меню':'Закрыть меню');q('.nav').classList.toggle('open',!open);});
qa('.nav a').forEach(a=>a.addEventListener('click',()=>{menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Открыть меню');q('.nav').classList.remove('open')}));
renderCatalog();
