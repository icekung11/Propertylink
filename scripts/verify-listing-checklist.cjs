// Regression cases for the shared moderation checklist, without database access.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const file = path.resolve('src/lib/listing-review-checklist.ts');
const compiled = new Module(file, module);
compiled.paths = module.paths;
compiled._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText, file);
const { listingReviewChecklist } = compiled.exports;
const complete = {
  title: 'Complete listing', description: 'Seller description', price: '123456.00',
  category: { name: 'House' }, locations: { name: 'จังหวัดที่กรอกเอง' },
  seller: { id: 'seller', firstName: 'Seller', lastName: '' },
  images: [1, 2, 3].map(index => ({ image_url: `/api/media/image-${index}.png` })),
};
let passed = 0;
function check(label, value) { assert.ok(value, label); passed++; console.log('PASS ' + label); }
check('Complete listing passes all seven requirements', listingReviewChecklist(complete).length === 7 && listingReviewChecklist(complete).every(item => item.passed));
for (const [key, changes] of [
  ['title', { title: '   ' }], ['description', { description: null }],
  ['description', { description: '\n\t' }], ['price', { price: 0 }],
  ['price', { price: -1 }], ['price', { price: Infinity }], ['price', { price: 'invalid' }],
  ['category', { category: null }], ['category', { category: { name: ' ' } }],
  ['location', { locations: { name: '' } }], ['location', { locations: null }],
  ['seller', { seller: { id: 'seller', firstName: ' ', lastName: '' } }],
  ['seller', { seller: null }], ['photos', { images: complete.images.slice(0, 2) }],
  ['photos', { images: [...complete.images.slice(0, 2), { image_url: '  ' }] }],
]) {
  const failed = listingReviewChecklist({ ...complete, ...changes }).filter(item => !item.passed);
  check(`Invalid ${key} fails its matching checklist requirement`, failed.length === 1 && failed[0].key === key);
}
check('Free-form location names pass without a fixed province list', listingReviewChecklist({ ...complete, locations: { name: 'จังหวัดใหม่ที่ยังไม่มีในรายการ' } }).every(item => item.passed));
check('Whitespace around valid values is accepted', listingReviewChecklist({ ...complete, title: ' Title ', description: ' Description ' }).every(item => item.passed));
console.log(`Completed ${passed} shared checklist checks.`);
