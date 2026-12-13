import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const window = {};
for (const file of ['health-library.js', 'life-course-health.js', 'disease-prevention.js']) {
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), { window }, { filename: file });
}
const search = { value: '', addEventListener() {} };
const filters = { innerHTML: '', addEventListener() {}, querySelectorAll() { return []; } };
const list = { innerHTML: '' };
const count = { textContent: '' };
const document = {
  querySelector(selector) {
    return ({ '#faqSearch': search, '#faqFilters': filters, '#faqList': list, '#faqCount': count })[selector];
  }
};
const html = fs.readFileSync('faq.html', 'utf8');
assert.match(html, /^<!DOCTYPE html>/, 'FAQ page must use a valid uppercase doctype');
const inlineScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(match => match[1]);
assert.equal(inlineScripts.length, 1, 'FAQ page should have one inline renderer');
vm.runInNewContext(inlineScripts[0], { window, document }, { filename: 'faq-inline.js' });
const actual = Number(count.textContent.match(/(\d+) ခု/)?.[1] || 0);
assert.ok(actual >= 500, `Expected at least 500 Q&As, found ${actual}`);
assert.ok(list.innerHTML.includes('<details class="faq-item">'), 'FAQ items should render');
assert.ok(!list.innerHTML.includes('<p></p>'), 'Every FAQ must have a non-empty answer');
assert.ok(html.includes('health-library.js') && html.includes('life-course-health.js') && html.includes('disease-prevention.js'), 'FAQ must load all source libraries');
assert.ok(fs.readFileSync('index.html', 'utf8').includes('href="faq.html"'), 'Homepage must link to FAQ');
assert.ok(fs.readFileSync('sitemap.xml', 'utf8').includes('/faq.html'), 'FAQ must be discoverable in sitemap');
const sw = fs.readFileSync('sw.js', 'utf8');
assert.ok(sw.includes("'./faq.html'") && sw.includes('may-kalay-v56'), 'FAQ must be included in the updated offline cache');
const home = fs.readFileSync('index.html', 'utf8');
assert.ok(home.includes('စိစစ်မှု ပြီးစီးထားပါသည်။') && !home.includes('Project owner ?'), 'Medical review note must remain readable and accurately qualified');
console.log(`FAQ library tests passed: ${actual} Q&As rendered; homepage, sitemap, offline cache, and review note verified.`);
