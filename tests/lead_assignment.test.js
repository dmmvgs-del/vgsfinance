const test = require('node:test');
const assert = require('node:assert/strict');
process.env.DB_DIALECT = 'sqlite';
process.env.DB_PATH = ':memory:';
const { app } = require('../backend/server');
const { sequelize, Lead, AdminUser } = require('../backend/database/models');

test('assigning an active employee changes only the lead owner', async t => {
  await sequelize.sync();
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(async () => { server.close(); await sequelize.close(); });
  const api = 'http://127.0.0.1:' + server.address().port + '/api';
  for (const id of ['a', 'b', 'inactive', 'admin']) {
    await AdminUser.create({ id, username: id, fullName: 'Test Officer', email: id + '@example.com',
      passwordHash: 'test', role: id === 'admin' ? 'SUPER_ADMIN' : 'LOAN_OFFICER', isActive: id !== 'inactive' });
  }
  const options = await (await fetch(api + '/assignment-options')).json();
  assert.deepEqual(options.data.map(emp => emp.id).sort(), ['a', 'b']);
  const lead = await Lead.create({ id: 'LD-2026-0001', customerName: 'Example', phone: '0000000000', requestedAmount: 45000 });
  const original = lead.toJSON();
  for (const employeeId of ['a', 'b', 'inactive', 'admin', 'missing', null]) {
    const res = await fetch(api + '/leads/' + lead.id + '/assignment', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ employeeId })
    });
    const invalid = ['inactive', 'admin', 'missing'].includes(employeeId);
    assert.equal(res.status, invalid ? 400 : 200);
    await lead.reload();
    assert.equal(lead.assignedEmployeeId, invalid ? 'b' : employeeId);
    assert.equal(lead.assignedTo, employeeId ? 'Test Officer' : 'Unassigned');
    for (const field of ['customerName', 'phone', 'requestedAmount', 'productName', 'status']) {
      assert.equal(lead[field], original[field]);
    }
  }
});
