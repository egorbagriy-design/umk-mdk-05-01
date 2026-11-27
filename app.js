
// Safe DOM helpers used instead of innerHTML
function el(tag, text){const n=document.createElement(tag); if(text!==undefined) n.textContent=text; return n;}
function setElementContent(container, items){container.replaceChildren(...items.map(([tag,text])=>el(tag,text)));}
function setReportContent(container, html){const t=document.createElement('template');t.innerHTML=html;container.replaceChildren(t.content.cloneNode(true));}

// Event delegation replaces inline onclick/oninput/onchange handlers
document.addEventListener('click', function(e){
  const node=e.target.closest('[data-action]'); if(!node) return;
  const action=node.dataset.action;
  if(action==='filterItems') filterItems();
  else if(action==='resetItems') resetItems();
  else if(action==='choose') choose(node.dataset.kind, node);
  else if(action==='buildSubmissionPDF') buildSubmissionPDF();
  else if(action==='resetSubmission') resetSubmission();
  else if(action==='selectSubmissionWork') selectSubmissionWork(Number(node.dataset.work));
});
document.addEventListener('input', function(e){
  if(e.target.id==='q' || e.target.dataset.action==='filterItems') filterItems();
});
document.addEventListener('change', function(e){
  if(e.target.id==='kind' || e.target.id==='sem' || e.target.id==='workSelect') {
    filterItems();
    if(e.target.id==='workSelect') updateSubmissionTask();
  }
});
window.addEventListener('DOMContentLoaded', function(){
  if(typeof initSubmissionForm==='function') initSubmissionForm();
  if(typeof updateSubmissionTask==='function') updateSubmissionTask();
});


function filterItems(){let q=document.getElementById('q').value.toLowerCase(),k=document.getElementById('kind').value,s=document.getElementById('sem').value,shown=0,total=0;document.querySelectorAll('.searchable').forEach(e=>{total++;let ok=(!q||e.innerText.toLowerCase().includes(q))&&(k==='all'||e.dataset.kind===k)&&(s==='all'||e.dataset.sem===s);e.classList.toggle('hidden',!ok);if(ok)shown++});let r=document.getElementById('resultCount');if(r)r.textContent='Найдено материалов: '+shown+' из '+total}
function resetItems(){document.getElementById('q').value='';document.getElementById('kind').value='all';document.getElementById('sem').value='all';filterItems()}
function choose(k,b){document.querySelectorAll('.tabs button').forEach(x=>x.classList.remove('active'));b.classList.add('active');document.getElementById('kind').value=k;filterItems()}

const practicalSubmissionData={"1": {"title": "Исследование предметной области", "prompt": "Укажите конкретную организацию/процесс, источник каждого факта, дату наблюдения или интервью. Приложите обезличенные заметки/фрагменты материалов. Отделите подтверждённые факты от предположений.", "defense": "Какая информация получена из первичного источника? Что оказалось неожиданным? Какой вывод изменился после проверки?"}, "2": {"title": "Устройства сбора информации", "prompt": "Выберите конкретное устройство или датчик, укажите модель/тип, измеряемый параметр, принцип действия, формат данных и ограничения. Приложите собственную фотографию/скриншот спецификации и таблицу тестовых наблюдений.", "defense": "Как устройство может ошибаться? Как проверяли достоверность показаний?"}, "3": {"title": "Экономическая эффективность ИС", "prompt": "Укажите исходные данные, период расчёта, источник каждой цифры, формулы, разовые и текущие затраты. Сделайте расчёт в таблице и проведите сценарий изменения одного параметра на 10–20%.", "defense": "Какое допущение сильнее всего влияет на итог? Что изменится, если оно неверно?"}, "4": {"title": "Архитектура ИС", "prompt": "Опишите пользователей, компоненты, ответственность каждого компонента, каналы обмена и выбранную архитектуру. Приложите собственную схему и объясните один отвергнутый вариант.", "defense": "Какой компонент станет узким местом? Как система поведёт себя при его отказе?"}, "5": {"title": "Выбор средств проектирования", "prompt": "Сравните не менее трёх конкретных инструментов по заранее заданным критериям. Укажите версии, цены/лицензии, функции, ограничения и результаты собственного пробного действия в каждом инструменте.", "defense": "Какой критерий изменил ваш выбор? Почему ближайшая альтернатива не подошла?"}, "6": {"title": "Моделирование бизнес-процессов BPMN", "prompt": "Укажите реальный сценарий и роли участников. Представьте AS-IS и TO-BE, подпишите условия шлюзов, исключения и точки передачи ответственности. Приложите исходный файл диаграммы или скриншот редактора.", "defense": "Покажите ветвь исключения. Почему выбран именно такой тип шлюза?"}, "7": {"title": "Управление качеством процесса", "prompt": "Определите измеримый показатель качества, формулу, источник данных, период и целевое значение. Приложите заполненную таблицу наблюдений или обоснованный учебный набор данных с пометкой, что он учебный.", "defense": "Как отличить симптом от причины? Как проверите, что улучшение реально сработало?"}, "8": {"title": "Реинжиниринг методом интеграции", "prompt": "Опишите два или более разрозненных процесса/сервиса, дублируемые операции и точки обмена. Покажите текущий и интегрированный процесс, владельцев данных и риски интеграции.", "defense": "Какие данные становятся единым источником истины? Что произойдёт при недоступности интеграции?"}, "9": {"title": "Требования безопасности ИС", "prompt": "Опишите активы, роли, угрозы, уязвимости, последствия и меры защиты. Для каждой меры укажите, какую угрозу она снижает и как её проверить. Не используйте реальные пароли или персональные данные.", "defense": "Почему скрытие кнопки не является контролем доступа? Как проверить права на серверной стороне?"}, "10": {"title": "Сжатие бизнес-процессов", "prompt": "Выберите процесс и покажите исходные этапы, ожидания и передачи. Предложите горизонтальное или вертикальное сжатие, сравните длительность/число шагов до и после и укажите новые риски.", "defense": "Какую передачу или согласование вы убрали? Не возник ли новый риск контроля?"}, "11": {"title": "Спецификация ИС и ER-модель", "prompt": "Зафиксируйте индивидуальную предметную область, требования с ID, сценарии, сущности, атрибуты, PK/FK и кратности связей. Приложите ER-диаграмму и таблицу трассировки «требование — данные — проверка».", "defense": "Объясните одну связь и покажите, как исключается дублирование данных."}, "12": {"title": "Функциональное описание и UML", "prompt": "Постройте Use Case, Class и Sequence для одного и того же сценария. Добавьте предусловия, основной и альтернативный поток; проверьте согласованность акторов, классов и сообщений.", "defense": "Покажите одно сообщение Sequence и объясните, какой сценарный шаг оно реализует."}, "13": {"title": "Руководство по инсталляции", "prompt": "Подготовьте воспроизводимую инструкцию с версиями ПО, требованиями среды, этапами установки, проверкой запуска и устранением типичной ошибки. Приложите скриншоты собственного тестового развёртывания.", "defense": "Как другой человек проверит успешную установку? Как диагностировать ошибку подключения?"}, "14": {"title": "Руководство пользователя", "prompt": "Опишите конкретную пользовательскую задачу пошагово, используйте фактические названия элементов интерфейса, предусловия, результат и действия при ошибке. Приложите скриншоты собственного интерфейса.", "defense": "Как изменится инструкция для пользователя с другой ролью? Что делать при ошибке на шаге 3?"}, "15": {"title": "Автоматизированное документирование", "prompt": "Выберите инструмент, создайте небольшой проект/модель, настройте генерацию документации и сравните автоматически полученный результат с ручной правкой. Приложите исходный файл и фрагмент результата.", "defense": "Какие сведения инструмент не смог корректно вывести и почему?"}, "16": {"title": "Проектирование ИС и IDEF0", "prompt": "Укажите цель и точку зрения. Создайте A-0, ICOM, декомпозицию 3–5 работ, проверьте балансировку и составьте дерево узлов. Приложите исходник диаграмм.", "defense": "Покажите одну стрелку ICOM и объясните, почему это вход, управление, выход или механизм."}, "17": {"title": "Пользовательская документация", "prompt": "Подготовьте комплект документов для конкретной роли: краткое руководство, сценарии, описание ошибок и FAQ. Проведите проверку инструкции на другом пользователе и зафиксируйте затруднения.", "defense": "Какой шаг оказался неоднозначным для тестового пользователя и как вы его исправили?"}, "18": {"title": "Оценка целесообразности и эффективности", "prompt": "Сравните варианты решения, затраты жизненного цикла, измеримые и косвенные выгоды, риски и сценарии. Укажите источники цен и допущения, обоснуйте рекомендацию.", "defense": "При каком изменении условий проект перестанет быть целесообразным?"}};
function submissionEscape(value){return String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function selectedTaskData(){const n=document.getElementById('workSelect').value;return practicalSubmissionData[n]||null;}
function updateSubmissionTask(){
 const n=document.getElementById('workSelect').value, data=selectedTaskData(), box=document.getElementById('taskBrief');
 if(!data){box.classList.add('hidden');return;}
 box.classList.remove('hidden');
 setElementContent(box, [['h4','Индивидуальная направленность задания: '+data.title],['p','Что необходимо показать: '+data.prompt],['p','Вопрос для защиты: '+data.defense],['p','Важно: в отчёте должны быть ваши конкретные исходные данные, промежуточные результаты и объяснение решений. Общие определения из интернета не подтверждают выполнение работы.']]);
 document.getElementById('defenseQuestion1').firstChild.textContent='Вопрос 1. Объясните одно конкретное решение из вашей работы и покажите, где оно отражено в приложенном результате. ';
 document.getElementById('defenseQuestion2').firstChild.textContent='Вопрос 2. '+data.defense+' ';
}
document.getElementById('workSelect').addEventListener('change',updateSubmissionTask);
document.getElementById('evidenceFiles').addEventListener('change',function(){
 const box=document.getElementById('evidencePreview');box.replaceChildren();
 const files=Array.from(this.files||[]);
 if(files.length>5){alert('Можно загрузить не более пяти изображений.');this.value='';return;}
 files.forEach(f=>{if(!f.type.startsWith('image/'))return;const url=URL.createObjectURL(f);const img=document.createElement('img');img.src=url;img.alt=f.name;box.appendChild(img);});
});
function getSubmissionValue(id){const e=document.getElementById(id);if(!e)return '';return e.type==='checkbox'?(e.checked?'Да':'Нет'):e.value.trim();}
function printField(title,id){return '<h3>'+submissionEscape(title)+'</h3><div class="print-answer">'+submissionEscape(getSubmissionValue(id))+'</div>';}
function readImageFile(file){return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve({name:file.name,data:r.result});r.onerror=reject;r.readAsDataURL(file);});}
async function buildSubmissionPDF(){
 const form=document.getElementById('studentSubmission');
 if(!form.reportValidity()){alert('Заполните все обязательные поля и отметьте подтверждения.');return;}
 const files=Array.from(document.getElementById('evidenceFiles').files||[]);
 if(files.length<1||files.length>5){alert('Для отчёта необходимо приложить от 1 до 5 изображений-доказательств.');return;}
 const oversized=files.find(f=>f.size>5*1024*1024);
 if(oversized){alert('Файл '+oversized.name+' превышает 5 МБ. Уменьшите изображение и загрузите его повторно.');return;}
 const n=document.getElementById('workSelect').value,data=selectedTaskData();
 const name=getSubmissionValue('studentName'),group=getSubmissionValue('studentGroup');
 const workTitle=data?data.title:'Практическая работа №'+n;
 const images=await Promise.all(files.map(readImageFile));
 const fields=[
 ['Поставленная задача','problem'],['Индивидуальные исходные данные','inputData'],['Проверка данных и допущения','assumptions'],
 ['Шаг 1','step1'],['Шаг 2','step2'],['Шаг 3','step3'],['Шаг 4','step4'],
 ['Принятое решение и альтернативы','decision'],['Трудность, ошибка и исправление','errorFix'],
 ['Условие проверки','testInput'],['Ожидаемый результат','expected'],['Фактический результат','actual'],['Вывод по проверке','testConclusion'],
 ['Исходные файлы, отправляемые отдельно','sourceFiles'],
 ['Ответ на вопрос 1','defense1'],['Ответ на вопрос 2','defense2'],
 ['Использование ИИ и сторонних материалов','aiDisclosure'],['Изменение условий и влияние на решение','reflection']
 ];
 let report='<article class="print-report"><h1>ОТЧЁТ О ВЫПОЛНЕНИИ ПРАКТИЧЕСКОЙ РАБОТЫ</h1><p style="text-align:center">МДК.05.01 «Проектирование и дизайн информационных систем»</p>';
 report+='<div class="print-meta"><div><b>Студент:</b> '+submissionEscape(name)+'</div><div><b>Группа:</b> '+submissionEscape(group)+'</div><div><b>Практическая работа:</b> №'+submissionEscape(n)+'</div><div><b>Дата:</b> '+submissionEscape(getSubmissionValue('workDate'))+'</div><div><b>Вариант:</b> '+submissionEscape(getSubmissionValue('studentVariant'))+'</div><div><b>Преподаватель:</b> '+submissionEscape(getSubmissionValue('teacherName')||'не указан')+'</div></div>';
 report+='<h2>Индивидуальная задача</h2><p><b>'+submissionEscape(data.title)+'</b></p><p>'+submissionEscape(data.prompt)+'</p>';
 report+='<h2>Описание выполнения</h2>';
 fields.forEach(([label,id])=>{report+=printField(label,id);});
 report+='<h2>Доказательства выполнения</h2><p>Изображения, приложенные студентом к форме:</p><div class="evidence-print">';
 images.forEach(img=>{report+='<div><img src="'+img.data+'" alt="'+submissionEscape(img.name)+'"><p>'+submissionEscape(img.name)+'</p></div>'; });
 report+='</div><h2>Подтверждение самостоятельности</h2><p>Студент подтвердил, что может объяснить представленные результаты и продемонстрировать исходные файлы: <b>'+getSubmissionValue('authorship')+'</b>.</p><p>Студент подтвердил отсутствие паролей и закрытых персональных данных в отчёте: <b>'+getSubmissionValue('privacy')+'</b>.</p>';
 report+='<h2>Лист оценивания преподавателя</h2><table style="width:100%;border-collapse:collapse" border="1" cellpadding="6"><tr><th>Критерий</th><th>Максимум</th><th>Баллы</th><th>Комментарий</th></tr><tr><td>Теория и связь с лекциями</td><td>15</td><td></td><td></td></tr><tr><td>Полнота и правильность выполнения</td><td>30</td><td></td><td></td></tr><tr><td>Качество артефактов</td><td>25</td><td></td><td></td></tr><tr><td>Обоснование решений и проверка</td><td>15</td><td></td><td></td></tr><tr><td>Оформление и защита</td><td>15</td><td></td><td></td></tr><tr><th>Итого</th><th>100</th><th></th><th></th></tr></table>';
 report+='<div class="signatures"><div>Преподаватель: ________________________</div><div>Дата проверки: ________________________</div></div><p class="footer-note">Отчёт сформирован в электронном УМК локально в браузере. Изображения включены в документ. Исходные редактируемые файлы при необходимости передаются преподавателю отдельными вложениями. Наличие отчёта само по себе не подтверждает самостоятельность: преподаватель может провести устную защиту и попросить изменить или объяснить элемент работы.</p></article>';
 const target=document.getElementById('submission-print');setReportContent(target, report);target.setAttribute('aria-hidden','false');
 const oldTitle=document.title;document.title=(name.split(' ')[0]||'Студент')+'_ПР'+n+'_МДК0501';
 document.body.classList.add('printing');
 const restore=()=>{document.body.classList.remove('printing');target.setAttribute('aria-hidden','true');document.title=oldTitle;window.removeEventListener('afterprint',restore);};
 window.addEventListener('afterprint',restore);
 window.print();
 setTimeout(()=>{if(document.body.classList.contains('printing'))restore();},120000);
}
function selectSubmissionWork(n){
 const sel=document.getElementById('workSelect');sel.value=String(n);updateSubmissionTask();
 document.getElementById('submission-form').scrollIntoView({behavior:'smooth',block:'start'});
}
function resetSubmission(){
 if(!confirm('Очистить все заполненные поля формы?'))return;
 document.getElementById('studentSubmission').reset();
 document.getElementById('taskBrief').classList.add('hidden');
 document.getElementById('evidencePreview').replaceChildren();
}

