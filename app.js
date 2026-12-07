(()=>{
  const $=s=>document.querySelector(s);
  const nav=$('#chapterNav'),grid=$('#chapterGrid'),reader=$('#reader'),home=$('#home'),area=$('.content-area');
  let current=-1;
  const normalizeSections=sections=>Array.isArray(sections)?sections.filter(s=>s&&typeof s.title==='string').map(s=>({...s,body:Array.isArray(s.body)?s.body:[],list:Array.isArray(s.list)?s.list:[]})):[];
  // Attach chapter-specific lessons before building navigation, search, or reader content.
  if(!Array.isArray(window.BOOK)) {
    document.querySelector('#articleContent').textContent='စာအုပ်အချက်အလက်ကို ဖတ်မရပါ။ စာမျက်နှာကို ပြန်ဖွင့်ပါ။';
    return;
  }
  if(Array.isArray(window.LIFE_COURSE_CHAPTERS)) BOOK.push(...window.LIFE_COURSE_CHAPTERS);
  if(Array.isArray(window.CARE_GUIDE_CHAPTERS)) BOOK.push(...window.CARE_GUIDE_CHAPTERS);
  BOOK.forEach(chapter=>{
    chapter.sections=normalizeSections(chapter.sections);
    const detail=window.CHAPTER_DETAILS?.[chapter.title];
    if(detail&&Array.isArray(detail.sections)){
      chapter.sections=[...chapter.sections,...normalizeSections(detail.sections)];
      chapter.references=Array.isArray(detail.references)?detail.references:[];
    }
  });
  const toMM=n=>String(n).replace(/[0-9]/g,d=>'၀၁၂၃၄၅၆၇၈၉'[+d]);
  const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  function renderNav(){
    nav.innerHTML=BOOK.map((c,i)=>'<a class="chapter-link" href="#chapter-'+(i+1)+'" data-i="'+i+'"><span class="chapter-no">'+toMM(i+1)+'</span><span>'+escapeHTML(c.title)+'</span></a>').join('');
  }
  function renderGrid(q=''){
    const found=BOOK.map((c,i)=>({...c,i})).filter(c=>(c.title+' '+(c.summary||'')+' '+c.sections.map(s=>s.title+' '+s.body.join(' ')+' '+s.list.join(' ')).join(' ')).toLowerCase().includes(q.toLowerCase()));
    grid.innerHTML=found.length?found.map(c=>'<button type="button" class="chapter-card" data-i="'+c.i+'" aria-label="အခန်း '+toMM(c.i+1)+'၊ '+escapeHTML(c.title)+' ကို ဖတ်ရန်"><span class="chapter-icon" aria-hidden="true">'+escapeHTML(c.icon||'📖')+'</span><span class="chapter-card-copy"><span class="chapter-card-title">'+toMM(c.i+1)+'။ '+escapeHTML(c.title)+'</span><span class="chapter-card-summary">'+escapeHTML(c.summary||'')+'</span></span></button>').join(''):'<div class="empty-state">ရှာဖွေမှုနှင့် ကိုက်ညီသော အခန်းမတွေ့ပါ။</div>';
  }
  function open(i){
    if(!Number.isInteger(i)||i<0||i>=BOOK.length)return;
    current=i;
    const c=BOOK[i];
    home.classList.add('hidden');area.classList.add('hidden');reader.classList.remove('hidden');
    const sections=c.sections;
    $('#articleContent').innerHTML='<div class="article-head"><span class="num">အခန်း '+toMM(i+1)+'</span><h1>'+escapeHTML(c.title)+'</h1><p>'+escapeHTML(c.summary||'')+'</p></div><img class="article-illustration" src="'+escapeHTML(c.image||'assets/mother-baby.svg')+'" alt="'+escapeHTML(c.imageAlt||'မိခင်နှင့်ကလေး ကျန်းမာရေးပညာပေးပုံ')+'">'+(c.intro?'<section class="article-section"><p>'+escapeHTML(c.intro)+'</p></section>':'')+sections.map(s=>'<section class="article-section"><h2>'+escapeHTML(s.title)+'</h2>'+s.body.map(t=>t.startsWith('!')?'<div class="callout '+(t.startsWith('!!')?'warning':'')+'">'+escapeHTML(t.replace(/^!!?/,'').trim())+'</div>':'<p>'+escapeHTML(t)+'</p>').join('')+(s.list.length?'<ul>'+s.list.map(x=>'<li>'+escapeHTML(x)+'</li>').join('')+'</ul>':'')+'</section>').join('')+'<section class="medical-note"><strong>ကျန်းမာရေးသတိပြုရန်</strong><p>ဤအကြောင်းအရာသည် အထွေထွေပညာပေးအချက်အလက်သာဖြစ်ပြီး တစ်ဦးချင်းရောဂါရှာဖွေခြင်း သို့မဟုတ် ကုသမှုမဟုတ်ပါ။ ကိုယ်ဝန်၊ မိခင်နှင့်ကလေး၏ အခြေအနေအလိုက် ကျန်းမာရေးဝန်ထမ်း၏ အကြံဉာဏ်ကို ရယူပါ။ အရေးပေါ်လက္ခဏာရှိပါက မစောင့်ဘဲ ဆေးရုံသွားပါ။</p></section>'+(c.references?.length?'<section class="article-section references"><h2>ကိုးကားရင်းမြစ်များနှင့် ထပ်မံဖတ်ရှုရန်</h2><ol>'+c.references.map(([label,url])=>'<li><a href="'+escapeHTML(url)+'" target="_blank" rel="noopener noreferrer">'+escapeHTML(label)+'</a></li>').join('')+'</ol></section>':'')+'<div class="article-footer"><span>Kyaw Htet</span><span>kyawhtetcreative@gmail.com</span></div>';
    $('#prevChapter').disabled=i===0;$('#nextChapter').disabled=i===BOOK.length-1;
    nav.querySelectorAll('.chapter-link').forEach(a=>{
      const active=Number(a.dataset.i)===i;
      a.classList.toggle('active',active);
      if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    });
    const hash='#chapter-'+(i+1);
    if(window.location.hash!==hash)window.location.hash=hash;
    window.scrollTo(0,0);$('#sidebar').classList.remove('open');
  }
  function back(){
    current=-1;reader.classList.add('hidden');home.classList.remove('hidden');area.classList.remove('hidden');
    if(window.location.hash!=='#home')window.location.hash='home';
    nav.querySelectorAll('.chapter-link').forEach(a=>{a.classList.remove('active');a.removeAttribute('aria-current')});
    window.scrollTo(0,0);
  }
  function syncFromHash(){
    const match=window.location.hash.match(/^#chapter-(\d+)$/);
    if(match){const i=Number(match[1])-1;if(i!==current)open(i);}
    else if(window.location.hash==='#home'&&current!==-1)back();
  }
  renderNav();renderGrid();$('#chapterCount').textContent=toMM(BOOK.length);
  grid.addEventListener('click',e=>{const card=e.target.closest('button[data-i]');if(card)open(Number(card.dataset.i));});
  nav.addEventListener('click',e=>{const a=e.target.closest('a[data-i]');if(a){e.preventDefault();open(Number(a.dataset.i));}});
  $('#searchInput').addEventListener('input',e=>renderGrid(e.target.value));
  $('#searchBtn').addEventListener('click',()=>{$('#searchInput').focus();window.scrollTo({top:document.querySelector('.content-area').offsetTop,behavior:'smooth'});});
  $('#menuBtn').addEventListener('click',()=>$('#sidebar').classList.toggle('open'));
  const installButton=$('#installApp');
  let installPrompt=null;
  window.addEventListener('beforeinstallprompt',event=>{
    event.preventDefault();
    installPrompt=event;
    installButton.classList.add('install-ready');
    installButton.textContent='Install';
    installButton.setAttribute('aria-label','မေကလေး App ကို ဖုန်းတွင် ထည့်သွင်းရန်');
  });
  window.addEventListener('appinstalled',()=>{
    installPrompt=null;
    installButton.textContent='Installed';
    installButton.classList.remove('install-ready');
    installButton.disabled=true;
  });
  installButton.addEventListener('click',async()=>{
    if(installPrompt){
      installPrompt.prompt();
      await installPrompt.userChoice;
      installPrompt=null;
      return;
    }
    const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent);
    const isStandalone=window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone;
    if(isStandalone){alert('မေကလေး App ကို ဖုန်းတွင် ထည့်သွင်းပြီးဖြစ်ပါသည်။');return;}
    if(isIOS){alert('iPhone တွင် Safari ၏ Share ခလုတ်ကိုနှိပ်ပြီး “Add to Home Screen” ကိုရွေးပါ။');return;}
    alert('Chrome Menu (⋮) ကိုနှိပ်ပြီး “Install app” သို့မဟုတ် “Add to Home screen” ကိုရွေးပါ။ အင်တာနက်ဖြင့် Website ကို တစ်ကြိမ်ဖွင့်ထားပါ။');
  });
  $('#startReading').addEventListener('click',()=>open(0));
  $('#backToContents').addEventListener('click',back);
  $('#prevChapter').addEventListener('click',()=>open(current-1));
  $('#nextChapter').addEventListener('click',()=>open(current+1));
  window.addEventListener('hashchange',syncFromHash);
  if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>reg.update()).catch(()=>{}));
  syncFromHash();
})();