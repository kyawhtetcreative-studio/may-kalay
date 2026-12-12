(()=>{
  const $=s=>document.querySelector(s);
  const nav=$('#chapterNav'),grid=$('#chapterGrid'),reader=$('#reader'),home=$('#home'),area=$('.content-area');
  let current=-1;
  const READING_KEY='may-kalay-reading-state-v1', BOOKMARK_KEY='may-kalay-bookmarks-v1', FONT_KEY='may-kalay-reader-font-v1', THEME_KEY='may-kalay-reader-theme-v1';
  const safeRead=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
  const persist=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}};
  let readingState=safeRead(READING_KEY,{last:-1,completed:[]});
  if(!readingState||typeof readingState!=='object')readingState={last:-1,completed:[]};
  if(!Array.isArray(readingState.completed))readingState.completed=[];
  let bookmarks=safeRead(BOOKMARK_KEY,[]);
  if(!Array.isArray(bookmarks))bookmarks=[];
  let readerFontSize=Number(safeRead(FONT_KEY,16));
  if(!Number.isFinite(readerFontSize))readerFontSize=16;
  readerFontSize=Math.max(13,Math.min(24,readerFontSize));
  let readerTheme=safeRead(THEME_KEY,'light');
  if(!['light','sepia','dark'].includes(readerTheme))readerTheme='light';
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
  function renderPersonalReading(){
    const completed=[...new Set(readingState.completed)].filter(i=>Number.isInteger(i)&&i>=0&&i<BOOK.length);
    const percent=BOOK.length?Math.round(completed.length/BOOK.length*100):0;
    $('#progressText').textContent=toMM(completed.length)+' / '+toMM(BOOK.length)+' အခန်း ဖတ်ပြီး ('+toMM(percent)+'%)';
    $('#readingProgressBar').value=percent;
    const resume=$('#resumeReading');
    const last=Number(readingState.last);
    resume.hidden=!Number.isInteger(last)||last<0||last>=BOOK.length;
    if(!resume.hidden)resume.textContent='ဖတ်လက်စ — '+toMM(last+1)+'။ '+BOOK[last].title+' (ပြန်ဆက်ဖတ်ရန်)';
    const saved=bookmarks.filter(i=>Number.isInteger(i)&&i>=0&&i<BOOK.length);
    const panel=$('#savedPanel');
    panel.hidden=saved.length===0;
    $('#savedChapters').innerHTML=saved.map(i=>'<button type="button" data-open-chapter="'+i+'">'+toMM(i+1)+'။ '+escapeHTML(BOOK[i].title)+'</button>').join('');
  }
  function updateReaderToolbar(){
    if(current<0)return;
    const isSaved=bookmarks.includes(current),isComplete=readingState.completed.includes(current);
    const saveButton=$('#bookmarkCurrent'),completeButton=$('#markComplete');
    saveButton.textContent=isSaved?'သိမ်းထားပြီး ✓':'အခန်းသိမ်းရန်';
    saveButton.setAttribute('aria-pressed',String(isSaved));
    completeButton.textContent=isComplete?'ဖတ်ပြီး ✓':'ဖတ်ပြီးကြောင်း မှတ်ရန်';
    completeButton.setAttribute('aria-pressed',String(isComplete));
    $('#fontSizeLabel').textContent='စာလုံးအရွယ် '+toMM(readerFontSize);
    $('#articleContent').style.setProperty('--reader-font-size',readerFontSize+'px');
    $('#articleContent').dataset.readerTheme=readerTheme;
    document.querySelectorAll('[data-reader-theme]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.readerTheme===readerTheme)));
  }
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
    readingState.last=i;persist(READING_KEY,readingState);renderPersonalReading();
    const c=BOOK[i];
    home.classList.add('hidden');area.classList.add('hidden');home.parentElement.classList.add('reader-mode');reader.classList.remove('hidden');
    const sections=c.sections;
    const outline=sections.length?'<nav class="chapter-outline" aria-label="အခန်းတွင်း မာတိကာ"><details><summary>ဤအခန်း၏ မာတိကာကို ကြည့်ရန် ('+toMM(sections.length)+' ပိုင်း)</summary><ol>'+sections.map((s,j)=>'<li><a href="#chapter-'+(i+1)+'-section-'+(j+1)+'">'+escapeHTML(s.title)+'</a></li>').join('')+'</ol></details></nav>':'';
    $('#articleContent').innerHTML='<div class="article-head"><span class="num">အခန်း '+toMM(i+1)+'</span><h1>'+escapeHTML(c.title)+'</h1><p>'+escapeHTML(c.summary||'')+'</p></div>'+outline+'<img class="article-illustration" src="'+escapeHTML(c.image||'assets/mother-baby.svg')+'" alt="'+escapeHTML(c.imageAlt||'မိခင်နှင့်ကလေး ကျန်းမာရေးပညာပေးပုံ')+'">'+(c.intro?'<section class="article-section"><p>'+escapeHTML(c.intro)+'</p></section>':'')+sections.map((s,sectionIndex)=>'<section class="article-section" id="chapter-'+(i+1)+'-section-'+(sectionIndex+1)+'"><h2>'+escapeHTML(s.title)+'</h2>'+s.body.map(t=>t.startsWith('!')?'<div class="callout '+(t.startsWith('!!')?'warning':'')+'">'+escapeHTML(t.replace(/^!!?/,'').trim())+'</div>':'<p>'+escapeHTML(t)+'</p>').join('')+(s.list.length?'<ul>'+s.list.map(x=>'<li>'+escapeHTML(x)+'</li>').join('')+'</ul>':'')+'</section>').join('')+'<section class="medical-note"><strong>ကျန်းမာရေးသတိပြုရန် — ဆေးဘက်ဆိုင်ရာ စိစစ်မှုအခြေအနေ</strong><p>ဤအကြောင်းအရာသည် အထွေထွေပညာပေးမူကြမ်းသာဖြစ်ပြီး မြန်မာနိုင်ငံရှိ သက်ဆိုင်ရာ ဆေးဘက်ကျွမ်းကျင်သူများ၏ အခန်းလိုက် စိစစ်အတည်ပြုမှု မပြီးသေးပါ။ တစ်ဦးချင်းရောဂါရှာဖွေခြင်း၊ ဆေးညွှန်းခြင်း သို့မဟုတ် ကုသမှုမဟုတ်ပါ။ ကိုယ်ဝန်၊ မိခင်နှင့်ကလေး၏ အခြေအနေအလိုက် ကျန်းမာရေးဝန်ထမ်း၏ အကြံဉာဏ်ကို ရယူပါ။ အရေးပေါ်လက္ခဏာရှိပါက မစောင့်ဘဲ အနီးဆုံး အရေးပေါ်ကုသမှုရယူပါ။</p><p><a href="https://github.com/kyawhtetcreative-studio/may-kalay/blob/main/MEDICAL_SOURCES.md" target="_blank" rel="noopener noreferrer">ကိုးကားရင်းမြစ်နှင့် ဆေးဘက်ဆိုင်ရာ စိစစ်မှုအခြေအနေ</a></p></section>'+(c.references?.length?'<section class="article-section references"><h2>ကိုးကားရင်းမြစ်များနှင့် ထပ်မံဖတ်ရှုရန်</h2><ol>'+c.references.map(([label,url])=>'<li><a href="'+escapeHTML(url)+'" target="_blank" rel="noopener noreferrer">'+escapeHTML(label)+'</a></li>').join('')+'</ol></section>':'')+'<div class="article-footer"><span>Kyaw Htet</span><span>kyawhtetcreative@gmail.com</span></div>';
    $('#prevChapter').disabled=i===0;$('#nextChapter').disabled=i===BOOK.length-1;
    updateReaderToolbar();
    $('#chapterProgress').value=0;
    $('#chapterProgress').setAttribute('aria-valuenow','0');
    nav.querySelectorAll('.chapter-link').forEach(a=>{
      const active=Number(a.dataset.i)===i;
      a.classList.toggle('active',active);
      if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    });
    const hash='#chapter-'+(i+1);
    if(window.location.hash!==hash)window.location.hash=hash;
    window.scrollTo(0,0);$('#sidebar').classList.remove('open');$('#menuBtn').setAttribute('aria-expanded','false');
  }
  function back(){
    current=-1;reader.classList.add('hidden');home.parentElement.classList.remove('reader-mode');home.classList.remove('hidden');area.classList.remove('hidden');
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
  renderPersonalReading();
  grid.addEventListener('click',e=>{const card=e.target.closest('button[data-i]');if(card)open(Number(card.dataset.i));});
  nav.addEventListener('click',e=>{const a=e.target.closest('a[data-i]');if(a){e.preventDefault();open(Number(a.dataset.i));}});
  $('#searchInput').addEventListener('input',e=>renderGrid(e.target.value));
  $('#resumeReading').addEventListener('click',()=>{const i=Number(readingState.last);if(Number.isInteger(i)&&i>=0&&i<BOOK.length)open(i)});
  $('#savedChapters').addEventListener('click',e=>{const button=e.target.closest('[data-open-chapter]');if(button)open(Number(button.dataset.openChapter))});
  $('#bookmarkCurrent').addEventListener('click',()=>{
    if(current<0)return;
    bookmarks=bookmarks.includes(current)?bookmarks.filter(i=>i!==current):[...bookmarks,current];
    persist(BOOKMARK_KEY,bookmarks);renderPersonalReading();updateReaderToolbar();
  });
  $('#markComplete').addEventListener('click',()=>{
    if(current<0)return;
    readingState.completed=readingState.completed.includes(current)?readingState.completed.filter(i=>i!==current):[...readingState.completed,current];
    persist(READING_KEY,readingState);renderPersonalReading();updateReaderToolbar();
  });
  const changeFont=delta=>{readerFontSize=Math.max(13,Math.min(24,readerFontSize+delta));persist(FONT_KEY,readerFontSize);updateReaderToolbar()};
  $('#fontDecrease').addEventListener('click',()=>changeFont(-1));
  $('#fontIncrease').addEventListener('click',()=>changeFont(1));
  $('#printChapter').addEventListener('click',()=>window.print());
  document.querySelectorAll('[data-reader-theme]').forEach(button=>button.addEventListener('click',()=>{
    readerTheme=button.dataset.readerTheme;
    persist(THEME_KEY,readerTheme);
    updateReaderToolbar();
  }));
  $('#shareChapter').addEventListener('click',async()=>{
    if(current<0)return;
    const shareUrl=window.location.href.split('#')[0]+'#chapter-'+(current+1);
    const shareData={title:'မေကလေး — '+BOOK[current].title,text:BOOK[current].summary||'မေကလေး ကျန်းမာရေးလမ်းညွှန်',url:shareUrl};
    try{
      if(navigator.share)await navigator.share(shareData);
      else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(shareUrl);$('#shareChapter').textContent='လင့်ခ်ကူးယူပြီး ✓';}
      else window.prompt('ဤအခန်း၏ လင့်ခ်ကို ကူးယူပါ',shareUrl);
    }catch(error){
      if(error?.name!=='AbortError'){
        try{await navigator.clipboard.writeText(shareUrl);$('#shareChapter').textContent='လင့်ခ်ကူးယူပြီး ✓';}
        catch{window.prompt('ဤအခန်း၏ လင့်ခ်ကို ကူးယူပါ',shareUrl);}
      }
    }
  });
  const scrollToTop=$('#scrollToTop');
  const updateChapterProgress=()=>{
    const content=$('#articleContent');
    if(!content||reader.classList.contains('hidden'))return;
    const rect=content.getBoundingClientRect();
    const total=Math.max(1,rect.height-window.innerHeight);
    const percent=Math.max(0,Math.min(100,Math.round(Math.max(0,-rect.top)/total*100)));
    $('#chapterProgress').value=percent;
    $('#chapterProgress').setAttribute('aria-valuenow',String(percent));
    scrollToTop.hidden=window.scrollY<420;
  };
  window.addEventListener('scroll',updateChapterProgress,{passive:true});
  window.addEventListener('resize',updateChapterProgress);
  scrollToTop.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));

  $('#searchBtn').addEventListener('click',()=>{$('#searchInput').focus();window.scrollTo({top:document.querySelector('.content-area').offsetTop,behavior:'smooth'});});
  $('#menuBtn').addEventListener('click',()=>{
    const isOpen=$('#sidebar').classList.toggle('open');
    $('#menuBtn').setAttribute('aria-expanded',String(isOpen));
  });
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
  const copyDonationButton=$('#copyDonationNumber');
  copyDonationButton?.addEventListener('click',async()=>{
    try{
      await navigator.clipboard.writeText('09975308106');
      copyDonationButton.textContent='ကူးယူပြီး ✓';
    }catch{
      copyDonationButton.textContent='09975308106';
      alert('နံပါတ်ကို ရွေးချယ်ပြီး ကိုယ်တိုင်ကူးယူနိုင်ပါသည်။');
    }
  });
  $('#startReading').addEventListener('click',()=>open(0));
  $('#backToContents').addEventListener('click',back);
  $('#prevChapter').addEventListener('click',()=>open(current-1));
  $('#nextChapter').addEventListener('click',()=>open(current+1));
  window.addEventListener('hashchange',syncFromHash);
  if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>reg.update()).catch(()=>{}));
  syncFromHash();
})();