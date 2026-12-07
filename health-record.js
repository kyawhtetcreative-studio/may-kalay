(()=>{'use strict';
const KEY='may-kalay-health-record-v1',PROFILE='may-kalay-health-profile-v1';
const $=s=>document.querySelector(s),today=(()=>{const d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,10)})();
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let entries=read(KEY,[]);
function values(form){return Object.fromEntries(new FormData(form).entries())}
function show(){const box=$('#entries');box.innerHTML=entries.length?entries.slice().reverse().map((e,i)=>'<article class="record-entry"><b>'+esc(e.date)+'</b> · '+esc(e.test||'အထွေထွေစစ်ဆေးမှု')+'<p>သွေးပေါင်ချိန်: '+esc(e.bp||'—')+' · နှလုံးခုန်: '+esc(e.pulse||'—')+' · ကိုယ်အလေးချိန်: '+esc(e.weight||'—')+' kg · သွေးချို: '+esc(e.glucose||'—')+'</p><p>ကာကွယ်ဆေး: '+esc(e.vaccine||'—')+' · နောက်ချိန်း: '+esc(e.next||'—')+'</p><p>'+esc(e.notes||'')+'</p><button class="no-print" data-delete="'+(entries.length-1-i)+'" type="button">ဤမှတ်တမ်းဖျက်ရန်</button></article>').join(''):'<p class="muted">မှတ်တမ်းမရှိသေးပါ။</p>'}
const pf=$('#profileForm'),profile=read(PROFILE,{});
for(const [k,v] of Object.entries(profile)){if(pf.elements[k])pf.elements[k].value=v}
$('#entryForm').elements.date.value=today;
pf.addEventListener('submit',e=>{e.preventDefault();localStorage.setItem(PROFILE,JSON.stringify(values(pf)));$('#profileStatus').textContent='ဤစက်တွင် သိမ်းဆည်းပြီးပါပြီ။'});
$('#entryForm').addEventListener('submit',e=>{e.preventDefault();entries.push(values(e.currentTarget));localStorage.setItem(KEY,JSON.stringify(entries));e.currentTarget.reset();e.currentTarget.elements.date.value=today;show()});
$('#entries').addEventListener('click',e=>{const b=e.target.closest('[data-delete]');if(!b)return;entries.splice(Number(b.dataset.delete),1);localStorage.setItem(KEY,JSON.stringify(entries));show()});
$('#exportBtn').addEventListener('click',()=>{const data={profile:read(PROFILE,{}),entries,exportedAt:new Date().toISOString()};const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='may-kalay-health-record-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
  $('#importBtn').addEventListener('click',()=>$('#importFile').click());
  $('#importFile').addEventListener('change',async e=>{
    const file=e.currentTarget.files?.[0];
    e.currentTarget.value='';
    if(!file)return;
    if(file.size>2*1024*1024){alert('Backup ဖိုင်သည် 2 MB ထက်ကြီးနေပါသည်။');return;}
    try{
      const data=JSON.parse(await file.text());
      const validObject=o=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.values(o).every(v=>['string','number'].includes(typeof v));
      if(!data||!validObject(data.profile)||!Array.isArray(data.entries)||data.entries.length>5000||!data.entries.every(validObject))throw new Error('invalid');
      if(!confirm('Backup ထဲရှိ မှတ်တမ်း '+data.entries.length+' ခုကို ဤစက်ရှိ လက်ရှိမှတ်တမ်းများအစား ပြန်သွင်းမည်လား။ လက်ရှိမှတ်တမ်းကို အရင် Backup ထားပါ။'))return;
      localStorage.setItem(PROFILE,JSON.stringify(data.profile));
      localStorage.setItem(KEY,JSON.stringify(data.entries));
      entries=data.entries;
      pf.reset();
      for(const [k,v] of Object.entries(data.profile)){if(pf.elements[k])pf.elements[k].value=String(v)}
      $('#profileStatus').textContent='Backup မှ ပြန်လည်သိမ်းဆည်းပြီးပါပြီ။';
      show();
      alert('Backup ပြန်သွင်းပြီးပါပြီ။');
    }catch(err){alert('Backup ဖိုင် မမှန်ကန်ပါ။ မေကလေးမှ ထုတ်ထားသော JSON Backup ကို ရွေးပါ။');}
  });
$('#printBtn').addEventListener('click',()=>window.print());
$('#clearBtn').addEventListener('click',()=>{if(!confirm('ဤစက်တွင် သိမ်းထားသော ကျန်းမာရေးမှတ်တမ်းအားလုံးကို ဖျက်မည်လား။'))return;entries=[];localStorage.removeItem(KEY);localStorage.removeItem(PROFILE);pf.reset();$('#profileStatus').textContent='';show()});
show();
})();