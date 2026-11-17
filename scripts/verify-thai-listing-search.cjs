const assert = require('node:assert/strict');
const { PrismaClient } = require('@prisma/client');
const { createTranslatedListingFixture } = require('./lib/translated-listing-fixture.cjs');
require('@next/env').loadEnvConfig(process.cwd());
const p = new PrismaClient(), base = process.env.AUDIT_BASE_URL || 'http://localhost:3000';
let fixture, passed = 0;
function check(label, value) { assert.ok(value, label); passed++; console.log('PASS ' + label); }
async function search(params) {
  const response = await fetch(base + '/api/listings?' + new URLSearchParams(params), { signal: AbortSignal.timeout(60000) });
  assert.equal(response.status, 200);
  return response.json();
}
async function main() {
  assert.ok(['localhost', '127.0.0.1'].includes(new URL(base).hostname));
  fixture = await createTranslatedListingFixture(p);
  const row = fixture.listing;
  const thai = await search({ keyword: row.contentTranslations.th.title });
  check('Search matches the Thai title shown on listing cards', thai.listings.some(item => item.id === row.id));
  const alias = await search({ q: row.contentTranslations.th.title });
  check('q searches the same translated content as keyword', alias.total === thai.total && alias.listings.some(item => item.id === row.id));
  const missing = 'unmatched-search-' + row.id;
  check('Unmatched q returns no listings', (await search({ q: missing })).total === 0);
  for (const parameter of ['q', 'keyword']) {
    for (const value of ["' OR '1'='1", "' OR '1'='2"]) {
      const result = await search({ [parameter]: value });
      check(`${parameter} treats ${value} as literal search text`, result.total === 0 && result.listings.length === 0);
    }
  }
  check('Explicit keyword takes precedence over q', (await search({ keyword: missing, q: row.contentTranslations.th.title })).total === 0);
  const oversized = await fetch(base + '/api/listings?' + new URLSearchParams({ q: 'x'.repeat(121) }));
  check('q uses the same search length validation', oversized.status === 400);
  const description = await search({ keyword: 'บ้านสำหรับทดสอบ มี 3 ห้องนอน' });
  check('Search matches stored Thai descriptions', description.listings.some(item => item.id === row.id));
  const english = await search({ keyword: 'TRANSLATION FIXTURE HOUSE 1' });
  check('English title matching remains case insensitive', english.listings.some(item => item.id === row.id));
  check('Draft translations stay private in search', !(await search({ keyword: fixture.rows[6].contentTranslations.th.title })).listings.some(item => item.id === fixture.rows[6].id));
  const filtered = await search({ keyword: 'บ้านทดสอบคำแปล', category: 'บ้านเดี่ยว', location: 'กรุงเทพ', bedrooms: '3', priceMin: '900000', priceMax: '1100000', limit: '2' });
  check('Thai keyword, category, location, bedroom and price filters combine', filtered.listings.length === 2 && filtered.total === 6);
  const page = await search({ keyword: 'บ้านทดสอบคำแปล', limit: '2', offset: '2' });
  check('Translated search preserves totals and pagination', page.total === 6 && page.listings.length === 2 && page.listings.every(item => !filtered.listings.some(first => first.id === item.id)));
  const location = await search({ location: 'กรุงเทพมหานคร', limit: '100' });
  check('Thai location filter matches English location records', location.listings.some(item => item.id === row.id));
  const stale = fixture.rows[1];
  await p.listing.update({ where: { id: stale.id }, data: { title: 'Changed source invalidates old translations' } });
  check('Stale translations are excluded from keyword search', !(await search({ keyword: stale.contentTranslations.th.title })).listings.some(item => item.id === stale.id));
  const invalid = fixture.rows[2];
  await p.listing.update({ where: { id: invalid.id }, data: { contentTranslations: { ...invalid.contentTranslations, th: { title: 'ข้อความไม่ถูกต้องเฉพาะการทดสอบ', description: null } } } });
  check('Invalid stored translations are excluded', !(await search({ keyword: 'ข้อความไม่ถูกต้องเฉพาะการทดสอบ' })).listings.some(item => item.id === invalid.id));
  console.log(`Completed ${passed} Thai search checks.`);
}
main().catch(error => { console.error(error.message); process.exitCode = 1; }).finally(async () => { if (fixture) await fixture.cleanup(); await p.$disconnect(); });
