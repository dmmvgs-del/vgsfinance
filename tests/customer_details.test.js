const test = require('node:test');
const assert = require('node:assert/strict');
process.env.DB_DIALECT = 'sqlite';
process.env.DB_PATH = ':memory:';
const { app } = require('../backend/server');
const { sequelize, Customer, Lead } = require('../backend/database/models');

test('linked profile fills gaps without changing submitted data or guessing a loan amount', async t => {
  const { withCustomerDetails } = await import('../frontend/src/components/customerDetails.js');
  await sequelize.sync();
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(async () => { server.close(); await sequelize.close(); });
  await Customer.create({ id: 'c1', fullName: 'Example', phone: '0000000000', city: 'Vizag',
    employmentType: 'Business', monthlyIncome: 45000, email: 'test@example.com', passwordHash: 'private' });
  await Lead.create({ id: 'LD-2026-44593', customerId: 'c1', customerName: '', phone: '', city: '',
    productName: '', requestedAmount: 0, monthlyIncome: 0, employmentType: 'Salaried', tenureMonths: 36 });
  const res = await fetch('http://127.0.0.1:' + server.address().port + '/api/leads');
  const { data } = await res.json();
  const [raw] = data;
  assert.equal(raw.customerProfile.passwordHash, undefined);
  const view = withCustomerDetails(raw);
  assert.equal(view.customerName, 'Example');
  assert.equal(view.phone, '0000000000');
  assert.equal(view.city, 'Vizag');
  assert.equal(view.email, 'test@example.com');
  assert.equal(view.employmentType, 'Business');
  assert.equal(view.monthlyIncome, 45000);
  assert.equal(view.requestedAmount, 0);
  assert.equal(view.tenureMonths, null);
  assert.equal(raw.customerName, '');
  assert.equal(withCustomerDetails({ ...raw, customerName: 'Original' }).customerName, 'Original');
  assert.equal(withCustomerDetails({ ...raw, customerId: null }).phone, '');
});
