(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  // Use the same backend as app.js so the license and quota account are shared.
  const API='https://yandex-homework-ai.onrender.com';
  const subjects=['Математика','Русский язык','Литература','История','Обществознание','Информатика','Физика','Химия','Биология','География','Английский язык','Другой предмет'];
  const names={notes:'Создать конспект',report:'Создать доклад',slides:'Создать презентацию',quiz:'Начать тренировку',plan:'Составить план'};
  const result=$('study-result'),form=$('study-form'),status=$('study-status');
  let tab='studio',studioType='notes',examType='quiz',busy=false,data=null,owner='',answers=[],position=0,finished=false;
  function node(tag,text,cls){const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;}
  function button(text,fn,cls='secondary'){const b=node('button',text,cls);b.type='button';b.addEventListener('click',fn);return b;}
  function credential(){return {key:localStorage.getItem('yhai_license_key')||'',device:localStorage.getItem('yhai_device_id')||''};}
  function identity(){const c=credential();return c.key+'\u0000'+c.device;}
  function resetResult(){data=null;answers=[];position=0;finished=false;result.replaceChildren();result.classList.add('hidden');status.textContent='';}
  function syncAccount(){const now=identity();if(now!==owner){owner=now;resetResult();}const trial=credential().key.startsWith('TRIAL-');$('study-lock').classList.toggle('hidden',!trial);form.classList.toggle('hidden',trial);return !trial;}
  function activeType(){return tab==='studio'?studioType:examType;}
  function update(){
    document.querySelectorAll('[data-study-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.studyTab===tab)));
    document.querySelectorAll('[data-study-type]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.studyType===studioType)));
    document.querySelectorAll('[data-exam-type]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.examType===examType)));
    $('study-types').classList.toggle('hidden',tab!=='studio');$('study-exam-fields').classList.toggle('hidden',tab!=='exam');$('study-grade-label').classList.toggle('hidden',tab==='exam');$('study-count-label').classList.toggle('hidden',activeType()!=='slides');
    const other=$('study-subject').querySelector('option:last-child');other.disabled=tab==='exam';if(other.disabled&&other.selected)$('study-subject').selectedIndex=0;
    $('study-hint').textContent=tab==='exam'?'Авторские тренировки ИИ, не официальные варианты ФИПИ. Проверяй ответы. Генерация учитывается в общих лимитах токенов.':'Материал создаёт ИИ. Проверяй факты и не добавляй личные данные. Генерация учитывается в общих лимитах токенов.';
    $('study-generate').textContent=busy?'✦ Создаём материал…':'✦ '+names[activeType()];
  }
  function changeType(fn){if(busy)return;fn();resetResult();update();}
  for(const s of subjects){const o=node('option',s);o.value=s;$('study-subject').append(o);}
  for(let i=1;i<=11;i++){const o=node('option',String(i));o.value=String(i);$('study-grade').append(o);}$('study-grade').value='9';
  document.querySelectorAll('[data-study-tab]').forEach(b=>b.addEventListener('click',()=>{if(tab!==b.dataset.studyTab)changeType(()=>tab=b.dataset.studyTab);}));
  document.querySelectorAll('[data-study-type]').forEach(b=>b.addEventListener('click',()=>{if(studioType!==b.dataset.studyType)changeType(()=>studioType=b.dataset.studyType);}));
  document.querySelectorAll('[data-exam-type]').forEach(b=>b.addEventListener('click',()=>{if(examType!==b.dataset.examType)changeType(()=>examType=b.dataset.examType);}));
  document.querySelector('[data-screen="study"]').addEventListener('click',()=>{syncAccount();update();});
  window.addEventListener('storage',syncAccount);$('change-license').addEventListener('click',syncAccount);
  function setBusy(v){busy=v;form.querySelectorAll('button,textarea,select').forEach(el=>{el.disabled=v;});document.querySelectorAll('[data-study-tab]').forEach(b=>b.disabled=v);update();}
  function showResult(){result.classList.remove('hidden');result.replaceChildren();if(data.type==='quiz'){renderQuiz();return;}
    result.append(node('h2',data.title));
    if(data.slides){data.slides.forEach((s,i)=>{const card=node('article',null,'study-slide');card.append(node('small',`СЛАЙД ${i+1} / ${data.slides.length}`),node('h3',s.title));const ul=node('ul');for(const b of s.bullets)ul.append(node('li',b));card.append(ul);result.append(card);});}
    else result.append(node('div',data.text,'study-text'));
    const actions=node('div',null,'study-actions');const save=button(data.slides?'Скачать PPTX':'Скачать Word',async()=>{if(!data||identity()!==owner)return;save.disabled=true;const snapshot=data;try{await window.StudyExport.download(snapshot);}catch(e){status.textContent=e.message||'Не удалось скачать файл.';}finally{save.disabled=false;}},'primary');
    const copy=button('Копировать',async()=>{try{if(!data||identity()!==owner)return;const text=data.title+'\n\n'+(data.text||data.slides.map(s=>s.title+'\n'+s.bullets.join('\n')).join('\n\n'));await navigator.clipboard.writeText(text);copy.textContent='Скопировано';}catch{status.textContent='Не удалось скопировать. Используй скачивание.';}});
    actions.append(save,button('Скачать TXT',()=>{if(data&&identity()===owner)window.StudyExport.text(data);}),copy);result.append(actions,node('p','Проверяй факты и дорабатывай материалы самостоятельно.','study-warning'));
  }
  function renderQuiz(){
    result.replaceChildren();result.append(node('h2',data.title));
    if(finished){const score=data.questions.reduce((n,q,i)=>n+(answers[i]===q.correct?1:0),0);result.append(node('div',`${score} / ${data.questions.length}`,'study-score'),node('p',score===5?'Отличный результат!':'Разбери ошибки и повтори тему.'));
      data.questions.forEach((q,i)=>{const r=node('article',null,'study-review');r.append(node('b',`${answers[i]===q.correct?'✓':'✗'} ${i+1}. ${q.question}`),node('p','Твой ответ: '+q.options[answers[i]]),node('p','Правильный ответ: '+q.options[q.correct]),node('p',q.explanation));result.append(r);});result.append(button('Повторить этот тест',()=>{answers=[];position=0;finished=false;renderQuiz();},'primary full'));return;}
    const q=data.questions[position];const p=node('progress',null,'study-progress');p.max=data.questions.length;p.value=position+1;p.setAttribute('aria-label','Прогресс тренировки');result.append(node('p',`Вопрос ${position+1} из ${data.questions.length}`,'muted'),p,node('p',q.question,'study-question'));
    const choices=node('div');const next=button(position===data.questions.length-1?'Проверить ответы':'Следующий вопрос',()=>{if(!Number.isInteger(answers[position]))return;if(position===data.questions.length-1)finished=true;else position++;renderQuiz();},'primary full');next.disabled=!Number.isInteger(answers[position]);q.options.forEach((v,i)=>{const b=button(v,()=>{answers[position]=i;Array.from(choices.children).forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));next.disabled=false;},'study-answer');b.setAttribute('aria-pressed',String(answers[position]===i));choices.append(b);});result.append(choices,next);
  }
  form.addEventListener('submit',async e=>{e.preventDefault();if(busy||!syncAccount())return;const c=credential(),id=identity();if(!c.key||!c.device){status.textContent='Сначала активируй лицензию.';return;}const type=activeType(),topic=$('study-topic').value.trim();if(!topic){status.textContent='Укажи тему.';return;}
    const body={type,topic,subject:$('study-subject').value,grade:tab==='exam'?($('study-exam').value==='ОГЭ'?9:11):Number($('study-grade').value)};
    if(type==='slides')body.count=Number($('study-count').value);if(tab==='exam'){body.exam=$('study-exam').value;body.difficulty=$('study-difficulty').value;}
    resetResult();setBusy(true);status.textContent='ИИ готовит материал. Не отправляй повторный запрос.';
    try{const response=await fetch(API+'/study/generate',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json',Authorization:'Bearer '+c.key,'X-Device-ID':c.device},body:JSON.stringify(body)});const payload=await response.json().catch(()=>({error:'Не удалось получить ответ сервера.'}));if(identity()!==id)return;if(!response.ok)throw new Error(payload.error||'Ошибка запроса');if(payload.type!==type)throw new Error('Неожиданный формат ответа.');data=payload;status.textContent='Готово. Расход токенов учитывается в профиле.';showResult();result.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});}
    catch(e){if(identity()===id)status.textContent=e.message||'Не удалось создать материал.';}
    finally{setBusy(false);syncAccount();}
  });
  syncAccount();update();
})();
