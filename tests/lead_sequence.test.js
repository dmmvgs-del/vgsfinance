const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

test('lead numbers are annual, sequential and safe under concurrent requests', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vgs-leads-'));
  process.env.DB_DIALECT = 'sqlite';
  process.env.DB_PATH = path.join(dir, 'test.sqlite');
  const sequelize = require('../backend/database/connection');
  const Lead = require('../backend/database/models/Lead');
  const { createEnquiry } = require('../backend/database/models/LeadSequence');
  t.after(async () => {
    await sequelize.close();
    fs.unlinkSync(process.env.DB_PATH);
    fs.rmdirSync(dir);
  });
  await sequelize.sync();
  const data = { customerName: 'Test', phone: '0000000000', requestedAmount: 1000 };
  const now = new Date('2026-12-31T18:29:00Z');
  const submit = () => createEnquiry(data, now);
  for (const id of ['LD-2026-44593', 'LD-2026-101', 'LD-2026-0003']) {
    await Lead.create({ ...data, id });
  }
  assert.equal((await submit()).id, 'LD-2026-0001');
  await assert.rejects(createEnquiry({}, now));
  const leads = await Promise.all([submit(), submit(), submit()]);
  assert.deepEqual(leads.map(l => l.id).sort(), ['LD-2026-0002', 'LD-2026-0004', 'LD-2026-0005']);
  await Lead.destroy({ where: { id: 'LD-2026-0005' } });
  assert.equal((await submit()).id, 'LD-2026-0006');
  assert.equal((await createEnquiry(data, new Date('2026-12-31T18:30:00Z'))).id, 'LD-2027-0001');
});
