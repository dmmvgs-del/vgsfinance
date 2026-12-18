const { DataTypes } = require('sequelize');
const sequelize = require('../connection');

const SubLoan = sequelize.define('SubLoan', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true
  },
  productId: {
    type: DataTypes.STRING,
    allowNull: false
  },
  categoryId: {
    type: DataTypes.STRING,
    allowNull: false
  },
  parentLoanName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  icon: {
    type: DataTypes.STRING,
    defaultValue: '💳'
  },
  tag: {
    type: DataTypes.STRING,
    defaultValue: 'SPECIALIZED VARIANT'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  rate: {
    type: DataTypes.STRING,
    defaultValue: 'From 9.50% p.a.'
  },
  sanctionLimit: {
    type: DataTypes.STRING,
    defaultValue: 'Up to ₹ 50 Lakhs'
  },
  tenure: {
    type: DataTypes.STRING,
    defaultValue: '12 - 60 Months'
  },
  defaultAmount: {
    type: DataTypes.FLOAT,
    defaultValue: 500000
  }
}, {
  tableName: 'sub_loans',
  timestamps: true
});

module.exports = SubLoan;
