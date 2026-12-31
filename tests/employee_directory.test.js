const test = require('node:test');
const assert = require('node:assert/strict');
process.env.DB_DIALECT = 'sqlite';
process.env.DB_PATH = ':memory:';
const { app, initDB } = require('../backend/server');
const { sequelize, AdminUser } = require('../backend/database/models');

test('existing loan officers and legacy logins share the active directory', async t => {
  t.after(() => sequelize.close());
  await sequelize.sync();
  await AdminUser.create({ id: 's1', fullName: 'Sirisha', username: 'sirisha', email: 's@example.test',
    role: 'LOAN_OFFICER', passwordHash: 'test-only' });
  await initDB();
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(() => server.close());
  const api = 'http://127.0.0.1:' + server.address().port + '/api';
  const { data } = await (await fetch(api + '/assignment-options')).json();
  const officer = data.find(emp => emp.fullName.startsWith('Rajesh Sharma'));
  assert.equal(officer.role, 'LOAN_OFFICER');
  assert.equal(data.find(emp => emp.id === 's1').role, 'LOAN_OFFICER');
  const record = await AdminUser.findByPk(officer.id);
  const login = async () => fetch(api + '/auth/login', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'rajesh.sharma', password: record.passwordHash })
  });
  assert.equal((await (await login()).json()).admin.id, officer.id);
  await record.update({ isActive: false });
  assert.equal((await login()).status, 401);
  await record.destroy();
  await initDB();
  assert.equal(await AdminUser.findByPk(officer.id), null);
});
