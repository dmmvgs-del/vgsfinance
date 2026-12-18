const { DataTypes } = require('sequelize');
const sequelize = require('../connection');

const CustomerDocument = sequelize.define('CustomerDocument', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true
  },
  leadId: {
    type: DataTypes.STRING,
    allowNull: true
  },
  customerId: {
    type: DataTypes.STRING,
    allowNull: true
  },
  customerName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: false
  },
  documentType: {
    type: DataTypes.STRING,
    allowNull: false
  },
  fileName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  fileType: {
    type: DataTypes.STRING,
    allowNull: true
  },
  fileSize: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  fileData: {
    type: DataTypes.TEXT('long'),
    allowNull: false
  },
  employeeVisible: {
    type: DataTypes.BOOLEAN,
    defaultValue: false // Admin controls whether employees can view uploaded documents
  },
  reviewedByAdmin: {
    type: DataTypes.STRING,
    allowNull: true
  },
  verificationStatus: {
    type: DataTypes.STRING,
    defaultValue: 'PENDING' // PENDING | VERIFIED | REJECTED
  },
  verificationRemarks: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  verifiedBy: {
    type: DataTypes.STRING,
    allowNull: true
  }
}, {
  tableName: 'customer_documents',
  timestamps: true
});

module.exports = CustomerDocument;
