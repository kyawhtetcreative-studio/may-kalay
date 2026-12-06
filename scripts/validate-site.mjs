import fs from 'node:fs';
import path from 'node:path';

const errors = [];
const chapters = fs.readFileSync('chapters.js', 'utf8');
const images = [...chapters.matchAll(/image:\s*'([^']+)'/g)].map(match => match[1]);
if (images.length !== 17) errors.push(`Expected 17 chapter image references, found ${images.length}`);
for (const image of images) {
  if (!image.startsWith('assets/')) errors.push(`Chapter image must be under assets/: ${image}`);
  if (!fs.existsSync(image) || !fs.statSync(image).isFile()) errors.push(`Missing chapter image file: ${image}`);
}

const sw = fs.readFileSync('sw.js', 'utf8');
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
if (!fs.existsSync('chapter-details.js')) errors.push('Missing chapter-details.js');
if (!fs.existsSync('life-course.js')) errors.push('Missing life-course.js');
const lifeCourse = fs.existsSync('life-course.js') ? fs.readFileSync('life-course.js', 'utf8') : '';
const lifeCourseTitles = [...lifeCourse.matchAll(/^\s*"title":\s*"အသက် /gm)].length;
if (lifeCourseTitles !== 12) errors.push(`Expected 12 life-course chapters for ages 1–75, found ${lifeCourseTitles}`);
if (!html.includes('life-course.js')) errors.push('life-course.js is not loaded by index.html');
if (!sw.includes("'./life-course.js'")) errors.push('life-course.js is not precached for offline reading');
const androidWorkflow = fs.existsSync('android-apk.yml') ? fs.readFileSync('android-apk.yml', 'utf8') : '';
if (!androidWorkflow.includes('life-course.js')) errors.push('Android APK workflow does not stage life-course.js');
const detailSource = fs.existsSync('chapter-details.js') ? fs.readFileSync('chapter-details.js', 'utf8') : '';
const detailTitles = [...detailSource.matchAll(/^'([^']+)':\s*\{/gm)].map(match => match[1]);
if (detailTitles.length !== 17) errors.push(`Expected detailed content for 17 chapters, found ${detailTitles.length}`);
for (const [, label, url] of detailSource.matchAll(/\['([^']+)','(https?:\/\/[^']+)'\]/g)) {
  try { const parsed = new URL(url); if (!['http:','https:'].includes(parsed.protocol)) errors.push(`Invalid reference URL: ${url}`); }
  catch { errors.push(`Invalid reference URL: ${url}`); }
}
if (!html.includes('Kyaw Htet') || !html.includes('kyawhtetcreative@gmail.com')) errors.push('Author credit missing from index.html');
if (!fs.readFileSync('app.js', 'utf8').includes('kyawhtetcreative@gmail.com')) errors.push('Author email missing from reader template');

if (errors.length) {
  console.error('May Kalay validation failed:');
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log(`May Kalay validation passed: ${images.length} chapter images, local assets, service-worker cache, HTML references, manifest and author credits.`);
