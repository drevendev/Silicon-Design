'use strict';
const pages = [
  ["exchange","Nightjar","Лавка фонарей","Lantern exchange","Пять силуэтов. Выбранный фонарь виден и в окне осмотра, и на тропе.","Follow five distinct lanterns from shelf to inspection and onto the path.",105,"decisions/exchange.html?lang=ru"],
  ["foundry","Signal Foundry","Мастерская","Lens furnace","Заказ у печи и следующий рецепт разделены. Руда ведёт на склад.","Separate work in the furnace from the next recipe. The ore opens stock.",104,"foundry/index.html?lang=ru"],
  ["mosslight","Mosslight","Свет у моста","Bridge light","Рецепт, расход и крюк видны вместе. После размещения меняется вся сцена.","Keep the recipe, cost and empty hook in view. Hanging the lantern changes the scene.",108,"specimen.html?example=mosslight"],
  ["range","Signal Foundry","Последняя стрела","The last arrow","Выстрел оставляет след на самой мишени. Счёт сохраняется в истории.","The arrow lands on the target. History keeps the score.",104,"foundry/range.html?lang=ru"],
  ["tree","Signal Foundry","Карта прицелов","Sight tree","После выстрела куплено «Стекло» и выбран обзор. При смене ширины ветка остаётся в кадре.","After claiming the shot, buy Glass and select Overview. The branch stays in frame on resize.",104,"foundry/range.html?lang=ru"],
  ["harbour","Nightjar","Последний переход","Last crossing","Путь судна, оставшиеся ходы и стоимость перехода видны рядом.","Keep the destination, turns remaining and crossing cost together.",106,"decisions/harbour.html?lang=ru"],
  ["quay","Nightjar","Торговый причал","Trading quay","У двух продавцов один фонарь. Остатки и цены относятся к конкретной партии.","Both vendors sell the same lamp. Each offer keeps its own price and stock.",105,"decisions/quay.html?lang=ru"],
  ["dock","Nightjar","Сухой док","Dry dock","На доске видны пустые места, материалы и номера ячеек. Итог хода можно проверить.","Read empty positions, materials and coordinates before checking the turn record.",106,"decisions/drydock.html"],
  ["market","Quartermaster","Девять товаров","Nine offers","Каждому товару соответствует свой предмет. Девять предложений помещаются на экране 1080 × 800.","Nine distinct goods fit together at 1080 × 800.",107,"capacity.html?lang=ru"],
  ["catalog","Quartermaster","Каталог","Catalogue","Изображения следуют за предметами при поиске и сортировке 96 позиций.","The pictures stay with their items when filtering and sorting 96 entries.",107,"capacity.html?case=catalog&lang=ru"],
  ["workshop","Common Workshop","Запасы мастерской","Bench supplies","Цены, скидка и количество относятся к конкретной детали. Перед оплатой виден точный итог.","Keep stock, price and discount tied to the part. Confirm the exact total.",107,"craft/workshop.html"],
  ["dispatch","Dispatch","Адрес доставки","Delivery address","Предмет из заказа виден рядом с запиской клиента и выбором между 18 и 18а.","Compare 18 with 18a beside the repaired object and customer note.",108,"specimen.html?example=dispatch"],
  ["chart","Holloway","Ремонты за квартал","Quarterly repairs","Рост с 20 до 30 ремонтов в месяц и итог за квартал сверяются с таблицей.","Compare the rise from 20 to 30 monthly repairs with the table and quarter total.",109,"craft/chart.html"],
  ["links","Reading room","Ритм предложений","Sentence length","Три отрывка одинаковой длины в предложениях. Среднее число слов видно по единой шкале.","Compare average sentence lengths on one scale across three samples of 24 sentences.",109,"craft/links.html"],
  ["desk","Nightjar","Стол подготовки","Document desk","У рабочего пространства свой цвет и порядок действий. Владелец операции виден при переключении.","Keep the task owner visible when switching workspaces.",106,"decisions/desk.html?lang=ru"],
  ["bench","Nightjar","Проверка отображения","Inspection bench","Измерительный холст сохранён. У каждого из четырёх упражнений свой номер.","Keep the measurement canvas intact. Number the four inspection tasks.",106,"decisions/transition-review.html"],
  ["controls","Nightjar","Проверка элементов","Control stress","Поле ввода, плотность и демонстрации ошибок разделены. Намеренные ошибки сохранены.","Separate density, input and deliberate failure demonstrations.",106,"decisions/controls.html"],
  ["plain","Nightjar / plain","Простой вариант","Plain","Автономный HTML включает все пять фонарей и фон рынка.","A single offline HTML file contains the whole market and all five lamps.",105,"decisions/exchange-plain.html"],
  ["engraved","Nightjar / engraved","Гравировка","Engraved","Автономный HTML включает все пять фонарей и фон рынка.","A single offline HTML file contains the whole market and all five lamps.",105,"decisions/exchange-engraved.html"],
  ["luminous","Nightjar / luminous","Свечение","Luminous","Автономный HTML включает все пять фонарей и фон рынка.","A single offline HTML file contains the whole market and all five lamps.",105,"decisions/exchange-luminous.html"]
];
const $ = id => document.getElementById(id);
const query = new URLSearchParams(location.search);
const ru = query.get('lang')==='ru';
const t = (en,rus) => ru ? rus : en;
let index = Math.max(0,pages.findIndex(row=>row[0]===query.get('view')));
let mobile = query.get('width')==='390';
document.documentElement.lang = t('en','ru');
$('language').textContent = t('Русский','English');
$('language').lang = t('ru','en');
$('prev').ariaLabel = t('Previous example','Предыдущий пример');
$('next').ariaLabel = t('Next example','Следующий пример');
$('example').ariaLabel = t('Choose example','Выбрать пример');
$('hint').textContent = t('Open either capture at full size. Both were taken in Chromium with reduced motion.',
  'Нажмите на снимок, чтобы открыть его целиком. Оба сделаны в Chromium с уменьшенной анимацией.');
const ordinal = n=>String(n+1).padStart(2,'0');
pages.forEach((row,i)=>$('example').add(new Option(ordinal(i)+' / '+t(row[3],row[2]),i)));
function show() {
  const [id,project,titleRu,titleEn,detailRu,detailEn,issue,path] = pages[index];
  const title = t(titleEn,titleRu);
  $('example').value = index;
  $('project').textContent = ordinal(index)+' / '+pages.length+'   '+project;
  document.title = title+' / Silicon Design';
  $('title').textContent = title;
  $('note').textContent = t(detailEn,detailRu);
  $('issue').textContent = t('Finding','Задача')+' #'+issue;
  $('issue').href = 'https://github.com/drevendev/Silicon-Design/issues/'+issue;
  $('live').href = '../'+path;
  $('live').textContent = id==='tree'?t('Open the range','Открыть тир'):t('Open live example','Открыть пример');
  $('wide').setAttribute('aria-pressed',String(!mobile));
  $('phone').setAttribute('aria-pressed',String(mobile));
  $('pair').classList.toggle('mobile',mobile);
  const width = mobile ? 390 : 1280;
  for (const [phase,caption] of [['before',t('Before','До')],['after',t('After','После')]]) {
    const link = $(phase), img = link.querySelector('img');
    link.querySelector('strong').textContent = caption;
    img.alt = title+' / '+caption;
    img.width = width;
    img.style.aspectRatio = width+'/'+(mobile?844:840);
    link.href = img.src = phase+'/'+id+width+'.jpg';
  }
  const link = lang=>`?lang=${lang}&view=${id}&width=${width}`;
  $('language').href = link(t('ru','en'));
  if(location.protocol!=='file:') history.replaceState(null,'',link(document.documentElement.lang));
}
$('example').onchange = e=>{index=Number(e.target.value);show();};
$('prev').onclick = ()=>{index=(index+pages.length-1)%pages.length;show();};
$('next').onclick = ()=>{index=(index+1)%pages.length;show();};
$('wide').onclick = ()=>{mobile=false;show();};
$('phone').onclick = ()=>{mobile=true;show();};
show();
