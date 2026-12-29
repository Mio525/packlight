'use strict';
const $=s=>document.querySelector(s);
const sample=()=>({need:[12,8,4],demo:true,items:[
 ['Crispbread','Хлібці',0,0,20],['Dry rice','Сухий рис',0,2,4],
 ['Bean pouch','Пакет квасолі',1,0,10],['Tinned beans','Консервована квасоля',1,1,14],
 ['Fruit cup','Фрукти у стаканчику',2,0,12],['Tinned peaches','Консервовані персики',2,1,12]
].map(([en,uk,kind,tier,qty])=>({en,uk,kind,tier,qty}))});
let data=sample(),uk=false,saved=true,cached=location.protocol==='file:',outage=false;
try{
 const raw=JSON.parse(localStorage.getItem('packlight.1'));
 if(raw && Array.isArray(raw.data?.items)&&raw.data.need.length===3){data=raw.data;uk=raw.uk;}
}catch{saved=false}
const tr=(a,b)=>uk?b:a;
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const label=x=>esc(tr(x.en,x.uk));
const kinds=()=>tr(['Staple','Protein','Fruit or veg'],['Основа','Білковий продукт','Фрукти чи овочі']);
const modes=()=>tr(['No tools','Can opener only','Full kitchen'],['Без знарядь','Лише відкривачка','Обладнана кухня']);
const needs=()=>tr(['Easy-open, ready to eat','No cooking or added water','Opener, stove, pot and safe water'],['Готова їжа, легко відкрити','Без готування й додавання води','Відкривачка, плита, посуд і питна вода']);
const tags=()=>tr(['Easy-open','Needs opener','Needs kitchen'],['Легко відкрити','Потрібна відкривачка','Потрібна кухня']);
const svg=(d)=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
const icons=[
 svg('<path d="M12 22V3m0 9Q3 11 4 4q7 1 8 8Zm0 6q9-1 8-8-7 1-8 8Z"/>'),
 svg('<path d="M3 12C4 2 14 1 19 5s2 10-3 10c-4-1-3 7-9 5q-5-2-4-8Zm4 0q1-4 4-4"/>'),
 svg('<path d="M12 8C-1 1 3 23 10 21l2-1 2 1c7 2 11-20-2-13Zm0 0-2-6m3 4q0-5 6-4-1 4-6 4Z"/>')];
const printIcon=svg('<path d="M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6Zm11-2h1"/>');
const editIcon=svg('<path d="m4 16 12-12 4 4L8 20l-5 1ZM14 6l4 4"/>');
const modal=$('#modal');
const button=(id,title,cls='')=>'<button class="'+cls+'" id="'+id+'">'+title+'</button>';
function step(id,value,name){
 return '<div class="step"><button aria-label="− '+name+'" data-step="-1">−</button><input type="number" inputmode="numeric" min="0" max="999" id="'+id+'" aria-label="'+name+'" value="'+value+'"><button aria-label="+ '+name+'" data-step="1">+</button></div>';
}
function draw(){
 document.documentElement.lang=uk?'uk':'en';
 $('#guide').textContent=tr('Field guide','Довідка');
 $('#lang').textContent=tr('Українська','English');
 $('#app').innerHTML=`<div class="heading"><div><h1>${tr('Food parcel planner','Планування наборів')}</h1>
 <p>${tr('Match food donations to the tools people have during a blackout.','Доберіть продукти з урахуванням доступу до кухні під час відключень.')}</p></div>
 <div class="actions">${button('example',tr('Load example','Приклад'))}${button('clear',tr('Start empty','Очистити'),'outline')}</div></div>
 <div class="grid"><div class="inputs"><section><div class="title"><h2>${tr('Requests','Заявки')}</h2><span id="flag"></span></div>
 ${modes().map((name,i)=>`<div class="row"><div class="desc"><b>${name}</b><small>${needs()[i]}</small></div>${step('n'+i,data.need[i],name)}</div>`).join('')}
 </section><section><div class="title"><h2>${tr('Food stock','Запаси')}</h2>${button('add',tr('+ Add food','+ Додати'),'outline')}</div>
 <p>${tr('Count sealed, shelf-stable units. Check each label first.','Рахуйте запаковані одиниці, що не потребують холодильника. Перевірте етикетки.')}</p>
 ${data.items.map((x,i)=>`<div class="row"><span class="food f${x.kind}">${icons[x.kind]}</span><button class="desc" data-edit="${i}" aria-label="${tr('Edit','Змінити')} ${label(x)}"><b>${label(x)} ${editIcon}</b><small>${kinds()[x.kind]} · ${tags()[x.tier]}</small></button>${step('i'+i,x.qty,label(x))}</div>`).join('')}
 </section></div><aside><section class="result"><div class="hero"><div><h2>${tr('Parcels ready','Готові набори')}</h2><strong id="number" aria-live="polite"></strong></div><img src="box.svg" alt=""></div>
 <div class="plan"><div id="bar"></div><div id="coverage"></div>
 <label class="toggle"><input id="outage" type="checkbox" ${outage?'checked':''}><span>${tr('Simulate a kitchen outage','Змоделювати відключення')}<small>${tr('Move kitchen requests to opener only','Перевести кухні в групу з відкривачкою')}</small></span></label>
 <div id="restock"></div>${button('list',tr('View packing list','Переглянути список')+' <span>→</span>','primary wide')}
 <details id="compare"><summary>${tr('Compare packing methods','Порівняти методи')}</summary><div id="baseline"></div></details></div></section>
 <div class="note">${tr('One parcel = one staple, one protein and one fruit or vegetable. A packing rule only. Check diets, allergies and portions with recipients.','Набір містить основу, білковий продукт та фрукти чи овочі. Це лише правило пакування. Уточніть дієту, алергії та розміри порцій.')}</div>
 <small id="status"></small></aside></div>`;
 refresh();
}
function status(){
 if($('#status'))$('#status').textContent=[cached?tr('Offline ready','Доступно офлайн'):'',saved?tr('Saved on this device','Збережено на пристрої'):tr('Session only','Лише цей сеанс')].filter(Boolean).join(' · ');
}
function demand(){
 let [a,b,c]=data.need;
 return outage?[a,b+c,0]:[a,b,c];
}
function refresh(){
 try{localStorage.setItem('packlight.1',JSON.stringify({uk,data}))}catch{saved=false}
 status();
 const q=demand(), p=plan(q,data.items), simple=plan(q,data.items,true);
 $('#flag').textContent=data.demo?tr('Example data','Приклад'):tr('Your data','Ваші дані');
 $('#number').innerHTML=p.count+' <em>/ '+p.total+'</em>';
 $('#bar').innerHTML='<i style="width:'+(100*p.count/(p.total||1))+'%"></i>';
 $('#coverage').innerHTML=p.groups.map((g,i)=>`<div class="line"><span>${modes()[i]}</span><b class="${g.count<q[i]?'short':''}">${g.count} / ${q[i]}</b></div>`).join('');
 $('#restock').innerHTML=!p.total?tr('Enter requests to begin.','Введіть кількість заявок.'):p.count===p.total?'<b>✓ '+tr('All requests covered','Усі заявки виконано')+'</b>':`<b>${tr('Request these easy-open units','Запросіть готові продукти, які легко відкрити')}</b><p>${p.missing.map((v,i)=>v?v+' × '+kinds()[i]:'').filter(Boolean).join(' · ')}</p><small>${tr('Minimum additions to cover every request.','Мінімальне поповнення для всіх заявок.')}</small>`;
 $('#baseline').innerHTML=`<p>${tr('Kitchen first, shelf order','Спочатку кухні, за порядком на полиці')} <b>${simple.count} / ${p.total}</b></p><p>Packlight <b>${p.count} / ${p.total}</b></p><p>${tr('The comparison gives kitchens first pick, then opener users, then people without tools. It takes the first usable item in each category, top to bottom. Packlight starts with the fewest tools and uses the most demanding compatible stock first. This is a simulation.','Для порівняння спочатку забезпечуємо кухні, далі людей з відкривачкою, потім без знарядь. Беремо перший придатний продукт у кожній категорії. Packlight починає з тих, хто має найменше знарядь, і спершу використовує сумісні продукти з найвищими вимогами. Це модель.')}</p>`;
 $('#list').disabled=!p.total;
}
function show(title,body){
 modal.innerHTML='<div class="title"><h2 id="dialogTitle">'+title+'</h2><button aria-label="'+tr('Close','Закрити')+'" id="close">×</button></div>'+body;
 modal.showModal();modal.scrollTop=0;
}
function list(){
 const q=demand(),p=plan(q,data.items), items=data.items;
 const html=`<p>${data.demo?tr('Example data','Приклад'):tr('Your data','Ваші дані')} · ${outage?tr('Outage simulation','Модель відключення')+' · ':''}${p.count} / ${p.total}</p>
 ${p.groups.map((g,i)=>q[i]?`<section><h3>${modes()[i]} · ${g.count} / ${q[i]}</h3><small>${needs()[i]}</small>
 ${g.batches.map(b=>`<label class="batch"><input type="checkbox"><b>${b.n} ×</b><span>${b.ids.map(j=>label(items[j])).join(' + ')}</span></label>`).join('')}
 ${q[i]>g.count?'<p class="short">'+tr('Unfilled','Бракує наборів')+' · '+(q[i]-g.count)+'</p>':''}</section>`:'' ).join('')}
 <h3>${tr('Stock left over','Залишок')}</h3><p>${p.left.map((n,i)=>n?n+' × '+label(items[i]):'').filter(Boolean).join(' · ')||'–'}</p>
 <div class="note">${$('#restock').innerHTML}</div><p>${tr('Each row is a batch. Pack one of each listed item per parcel. Verify equipment, package instructions, portions and allergies at handoff.','Кожен рядок — партія. До набору покладіть по одній одиниці кожного вказаного продукту. Перевірте знаряддя, інструкції, порції та алергії під час видачі.')}</p>`;
 $('#paper').innerHTML='<h1>Packlight</h1>'+html;
 show(tr('Packing list','Список пакування'),html+button('print',printIcon+tr('Print or save PDF','Друк або PDF'),'primary wide'));
}
function edit(i){
 const x=data.items[i]||{en:'',uk:'',qty:1,kind:0,tier:0};
 const options=(arr,id)=>'<select name="'+id+'">'+arr.map((a,j)=>'<option value="'+j+'" '+(x[id]===j?'selected':'')+'>'+a+'</option>').join('')+'</select>';
 show(i<0?tr('Add food','Додати продукт'):tr('Edit food','Змінити продукт'),`<form><label>${tr('Food name','Назва')}<input required name="food" maxlength="44" value="${label(x)}" pattern=".*\\S.*"></label>
 <label>${tr('Category','Категорія')}${options(kinds(),'kind')}</label>
 <label>${tr('Minimum equipment','Мінімальне обладнання')}${options(needs().map((v,k)=>tags()[k]+' · '+v),'tier')}</label>
 <label>${tr('Units','Кількість')}<input required name="qty" type="number" min="0" max="999" value="${x.qty}"></label>
 <p>${tr('Choose easy-open only if the label permits eating as sold without tools, heat or added water. Exclude products needing refrigeration. Do not enter personal details.','Позначайте як легкі для відкривання лише готові продукти, що не потребують знарядь, підігріву чи води. Не додавайте продукти, які слід охолоджувати, або особисті дані.')}</p>
 <button class="primary wide">${tr('Save food','Зберегти')}</button></form>`+(i>=0?button('remove',tr('Remove from stock','Вилучити із запасів'),'short'):''));
 if(i>=0)$('#remove').onclick=()=>{data.items.splice(i,1);modal.close();draw()};
 $('form').onsubmit=e=>{
  e.preventDefault();const fd=new FormData(e.target),name=fd.get('food').trim();
  if(!name)return;
  const same=name===tr(x.en,x.uk);
  data.items[i<0?data.items.length:i]={en:same?x.en:name,uk:same?x.uk:name,kind:+fd.get('kind'),tier:+fd.get('tier'),qty:+fd.get('qty')};
  modal.close();draw();
 };
}
function guide(){
 show(tr('Field guide','Довідка'),tr(`<h3>Ask what people can use</h3><p>Count requests for one supplemental parcel each. If equipment is uncertain, select the least equipped group that fits. For a stove without an opener, use “No tools” as a conservative fallback. The simulation assumes kitchens retain an opener.</p>
 <h3>Check the food</h3><p>Use only pantry-approved, intact shelf-stable units of appropriate size. Confirm the label permits the intended preparation. Tap a food name to edit its category or equipment. Each unit fills only one slot. This tool does not check allergens, nutrition, food safety or individual suitability.</p>
 <h3>Pack and ask again</h3><p>Start empty for a real shift. Print the list, check each batch and offer swaps. A shortfall means a full set cannot be packed under these rules. Never use it to deny aid. Recheck access and offer alternatives.</p>
 <h3>Privacy and evidence</h3><p>Plans stay in this browser. No accounts or tracking. After the first online load, check for “Offline ready”. Example counts are fictional. Read about the problem below.</p>`,`<h3>Запитайте про умови</h3><p>Рахуйте заявки на один додатковий набір. Якщо не впевнені, обирайте менше обладнання. Якщо є плита, але немає відкривачки, оберіть «Без знарядь». Модель відключення передбачає, що відкривачка залишиться.</p>
 <h3>Перевірте продукти</h3><p>Використовуйте лише перевірені цілі упаковки відповідного розміру без потреби в охолодженні. Читайте інструкції. Натисніть назву, щоб змінити категорію чи вимоги. Один продукт заповнює одну позицію. Застосунок не перевіряє алергени, харчову цінність, безпечність чи індивідуальні потреби.</p>
 <h3>Пакуйте разом</h3><p>Очистіть приклад перед роботою. Роздрукуйте список, перевірте партії та пропонуйте заміни. Якщо не вистачає повних наборів, шукайте альтернативи. Не відмовляйте людям у допомозі через результат розрахунку.</p>
 <h3>Дані та джерела</h3><p>Дані залишаються в браузері. Без реєстрації та відстеження. Після завантаження перевірте статус «Доступно офлайн». Кількості у прикладі вигадані.</p>`)+
 '<p><a href="https://www.wfp.org/countries/ukraine" target="_blank" rel="noopener">WFP Ukraine ↗</a> · <a href="https://rifoodbank.org/additional-programs/" target="_blank" rel="noopener">Rhode Island Community Food Bank ↗</a></p>');
}
document.addEventListener('input',e=>{
 const el=e.target;
 if(!el.closest('.step'))return;
 const v=Math.max(0,Math.min(999,Math.floor(Number(el.value)||0)));
 if(el.value!==''&&Number(el.value)!==v)el.value=v;
 const i=+el.id.slice(1);
 if(el.id[0]==='n') data.need[i]=v;else data.items[i].qty=v;
 refresh();
});
document.addEventListener('focusout',e=>{if(e.target.matches('.step input')&&!e.target.value)e.target.value=0});
document.addEventListener('click',e=>{
 const b=e.target.closest('button'); if(!b)return;
 if(b.dataset.step){
   const el=b.parentNode.querySelector('input');el.value=+el.value+(+b.dataset.step);el.dispatchEvent(new Event('input',{bubbles:true}));return;
 }
 if(b.dataset.edit!==undefined)return edit(+b.dataset.edit);
 switch(b.id){
 case 'lang': uk=!uk;draw();break;
 case 'add':edit(-1);break;
 case 'list':list();break;
 case 'print':window.print();break;
 case 'guide':guide();break;
 case 'close':modal.close();break;
 case 'example':case 'clear':
   show(tr('Replace this plan?','Замінити цей план?'),'<p>'+tr('Current requests and food stock will be replaced.','Поточні заявки та запаси буде замінено.')+'</p>'+button('replace',b.textContent,'primary wide'));
   $('#replace').onclick=()=>{data=b.id==='example'?sample():{need:[0,0,0],items:[],demo:false};outage=false;modal.close();draw()};break;
 }
});
document.addEventListener('change',e=>{if(e.target.id==='outage'){outage=e.target.checked;refresh()}});
draw();
if(!cached && 'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{cached=true;status()}).catch(()=>{});
