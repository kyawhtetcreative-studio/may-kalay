/* Daily lifestyle habit checklist. Local-only, non-clinical, and independent of health-record storage. */
(() => {
  'use strict';
  const KEY = 'may-kalay-lifestyle-checklist-v1';
  const habits = [
    ['balanced-food','အစားအသောက်ကို မျှတစွာ ရွေးချယ်စားသုံးခဲ့သည်','အစားအစာအုပ်စုစုံလင်စွာ စားရန် ကြိုးစားပါ။'],
    ['fruit-veg','ဟင်းသီးဟင်းရွက် သို့မဟုတ် သစ်သီး ပါဝင်အောင် စားခဲ့သည်','ရရှိနိုင်သည့် ဒေသထွက်အစားအစာများကို ရွေးချယ်ပါ။'],
    ['movement','ကိုယ်နှင့်ကိုက်ညီသော ကိုယ်လက်လှုပ်ရှားမှု လုပ်ခဲ့သည်','လမ်းလျှောက်ခြင်း၊ အိမ်မှုကိစ္စ သို့မဟုတ် ကစားခြင်းလည်း ပါဝင်သည်။'],
    ['rest','အနားယူချိန်နှင့် အိပ်စက်မှုကို ဂရုစိုက်ခဲ့သည်','ဖြစ်နိုင်သမျှ အိပ်ချိန်/နိုးချိန် ပုံမှန်ထားပါ။'],
    ['clean-hands','လက်ဆေးခြင်းနှင့် သန့်ရှင်းရေးကို ဂရုစိုက်ခဲ့သည်','အစားအစာမပြင်ဆင်မီနှင့် အိမ်သာသုံးပြီးနောက် အထူးဂရုစိုက်ပါ။'],
    ['safe-water','သောက်ရေနှင့် အစားအစာလုံခြုံမှုကို ဂရုစိုက်ခဲ့သည်','ရေသန့်နှင့် သန့်ရှင်းစွာ ပြင်ဆင်ထားသော အစားအစာကို ရွေးပါ။'],
    ['smoke-free','ဆေးလိပ်၊ Vape နှင့် မီးခိုးငွေ့ကို ရှောင်ခဲ့သည်','မိသားစုအတွက်လည်း မီးခိုးကင်းစင်သော ပတ်ဝန်းကျင်ထားပါ။'],
    ['mental-wellbeing','စိတ်အနားယူချိန် သို့မဟုတ် ယုံကြည်ရသူနှင့် ဆက်သွယ်ချိန် ရခဲ့သည်','စိတ်ဖိစီးမှုကို သတိပြုပြီး အကူအညီလိုလျှင် တောင်းပါ။'],
    ['safety','ကိုယ်ပိုင်လုံခြုံရေးနှင့် ပတ်ဝန်းကျင်အန္တရာယ်ကို သတိပြုခဲ့သည်','ယာဉ်လုံခြုံရေး၊ အပူဒဏ်နှင့် အိမ်တွင်းအန္တရာယ်များကို သတိပြုပါ။']
  ];
  const list = document.getElementById('habitList');
  const dateNode = document.getElementById('todayDate');
  const progressText = document.getElementById('progressText');
  const progressBar = document.getElementById('progressBar');
  const progressFill = document.getElementById('progressFill');
  const status = document.getElementById('saveStatus');
  const today = () => {
    const d = new Date();
    return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
  };
  const dateKey = today();
  dateNode.textContent = new Date().toLocaleDateString('my-MM', {year:'numeric',month:'long',day:'numeric'});
  let checked = {};
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && saved.date === dateKey && saved.checked && typeof saved.checked === 'object') checked = saved.checked;
  } catch (_) { status.textContent = 'ယခင်မှတ်တမ်းကို ဖတ်မရပါ။ ယနေ့စာရင်းကို အသစ်စတင်နိုင်ပါသည်။'; }
  const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({date:dateKey,checked}));
      status.textContent = 'စက်တွင်းတွင်သာ သိမ်းဆည်းထားသည်။';
    } catch (_) {
      status.textContent = 'စက်တွင်းသိမ်းဆည်းမှု မအောင်မြင်ပါ။ Browser storage နေရာလွတ်ကို စစ်ဆေးပါ။';
    }
  }
  function render() {
    list.innerHTML = habits.map(([id,title,desc]) => '<label class="habit"><input type="checkbox" data-habit="'+esc(id)+'" '+(checked[id]?'checked':'')+'><span><strong>'+esc(title)+'</strong><small>'+esc(desc)+'</small></span></label>').join('');
    const done = habits.filter(([id]) => checked[id]).length;
    const percent = Math.round(done / habits.length * 100);
    progressText.textContent = done+' / '+habits.length+' လုပ်ဆောင်ပြီး · '+percent+'%';
    progressFill.style.width = percent+'%';
    progressBar.setAttribute('aria-valuenow', String(done));
  }
  list.addEventListener('change', event => {
    const input = event.target.closest('input[data-habit]');
    if (!input) return;
    checked[input.dataset.habit] = input.checked;
    save();
    render();
  });
  document.getElementById('resetToday').addEventListener('click', () => {
    checked = {};
    save();
    render();
  });
  render();
})();