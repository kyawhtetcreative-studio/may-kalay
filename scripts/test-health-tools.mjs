import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

class Element {
  constructor(value = '') { this.value = value; this.textContent = ''; this.handlers = {}; }
  addEventListener(name, handler) { this.handlers[name] = handler; }
  click() { this.handlers.click?.(); }
}

let currentDate = '2026-12-08T00:00:00';
class FixedDate extends Date {
  constructor(...args) { super(...(args.length ? args : [currentDate])); }
  static now() { return new FixedDate().getTime(); }
}

const ids = [
  'bmiWeight', 'bmiHeight', 'bmiResult', 'bmiCalc',
  'lmpDate', 'dueResult', 'dueCalc',
  'birthDate', 'ageResult', 'ageCalc',
  'periodDate', 'cycleLength', 'periodResult', 'periodCalc'
];
const elements = Object.fromEntries(ids.map(id => [id, new Element(id === 'cycleLength' ? '28' : '')]));
const intl = {
  DateTimeFormat: class {
    format(date) {
      const pad = value => String(value).padStart(2, '0');
      return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
    }
  }
};

runInNewContext(readFileSync(new URL('../health-tools.js', import.meta.url), 'utf8'), {
  document: { getElementById: id => elements[id] },
  Intl: intl,
  Date: FixedDate,
  Number,
  Math
});

elements.bmiWeight.value = '70';
elements.bmiHeight.value = '175';
elements.bmiCalc.click();
assert.match(elements.bmiResult.textContent, /BMI = 22\.9/);

elements.bmiWeight.value = '0';
elements.bmiCalc.click();
assert.doesNotMatch(elements.bmiResult.textContent, /BMI =/);

elements.lmpDate.value = '2026-01-01';
elements.dueCalc.click();
assert.match(elements.dueResult.textContent, /2026-10-08/);

elements.lmpDate.value = '2026-12-09';
elements.dueCalc.click();
assert.doesNotMatch(elements.dueResult.textContent, /2027-09/);

elements.birthDate.value = '2026-01-31';
elements.ageCalc.click();
assert.match(elements.ageResult.textContent, /0.*10.*8/);

currentDate = '2025-02-28T00:00:00';
elements.birthDate.value = '2024-02-29';
elements.ageCalc.click();
assert.match(elements.ageResult.textContent, /1.*0.*0/);

currentDate = '2026-12-08T00:00:00';
elements.periodDate.value = '2026-11-10';
elements.cycleLength.value = '28';
elements.periodCalc.click();
assert.match(elements.periodResult.textContent, /2026-12-08/);

elements.cycleLength.value = '10';
elements.periodCalc.click();
assert.doesNotMatch(elements.periodResult.textContent, /2026-12-08/);

console.log('Health tools tests passed: BMI valid/invalid, EDD calculation/future-date rejection, Jan-31 month-end age, leap-day age, menstrual estimate and invalid cycle length.');
