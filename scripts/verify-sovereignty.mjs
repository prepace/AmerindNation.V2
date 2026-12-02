import assert from 'node:assert/strict';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { PDFDocument } from 'pdf-lib';
import { areas } from '../src/lib/sovereignty/areas.js';
import { priceAreas, areaFee } from '../src/lib/sovereignty/pricing.js';
import { generateProposal } from '../src/lib/sovereignty/pdf.js';

assert.equal(areas.length, 12);
assert.equal(new Set(areas.map(a => a.slug)).size, 12);
const expected = [0, 36000, 66000, 90000, 108000, 126000, 144000, 162000, 180000, 198000, 216000, 234000, 252000];
expected.forEach((total, count) => {
  const result = priceAreas(areas.slice(0, count).map(a => a.slug));
  assert.equal(result.total, total); assert.equal(result.signing, total / 2); assert.equal(result.delivery, total / 2);
});
assert.equal(areaFee(0), 36000); assert.equal(areaFee(1), 30000); assert.equal(areaFee(2), 24000); assert.equal(areaFee(11), 18000);
const fontBytes = await Promise.all(['public-sans-400', 'public-sans-600', 'source-serif-4-400'].map(name => readFile(new URL(`../public/fonts/${name}.ttf`, import.meta.url))));
const fields = { nation: 'Example Nation (test document)', contact: 'Test Representative', title: 'Administrator', email: 'example@example.org', signature: 'Test Representative', consent: 'on', notes: 'Test document only.' };
const config = { fields, selected: ['energy'], signed: true, fontBytes, now: new Date('2026-11-06T18:00:00Z'), id: '12345678-abcd-1234-5678-123456789abc' };
await assert.rejects(generateProposal({ ...config, selected: [] }));
await assert.rejects(generateProposal({ ...config, selected: ['bad-area'] }));
await assert.rejects(generateProposal({ ...config, selected: ['energy', 'energy'] }));
await assert.rejects(generateProposal({ ...config, fields: { ...fields, consent: '' } }));
await assert.rejects(generateProposal({ ...config, fields: { ...fields, signature: '' } }));
await assert.rejects(generateProposal({ ...config, fields: { ...fields, nation: '' } }));
await mkdir('/private/tmp/amerind-pdf-qa', { recursive: true });
for (const [name, selected, signed, extraFields] of [
  ['one-area-signed', ['energy'], true, {}],
  ['all-areas-signed', areas.map(a => a.slug), true, {}],
  ['unsigned-long-notes', ['housing', 'food', 'data'], false, { signature: '', consent: '', notes: 'Detailed priorities for review. '.repeat(150), nation: 'Example Nation with an unusually long organization name '.repeat(3) }],
]) {
  const result = await generateProposal({ ...config, selected, signed, fields: { ...fields, ...extraFields } });
  const pdf = await PDFDocument.load(result.bytes);
  assert.ok(pdf.getPageCount() >= selected.length + 4);
  assert.ok(result.filename.endsWith(`${signed ? 'signed' : 'review'}-proposal-and-invoice.pdf`));
  await writeFile(`/private/tmp/amerind-pdf-qa/${name}.pdf`, result.bytes);
  console.log(`${name}: ${pdf.getPageCount()} pages, ${result.bytes.length} bytes`);
}
console.log('Pricing tiers, signature validation, and signed/unsigned PDF generation passed.');
