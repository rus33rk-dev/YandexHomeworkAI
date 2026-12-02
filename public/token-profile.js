(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const fmt=v=>new Intl.NumberFormat('ru-RU').format(v);
  // Match the existing app.js server; do not change license routing.
  const api='https://yandex-homework-ai.onrender.com';
  let busy=false;
  async function refresh(){
    if(busy)return;
    const key=localStorage.getItem('yhai_license_key'),device=localStorage.getItem('yhai_device_id');
    if(!key||!device){$('token-usage-state').textContent='Нет лицензии';return;}
    busy=true;$('token-refresh').disabled=true;$('token-usage-state').textContent='Проверяем';
    try{
      const r=await fetch(api+'/license/usage',{cache:'no-store',headers:{Authorization:'Bearer '+key,'X-Device-ID':device}});
      if(!r.ok)throw new Error('HTTP '+r.status);
      const u=await r.json();
      if(![u.dayUsed,u.dayLimit,u.monthUsed,u.monthLimit].every(v=>Number.isSafeInteger(v)&&v>=0)||!u.dayLimit||!u.monthLimit)throw new Error('Bad quota');
      if(key!==localStorage.getItem('yhai_license_key'))return;
      for(const [kind,used,limit] of [['day',u.dayUsed,u.dayLimit],['month',u.monthUsed,u.monthLimit]]){
        $('token-'+kind+'-text').textContent=fmt(used)+' / '+fmt(limit)+' токенов · осталось '+fmt(Math.max(0,limit-used));
        $('token-'+kind+'-bar').max=limit;$('token-'+kind+'-bar').value=Math.min(used,limit);
      }
      $('token-usage-state').textContent=u.dayUsed>=u.dayLimit||u.monthUsed>=u.monthLimit?'Лимит исчерпан':'Активен';
      $('token-reset-text').textContent='Сутки: '+new Date(u.dayReset).toLocaleString('ru-RU',{timeZone:'UTC'})+' UTC · месяц: '+new Date(u.monthReset).toLocaleDateString('ru-RU',{timeZone:'UTC'})+' UTC';
    }catch(e){$('token-usage-state').textContent='Недоступно';$('token-month-text').textContent='Не удалось загрузить актуальные данные.';$('token-day-text').textContent='—';$('token-month-bar').value=0;$('token-day-bar').value=0;}
    finally{busy=false;$('token-refresh').disabled=false;}
  }
  $('token-refresh').addEventListener('click',refresh);
  document.querySelectorAll('[data-screen="profile"]').forEach(b=>b.addEventListener('click',refresh));
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!$('screen-profile').classList.contains('hidden'))refresh();});
})();
