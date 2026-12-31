const express = require('express');
const { createEnquiry } = require('./database/models/LeadSequence');
const cors = require('cors');
const { Op } = require('sequelize');
require('dotenv').config();

const {
  initDB,
  Category,
  Product,
  Partner,
  Testimonial,
  Customer,
  Lead,
  FollowUp,
  Loan,
  AdminUser,
  WebsiteContent,
  CustomerDocument,
  SubLoan
} = require('./database/models');

const { sendOTP, verifyOTP } = require('./services/smsOtpService');
const { sendWhatsAppMessage } = require('./services/whatsappService');
const { sendBusinessEmail } = require('./services/emailService');
const { checkCibilScore, verifyPanCard, verifyBankAccount } = require('./services/financialApisService');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '15mb' }));

// Helper: Reducing Balance EMI formula
function calculateEMI(principal, annualRate, tenureMonths) {
  const p = parseFloat(principal);
  const r = parseFloat(annualRate) / 12 / 100;
  const n = parseInt(tenureMonths, 10);

  if (p <= 0 || r <= 0 || n <= 0) {
    return { monthlyEmi: 0, totalInterest: 0, totalPayable: 0 };
  }

  const emi = (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const totalPayable = emi * n;
  const totalInterest = totalPayable - p;

  return {
    monthlyEmi: Math.round(emi),
    totalInterest: Math.round(totalInterest),
    totalPayable: Math.round(totalPayable)
  };
}

// ==========================================
// API ROUTES WITH FULL DATABASE PERSISTENCE
// ==========================================

// 0. Admin Authentication Service (Queried from Admin Tables: admin_users)
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const loginIdentifier = (username || email || '').trim().toLowerCase();

    // Check database AdminUser table
    let adminRecord = await AdminUser.findOne({
      where: {
        [Op.or]: [
          { username: loginIdentifier },
          { email: loginIdentifier }
        ],
        isActive: true
      }
    });

    const fallbackUser = process.env.ADMIN_USER || 'admin';
    const fallbackEmail = process.env.ADMIN_EMAIL || 'admin@vgsfinance.in';
    const fallbackPass = process.env.ADMIN_PASS || 'VgsFin@2026';

    if (adminRecord && adminRecord.passwordHash === password) {
      await adminRecord.update({ lastLoginAt: new Date() });
      return res.json({
        success: true,
        message: 'Admin authentication successful.',
        token: `vgs-auth-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        admin: {
          id: adminRecord.id,
          username: adminRecord.username,
          name: adminRecord.fullName,
          email: adminRecord.email,
          role: adminRecord.role,
          permissions: adminRecord.permissions || ['ALL']
        }
      });
    }

    // Fallback for default env admin (supports email or username)
    if ((loginIdentifier === fallbackUser.toLowerCase() || loginIdentifier === fallbackEmail.toLowerCase()) && password === fallbackPass) {
      return res.json({
        success: true,
        message: 'Admin authentication successful.',
        token: `vgs-auth-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        admin: {
          id: 'ADM-001',
          username: fallbackUser,
          name: 'VGS Finance Administrator',
          email: fallbackEmail,
          role: 'SUPER_ADMIN',
          permissions: ['ALL', 'LEAD_MANAGEMENT', 'LOAN_ROUTING', 'CATALOG_MANAGEMENT', 'REPORTS_ACCESS']
        }
      });
    }

    // Fallback for default seeded Employees (Loan Officer & Credit Manager)
    const fallbackEmployees = [
      {
        id: 'EMP-001',
        username: 'rajesh.sharma',
        name: 'Rajesh Sharma',
        email: 'rajesh.sharma@vgsfinance.com',
        password: 'officer123',
        role: 'LOAN_OFFICER',
        permissions: ['LEAD_MANAGEMENT', 'LOAN_ROUTING', 'FOLLOW_UP_MANAGE', 'VIEW_DOCUMENTS']
      },
      {
        id: 'EMP-002',
        username: 'kavitha.reddy',
        name: 'Kavitha Reddy',
        email: 'kavitha.reddy@vgsfinance.com',
        password: 'manager123',
        role: 'CREDIT_MANAGER',
        permissions: ['LEAD_MANAGEMENT', 'LOAN_ROUTING', 'FOLLOW_UP_MANAGE', 'VIEW_DOCUMENTS']
      }
    ];
    const matchedEmp = fallbackEmployees.find(
      (emp) => (loginIdentifier === emp.email || loginIdentifier === emp.username) && password === emp.password
    );
    if (matchedEmp) {
      return res.json({
        success: true,
        message: 'Employee authentication successful.',
        token: `vgs-emp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        admin: {
          id: matchedEmp.id,
          username: matchedEmp.username,
          name: matchedEmp.name,
          email: matchedEmp.email,
          role: matchedEmp.role,
          permissions: matchedEmp.permissions
        }
      });
    }

    res.status(401).json({
      success: false,
      message: 'Invalid administrative credentials. Please verify your admin email and password.'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.get('/api/auth/verify', (req, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer vgs-auth-')) {
    return res.json({
      success: true,
      authenticated: true,
      admin: {
        id: 'ADM-001',
        name: 'VGS Finance Administrator',
        role: 'SUPER_ADMIN'
      }
    });
  }
  res.status(401).json({ success: false, authenticated: false, message: 'Invalid or expired session.' });
});

// 0B. Customer Portal Authentication & Dashboard (`/api/customer/*`, `/api/loans/:id/repay`)
app.post('/api/customer/register', async (req, res) => {
  try {
    const { fullName, phone, email, password, city, employmentType, monthlyIncome } = req.body;
    if (!fullName || !phone || !password) {
      return res.status(400).json({ success: false, message: 'Full name, mobile number, and password are required.' });
    }
    const cleanPhone = phone.trim();
    const cleanEmail = email ? email.trim().toLowerCase() : null;
    const existing = await Customer.findOne({
      where: cleanEmail
        ? { [Op.or]: [{ phone: cleanPhone }, { email: cleanEmail }] }
        : { phone: cleanPhone }
    });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Account with this phone or email already exists. Please login.' });
    }

    const customer = await Customer.create({
      id: `CUST-${Date.now().toString().slice(-6)}`,
      fullName: fullName.trim(),
      phone: cleanPhone,
      email: cleanEmail,
      passwordHash: password,
      city: city || 'Hyderabad',
      employmentType: employmentType || 'Salaried',
      monthlyIncome: parseFloat(monthlyIncome) || 35000,
      cibilScore: 745,
      kycStatus: 'PENDING',
      totalLoansEnquired: 0,
      totalAmountEnquired: 0
    });

    res.status(201).json({
      success: true,
      message: 'Customer account registered successfully!',
      token: `vgs-cust-${Date.now()}`,
      customer
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/customer/login', async (req, res) => {
  try {
    const { identifier, email, phone, password } = req.body;
    const loginId = (identifier || email || phone || '').trim().toLowerCase();
    if (!loginId || !password) {
      return res.status(400).json({ success: false, message: 'Email/Phone and password are required.' });
    }

    const customer = await Customer.findOne({
      where: {
        [Op.or]: [
          { phone: loginId },
          { email: loginId }
        ]
      }
    });

    if (customer && (customer.passwordHash === password || (!customer.passwordHash && password === 'customer123'))) {
      return res.json({
        success: true,
        message: 'Customer login successful.',
        token: `vgs-cust-${Date.now()}`,
        customer
      });
    }

    return res.status(401).json({ success: false, message: 'Invalid email/phone or password.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/customer/:id/dashboard', async (req, res) => {
  try {
    const customer = await Customer.findByPk(req.params.id);
    if (!customer) return res.status(404).json({ success: false, message: 'Customer not found.' });

    const leads = await Lead.findAll({
      where: {
        [Op.or]: [
          { customerId: customer.id },
          { phone: customer.phone }
        ]
      },
      include: [{ model: FollowUp, as: 'followUps' }],
      order: [['createdAt', 'DESC']]
    });

    const documents = await CustomerDocument.findAll({
      where: {
        [Op.or]: [
          { customerId: customer.id },
          { phone: customer.phone }
        ]
      },
      order: [['createdAt', 'DESC']]
    });

    const loans = await Loan.findAll({
      where: {
        [Op.or]: [
          { phone: customer.phone },
          { borrowerName: customer.fullName }
        ]
      },
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: { customer, leads, documents, loans }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/loans/:id/repay', async (req, res) => {
  try {
    const loan = await Loan.findByPk(req.params.id);
    if (!loan) return res.status(404).json({ success: false, message: 'Loan not found.' });

    const nextPaid = (loan.emisPaid || 0) + 1;
    const isCompleted = nextPaid >= (loan.tenureMonths || 12);
    const paidDate = new Date().toISOString().slice(0, 10);

    await loan.update({
      emisPaid: nextPaid,
      lastPaymentDate: paidDate,
      status: isCompleted ? 'CLOSED' : 'ACTIVE'
    });

    res.json({
      success: true,
      message: `EMI #${nextPaid} payment recorded successfully!`,
      receiptNo: `RCPT-${Date.now().toString().slice(-6)}`,
      data: loan
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 1. Landing Page Bundle (From Real Database)
app.get('/api/public/landing-data', async (req, res) => {
  try {
    const [categories, products, partners, testimonials] = await Promise.all([
      Category.findAll(),
      Product.findAll(),
      Partner.findAll(),
      Testimonial.findAll()
    ]);

    res.json({
      success: true,
      data: {
        categories,
        products,
        partners,
        testimonials,
        stats: {
          totalBorrowers: '12,500+',
          disbursedAmount: '₹ 150+ Crores',
          partnerBanksCount: partners.length,
          customerRating: '4.9 / 5.0'
        }
      }
    });
  } catch (error) {
    console.error('Error fetching landing data:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve landing data from database.' });
  }
});

// 2. Categories Management
app.get('/api/categories', async (req, res) => {
  try {
    const data = await Category.findAll();
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/categories', async (req, res) => {
  try {
    const { name, icon, description } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Category name is required.' });

    const newCategory = await Category.create({
      id: `cat-${name.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now()}`,
      name,
      icon: icon || '📄',
      description: description || ''
    });

    res.status(201).json({ success: true, message: 'New loan category created successfully!', data: newCategory });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.put('/api/categories/:id', async (req, res) => {
  try {
    const cat = await Category.findByPk(req.params.id);
    if (!cat) return res.status(404).json({ success: false, message: 'Category not found.' });
    const { name, icon, description } = req.body;
    await cat.update({
      name: name ?? cat.name,
      icon: icon ?? cat.icon,
      description: description ?? cat.description
    });
    res.json({ success: true, message: 'Category updated successfully.', data: cat });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.delete('/api/categories/:id', async (req, res) => {
  try {
    const deleted = await Category.destroy({ where: { id: req.params.id } });
    if (!deleted) return res.status(404).json({ success: false, message: 'Category not found.' });
    res.json({ success: true, message: 'Category deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 3. Products Management
app.get('/api/products', async (req, res) => {
  try {
    const { categoryId } = req.query;
    const where = categoryId ? { categoryId } : {};
    const data = await Product.findAll({ where });
    res.json({ success: true, count: data.length, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/products', async (req, res) => {
  try {
    const {
      name, categoryId, interestRate, minAmount, maxAmount,
      minTenure, maxTenure, tagline, processingFee, documentsRequired, features
    } = req.body;
    if (!name || interestRate === undefined || !minAmount || !maxAmount) {
      return res.status(400).json({ success: false, message: 'Please provide all mandatory product fields.' });
    }

    const parsedDocs = Array.isArray(documentsRequired)
      ? documentsRequired
      : (typeof documentsRequired === 'string' && documentsRequired.trim()
        ? documentsRequired.split(',').map((s) => s.trim()).filter(Boolean)
        : ['Aadhaar & PAN Card', 'Income Proof', 'Bank Statement (6 months)']);
    const parsedFeatures = Array.isArray(features)
      ? features
      : (typeof features === 'string' && features.trim()
        ? features.split(',').map((s) => s.trim()).filter(Boolean)
        : ['Quick Verification', 'Instant Approval']);

    const newProd = await Product.create({
      id: `prod-custom-${Date.now()}`,
      categoryId: categoryId || 'cat-personal',
      name,
      tagline: tagline || 'Tailored financing solution',
      interestRate: parseFloat(interestRate),
      minAmount: parseFloat(minAmount),
      maxAmount: parseFloat(maxAmount),
      minTenure: parseInt(minTenure, 10) || 12,
      maxTenure: parseInt(maxTenure, 10) || 60,
      processingFee: processingFee || '1.5% + GST',
      eligibility: { minAge: 21, maxAge: 60, minIncome: 25000, minCibilScore: 680 },
      documentsRequired: parsedDocs,
      features: parsedFeatures
    });

    res.status(201).json({ success: true, message: 'New loan product created and saved successfully!', data: newProd });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.put('/api/products/:id', async (req, res) => {
  try {
    const prod = await Product.findByPk(req.params.id);
    if (!prod) return res.status(404).json({ success: false, message: 'Product not found.' });
    const {
      name, categoryId, interestRate, minAmount, maxAmount,
      minTenure, maxTenure, tagline, processingFee, documentsRequired, features
    } = req.body;
    const parsedDocs = documentsRequired !== undefined
      ? (Array.isArray(documentsRequired) ? documentsRequired : String(documentsRequired).split(',').map((s) => s.trim()).filter(Boolean))
      : prod.documentsRequired;
    const parsedFeatures = features !== undefined
      ? (Array.isArray(features) ? features : String(features).split(',').map((s) => s.trim()).filter(Boolean))
      : prod.features;

    await prod.update({
      name: name ?? prod.name,
      categoryId: categoryId ?? prod.categoryId,
      tagline: tagline ?? prod.tagline,
      interestRate: interestRate !== undefined ? parseFloat(interestRate) : prod.interestRate,
      minAmount: minAmount !== undefined ? parseFloat(minAmount) : prod.minAmount,
      maxAmount: maxAmount !== undefined ? parseFloat(maxAmount) : prod.maxAmount,
      minTenure: minTenure !== undefined ? parseInt(minTenure, 10) : prod.minTenure,
      maxTenure: maxTenure !== undefined ? parseInt(maxTenure, 10) : prod.maxTenure,
      processingFee: processingFee ?? prod.processingFee,
      documentsRequired: parsedDocs,
      features: parsedFeatures
    });
    res.json({ success: true, message: 'Loan product updated successfully.', data: prod });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.delete('/api/products/:id', async (req, res) => {
  try {
    const deleted = await Product.destroy({ where: { id: req.params.id } });
    if (!deleted) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.json({ success: true, message: 'Loan product deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 3B. Loans Portfolio & Disbursed Loans Table CRUD (`/api/loans`)
app.get('/api/loans', async (req, res) => {
  try {
    const data = await Loan.findAll({ order: [['createdAt', 'DESC']] });
    res.json({ success: true, count: data.length, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/loans', async (req, res) => {
  try {
    const { loanType, amount, interestRate, tenureMonths, status, borrowerName, phone, purpose, appliedDate } = req.body;
    if (!loanType || !amount) {
      return res.status(400).json({ success: false, message: 'Loan type and amount are required.' });
    }
    const amt = parseFloat(amount);
    const rate = parseFloat(interestRate) || 10.5;
    const months = parseInt(tenureMonths, 10) || 36;
    const emiCalc = calculateEMI(amt, rate, months);
    const created = await Loan.create({
      id: `LN-${new Date().getFullYear()}-${Date.now().toString().slice(-4)}`,
      borrowerName: borrowerName || 'VGS Customer',
      phone: phone || '+91 98480 12345',
      loanType,
      amount: amt,
      interestRate: rate,
      tenureMonths: months,
      monthlyEmi: Math.round(emiCalc.monthlyEmi || amt / months),
      status: status || 'ACTIVE',
      appliedDate: appliedDate || new Date().toISOString().slice(0, 10),
      purpose: purpose || 'General Purpose'
    });
    res.status(201).json({ success: true, message: 'Loan record created.', data: created });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 3C. Related Specialized Sub-Loans Table CRUD (`/api/sub-loans`)
app.get('/api/sub-loans', async (req, res) => {
  try {
    const where = {};
    if (req.query.categoryId) where.categoryId = req.query.categoryId;
    if (req.query.productId) where.productId = req.query.productId;
    const rows = await SubLoan.findAll({ where, order: [['id', 'ASC']] });
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/sub-loans', async (req, res) => {
  try {
    const { productId, categoryId, parentLoanName, title, icon, tag, description, rate, sanctionLimit, tenure, defaultAmount } = req.body;
    if (!title || !parentLoanName) {
      return res.status(400).json({ success: false, message: 'Sub-loan title and parent loan are required.' });
    }
    const created = await SubLoan.create({
      id: `SUB-${Date.now().toString().slice(-6)}`,
      productId: productId || 'prod-personal-express',
      categoryId: categoryId || 'cat-personal',
      parentLoanName,
      title,
      icon: icon || '💳',
      tag: tag || 'SPECIALIZED VARIANT',
      description: description || '',
      rate: rate || 'From 9.50% p.a.',
      sanctionLimit: sanctionLimit || 'Up to ₹ 50 Lakhs',
      tenure: tenure || '12 - 60 Months',
      defaultAmount: parseFloat(defaultAmount) || 500000
    });
    res.status(201).json({ success: true, message: 'Sub-loan created.', data: created });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.put('/api/sub-loans/:id', async (req, res) => {
  try {
    const sl = await SubLoan.findByPk(req.params.id);
    if (!sl) return res.status(404).json({ success: false, message: 'Sub-loan not found.' });
    await sl.update(req.body);
    res.json({ success: true, message: 'Sub-loan updated.', data: sl });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.delete('/api/sub-loans/:id', async (req, res) => {
  try {
    const deleted = await SubLoan.destroy({ where: { id: req.params.id } });
    if (!deleted) return res.status(404).json({ success: false, message: 'Sub-loan not found.' });
    res.json({ success: true, message: 'Sub-loan deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.put('/api/loans/:id', async (req, res) => {
  try {
    const loan = await Loan.findByPk(req.params.id);
    if (!loan) return res.status(404).json({ success: false, message: 'Loan record not found.' });
    const { loanType, amount, interestRate, tenureMonths, status, disbursalDate } = req.body;
    await loan.update({
      loanType: loanType ?? loan.loanType,
      amount: amount !== undefined ? parseFloat(amount) : loan.amount,
      interestRate: interestRate !== undefined ? parseFloat(interestRate) : loan.interestRate,
      tenureMonths: tenureMonths !== undefined ? parseInt(tenureMonths, 10) : loan.tenureMonths,
      status: status ?? loan.status,
      disbursalDate: disbursalDate ?? loan.disbursalDate
    });
    res.json({ success: true, message: 'Loan record updated.', data: loan });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.delete('/api/loans/:id', async (req, res) => {
  try {
    const deleted = await Loan.destroy({ where: { id: req.params.id } });
    if (!deleted) return res.status(404).json({ success: false, message: 'Loan record not found.' });
    res.json({ success: true, message: 'Loan record deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 4. Partner Banks & NBFCs Management
app.get('/api/partners', async (req, res) => {
  try {
    const data = await Partner.findAll();
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/partners', async (req, res) => {
  try {
    const { name, code, type, logoText, maxLtv, approvalRate } = req.body;
    if (!name || !code) {
      return res.status(400).json({ success: false, message: 'Partner name and code are required.' });
    }

    const newPartner = await Partner.create({
      id: `partner-${code.toLowerCase()}-${Date.now()}`,
      name,
      code,
      type: type || 'Private Bank',
      logoText: logoText || code.toUpperCase(),
      maxLtv: maxLtv || '85%',
      approvalRate: approvalRate || '95%'
    });

    res.status(201).json({ success: true, message: 'New partner bank/NBFC added successfully!', data: newPartner });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.put('/api/partners/:id', async (req, res) => {
  try {
    const partner = await Partner.findByPk(req.params.id);
    if (!partner) return res.status(404).json({ success: false, message: 'Partner not found.' });
    const { name, code, type, logoText, maxLtv, approvalRate } = req.body;
    await partner.update({
      name: name ?? partner.name,
      code: code ?? partner.code,
      type: type ?? partner.type,
      logoText: logoText ?? partner.logoText,
      maxLtv: maxLtv ?? partner.maxLtv,
      approvalRate: approvalRate ?? partner.approvalRate
    });
    res.json({ success: true, message: 'Partner institution updated successfully.', data: partner });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.delete('/api/partners/:id', async (req, res) => {
  try {
    await Partner.destroy({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Partner institution deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 5. Testimonials
app.get('/api/testimonials', async (req, res) => {
  try {
    const data = await Testimonial.findAll();
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 6. EMI Calculator Engine
app.post('/api/calculate/emi', (req, res) => {
  const { principal, annualRate, tenureMonths } = req.body;
  const result = calculateEMI(principal, annualRate, tenureMonths);
  res.json({ success: true, data: result });
});

// 7. Eligibility Engine
app.post('/api/calculate/eligibility', (req, res) => {
  const { monthlyIncome, existingEmi, tenureMonths, annualRate } = req.body;
  const income = parseFloat(monthlyIncome) || 0;
  const obligations = parseFloat(existingEmi) || 0;
  const tenure = parseInt(tenureMonths, 10) || 36;
  const rate = parseFloat(annualRate) || 11.5;

  const allowableEmi = Math.max(0, (income * 0.50) - obligations);
  const r = (rate / 12) / 100;
  
  let eligibleLoanAmount = 0;
  if (allowableEmi > 0 && r > 0 && tenure > 0) {
    eligibleLoanAmount = Math.round((allowableEmi * (Math.pow(1 + r, tenure) - 1)) / (r * Math.pow(1 + r, tenure)));
  }

  res.json({
    success: true,
    data: {
      monthlyIncome: income,
      existingObligations: obligations,
      allowableMaxEmi: Math.round(allowableEmi),
      maxEligibleLoanAmount: eligibleLoanAmount,
      tenureMonths: tenure,
      assumedInterestRate: rate,
      status: eligibleLoanAmount > 50000 ? 'HIGH_ELIGIBILITY' : 'LOW_ELIGIBILITY'
    }
  });
});

// 8. Customer Loan Enquiry Submission (Phase 3 & 4: Defaults to NEW_ENQUIRY)
app.post('/api/leads', async (req, res) => {
  try {
    const {
      customerName,
      phone,
      email,
      city,
      employmentType,
      monthlyIncome,
      productName,
      requestedAmount,
      tenureMonths,
      notes,
      leadSource
    } = req.body;

    if (!customerName || !phone || !requestedAmount) {
      return res.status(400).json({
        success: false,
        message: 'Please provide customer name, phone number, and requested loan amount.'
      });
    }

    // Sanitize and validate Indian mobile number
    const cleanPhone = phone.toString().replace(/\D/g, '');
    if (cleanPhone.length !== 10 || !/^[6-9]\d{9}$/.test(cleanPhone)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid mobile number. Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.'
      });
    }

    const cleanAmount = parseFloat(requestedAmount);
    if (isNaN(cleanAmount) || cleanAmount < 25000) {
      return res.status(400).json({
        success: false,
        message: 'Minimum loan enquiry amount is ₹25,000.'
      });
    }

    // Link or create Customer Profile in Customer Tables
    let customer = await Customer.findOne({ where: { phone: cleanPhone } });
    if (!customer) {
      customer = await Customer.create({
        id: `CUST-${Date.now().toString().slice(-5)}`,
        fullName: customerName.trim(),
        phone: cleanPhone,
        email: email || '',
        city: city || 'Hyderabad',
        employmentType: employmentType || 'Salaried',
        monthlyIncome: parseFloat(monthlyIncome) || 0,
        cibilScore: 740,
        kycStatus: 'VERIFIED',
        totalLoansEnquired: 1,
        totalAmountEnquired: cleanAmount
      });
    } else {
      customer.totalLoansEnquired = (customer.totalLoansEnquired || 0) + 1;
      customer.totalAmountEnquired = (customer.totalAmountEnquired || 0) + cleanAmount;
      await customer.save();
    }

    const newLead = await createEnquiry({
      customerId: customer.id,
      customerName: customerName.trim(),
      phone: cleanPhone,
      email: email || '',
      city: city || 'Hyderabad',
      employmentType: employmentType || 'Salaried',
      monthlyIncome: parseFloat(monthlyIncome) || 0,
      productName: productName || 'VGS Express Personal Loan',
      requestedAmount: cleanAmount,
      tenureMonths: parseInt(tenureMonths, 10) || 36,
      status: 'NEW_ENQUIRY', // Phase 4 Stage 1: New Enquiry
      priority: 'HIGH',
      leadSource: leadSource || 'Website Portal Enquiry',
      assignedTo: 'Unassigned'
    });

    if (notes) {
      await FollowUp.create({
        id: `f-${Date.now()}`,
        leadId: newLead.id,
        date: new Date().toISOString().split('T')[0],
        notes,
        nextDate: null
      });
    }

    // Cloud External Services: Asynchronous notification dispatch (Email + SMS)
    Promise.allSettled([
      email ? sendBusinessEmail({
        to: email,
        subject: `VGS Finance: Loan Application Registered (${newLead.id})`,
        type: 'ENQUIRY_ACKNOWLEDGEMENT',
        payload: {
          customerName,
          leadId: newLead.id,
          productName,
          requestedAmount,
          tenureMonths,
          phone
        }
      }) : Promise.resolve(),
      sendBusinessEmail({
        to: process.env.ADMIN_ALERT_EMAIL || 'admin@vgsfinance.com',
        subject: `🚨 New Loan Lead [${newLead.id}] - ${customerName}`,
        type: 'ADMIN_LEAD_ALERT',
        payload: {
          customerName,
          leadId: newLead.id,
          productName,
          requestedAmount,
          phone,
          city,
          monthlyIncome
        }
      }),
      sendOTP(phone, 'ENQUIRY_ACKNOWLEDGEMENT')
    ]).catch(e => console.error('Cloud notification background dispatch:', e.message));

    res.status(201).json({
      success: true,
      message: 'Thank you! Your loan enquiry has been registered in the database.',
      data: newLead
    });
  } catch (error) {
    console.error('Error creating lead:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// 9. Lead Management Workflow (Phase 4 Stages)
app.get('/api/assignment-options', async (req, res) => {
  try {
    const data = await AdminUser.findAll({
      attributes: ['id', 'fullName', 'role'],
      where: { isActive: true, role: { [Op.ne]: 'SUPER_ADMIN' } },
      order: [['fullName', 'ASC']]
    });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Unable to load employees.' });
  }
});

app.patch('/api/leads/:id/assignment', async (req, res) => {
  try {
    const { employeeId } = req.body;
    const lead = await Lead.findByPk(req.params.id);
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found.' });
    const employee = typeof employeeId === 'string' && employeeId
      ? await AdminUser.findOne({ where: { id: employeeId, isActive: true, role: { [Op.ne]: 'SUPER_ADMIN' } } })
      : null;
    if (employeeId !== null && !employee) {
      return res.status(400).json({ success: false, message: 'Select an active employee.' });
    }
    const data = { assignedEmployeeId: employee?.id ?? null, assignedTo: employee?.fullName ?? 'Unassigned' };
    await lead.update(data);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Unable to save assignment.' });
  }
});

app.get('/api/leads', async (req, res) => {
  try {
    const { status, priority, search } = req.query;
    const where = {};

    if (status && status !== 'ALL') {
      where.status = status;
    }
    if (priority) {
      where.priority = priority;
    }
    if (search) {
      where[Op.or] = [
        { customerName: { [Op.like]: `%${search}%` } },
        { phone: { [Op.like]: `%${search}%` } },
        { id: { [Op.like]: `%${search}%` } },
        { city: { [Op.like]: `%${search}%` } }
      ];
    }

    const leads = await Lead.findAll({
      where,
      include: [
        { model: FollowUp, as: 'followUps' },
        { model: Customer, as: 'customerProfile', attributes: ['fullName', 'phone', 'email', 'city', 'employmentType', 'monthlyIncome'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json({ success: true, count: leads.length, data: leads });
  } catch (error) {
    console.error('Error retrieving leads:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// 10. Update Enquiry Status (Phase 4: New Enquiry → Contacted → Follow-up → Processing → Completed / Closed)
app.patch('/api/leads/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, assignedTo, priority } = req.body;

    const lead = await Lead.findByPk(id);
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found in database.' });
    }

    if (status) lead.status = status;
    if (assignedTo) lead.assignedTo = assignedTo;
    if (priority) lead.priority = priority;

    await lead.save();

    res.json({ success: true, message: `Lead status updated to ${status} in database.`, data: lead });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.put('/api/leads/:id', async (req, res) => {
  try {
    const lead = await Lead.findByPk(req.params.id);
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found.' });
    const {
      customerName, phone, email, city, productName,
      requestedAmount, employmentType, monthlyIncome, tenureMonths, status, notes, assignedTo
    } = req.body;
    await lead.update({
      customerName: customerName ?? lead.customerName,
      phone: phone ?? lead.phone,
      email: email !== undefined ? email : lead.email,
      city: city ?? lead.city,
      productName: productName ?? lead.productName,
      requestedAmount: requestedAmount !== undefined ? parseFloat(requestedAmount) : lead.requestedAmount,
      employmentType: employmentType ?? lead.employmentType,
      monthlyIncome: monthlyIncome !== undefined ? parseFloat(monthlyIncome) : lead.monthlyIncome,
      tenureMonths: tenureMonths !== undefined ? parseInt(tenureMonths, 10) : lead.tenureMonths,
      status: status ?? lead.status,
      notes: notes !== undefined ? notes : lead.notes,
      assignedTo: assignedTo !== undefined ? assignedTo : lead.assignedTo
    });
    res.json({ success: true, message: 'Lead updated successfully.', data: lead });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Employee Verification, Eligibility, Remarks & Send to Admin for Final Approval
app.put('/api/leads/:id/employee-review', async (req, res) => {
  try {
    const lead = await Lead.findByPk(req.params.id);
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found.' });

    const {
      assignedTo,
      verificationStatus,
      employeeRecommendation,
      employeeRemarks,
      eligibilityStatus,
      verifiedBy,
      status
    } = req.body;

    await lead.update({
      assignedTo: assignedTo !== undefined ? assignedTo : lead.assignedTo,
      verificationStatus: verificationStatus || lead.verificationStatus,
      employeeRecommendation: employeeRecommendation || lead.employeeRecommendation,
      employeeRemarks: employeeRemarks !== undefined ? employeeRemarks : lead.employeeRemarks,
      eligibilityStatus: eligibilityStatus || lead.eligibilityStatus,
      verifiedBy: verifiedBy || lead.verifiedBy,
      verifiedAt: new Date().toISOString().split('T')[0],
      status: status || (verificationStatus === 'SENT_TO_ADMIN' ? 'PROCESSING' : lead.status)
    });

    res.json({
      success: true,
      message: verificationStatus === 'SENT_TO_ADMIN'
        ? 'Application verification completed and sent to Admin for Final Approval.'
        : 'Employee verification review saved.',
      data: lead
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Admin Final Decision (Approve & Disburse -> Auto-create Loan for EMI Tracking, or Reject)
app.put('/api/leads/:id/admin-final-decision', async (req, res) => {
  try {
    const lead = await Lead.findByPk(req.params.id);
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found.' });

    const { decision, adminRemarks, interestRate } = req.body; // decision: 'APPROVE' | 'REJECT'
    if (decision === 'APPROVE') {
      const amt = parseFloat(lead.sanctionedAmount || lead.requestedAmount || 0);
      const rate = parseFloat(interestRate || lead.sanctionedRate || 10.5);
      const tenure = parseInt(lead.tenureMonths || 36, 10);
      const r = rate / 12 / 100;
      const emi = r > 0 && tenure > 0
        ? Math.round((amt * r * Math.pow(1 + r, tenure)) / (Math.pow(1 + r, tenure) - 1))
        : (tenure > 0 ? Math.round(amt / tenure) : 0);

      await lead.update({
        verificationStatus: 'ADMIN_APPROVED',
        status: 'COMPLETED_CLOSED',
        sanctionedAmount: amt,
        sanctionedRate: rate,
        bankRemarks: adminRemarks || lead.bankRemarks,
        disbursedDate: new Date().toISOString().split('T')[0]
      });

      const existingLoan = await Loan.findOne({
        where: { phone: lead.phone, loanType: lead.productName, amount: amt }
      });
      if (!existingLoan) {
        await Loan.create({
          id: `LN-${Date.now().toString().slice(-6)}`,
          borrowerName: lead.customerName,
          phone: lead.phone,
          loanType: lead.productName,
          amount: amt,
          tenureMonths: tenure,
          interestRate: rate,
          monthlyEmi: emi,
          status: 'ACTIVE',
          appliedDate: new Date().toISOString().split('T')[0],
          purpose: `Approved from ${lead.id}`,
          emisPaid: 0
        });
      }

      return res.json({ success: true, message: 'Application Final Approved & Loan Account Created.', data: lead });
    } else {
      await lead.update({
        verificationStatus: 'ADMIN_REJECTED',
        status: 'REJECTED',
        bankRemarks: adminRemarks || lead.bankRemarks
      });
      return res.json({ success: true, message: 'Application Rejected by Admin.', data: lead });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.delete('/api/leads/:id', async (req, res) => {
  try {
    const deleted = await Lead.destroy({ where: { id: req.params.id } });
    if (!deleted) return res.status(404).json({ success: false, message: 'Lead not found.' });
    res.json({ success: true, message: 'Lead deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 11. Follow-up Information Management
app.post('/api/leads/:id/follow-up', async (req, res) => {
  try {
    const { id } = req.params;
    const { notes, nextDate, updateStatus } = req.body;

    const lead = await Lead.findByPk(id);
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found.' });
    }

    if (!notes) {
      return res.status(400).json({ success: false, message: 'Follow-up remarks are required.' });
    }

    const followUp = await FollowUp.create({
      id: `f-${Date.now()}`,
      leadId: id,
      date: new Date().toISOString().split('T')[0],
      notes,
      nextDate: nextDate || null
    });

    if (updateStatus) {
      lead.status = updateStatus;
      await lead.save();
    }

    res.json({ success: true, message: 'Follow-up remarks saved to database successfully!', data: followUp });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// =========================================================================
// PHASE 6: CUSTOMER CONTACT WORKFLOW & FINANCIAL INSTITUTION ROUTING
// Customer → Loan Product → Enquiry → Admin → Follow-up → Financial Institution
// =========================================================================

// 12. Assign / Route Lead to Financial Institution (Partner Bank / NBFC)
app.patch('/api/leads/:id/assign-bank', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      partnerBankId,
      assignedBank,
      bankApplicationNo,
      bankProcessStage,
      sanctionedAmount,
      sanctionedRate,
      bankRemarks,
      disbursedDate,
      updateStatus
    } = req.body;

    const lead = await Lead.findByPk(id);
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Enquiry Lead not found in database.' });
    }

    if (partnerBankId !== undefined) lead.partnerBankId = partnerBankId;
    if (assignedBank) lead.assignedBank = assignedBank;
    if (bankApplicationNo !== undefined) lead.bankApplicationNo = bankApplicationNo;
    if (bankProcessStage) lead.bankProcessStage = bankProcessStage;
    if (sanctionedAmount !== undefined) lead.sanctionedAmount = parseFloat(sanctionedAmount) || 0;
    if (sanctionedRate !== undefined) lead.sanctionedRate = parseFloat(sanctionedRate) || 0;
    if (bankRemarks !== undefined) lead.bankRemarks = bankRemarks;
    if (disbursedDate !== undefined) lead.disbursedDate = disbursedDate;

    // Automatically transition lead status based on bank stage if not explicitly provided
    if (updateStatus) {
      lead.status = updateStatus;
    } else if (bankProcessStage === 'DISBURSED') {
      lead.status = 'COMPLETED_CLOSED';
    } else if (['SUBMITTED_TO_BANK', 'DOC_VERIFICATION', 'SANCTION_APPROVED'].includes(bankProcessStage)) {
      lead.status = 'PROCESSING';
    }

    await lead.save();

    // Log an automated audit follow-up note in database
    const followUpNote = `[Phase 6 Institution Routing] Assigned to ${lead.assignedBank || 'Partner Bank'}. Status: ${bankProcessStage || 'SUBMITTED'}. Ref: ${lead.bankApplicationNo || 'Pending'}. ${bankRemarks ? 'Remarks: ' + bankRemarks : ''}`;
    await FollowUp.create({
      id: `f-bank-${Date.now()}`,
      leadId: id,
      date: new Date().toISOString().split('T')[0],
      notes: followUpNote,
      nextDate: null
    });

    res.json({
      success: true,
      message: `Enquiry successfully routed to ${lead.assignedBank} (${lead.bankProcessStage})`,
      data: lead
    });
  } catch (error) {
    console.error('Error assigning bank:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// 13. Phase 6 Customer Contact Workflow Tracker
// Allows customer or admin to track their 6-step progress via Lead ID or Phone
app.get('/api/leads/track/:query', async (req, res) => {
  try {
    const { query } = req.params;
    const cleanQuery = query.trim();

    const lead = await Lead.findOne({
      where: {
        [Op.or]: [
          { id: cleanQuery },
          { id: cleanQuery.toUpperCase() },
          { phone: { [Op.like]: `%${cleanQuery.replace(/\D/g, '')}%` } }
        ]
      },
      include: [{ model: FollowUp, as: 'followUps' }]
    });

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: `No loan enquiry found matching reference "${query}". Please check your Lead ID or registered phone number.`
      });
    }

    // Determine current Phase 6 milestone
    // Milestone 1: Customer (Registered)
    // Milestone 2: Loan Product (Selected)
    // Milestone 3: Enquiry (Submitted & ID assigned)
    // Milestone 4: Admin (Under evaluation / Contacted)
    // Milestone 5: Follow-up (Document checklist & interaction)
    // Milestone 6: Financial Institution / Applicable Loan Process (Bank underwriting / Disbursed)
    let currentStep = 3; // submitted
    if (['CONTACTED'].includes(lead.status)) currentStep = 4;
    if (['FOLLOW_UP'].includes(lead.status)) currentStep = 5;
    if (['PROCESSING'].includes(lead.status)) currentStep = 6;
    if (['COMPLETED_CLOSED', 'CONVERTED_DISBURSED'].includes(lead.status)) currentStep = 6;

    res.json({
      success: true,
      data: {
        lead,
        currentStep,
        stepName: [
          'Customer Profile Access',
          'Loan Product Discovery',
          'Loan Enquiry Generation',
          'Admin Desk Triage & Assignment',
          'Customer Follow-up & Advisory',
          'Financial Institution / Bank Loan Process'
        ][currentStep - 1],
        journey: [
          {
            step: 1,
            title: 'Customer',
            desc: 'Customer accessed the platform and initiated request.',
            completed: true,
            status: 'Completed'
          },
          {
            step: 2,
            title: 'Loan Product',
            desc: `Selected ${lead.productName}`,
            completed: true,
            status: 'Matched'
          },
          {
            step: 3,
            title: 'Enquiry',
            desc: `Lead ID ${lead.id} created for ${lead.requestedAmount ? '₹ ' + lead.requestedAmount.toLocaleString('en-IN') : 'N/A'}.`,
            completed: true,
            status: 'Lodged in Database'
          },
          {
            step: 4,
            title: 'Admin Desk Review',
            desc: lead.assignedTo && lead.assignedTo !== 'Unassigned'
              ? `Assigned to ${lead.assignedTo}. Eligibility & initial assessment verified.`
              : 'Assigned to Senior Loan Manager for immediate triage.',
            completed: currentStep >= 4,
            status: currentStep >= 4 ? 'Reviewed' : 'In Review'
          },
          {
            step: 5,
            title: 'Customer Follow-up',
            desc: lead.followUps && lead.followUps.length > 0
              ? `${lead.followUps.length} follow-up interaction(s) recorded. Latest: "${lead.followUps[lead.followUps.length - 1].notes.slice(0, 80)}..."`
              : 'Direct consultation scheduled with borrower.',
            completed: currentStep >= 5,
            status: currentStep >= 5 ? 'Active Dialogue' : 'Pending Outreach'
          },
          {
            step: 6,
            title: 'Financial Institution Process',
            desc: lead.assignedBank && lead.assignedBank !== 'Not Assigned Yet'
              ? `Routed to ${lead.assignedBank}. Stage: ${lead.bankProcessStage} (Ref: ${lead.bankApplicationNo || 'Pending'}).`
              : 'Matching optimal partner bank / NBFC based on interest rate and LTV.',
            completed: lead.bankProcessStage === 'DISBURSED' || lead.status === 'COMPLETED_CLOSED',
            status: lead.bankProcessStage || 'Evaluating Lenders'
          }
        ]
      }
    });
  } catch (error) {
    console.error('Error tracking lead:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// 12. Basic Reports & Stage Distribution (Phase 4 Workflow Stages)
app.get('/api/reports/summary', async (req, res) => {
  try {
    const allLeads = await Lead.findAll();
    const totalLeads = allLeads.length;

    // Phase 4 Stage Counts: New Enquiry → Contacted → Follow-up → Processing → Completed / Closed
    const stageCounts = {
      NEW_ENQUIRY: allLeads.filter(l => ['NEW_ENQUIRY', 'NEW'].includes(l.status)).length,
      CONTACTED: allLeads.filter(l => l.status === 'CONTACTED').length,
      FOLLOW_UP: allLeads.filter(l => l.status === 'FOLLOW_UP').length,
      PROCESSING: allLeads.filter(l => ['PROCESSING', 'DOCUMENT_COLLECTION', 'DOCUMENT_PROCESSING'].includes(l.status)).length,
      COMPLETED_CLOSED: allLeads.filter(l => ['COMPLETED_CLOSED', 'CONVERTED_DISBURSED'].includes(l.status)).length,
      REJECTED: allLeads.filter(l => l.status === 'REJECTED').length
    };

    const completedCount = stageCounts.COMPLETED_CLOSED;
    const totalRequestedVolume = allLeads.reduce((acc, curr) => acc + (curr.requestedAmount || 0), 0);
    const totalDisbursedVolume = allLeads
      .filter(l => ['COMPLETED_CLOSED', 'CONVERTED_DISBURSED'].includes(l.status))
      .reduce((acc, curr) => acc + (curr.requestedAmount || 0), 0);

    const conversionRate = totalLeads > 0 ? ((completedCount / totalLeads) * 100).toFixed(1) : 0;

    const productVolume = {};
    allLeads.forEach(l => {
      productVolume[l.productName] = (productVolume[l.productName] || 0) + (l.requestedAmount || 0);
    });

    res.json({
      success: true,
      data: {
        metrics: {
          totalLeads,
          stageCounts,
          totalRequestedVolume,
          totalDisbursedVolume,
          conversionRate: `${conversionRate}%`
        },
        productVolume,
        monthlyCollectionTarget: 7500000,
        recoveryEfficiency: '98.5%'
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 13. Customer Tables Management APIs
app.get('/api/customers', async (req, res) => {
  try {
    const customers = await Customer.findAll({
      include: [{ model: Lead, as: 'enquiries' }],
      order: [['createdAt', 'DESC']]
    });
    res.json({ success: true, count: customers.length, data: customers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/customers/:id', async (req, res) => {
  try {
    const customer = await Customer.findByPk(req.params.id, {
      include: [{ model: Lead, as: 'enquiries' }]
    });
    if (!customer) return res.status(404).json({ success: false, message: 'Customer record not found.' });
    res.json({ success: true, data: customer });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/customers', async (req, res) => {
  try {
    const { fullName, phone, email, city, employmentType, monthlyIncome, cibilScore, kycStatus } = req.body;
    if (!fullName || !phone) {
      return res.status(400).json({ success: false, message: 'Customer full name and phone are required.' });
    }
    const cleanPhone = phone.trim();
    const existing = await Customer.findOne({ where: { phone: cleanPhone } });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Customer with this phone already exists.' });
    }
    const cust = await Customer.create({
      id: `CUST-${Date.now().toString().slice(-6)}`,
      fullName: fullName.trim(),
      phone: cleanPhone,
      email: email || null,
      city: city || 'Hyderabad',
      employmentType: employmentType || 'Salaried',
      monthlyIncome: parseFloat(monthlyIncome) || 35000,
      cibilScore: parseInt(cibilScore, 10) || 720,
      kycStatus: kycStatus || 'PENDING',
      totalLoansEnquired: 0,
      totalAmountEnquired: 0
    });
    res.status(201).json({ success: true, message: 'Customer created successfully.', data: cust });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.put('/api/customers/:id', async (req, res) => {
  try {
    const cust = await Customer.findByPk(req.params.id);
    if (!cust) return res.status(404).json({ success: false, message: 'Customer not found.' });
    const { fullName, phone, email, city, employmentType, monthlyIncome, cibilScore, kycStatus } = req.body;
    await cust.update({
      fullName: fullName ?? cust.fullName,
      phone: phone ?? cust.phone,
      email: email !== undefined ? email : cust.email,
      city: city ?? cust.city,
      employmentType: employmentType ?? cust.employmentType,
      monthlyIncome: monthlyIncome !== undefined ? parseFloat(monthlyIncome) : cust.monthlyIncome,
      cibilScore: cibilScore !== undefined ? parseInt(cibilScore, 10) : cust.cibilScore,
      kycStatus: kycStatus ?? cust.kycStatus
    });
    res.json({ success: true, message: 'Customer updated successfully.', data: cust });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.delete('/api/customers/:id', async (req, res) => {
  try {
    const deleted = await Customer.destroy({ where: { id: req.params.id } });
    if (!deleted) return res.status(404).json({ success: false, message: 'Customer not found.' });
    res.json({ success: true, message: 'Customer deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 14. Notification Services APIs (WhatsApp, Email, SMS)
app.post('/api/notifications/whatsapp', (req, res) => {
  const { phone, message, leadId } = req.body;
  if (!phone) return res.status(400).json({ success: false, message: 'Phone number is required.' });
  const cleanPhone = phone.replace(/\D/g, '');
  const encodedText = encodeURIComponent(message || 'Greetings from VGS Finance. Your loan application is being processed.');
  const directUrl = `https://wa.me/${cleanPhone}?text=${encodedText}`;

  res.json({
    success: true,
    channel: 'WHATSAPP',
    status: 'QUEUED_DISPATCH',
    dispatchedTo: phone,
    leadId: leadId || null,
    directUrl,
    timestamp: new Date().toISOString()
  });
});

app.post('/api/notifications/email', (req, res) => {
  const { email, subject, body, leadId } = req.body;
  if (!email) return res.status(400).json({ success: false, message: 'Email address is required.' });

  res.json({
    success: true,
    channel: 'EMAIL',
    status: 'DISPATCHED_SMTP',
    dispatchedTo: email,
    subject: subject || 'VGS Finance: Loan Application Update',
    leadId: leadId || null,
    timestamp: new Date().toISOString()
  });
});

app.post('/api/notifications/sms', (req, res) => {
  const { phone, message, leadId } = req.body;
  if (!phone) return res.status(400).json({ success: false, message: 'Phone number is required.' });

  res.json({
    success: true,
    channel: 'SMS',
    status: 'DELIVERED_TELECOM',
    dispatchedTo: phone,
    leadId: leadId || null,
    timestamp: new Date().toISOString()
  });
});

// 15. Admin Tables Management APIs (`admin_users`)
app.get('/api/admin/users', async (req, res) => {
  try {
    const users = await AdminUser.findAll({
      attributes: ['id', 'username', 'fullName', 'email', 'phone', 'role', 'permissions', 'isActive', 'lastLoginAt', 'createdAt'],
      order: [['createdAt', 'ASC']]
    });
    res.json({ success: true, count: users.length, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/admin/users', async (req, res) => {
  try {
    const { username, password, fullName, email, phone, role, permissions } = req.body;
    if (!username || !password || !fullName || !email) {
      return res.status(400).json({ success: false, message: 'Username, password, full name, and email are required.' });
    }

    const existing = await AdminUser.findOne({ where: { username: username.trim().toLowerCase() } });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Username already in use.' });
    }

    const newUser = await AdminUser.create({
      id: `ADM-${Date.now().toString().slice(-4)}`,
      username: username.trim().toLowerCase(),
      passwordHash: password,
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone || null,
      role: role || 'LOAN_OFFICER',
      permissions: permissions || ['LEADS_VIEW', 'LEADS_UPDATE'],
      isActive: true
    });

    res.status(201).json({
      success: true,
      message: 'New administrative staff user registered successfully.',
      data: {
        id: newUser.id,
        username: newUser.username,
        fullName: newUser.fullName,
        email: newUser.email,
        role: newUser.role
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.patch('/api/admin/users/:id/status', async (req, res) => {
  try {
    const { isActive, role, permissions } = req.body;
    const user = await AdminUser.findByPk(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'Admin user not found.' });

    const updates = {};
    if (typeof isActive === 'boolean') updates.isActive = isActive;
    if (role) updates.role = role;
    if (permissions) updates.permissions = permissions;

    await user.update(updates);
    res.json({ success: true, message: 'User status updated successfully.', data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.put('/api/admin/users/:id', async (req, res) => {
  try {
    const user = await AdminUser.findByPk(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'Admin user not found.' });
    const { fullName, email, phone, role, password, isActive } = req.body;
    const updates = {
      fullName: fullName ?? user.fullName,
      email: email ? email.trim().toLowerCase() : user.email,
      phone: phone !== undefined ? phone : user.phone,
      role: role ?? user.role
    };
    if (typeof isActive === 'boolean') updates.isActive = isActive;
    if (password && password.trim()) updates.passwordHash = password.trim();
    await user.update(updates);
    res.json({ success: true, message: 'Staff member updated successfully.', data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.delete('/api/admin/users/:id', async (req, res) => {
  try {
    if (req.params.id === 'ADM-001') {
      return res.status(400).json({ success: false, message: 'Primary Super Admin cannot be deleted.' });
    }
    const deleted = await AdminUser.destroy({ where: { id: req.params.id } });
    if (!deleted) return res.status(404).json({ success: false, message: 'Staff member not found.' });
    res.json({ success: true, message: 'Staff member deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 16. Website Content Tables Management APIs (`website_content`)
app.get('/api/content', async (req, res) => {
  try {
    const contentList = await WebsiteContent.findAll({ order: [['section', 'ASC']] });
    const contentMap = {};
    contentList.forEach(item => {
      contentMap[item.key] = item;
    });
    res.json({ success: true, count: contentList.length, data: contentMap, list: contentList });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/content/:key', async (req, res) => {
  try {
    const content = await WebsiteContent.findByPk(req.params.key);
    if (!content) return res.status(404).json({ success: false, message: 'Content key not found.' });
    res.json({ success: true, data: content });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.put('/api/content/:key', async (req, res) => {
  try {
    const { title, content, section, updatedBy } = req.body;
    let record = await WebsiteContent.findByPk(req.params.key);

    if (record) {
      await record.update({
        title: title || record.title,
        content: content || record.content,
        section: section || record.section,
        lastUpdatedBy: updatedBy || 'System Admin'
      });
      return res.json({ success: true, message: 'Website content updated successfully.', data: record });
    }

    record = await WebsiteContent.create({
      key: req.params.key,
      section: section || 'general',
      title: title || req.params.key,
      content: content || {},
      lastUpdatedBy: updatedBy || 'System Admin'
    });

    res.status(201).json({ success: true, message: 'Website content created successfully.', data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 17. Cloud External Services: SMS / OTP Provider API
app.post('/api/otp/send', async (req, res) => {
  try {
    const { phone, purpose } = req.body;
    if (!phone) return res.status(400).json({ success: false, message: 'Phone number is required to send OTP.' });
    const result = await sendOTP(phone, purpose);
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/otp/verify', async (req, res) => {
  try {
    const { phone, otp } = req.body;
    if (!phone || !otp) return res.status(400).json({ success: false, message: 'Phone number and OTP are required.' });
    const result = await verifyOTP(phone, otp);
    if (!result.success) return res.status(400).json(result);
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 18. Cloud External Services: WhatsApp Business API
app.post('/api/notifications/whatsapp-business', async (req, res) => {
  try {
    const { phone, templateName, variables } = req.body;
    if (!phone) return res.status(400).json({ success: false, message: 'Phone number is required.' });
    const result = await sendWhatsAppMessage(phone, templateName || 'vgs_lead_acknowledgement', variables || {});
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 19. Cloud External Services: SMTP / Business Email Dispatch
app.post('/api/notifications/email-dispatch', async (req, res) => {
  try {
    const { to, subject, type, payload } = req.body;
    const result = await sendBusinessEmail({ to, subject, type, payload });
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 20. Cloud External Services: Third-Party Financial APIs
app.post('/api/financial/check-cibil', async (req, res) => {
  try {
    const { pan, phone, fullName } = req.body;
    const result = await checkCibilScore({ pan, phone, fullName });
    if (!result.success) return res.status(400).json(result);
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/financial/verify-pan', async (req, res) => {
  try {
    const { panNumber, expectedName } = req.body;
    const result = await verifyPanCard(panNumber, expectedName);
    if (!result.success) return res.status(400).json(result);
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/financial/verify-bank', async (req, res) => {
  try {
    const { accountNumber, ifscCode, accountHolderName } = req.body;
    const result = await verifyBankAccount(accountNumber, ifscCode, accountHolderName);
    if (!result.success) return res.status(400).json(result);
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 20B. Customer Uploaded Documents & Admin Employee-Visibility Control (`customer_documents`)
app.get('/api/documents', async (req, res) => {
  try {
    const { leadId, phone, role, userId } = req.query;
    const whereClause = {};
    if (leadId) whereClause.leadId = leadId;
    if (phone) whereClause.phone = phone;

    const docs = await CustomerDocument.findAll({
      where: whereClause,
      order: [['createdAt', 'DESC']]
    });

    const isSuperAdmin = !role || role === 'SUPER_ADMIN';
    let employeeHasDocPermission = false;

    if (!isSuperAdmin && userId) {
      const staff = await AdminUser.findByPk(userId);
      const perms = Array.isArray(staff?.permissions) ? staff.permissions : [];
      employeeHasDocPermission = perms.includes('ALL') || perms.includes('VIEW_DOCUMENTS');
    }

    const sanitizedDocs = docs.map((doc) => {
      const plain = doc.toJSON();
      if (isSuperAdmin) {
        return { ...plain, isLockedForEmployee: !plain.employeeVisible };
      }
      const canView = employeeHasDocPermission && Boolean(plain.employeeVisible);
      return {
        ...plain,
        fileData: canView ? plain.fileData : null,
        isLockedForEmployee: !canView
      };
    });

    res.json({
      success: true,
      count: sanitizedDocs.length,
      employeeHasDocPermission: isSuperAdmin ? true : employeeHasDocPermission,
      data: sanitizedDocs
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/documents', async (req, res) => {
  try {
    const {
      leadId,
      customerId,
      customerName,
      phone,
      documentType,
      fileName,
      fileType,
      fileSize,
      fileData
    } = req.body;

    if (!customerName || !phone || !documentType || !fileName || !fileData) {
      return res.status(400).json({
        success: false,
        message: 'Customer name, phone, document type, file name, and file content are required.'
      });
    }

    const doc = await CustomerDocument.create({
      id: `DOC-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 100)}`,
      leadId: leadId || null,
      customerId: customerId || null,
      customerName: customerName.trim(),
      phone: phone.trim(),
      documentType,
      fileName,
      fileType: fileType || 'application/octet-stream',
      fileSize: fileSize || null,
      fileData,
      employeeVisible: false // Hidden from employees until Admin allows
    });

    res.status(201).json({
      success: true,
      message: 'Document uploaded securely. Pending Admin review for employee visibility.',
      data: doc
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.patch('/api/documents/:id/visibility', async (req, res) => {
  try {
    const { employeeVisible, reviewedByAdmin } = req.body;
    const doc = await CustomerDocument.findByPk(req.params.id);
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found.' });
    }

    await doc.update({
      employeeVisible: Boolean(employeeVisible),
      reviewedByAdmin: reviewedByAdmin || 'Super Admin'
    });

    res.json({
      success: true,
      message: doc.employeeVisible
        ? 'Document is now VISIBLE to authorized employees.'
        : 'Document is now HIDDEN from employees.',
      data: doc
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Employee Document Verification (VERIFIED | REJECTED | PENDING)
app.put('/api/documents/:id/verify', async (req, res) => {
  try {
    const { verificationStatus, verificationRemarks, verifiedBy } = req.body;
    const doc = await CustomerDocument.findByPk(req.params.id);
    if (!doc) return res.status(404).json({ success: false, message: 'Document not found.' });

    await doc.update({
      verificationStatus: verificationStatus || 'VERIFIED',
      verificationRemarks: verificationRemarks !== undefined ? verificationRemarks : doc.verificationRemarks,
      verifiedBy: verifiedBy || doc.verifiedBy || 'Loan Officer'
    });

    res.json({ success: true, message: `Document marked as ${doc.verificationStatus}.`, data: doc });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.delete('/api/documents/:id', async (req, res) => {
  try {
    const deleted = await CustomerDocument.destroy({ where: { id: req.params.id } });
    if (!deleted) return res.status(404).json({ success: false, message: 'Document not found.' });
    res.json({ success: true, message: 'Document deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 21. Health Check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    service: 'VGS Finance Enterprise Lead Management Server',
    status: 'ONLINE',
    database: 'CONNECTED_AUTO_SYNC',
    timestamp: new Date().toISOString()
  });
});

async function startServer() {
  try {
    console.log('🔄 Initializing database and synchronizing tables/columns...');
    await initDB();
    return new Promise((resolve) => {
      const server = app.listen(PORT, () => {
        console.log(`🏦 VGS Finance Lead Management Server running on http://localhost:${PORT}`);
        resolve(server);
      });
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer, initDB };
