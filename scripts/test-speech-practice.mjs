import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const html = fs.readFileSync('everyday-clinic-english.html', 'utf8');
const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const packageLock = JSON.parse(fs.readFileSync('package-lock.json', 'utf8'));
const bridge = fs.readFileSync('speech-bridge.js', 'utf8');
const bundle = fs.readFileSync('speech-bridge.bundle.js', 'utf8');
assert.equal(packageJson.dependencies['@capacitor-community/text-to-speech'], '6.0.0', 'Capacitor 7 compatible native TTS plugin must be pinned.');
assert.equal(packageLock.packages['node_modules/@capacitor-community/text-to-speech'].version, '6.0.0', 'Native TTS plugin must be locked.');
assert.ok(bridge.includes("from '@capacitor-community/text-to-speech'"), 'Native TTS bridge must import the installed plugin.');
assert.ok(bundle.includes('MayKalayTextToSpeech'), 'Built native TTS bundle must expose the speech API to the page.');
const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(match => match[1]).filter(Boolean);
assert.ok(scripts.length > 0, 'Everyday English page should contain its inline app script.');
for (const source of scripts) new vm.Script(source, { filename: 'everyday-clinic-english.inline.js' });

for (const id of ['speechAccent', 'speechRate', 'speechStatus', 'practiceResult', 'stopSpeech', 'stopPractice', 'testSpeech', 'checkSpeech', 'installSpeech']) {
  assert.ok(html.includes('id="' + id + '"'), 'Missing speech control: ' + id);
}
for (const feature of ['interimResults=true', 'continuous=false', 'function compareSpeech', 'function getEnglishVoice', 'service-not-allowed', 'language-not-supported', 'window.isSecureContext', 'voiceschanged', 'function waitForVoices', 'function checkSpeechAudio', 'function speakText', 'utterance.volume=1', 'Google Speech Services', 'Media volume']) {
  assert.ok(html.includes(feature), 'Missing practical speech feature: ' + feature);
}
assert.ok(html.includes('speech-bridge.bundle.js'), 'Native speech bridge bundle must be loaded before the page app.');
assert.ok(html.includes('window.MayKalayTextToSpeech'), 'Native TTS bridge must be detected.');
assert.ok(html.includes('NativeTTS.speak(options)'), 'Native TTS must be used for playback.');
assert.ok(html.includes('NativeTTS.openInstall()'), 'Android voice data installation must be available.');
assert.ok(html.includes('id="installSpeech"'), 'English voice installation control must be present.');
assert.ok(html.includes('class="speech-play" id="testSpeech"'), 'A prominent Play Audio button must be present.');
assert.ok(html.includes('▶ အသံဖွင့်ရန် / Play Audio'), 'Play Audio must be clearly labelled.');
assert.ok(html.includes('▶ နားထောင်ရန် / Listen'), 'Every phrase must have a visible Listen button.');
assert.ok(html.includes('အသံစနစ် စစ်ရန်'), 'Mobile audio diagnostics control must be present.');
assert.ok(html.includes('စာကြောင်းအစဉ်လိုက် ကိုက်ညီမှု'), 'Speech feedback must describe ordered word matching.');
assert.ok(html.includes('အသံထွက်အရည်အသွေး'), 'Speech feedback must not claim to grade pronunciation quality.');
assert.ok(html.includes('ကိုယ်ရေးကိုယ်တာအချက်အလက်များ'), 'Speech privacy notice must be present.');
console.log('Speech practice checks passed.');
