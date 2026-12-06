# မေကလေး — မိခင်နှင့်ကလေး ကျန်းမာရေးလမ်းညွှန်

**By Kyaw Htet** · kyawhtetcreative@gmail.com

အခမဲ့၊ Login မလို၊ Subscription မလို၊ Offline ဖတ်ရှုနိုင်သော မြန်မာဘာသာ ပညာပေးစာအုပ် App။

## အသုံးပြုပုံ
- `index.html` ကို browser ဖြင့်ဖွင့်နိုင်သည်။
- HTTPS ဖြင့်တင်ထားသော PWA ကို ပထမဆုံးတစ်ကြိမ်ဖွင့်ပြီး Service Worker cache ပြည့်စုံသွားလျှင် Offline ဖတ်နိုင်သည်။
- Android APK ကို GitHub Actions မှ `Build Android APK` workflow ဖြင့် တည်ဆောက်နိုင်သည်။

## GitHub Pages
Repository Settings → Pages → Build and deployment → GitHub Actions ကို ရွေးပါ။ `Deploy Pages` workflow ကို ထည့်သွင်းပြီးနောက် public website ရရှိမည်။

## Android APK
`Build Android APK` workflow ကို Actions tab မှ Run workflow လုပ်ပါ။ အောင်မြင်ပါက `may-kalay-android-apk` Artifact မှ APK ကို ရယူနိုင်သည်။

## စာအုပ်အကြောင်း
ကိုယ်ဝန်မဆောင်မီမှ ကလေးအသက် ၁၂ လအထိ အကြောင်းအရာများကို အခန်းလိုက် စုစည်းထားသည်။ လက်ရှိအကြောင်းအရာသည် ပညာပေးမူကြမ်းဖြစ်ပြီး ဆေးဘက်ဆိုင်ရာ ကျွမ်းကျင်သူစိစစ်မှုနှင့် ယခင် chat တွင် ရေးသားထားသော စာသားအပြည့်အစုံများ ထပ်မံပေါင်းစည်းရန် လိုအပ်သည်။

## ကျန်းမာရေးသတိပြုရန်
ဤစာအုပ်သည် ပညာပေးလမ်းညွှန်သာဖြစ်ပြီး ဆရာဝန်၏ စစ်ဆေးမှု၊ ရောဂါအတည်ပြုမှု သို့မဟုတ် ကုသမှုကို အစားမထိုးပါ။ အရေးပေါ်လက္ခဏာများရှိပါက နီးစပ်ရာ ဆေးရုံသို့ ချက်ချင်းသွားပါ။ ကာကွယ်ဆေးအစီအစဉ်နှင့် ဆေးဘက်ဆိုင်ရာ လမ်းညွှန်ချက်များ ပြောင်းလဲနိုင်သောကြောင့် ကျန်းမာရေးဝန်ထမ်းထံ အတည်ပြုပါ။

## Public access and data storage

The GitHub repository is the canonical source for the book content, illustrations and application code. Keep the repository public so anyone can read and download the educational material. GitHub Pages publishes the static website worldwide; no account, subscription or application database is required to read the book. The service worker caches the app shell and book assets for offline reading after the first successful online visit.

Do not commit reader personal information, health records, passwords, access tokens, private keys or other secrets. Public GitHub repositories are readable by anyone.

## Quality and medical review

Run `node scripts/validate-site.mjs` to check chapter illustrations, local references and offline cache assets. See [MEDICAL_SOURCES.md](MEDICAL_SOURCES.md) for source references and the current clinical-review limitations. The book is educational material, not medical advice, and requires review by qualified healthcare professionals before being relied on clinically.
