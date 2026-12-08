import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const html = fs.readFileSync('everyday-clinic-english.html', 'utf8');
const scripts = [...html.matchAll(/<script(?:\\s[^>]*)?>([\\s\\S]*?)<\\/script>/gi)].map(match => match[1]).filter(Boolean);
assert.ok(scripts.length > 0, 'Everyday English page should contain its inline app script.');
for (const source of scripts) new vm.Script(source, { filename: 'everyday-clinic-english.inline.js' });

for (const id of ['speechAccent', 'speechRate', 'speechStatus', 'practiceResult', 'stopSpeech', 'stopPractice']) {
  assert.ok(html.includes('id="' + id + '"'), 'Missing speech control: ' + id);
}
for (const feature of ['interimResults=true', 'continuous=false', 'function compareSpeech', 'function getEnglishVoice', 'service-not-allowed', 'language-not-supported', 'window.isSecureContext', 'voiceschanged']) {
  assert.ok(html.includes(feature), 'Missing practical speech feature: ' + feature);
}
assert.ok(html.includes('စာကြောင်းအစဉ်လိုက် ကိုက်ညီမှု'), 'Speech feedback must describe ordered word matching.');
assert.ok(html.includes('အသံထွက်အရည်အသွေး'), 'Speech feedback must not claim to grade pronunciation quality.');
assert.ok(html.includes('ကိုယ်ရေးကိုယ်တာအချက်အလက်များ'), 'Speech privacy notice must be present.');
console.log('Speech practice checks passed.');
