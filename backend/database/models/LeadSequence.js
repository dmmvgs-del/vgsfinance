const { DataTypes } = require('sequelize');
const sequelize = require('../connection');
const Lead = require('./Lead');

const LeadSequence = sequelize.define('LeadSequence', {
  lead_year: { type: DataTypes.INTEGER, primaryKey: true },
  last_number: { type: DataTypes.INTEGER, allowNull: false }
}, { tableName: 'lead_sequences', timestamps: false });

async function createEnquiry(values, now = new Date()) {
  const year = Number(now.toLocaleString('en-US', { year: 'numeric', timeZone: 'Asia/Kolkata' }));
  return sequelize.transaction(async transaction => {
    // Write first so SQLite also serializes allocations before reading the counter.
    await LeadSequence.bulkCreate([{ lead_year: year, last_number: 0 }], {
      updateOnDuplicate: ['lead_year'], transaction
    });
    const counter = await LeadSequence.findByPk(year, { transaction, lock: transaction.LOCK.UPDATE });
    let number = counter.last_number;
    let id;
    do {
      id = 'LD-' + year + '-' + String(++number).padStart(4, '0');
    } while (await Lead.findByPk(id, { attributes: ['id'], transaction }));
    await counter.update({ last_number: number }, { transaction });
    return Lead.create({ ...values, id }, { transaction });
  });
}

module.exports = { LeadSequence, createEnquiry };
