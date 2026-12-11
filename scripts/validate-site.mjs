import fs from 'node:fs';
import path from 'node:path';

const errors = [];
const readerHtml = fs.readFileSync('index.html', 'utf8');
const readerScript = fs.readFileSync('app.js', 'utf8');
if (!readerHtml.includes('class="donation-card"') || !readerHtml.includes('09 975 308 106') || !readerHtml.includes('KBZPay')) errors.push('Optional KBZPay donation card is missing its label or supplied number');
if (!readerScript.includes('copyDonationNumber') || !readerScript.includes("writeText('09975308106')")) errors.push('Donation number copy interaction is missing');
for (const id of ['readingProgressBar','progressText','resumeReading','savedPanel','savedChapters','fontDecrease','fontIncrease','bookmarkCurrent','markComplete','printChapter']) {
  if (!readerHtml.includes('id="'+id+'"')) errors.push('Missing reading-experience control: '+id);
}
for (const key of ['may-kalay-reading-state-v1','may-kalay-bookmarks-v1','may-kalay-reader-font-v1']) {
  if (!readerScript.includes(key)) errors.push('Missing local-only reading preference storage: '+key);
}
if (!readerScript.includes('renderPersonalReading') || !readerScript.includes('window.print()')) errors.push('Reading progress, bookmarks or chapter printing behavior is missing');
if (!readerHtml.includes('medical-review-banner') || !readerScript.includes('အခန်းလိုက် စိစစ်အတည်ပြုမှု မပြီးသေးပါ')) errors.push('Clinical review status must be visible on the home page and chapter reader');
const chapters = fs.readFileSync('chapters.js', 'utf8');
const images = [...chapters.matchAll(/image:\s*'([^']+)'/g)].map(match => match[1]);
if (images.length !== 17) errors.push(`Expected 17 chapter image references, found ${images.length}`);
for (const image of images) {
  if (!image.startsWith('assets/')) errors.push(`Chapter image must be under assets/: ${image}`);
  if (!fs.existsSync(image) || !fs.statSync(image).isFile()) errors.push(`Missing chapter image file: ${image}`);
}

const sw = fs.readFileSync('sw.js', 'utf8');
const cacheVersion = sw.match(/const CACHE='may-kalay-v(\d+)'/);
if (!cacheVersion || Number(cacheVersion[1]) < 1) errors.push('Service worker cache version must use the may-kalay-v<number> format');
const cacheBlock = sw.match(/const CORE\s*=\s*\[([^\]]*)\]/);
if (!cacheBlock) errors.push('Could not find CORE cache list in sw.js');
else {
  const cachePaths = [...cacheBlock[1].matchAll(/['"]([^'"]+)['"]/g)].map(match => match[1]);
  for (const item of cachePaths) {
    const local = item.replace(/^\.\//, '');
    if (local && !fs.existsSync(local)) errors.push(`Missing service-worker cache asset: ${item}`);
  }
}

const html = fs.readFileSync('index.html', 'utf8');
for (const [, attr, value] of html.matchAll(/\b(href|src)=["']([^"']+)["']/gi)) {
  if (/^(?:https?:|mailto:|tel:|#|data:|javascript:)/i.test(value)) continue;
  const local = value.split(/[?#]/)[0];
  if (local && !fs.existsSync(path.normalize(local))) errors.push(`Missing local HTML ${attr}: ${value}`);
}
if (!fs.existsSync('manifest.webmanifest')) errors.push('Missing manifest.webmanifest');

const privacyPage = fs.existsSync('privacy-policy.html') ? fs.readFileSync('privacy-policy.html', 'utf8') : '';
if (!privacyPage.includes('ကိုယ်ရေးအချက်အလက် မူဝါဒ') || !privacyPage.includes('kyawhtetcreative@gmail.com')) errors.push('Privacy policy page or developer contact is missing');
if (!html.includes('privacy-policy.html')) errors.push('Home page is missing the in-app privacy policy link');
if (!sw.includes("'./privacy-policy.html'")) errors.push('Privacy policy page is not precached for offline access');
if (!fs.existsSync('chapter-details.js')) errors.push('Missing chapter-details.js');
if (!fs.existsSync('life-course.js')) errors.push('Missing life-course.js');
if (!fs.existsSync('care-guides.js')) errors.push('Missing care-guides.js');
if (!fs.existsSync('health-record.html') || !fs.existsSync('health-record.js')) errors.push('Missing personal health record page or script');
const lifeCourse = fs.existsSync('life-course.js') ? fs.readFileSync('life-course.js', 'utf8') : '';
const lifeCourseTitles = [...lifeCourse.matchAll(/^\s*"title":\s*"အသက် /gm)].length;
if (lifeCourseTitles !== 12) errors.push(`Expected 12 life-course chapters for ages 1–75, found ${lifeCourseTitles}`);
if (!html.includes('life-course.js')) errors.push('life-course.js is not loaded by index.html');
if (!sw.includes("'./life-course.js'") || !sw.includes("'./care-guides.js'") || !sw.includes("'./health-record.html'") || !sw.includes("'./health-record.js'")) errors.push('Life-course, care guides and health record must be precached for offline reading');
const careGuides = fs.existsSync('care-guides.js') ? fs.readFileSync('care-guides.js', 'utf8') : '';
if (!careGuides.includes('နေ့စဉ်စားသောက်မှု') || !careGuides.includes('တစ်ပတ်စာ ကိုယ်လက်လှုပ်ရှားမှု') || !careGuides.includes('ကျန်းမာရေးစစ်ဆေးမှု')) errors.push('Missing meal, activity or health-record guide');
if (!html.includes('care-guides.js') || !html.includes('health-record.html')) errors.push('Care guides or health record link is not available in index.html');
const recordPage = fs.existsSync('health-record.html') ? fs.readFileSync('health-record.html', 'utf8') : '';
const recordScript = fs.existsSync('health-record.js') ? fs.readFileSync('health-record.js', 'utf8') : '';
if (!recordPage.includes('health-record.js') || !recordScript.includes('localStorage')) errors.push('Health record must use the local-only browser storage page');
const androidWorkflow = fs.existsSync('.github/workflows/android-apk.yml') ? fs.readFileSync('.github/workflows/android-apk.yml', 'utf8') : '';
if (!androidWorkflow.includes('privacy-policy.html')) errors.push('Android packaging workflow is missing the privacy policy page');
if (!androidWorkflow.includes('life-course.js') || !androidWorkflow.includes('care-guides.js') || !androidWorkflow.includes('health-record.html')) errors.push('Android APK workflow does not stage all supplementary files');
const detailSource = fs.existsSync('chapter-details.js') ? fs.readFileSync('chapter-details.js', 'utf8') : '';
const detailTitles = [...detailSource.matchAll(/^'([^']+)':\s*\{/gm)].map(match => match[1]);
if (detailTitles.length !== 17) errors.push(`Expected detailed content for 17 chapters, found ${detailTitles.length}`);
for (const [, label, url] of detailSource.matchAll(/\['([^']+)','(https?:\/\/[^']+)'\]/g)) {
  try { const parsed = new URL(url); if (!['http:','https:'].includes(parsed.protocol)) errors.push(`Invalid reference URL: ${url}`); }
  catch { errors.push(`Invalid reference URL: ${url}`); }
}
if (!html.includes('Kyaw Htet') || !html.includes('kyawhtetcreative@gmail.com')) errors.push('Author credit missing from index.html');
if (!fs.readFileSync('app.js', 'utf8').includes('kyawhtetcreative@gmail.com')) errors.push('Author email missing from reader template');


for (const file of ['health-library.html','health-library.js','health-clinical-notes.js','health-tools.html','health-tools.js','hospital-directory.html','hospital-directory.js']) {
  if (!fs.existsSync(file)) errors.push(`Missing new health module: ${file}`);
}
for (const file of ['./health-library.html','./health-library.js','./health-tools.html','./health-tools.js']) {
  if (!sw.includes(`'${file}'`)) errors.push(`Missing offline cache entry: ${file}`);
}
if (!fs.readFileSync('health-library.html', 'utf8').includes('health-clinical-notes.js')) errors.push('Health Library is missing clinician-style teaching notes');
if (!sw.includes("'./health-clinical-notes.js','./hospital-directory.html','./hospital-directory.js'")) errors.push('Clinical teaching notes are not precached for offline reading');
if (!sw.includes("'./hospital-directory.html'") || !sw.includes("'./hospital-directory.js'")) errors.push('Hospital directory is not precached for offline reading');
const hospitalPage = fs.readFileSync('hospital-directory.html','utf8');
const hospitalData = fs.readFileSync('hospital-directory.js','utf8');
if (!hospitalPage.includes('Google Maps တွင် တည်နေရာရှာရန်') || !hospitalPage.includes('google.com/maps/search/?api=1')) errors.push('Hospital cards must provide a Google Maps location search link');
if (!hospitalPage.includes('လမ်းညွှန်ရယူရန်') || !hospitalPage.includes('google.com/maps/dir/?api=1&amp;destination=')) errors.push('Hospital cards must provide Google Maps directions links');
if (!hospitalPage.includes('address-note') || !hospitalPage.includes('လမ်းအမည်နှင့် အဆောက်အဦးအမှတ်')) errors.push('Hospital cards must disclose when exact street address is unverified');
if (!hospitalPage.includes('addressStatus(x)') || !hospitalPage.includes('လိပ်စာအဆင့် — ') || !hospitalPage.includes('အဆောက်အဦးအမှတ် မပါဝင်သေး')) errors.push('Hospital directory must distinguish building-number, street-level and city-level address confidence');
if (!hospitalPage.includes('mailto:kyawhtetcreative@gmail.com?subject=') || !hospitalPage.includes('အချက်အလက် ပြင်ဆင်ချက်ပေးပို့ရန်')) errors.push('Hospital cards must offer a correction email link');
if (!hospitalPage.includes('/လမ်း/.test(a)')) errors.push('Burmese street names must be recognized in address confidence labels');
if (!hospitalPage.includes('addressStatus(x)') || !hospitalPage.includes('လိပ်စာအဆင့် — ') || !hospitalPage.includes('အဆောက်အဦးအမှတ် မပါဝင်သေး')) errors.push('Hospital directory must distinguish building-number, street-level and city-level address confidence');
if (!hospitalPage.includes('mailto:kyawhtetcreative@gmail.com?subject=') || !hospitalPage.includes('အချက်အလက် ပြင်ဆင်ချက်ပေးပို့ရန်')) errors.push('Hospital cards must offer a correction email link');
if (!hospitalPage.includes('hospital-directory.js') || !hospitalPage.includes('မြန်မာနိုင်ငံ') || !hospitalPage.includes('ပြည်ပနိုင်ငံများ')) errors.push('Hospital directory page is missing its data script or country sections');
if (!hospitalData.includes('window.HOSPITAL_DIRECTORY') || !hospitalData.includes('Myanmar Private Hospitals')) errors.push('Hospital directory data or source attribution is missing');
if (!html.includes('hospital-directory.html')) errors.push('Home page is missing the hospital directory link');
if (!androidWorkflow.includes('health-clinical-notes.js')) errors.push('Android APK workflow is missing clinician-style notes');
if (!html.includes('health-library.html') || !html.includes('health-tools.html')) errors.push('Home page is missing links to new health modules');
if (!androidWorkflow.includes('health-library.html') || !androidWorkflow.includes('health-tools.html')) errors.push('Android APK workflow is missing new health modules');

const robotsTxt = fs.existsSync('robots.txt') ? fs.readFileSync('robots.txt', 'utf8') : '';
const sitemapXml = fs.existsSync('sitemap.xml') ? fs.readFileSync('sitemap.xml', 'utf8') : '';
const medicineGuide = fs.existsSync('medicine-guide.html') ? fs.readFileSync('medicine-guide.html', 'utf8') : '';
const doctorGuide = fs.existsSync('doctor-consultation.html') ? fs.readFileSync('doctor-consultation.html', 'utf8') : '';
if (!doctorGuide.includes('Doctor Consultation & Conversation Guide') || !doctorGuide.includes('ဆရာဝန်နှင့် ဆွေးနွေးမေးမြန်းနည်း')) errors.push('Bilingual doctor consultation guide is missing its title');
if ((doctorGuide.match(/class="consult-section" id=/g) || []).length < 26 || (doctorGuide.match(/class="enline"/g) || []).length < 100) errors.push('Doctor guide must include at least 26 dedicated chapters and 100 bilingual phrases');
if (!doctorGuide.includes('Teach-Back') || !doctorGuide.includes('ကိုယ်ဝန်ဆောင်') || !doctorGuide.includes('နို့တိုက်') || !doctorGuide.includes('မွေးကင်းစ') || !doctorGuide.includes('ကာကွယ်ဆေး')) errors.push('Doctor guide is missing key maternal and infant consultation topics');
if (!doctorGuide.includes('Kyaw Htet') || !doctorGuide.includes('kyawhtetcreative@gmail.com')) errors.push('Doctor guide author credit is missing');
if (!html.includes('href="doctor-consultation.html"') || !fs.readFileSync('medicine-guide.html', 'utf8').includes('href="doctor-consultation.html"') || !fs.readFileSync('health-library.html', 'utf8').includes('href="doctor-consultation.html"')) errors.push('Doctor guide must be linked from home, medicine guide and health library');
if (!sw.includes("'./doctor-consultation.html'")) errors.push('Doctor guide must be precached for offline reading');
if (!androidWorkflow.includes('doctor-consultation.html')) errors.push('Android APK workflow must package the doctor guide');
if (!sitemapXml.includes('https://kyawhtetcreative-studio.github.io/may-kalay/doctor-consultation.html')) errors.push('Doctor guide must be listed in sitemap');

const everydayGuide = fs.existsSync('everyday-clinic-english.html') ? fs.readFileSync('everyday-clinic-english.html', 'utf8') : '';
if (!everydayGuide.includes('Everyday Clinic & Hospital English') || !everydayGuide.includes('နေ့စဉ်သုံး စကားပြော')) errors.push('Everyday non-medical clinic English guide is missing its title');
if ((everydayGuide.match(/\['[^']+','[^']+'\]/g) || []).length < 45 || (everydayGuide.match(/id:'[^']+'/g) || []).length < 11) errors.push('Everyday guide must include at least 11 chapters and 45 bilingual phrase pairs');
if (!everydayGuide.includes('ဆေးပညာ၊ ရောဂါ၊ ဆေးဝါး') || !everydayGuide.includes('ဆေးပညာအကြောင်းအရာမပါဝင်ပါ။')) errors.push('Everyday guide must clearly state its non-medical scope');
if (!everydayGuide.includes('Kyaw Htet') || !everydayGuide.includes('kyawhtetcreative@gmail.com')) errors.push('Everyday guide author credit is missing');
if (!everydayGuide.includes('speechSynthesis') || !everydayGuide.includes('SpeechSynthesisUtterance') || !everydayGuide.includes('data-speak=') || !everydayGuide.includes('speechRate')) errors.push('Everyday guide pronunciation practice controls are missing');
if (!everydayGuide.includes('Offline အသုံးပြုနိုင်မှုမှာ စက်အလိုက် ကွာခြားနိုင်ပါသည်')) errors.push('Pronunciation feature must disclose device-dependent offline voice availability');
if (!html.includes('href="everyday-clinic-english.html"') || !doctorGuide.includes('href="everyday-clinic-english.html"') || !fs.readFileSync('health-library.html', 'utf8').includes('href="everyday-clinic-english.html"')) errors.push('Everyday guide must be linked from home, doctor guide and health library');
if (!sw.includes("'./everyday-clinic-english.html'")) errors.push('Everyday guide must be precached for offline reading');
if (!androidWorkflow.includes('everyday-clinic-english.html')) errors.push('Android APK workflow must package the everyday guide');
if (!sitemapXml.includes('https://kyawhtetcreative-studio.github.io/may-kalay/everyday-clinic-english.html')) errors.push('Everyday guide must be listed in sitemap');

if (!medicineGuide.includes('ဆေးဝါးလုံခြုံရေး လမ်းညွှန်') || !medicineGuide.includes('ကိုယ်ဝန်ဆောင်စဉ်') || !medicineGuide.includes('နို့တိုက်မိခင်') || !medicineGuide.includes('မွေးကင်းစနှင့် အသက် ၁၂ လအောက်')) errors.push('Medicine guide must cover pregnancy, breastfeeding and infant medication safety');
if (!html.includes('href="medicine-guide.html"') || !fs.readFileSync('health-library.html', 'utf8').includes('href="medicine-guide.html"')) errors.push('Medicine guide must be linked from the homepage and health library');
if (!sw.includes("'./medicine-guide.html'")) errors.push('Medicine guide must be precached for offline reading');
if (!androidWorkflow.includes('medicine-guide.html')) errors.push('Android APK workflow must package the medicine guide');
if (!sitemapXml.includes('https://kyawhtetcreative-studio.github.io/may-kalay/medicine-guide.html')) errors.push('Medicine guide must be listed in the public sitemap');
if (!robotsTxt.includes('User-agent: *') || !robotsTxt.includes('Sitemap: https://kyawhtetcreative-studio.github.io/may-kalay/sitemap.xml')) errors.push('robots.txt is missing crawler access or sitemap declaration');
if (!sitemapXml.includes('<urlset') || !sitemapXml.includes('https://kyawhtetcreative-studio.github.io/may-kalay/health-library.html') || !sitemapXml.includes('https://kyawhtetcreative-studio.github.io/may-kalay/hospital-directory.html')) errors.push('XML sitemap is missing required public pages');
for (const [file, canonical] of [['baby-play-guide.html','https://kyawhtetcreative-studio.github.io/may-kalay/baby-play-guide.html'],['maternal-wellbeing.html','https://kyawhtetcreative-studio.github.io/may-kalay/maternal-wellbeing.html'],['emergency-warning.html','https://kyawhtetcreative-studio.github.io/may-kalay/emergency-warning.html'],['index.html','https://kyawhtetcreative-studio.github.io/may-kalay/'],['health-library.html','https://kyawhtetcreative-studio.github.io/may-kalay/health-library.html'],['medicine-guide.html','https://kyawhtetcreative-studio.github.io/may-kalay/medicine-guide.html'],['doctor-consultation.html','https://kyawhtetcreative-studio.github.io/may-kalay/doctor-consultation.html'],['hospital-directory.html','https://kyawhtetcreative-studio.github.io/may-kalay/hospital-directory.html'],['health-tools.html','https://kyawhtetcreative-studio.github.io/may-kalay/health-tools.html'],['privacy-policy.html','https://kyawhtetcreative-studio.github.io/may-kalay/privacy-policy.html']]) {
  const page = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  if (!page.includes('<link rel="canonical" href="'+canonical+'">') || !page.includes('property="og:title"')) errors.push('Missing canonical or Open Graph metadata: '+file);
}
if (!html.includes('application/ld+json') || !html.includes('schema.org')) errors.push('Homepage structured data is missing');

const emergencyPage = fs.existsSync('emergency-warning.html') ? fs.readFileSync('emergency-warning.html', 'utf8') : '';
if (!emergencyPage.includes('အရေးပေါ်သတိပေးလက္ခဏာများ') || !emergencyPage.includes('ကိုယ်ဝန်ဆောင်စဉ်') || !emergencyPage.includes('မီးဖွားပြီးနောက်') || !emergencyPage.includes('မွေးကင်းစ')) errors.push('Emergency warning guide must cover pregnancy, postpartum and newborn danger signs');
if (!readerHtml.includes('href="emergency-warning.html"')) errors.push('Homepage must link to the emergency warning guide');
if (!sw.includes("'./emergency-warning.html'")) errors.push('Emergency warning guide must be precached for offline use');
if (!emergencyPage.includes('<link rel="canonical" href="https://kyawhtetcreative-studio.github.io/may-kalay/emergency-warning.html">') || !emergencyPage.includes('property="og:title"')) errors.push('Emergency guide must include canonical and Open Graph metadata');
if (!fs.readFileSync('.github/workflows/android-apk.yml', 'utf8').includes('emergency-warning.html')) errors.push('Emergency guide must be packaged in Android APK');
if (!fs.readFileSync('sitemap.xml', 'utf8').includes('https://kyawhtetcreative-studio.github.io/may-kalay/emergency-warning.html')) errors.push('Emergency guide must be listed in sitemap');
const playGuide = fs.existsSync('baby-play-guide.html') ? fs.readFileSync('baby-play-guide.html', 'utf8') : '';
if (!playGuide.includes('မွေးစ – ၃ လ') || !playGuide.includes('၄ – ၆ လ') || !playGuide.includes('၇ – ၉ လ') || !playGuide.includes('၁၀ – ၁၂ လ')) errors.push('Baby play guide must cover all four first-year age bands');
if (!readerHtml.includes('href="baby-play-guide.html"')) errors.push('Homepage must link to the baby play guide');
if (!sw.includes("'./baby-play-guide.html'")) errors.push('Baby play guide must be precached for offline use');
if (!fs.readFileSync('.github/workflows/android-apk.yml', 'utf8').includes('baby-play-guide.html')) errors.push('Baby play guide must be packaged in Android APK');
if (!fs.readFileSync('sitemap.xml', 'utf8').includes('https://kyawhtetcreative-studio.github.io/may-kalay/baby-play-guide.html')) errors.push('Baby play guide must be listed in sitemap');
const wellbeingPage = fs.existsSync('maternal-wellbeing.html') ? fs.readFileSync('maternal-wellbeing.html', 'utf8') : '';
if (!wellbeingPage.includes('မိခင်၏ စိတ်ပိုင်းဆိုင်ရာ ကျန်းမာရေး') || !wellbeingPage.includes('မိသားစုဝင်များက ဘယ်လိုကူညီနိုင်သလဲ') || !wellbeingPage.includes('အရေးပေါ်အကူအညီ ချက်ချင်းရယူရန်') || !wellbeingPage.includes('ပုံမှန်ကျန်းမာရေးချိန်းဆိုမှုတိုင်းတွင် စိတ်ခံစားမှုကိုလည်း ပြောပြပါ')) errors.push('Maternal wellbeing guide must cover emotional health, family support, routine check-ins and urgent help');
if (!wellbeingPage.includes('9789240057142') || !wellbeingPage.includes('publications/b/59332')) errors.push('Maternal wellbeing guide must cite current WHO perinatal mental health and maternal health guidance');
if (!readerHtml.includes('href="maternal-wellbeing.html"')) errors.push('Homepage must link to the maternal wellbeing guide');
if (!sw.includes("'./maternal-wellbeing.html'")) errors.push('Maternal wellbeing guide must be precached for offline use');
if (!androidWorkflow.includes('maternal-wellbeing.html')) errors.push('Maternal wellbeing guide must be packaged in Android APK');
if (!sitemapXml.includes('https://kyawhtetcreative-studio.github.io/may-kalay/maternal-wellbeing.html')) errors.push('Maternal wellbeing guide must be listed in sitemap');
if (!wellbeingPage.includes('WHO') || !wellbeingPage.includes('kyawhtetcreative-studio.github.io/may-kalay/maternal-wellbeing.html')) errors.push('Maternal wellbeing guide must include source attribution and canonical URL');


const diseasePage = fs.existsSync('disease-prevention.html') ? fs.readFileSync('disease-prevention.html', 'utf8') : '';
const diseaseData = fs.existsSync('disease-prevention.js') ? fs.readFileSync('disease-prevention.js', 'utf8') : '';
const diseaseEntries = (diseaseData.match(/category:/g) || []).length;
if (diseaseEntries < 43) errors.push(`Disease prevention library must contain at least 43 disease topics, found ${diseaseEntries}`);
for (const topic of ['ကိုယ်အလေးချိန်ပိုခြင်းနှင့် အဝလွန်ခြင်း','ဝက်ရူးပြန်ရောဂါနှင့် တက်ခြင်း','မျက်စိနှင့် အမြင်အာရုံပြဿနာများ','နားနှင့် အကြားအာရုံပြဿနာများ','အပူဒဏ်နှင့် အပူလွန်ကဲခြင်း','အစားအစာမှတစ်ဆင့် ကူးစက်သောရောဂါများ','ကာလဝမ်းရောဂါ (Cholera)','တိုက်ဖွိုက်အဖျား (Typhoid)','ချီကွန်ဂွန်ညာ (Chikungunya)','ဂျပန်ဦးနှောက်ရောင်ရောဂါ (Japanese encephalitis)','လက်ပ်တိုစပိုင်ရိုးစစ် (Leptospirosis)','အနာကြီးရောဂါ (Leprosy / Hansen disease)','ခြင်မှကူးစက်သော ဆင်ခြေထောက်ရောဂါ (Lymphatic filariasis)','ပိုလီယို (Poliomyelitis)','ကမျဉ်းနီကောင်ကိုက်ရာမှ ကူးစက်သော Scrub typhus','လိရှ်မေးနီးယားရောဂါ (Leishmaniasis)','အဆုတ်ရောင်ရောဂါ (Pneumonia)','ဆုံဆို့နာ (Diphtheria)','ဝဲယားနာ (Scabies)','အရေပြားမှိုရောဂါ (Ringworm / Tinea)','မြွေကိုက်ခံရခြင်း (Snakebite)','ကြက်ညှာချောင်းဆိုး (Pertussis)','မေးခိုင်ရောဂါ (Tetanus)','အရေပြားပြည်ဖုကူးစက်ရောဂါ (Impetigo)']) {
  if (!diseaseData.includes(topic)) errors.push('Disease library is missing topic: '+topic);
}
for (const term of ['ဆောင်ရန် / ကာကွယ်ရန်','ရှောင်ရန်','သတိပြုရန် လက္ခဏာများ','ဘယ်အချိန် ကျန်းမာရေးအကူအညီယူမလဲ']) {
  if (!diseasePage.includes(term)) errors.push('Disease guide is missing section: '+term);
}
if (!diseasePage.includes('disease-prevention.js') || !diseasePage.includes('DISEASE_GUIDES')) errors.push('Disease guide data module is not connected');
if (!readerHtml.includes('href="disease-prevention.html"')) errors.push('Homepage must link to the disease prevention guide');
if (!fs.readFileSync('health-library.html','utf8').includes('href="disease-prevention.html"')) errors.push('Health library must link to the disease prevention guide');
if (!sw.includes("'./disease-prevention.html'") || !sw.includes("'./disease-prevention.js'")) errors.push('Disease guide page and data must be precached for offline use');
if (!androidWorkflow.includes('disease-prevention.html') || !androidWorkflow.includes('disease-prevention.js')) errors.push('Disease guide must be packaged in Android APK');
if (!sitemapXml.includes('https://kyawhtetcreative-studio.github.io/may-kalay/disease-prevention.html')) errors.push('Disease guide must be listed in sitemap');
if (!diseasePage.includes('အရေးပေါ်ကျန်းမာရေးအကူအညီယူပါ') || !diseasePage.includes('ဤစာမျက်နှာသည် အများပြည်သူအတွက် ပညာပေးအချက်အလက်သာဖြစ်သည်')) errors.push('Disease guide must show safety and emergency disclaimers');

const lifestylePage = fs.existsSync('lifestyle-guide.html') ? fs.readFileSync('lifestyle-guide.html', 'utf8') : '';
const lifestyleScript = fs.existsSync('lifestyle-guide.js') ? fs.readFileSync('lifestyle-guide.js', 'utf8') : '';
if (!lifestylePage.includes('ကျန်းမာသော နေထိုင်မှုပုံစံ') || !lifestylePage.includes('ယနေ့ လုပ်ဆောင်ချက်များ')) errors.push('Lifestyle guide is missing its main title or daily checklist');
if (!lifestyleScript.includes('may-kalay-lifestyle-checklist-v1') || !lifestyleScript.includes('localStorage')) errors.push('Lifestyle checklist must use its own local-only storage key');
if (!lifestyleScript.includes('habits.length') || !lifestylePage.includes('အရေးကြီးသော သတိပြုရန်')) errors.push('Lifestyle guide must include checklist progress and safety disclaimer');
if (!html.includes('href="lifestyle-guide.html"')) errors.push('Homepage must link to the lifestyle guide');
if (!fs.readFileSync('health-library.html','utf8').includes('href="lifestyle-guide.html"')) errors.push('Health library must link to the lifestyle guide');
if (!sw.includes("'./lifestyle-guide.html'") || !sw.includes("'./lifestyle-guide.js'")) errors.push('Lifestyle guide and script must be precached for offline use');
if (!androidWorkflow.includes('lifestyle-guide.html') || !androidWorkflow.includes('lifestyle-guide.js')) errors.push('Lifestyle guide must be packaged in Android APK');
if (!sitemapXml.includes('https://kyawhtetcreative-studio.github.io/may-kalay/lifestyle-guide.html')) errors.push('Lifestyle guide must be listed in sitemap');
if (!lifestylePage.includes('WHO — Self-care') || !lifestylePage.includes('WHO Myanmar')) errors.push('Lifestyle guide must cite WHO and WHO Myanmar sources');

if (errors.length) {
  console.error('May Kalay validation failed:');
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log(`May Kalay validation passed: ${images.length} chapter images, local assets, service-worker cache, HTML references, manifest and author credits.`);

const enhancedReaderIds = ['chapterProgress','scrollToTop','shareChapter'];
for (const id of enhancedReaderIds) {
  if (!readerHtml.includes('id="'+id+'"')) errors.push('Missing reader enhancement control: '+id);
}
for (const theme of ['light','sepia','dark']) {
  if (!readerHtml.includes('data-reader-theme="'+theme+'"')) errors.push('Missing reader theme: '+theme);
}
for (const key of ['may-kalay-reader-theme-v1','chapter-outline','navigator.share','chapterProgress']) {
  if (!readerScript.includes(key)) errors.push('Missing reader enhancement behavior: '+key);
}
if (!readerScript.includes('sectionIndex') || !readerScript.includes('chapter-outline')) errors.push('Chapter section navigation is missing');
