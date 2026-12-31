const { Op, DataTypes } = require('sequelize');
const sequelize = require('../connection');
const Category = require('./Category');
const Product = require('./Product');
const Partner = require('./Partner');
const Testimonial = require('./Testimonial');
const Customer = require('./Customer');
const Lead = require('./Lead');
const FollowUp = require('./FollowUp');
const Loan = require('./Loan');
const AdminUser = require('./AdminUser');
const WebsiteContent = require('./WebsiteContent');
const CustomerDocument = require('./CustomerDocument');
const SubLoan = require('./SubLoan');

const AppMigration = sequelize.define('AppMigration', {
  migration_key: { type: DataTypes.STRING(100), primaryKey: true }
}, { tableName: 'app_migrations', timestamps: false });

// Setup Associations
Customer.hasMany(Lead, { foreignKey: 'customerId', as: 'enquiries', onDelete: 'SET NULL' });
Lead.belongsTo(Customer, { foreignKey: 'customerId', as: 'customerProfile' });

Lead.hasMany(FollowUp, { foreignKey: 'leadId', as: 'followUps', onDelete: 'CASCADE' });
FollowUp.belongsTo(Lead, { foreignKey: 'leadId' });

Category.hasMany(Product, { foreignKey: 'categoryId', as: 'products' });
Product.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });

// Default Seed Data (All 16 Applicable Financial Products in Clean English)
const defaultCategories = [
  { id: 'cat-personal', name: 'Personal Loan', icon: '👤', description: 'Instant unsecured personal loans for weddings, travel, medical emergencies, or debt consolidation.' },
  { id: 'cat-business', name: 'Business Loan', icon: '🏢', description: 'Collateral-free working capital and term loans to fuel enterprise expansion, inventory, and trade.' },
  { id: 'cat-home', name: 'Home Loan', icon: '🏠', description: 'Lowest interest housing purchase, construction, and plot loan solutions with extended 30-year tenures.' },
  { id: 'cat-car', name: 'Car Loan', icon: '🚗', description: 'Affordable auto financing with up to 95% on-road funding for new and pre-owned personal cars.' },
  { id: 'cat-gold', name: 'Gold Loan', icon: '🪙', description: 'Quick collateral cash loans against 18k-24k gold jewelry with lowest interest rates and bank safety.' },
  { id: 'cat-education', name: 'Education Loan', icon: '🎓', description: 'Comprehensive funding for domestic and overseas university tuition, living expenses, and higher studies.' },
  { id: 'cat-mortgage', name: 'Mortgage Loan', icon: '🏛️', description: 'High-value mortgage financing against residential or commercial real estate collateral.' },
  { id: 'cat-lap', name: 'Loan Against Property', icon: '🏢', description: 'Unlock high equity value from owned residential, commercial, or industrial properties with low EMIs.' },
  { id: 'cat-professional', name: 'Professional Loan', icon: '💼', description: 'Tailored credit lines for Chartered Accountants, CS, Architects, and Certified Consultants.' },
  { id: 'cat-doctor', name: 'Doctor & Medical Loan', icon: '🩺', description: 'Exclusive high-ticket loans for Medical Doctors, clinic setups, emergency medical treatments, and health insurance bill coverage.' },
  { id: 'cat-equipment', name: 'Equipment Loan', icon: '⚙️', description: 'Machinery, diagnostic equipment, and manufacturing tooling loans with flexible repayment tenures.' },
  { id: 'cat-commercial-vehicle', name: 'Commercial Vehicle Loan', icon: '🚛', description: 'Affordable financing for heavy trucks, buses, tippers, light commercial vehicles (LCVs), and fleet.' },
  { id: 'cat-working-capital', name: 'Working Capital Loan', icon: '📈', description: 'Revolving Cash Credit (CC), Overdraft (OD), and trade invoice discounting to power daily operations.' },
  { id: 'cat-sep', name: 'Self-Employed Professional Loan', icon: '👔', description: 'Custom unsecured capital for freelance engineers, legal advisors, designers, and consultants.' },
  { id: 'cat-construction-equipment', name: 'Construction Equipment Loan', icon: '🏗️', description: 'Specialized loans for cranes, backhoe loaders, excavators, and heavy infrastructure machinery.' },
  { id: 'cat-school-funding', name: 'School & Education Funding Loan', icon: '🏫', description: 'Dedicated infrastructure, campus expansion, smart-classroom, and institutional funding for schools & colleges.' },
  { id: 'cat-insurance', name: 'Insurance & Wealth Protection', icon: '🛡️', description: 'Comprehensive Term Life, Health Insurance, Motor Cover, and Loan Shield protection plans.' },
  { id: 'cat-other', name: 'Other Financial Products', icon: '💳', description: 'Debt consolidation, balance transfer with top-up, microfinance, and customized credit solutions.' }
];

const defaultProducts = [
  {
    id: 'prod-personal-express',
    categoryId: 'cat-personal',
    name: 'Personal Loan',
    tagline: 'Pan-India personal loans (min ₹12K salary, bank credit only) from ₹1,00,000 to ₹1 Crore.',
    interestRate: 10.5,
    minAmount: 100000,
    maxAmount: 10000000,
    minTenure: 12,
    maxTenure: 60,
    processingFee: '1.5% + GST',
    eligibility: { minAge: 21, maxAge: 58, minIncome: 12000, employmentType: 'Salaried (Bank Credit Only)', minCibilScore: 680 },
    documentsRequired: ['Aadhaar Card & PAN Card', 'Last 3 months salary slips', 'Last 6 months bank statement', 'Office & Current address proof', '2 Personal References (Name, Mobile & Location)'],
    features: ['Pan-India coverage', 'Minimum ₹12,000 salary (Bank credit only)', 'Up to ₹1 Crore sanction']
  },
  {
    id: 'prod-business-growth',
    categoryId: 'cat-business',
    name: 'Business Loan',
    tagline: 'Collateral-free trade financing, inventory restocking, and retail enterprise expansion.',
    interestRate: 11.5,
    minAmount: 200000,
    maxAmount: 5000000,
    minTenure: 12,
    maxTenure: 84,
    processingFee: '2.0% + GST',
    eligibility: { minAge: 23, maxAge: 65, minIncome: 50000, employmentType: 'Business Owner / Sole Proprietor / Pvt Ltd', minCibilScore: 700 },
    documentsRequired: ['GST Registration & returns', 'Bank statement (12 months)', 'ITR with computation (2 years)', 'Business address proof'],
    features: ['Collateral-free up to ₹50 Lakhs', 'Flexible overdraft / EMI facility', 'Fast track sanction']
  },
  {
    id: 'prod-home-prime',
    categoryId: 'cat-home',
    name: 'Home Loan',
    tagline: 'Competitive housing purchase, flat construction, and plot loan solutions with tax benefits.',
    interestRate: 8.4,
    minAmount: 500000,
    maxAmount: 15000000,
    minTenure: 60,
    maxTenure: 360,
    processingFee: '0.5% (Max ₹10,000)',
    eligibility: { minAge: 21, maxAge: 65, minIncome: 30000, employmentType: 'Salaried or Professional', minCibilScore: 720 },
    documentsRequired: ['Property title deeds & link documents', 'Approved municipal plan', 'PAN, Aadhaar, 3 months pay slips', 'Form 16 / ITR'],
    features: ['Tax benefits under 80C & 24b', 'Tenure up to 30 years', 'Balance transfer with top-up']
  },
  {
    id: 'prod-car-express',
    categoryId: 'cat-car',
    name: 'Car Loan',
    tagline: 'Fast-track financing for new and pre-owned personal cars with dealer tie-up discounts.',
    interestRate: 8.85,
    minAmount: 100000,
    maxAmount: 5000000,
    minTenure: 12,
    maxTenure: 84,
    processingFee: '1.0% + GST',
    eligibility: { minAge: 21, maxAge: 65, minIncome: 25000, employmentType: 'Salaried or Business', minCibilScore: 700 },
    documentsRequired: ['KYC (PAN & Aadhaar)', 'Income proof / 6 months bank statement', 'Car proforma invoice from dealer'],
    features: ['Up to 95% on-road price', 'Pre-approved dealer tie-ups', 'Zero foreclosure fee after 2 years']
  },
  {
    id: 'prod-gold-instant',
    categoryId: 'cat-gold',
    name: 'Gold Loan',
    tagline: 'Instant 15-minute cash or NEFT against gold jewelry with bank locker grade security.',
    interestRate: 8.5,
    minAmount: 25000,
    maxAmount: 3000000,
    minTenure: 3,
    maxTenure: 36,
    processingFee: '₹ 250 Flat',
    eligibility: { minAge: 18, maxAge: 75, minIncome: 0, employmentType: 'Anyone with Gold Ornaments', minCibilScore: 0 },
    documentsRequired: ['Aadhaar Card', 'PAN Card / Form 60', 'Original gold jewelry (18k-24k)'],
    features: ['Instant 15-minute cash or NEFT', 'Bank locker grade security for gold', 'Zero CIBIL requirement']
  },
  {
    id: 'prod-education-global',
    categoryId: 'cat-education',
    name: 'Education Loan',
    tagline: '100% course fee and living costs coverage for university studies in India and 30+ countries.',
    interestRate: 9.25,
    minAmount: 200000,
    maxAmount: 10000000,
    minTenure: 24,
    maxTenure: 180,
    processingFee: '0.75% + GST',
    eligibility: { minAge: 18, maxAge: 35, minIncome: 0, employmentType: 'Student with Co-borrower', minCibilScore: 680 },
    documentsRequired: ['Admission offer letter from university', 'Fee structure schedule', 'Academic marksheets (10th, 12th, Degree)', 'Co-borrower income documents'],
    features: ['Moratorium period: Course duration + 1 year', '100% tuition, travel, and living expense coverage', 'Tax exemption under Sec 80E']
  },
  {
    id: 'prod-mortgage-prime',
    categoryId: 'cat-mortgage',
    name: 'Mortgage Loan',
    tagline: 'Structured high-ticket real estate mortgage lines against residential or commercial assets.',
    interestRate: 9.0,
    minAmount: 1000000,
    maxAmount: 50000000,
    minTenure: 24,
    maxTenure: 180,
    processingFee: '1.0% + GST',
    eligibility: { minAge: 25, maxAge: 65, minIncome: 60000, employmentType: 'Salaried / Business Owner', minCibilScore: 720 },
    documentsRequired: ['Clear marketable property title', 'Approved building plan', '3 years audited ITR & balance sheets', 'Bank statements (12 months)'],
    features: ['High loan quantum up to ₹5 Crores', 'Flexible balloon EMI structure', 'Overdraft facility available']
  },
  {
    id: 'prod-lap-prime',
    categoryId: 'cat-lap',
    name: 'Loan Against Property (LAP)',
    tagline: 'Unlock locked equity from your residential or commercial real estate at lower rates.',
    interestRate: 9.15,
    minAmount: 500000,
    maxAmount: 30000000,
    minTenure: 36,
    maxTenure: 180,
    processingFee: '1.0% + GST',
    eligibility: { minAge: 23, maxAge: 65, minIncome: 40000, employmentType: 'Salaried / Self-Employed', minCibilScore: 700 },
    documentsRequired: ['Property registry deeds', 'Prior title chains (13 years)', 'Property tax receipts', 'Income proofs'],
    features: ['Low interest rates compared to personal loans', 'Long repayment tenures up to 15 years', 'Multi-purpose utilization']
  },
  {
    id: 'prod-prof-ca',
    categoryId: 'cat-professional',
    name: 'Professional Loan',
    tagline: 'Unsecured customized credit lines for practicing Chartered Accountants, CS, and Architects.',
    interestRate: 10.75,
    minAmount: 200000,
    maxAmount: 4000000,
    minTenure: 12,
    maxTenure: 60,
    processingFee: '1.25% + GST',
    eligibility: { minAge: 24, maxAge: 65, minIncome: 35000, employmentType: 'Practicing CA / CS / Architect / Lawyer', minCibilScore: 700 },
    documentsRequired: ['Professional Degree / ICAI / ICSI / CoA certificate', 'COP (Certificate of Practice) 2+ years', 'Bank statement (6 months)', 'KYC documents'],
    features: ['Zero collateral requirement', 'Special reduced interest rate for professionals', 'Disbursal within 24 hours']
  },
  {
    id: 'prod-doctor-med',
    categoryId: 'cat-doctor',
    name: 'Doctor Loan',
    tagline: 'Pre-approved high-ticket funding for Doctors, Dentists, and Surgeons for clinic expansion.',
    interestRate: 9.99,
    minAmount: 200000,
    maxAmount: 7500000,
    minTenure: 12,
    maxTenure: 84,
    processingFee: '0.75% + GST',
    eligibility: { minAge: 24, maxAge: 68, minIncome: 40000, employmentType: 'Registered Doctors, Dentists & Surgeons', minCibilScore: 700 },
    documentsRequired: ['Aadhaar Card & PAN Card', 'Medical Degree / MCI / DCI Registration Certificate', 'Last 6 Months Bank Statement', 'Clinic / Practice Address Proof'],
    features: ['Collateral-free up to ₹75 Lakhs', 'Fast clinic & practice expansion funding', 'Special healthcare professional rates']
  },
  {
    id: 'prod-equip-mfg',
    categoryId: 'cat-equipment',
    name: 'Equipment Loan',
    tagline: 'Finance industrial machinery, diagnostic systems, and manufacturing plant tools.',
    interestRate: 10.95,
    minAmount: 500000,
    maxAmount: 30000000,
    minTenure: 12,
    maxTenure: 84,
    processingFee: '1.5% + GST',
    eligibility: { minAge: 25, maxAge: 65, minIncome: 75000, employmentType: 'Manufacturing / MSME Enterprise', minCibilScore: 690 },
    documentsRequired: ['Proforma invoice / Machinery quote', 'Factory electricity bills & lease agreement', '2 years audited balance sheets', 'Business vintage proof (3+ years)'],
    features: ['Up to 85% of machinery invoice value', 'Letters of Credit (LC) for imported equipment', 'Moratorium during machine installation']
  },
  {
    id: 'prod-cv-fleet',
    categoryId: 'cat-commercial-vehicle',
    name: 'Commercial Vehicle Loan',
    tagline: 'Affordable financing for heavy trucks, buses, tippers, tankers, and light commercial vehicles.',
    interestRate: 10.5,
    minAmount: 300000,
    maxAmount: 15000000,
    minTenure: 12,
    maxTenure: 60,
    processingFee: '1.5% + GST',
    eligibility: { minAge: 21, maxAge: 60, minIncome: 30000, employmentType: 'Fleet Operator / Transport Contractor / Captive User', minCibilScore: 680 },
    documentsRequired: ['Vehicle proforma invoice', 'Fleet list with existing RC copies', 'Route permits / contract agreements', 'Bank statement (6 months)'],
    features: ['Funding for new chassis + body fabrication', 'Special schemes for First-Time Buyers (FTB)', 'Fast track sanction']
  },
  {
    id: 'prod-wc-revolving',
    categoryId: 'cat-working-capital',
    name: 'Working Capital Loan',
    tagline: 'Revolving Cash Credit (CC) and Overdraft (OD) to maintain business liquidity and inventory.',
    interestRate: 11.25,
    minAmount: 500000,
    maxAmount: 50000000,
    minTenure: 12,
    maxTenure: 36,
    processingFee: '1.5% + GST',
    eligibility: { minAge: 25, maxAge: 65, minIncome: 100000, employmentType: 'Trading / Manufacturing / Service Firms', minCibilScore: 700 },
    documentsRequired: ['GST returns (last 12 months)', 'Debtors / Creditors stock audit statement', 'Audited financial statements (3 years)', 'Current account statements (1 year)'],
    features: ['Pay interest only on utilized capital', 'Instant limit renewal each year', 'Sub-limits for Letter of Credit & Bank Guarantee']
  },
  {
    id: 'prod-sep-prime',
    categoryId: 'cat-sep',
    name: 'Self-Employed Professional Loan',
    tagline: 'Quick unsecured funding for independent consultants, engineers, tech leads, and designers.',
    interestRate: 11.75,
    minAmount: 100000,
    maxAmount: 3000000,
    minTenure: 12,
    maxTenure: 60,
    processingFee: '1.75% + GST',
    eligibility: { minAge: 23, maxAge: 62, minIncome: 30000, employmentType: 'Self-Employed Consultant / Designer / Tech Specialist', minCibilScore: 680 },
    documentsRequired: ['Client retainer contracts / Invoices', '12 months bank statements', 'PAN, Aadhaar & ITRs (2 years)', 'Office / Home address proof'],
    features: ['Quick 48-hour disbursal', 'No physical collateral needed', 'Flexible drop-line overdraft option']
  },
  {
    id: 'prod-ce-heavy',
    categoryId: 'cat-construction-equipment',
    name: 'Construction Equipment Loan',
    tagline: 'Asset loans for excavators, road rollers, cranes, backhoe loaders, and heavy earthmovers.',
    interestRate: 10.75,
    minAmount: 1000000,
    maxAmount: 50000000,
    minTenure: 12,
    maxTenure: 60,
    processingFee: '1.5% + GST',
    eligibility: { minAge: 25, maxAge: 65, minIncome: 150000, employmentType: 'Civil Contractors / Mining / Infrastructure Developers', minCibilScore: 700 },
    documentsRequired: ['Equipment proforma invoice from authorized OEM dealer', 'Work orders / PWD / NHAI contract copies', 'Audited financials (3 years)', 'Bank statement (12 months)'],
    features: ['Co-branding tie-ups with JCB, CAT, Tata Hitachi, Komatsu', 'Up to 90% funding on asset invoice', 'Custom structured seasonal repayment EMIs']
  },
  {
    id: 'prod-school-funding',
    categoryId: 'cat-school-funding',
    name: 'School Funding Loan',
    tagline: 'Institutional financing for K-12 schools, smart classrooms, science labs, and school bus fleets.',
    interestRate: 9.75,
    minAmount: 500000,
    maxAmount: 100000000,
    minTenure: 12,
    maxTenure: 180,
    processingFee: '1.0% + GST',
    eligibility: { minAge: 25, maxAge: 65, minIncome: 100000, employmentType: 'Educational Trust / Society / School Management', minCibilScore: 700 },
    documentsRequired: ['Trust Deed / Society Registration', 'School Affiliation / Recognition Certificate', '3 Years Audited Financials', '12 Months Bank Statement'],
    features: ['Funding up to ₹10 Crores', 'Moratorium up to 12 months', 'Low institutional rates']
  },
  {
    id: 'prod-insurance-shield',
    categoryId: 'cat-insurance',
    name: 'Insurance',
    tagline: 'Term Life, Cashless Health, Motor Zero-Dep, and Loan & Property Protection plans.',
    interestRate: 0.0,
    minAmount: 100000,
    maxAmount: 50000000,
    minTenure: 12,
    maxTenure: 480,
    processingFee: 'Zero Fee',
    eligibility: { minAge: 18, maxAge: 65, minIncome: 15000, employmentType: 'Salaried / Self-Employed / Families', minCibilScore: 0 },
    documentsRequired: ['Aadhaar Card & PAN Card', 'Age Proof', 'Nominee Details'],
    features: ['Instant Digital Policy', 'Cashless Hospitalization', 'Loan Liability Protection']
  },
  {
    id: 'prod-other-bt',
    categoryId: 'cat-other',
    name: 'Other Financial Products',
    tagline: 'Debt consolidation, balance transfers with top-up, microfinance, and bespoke credit products.',
    interestRate: 9.75,
    minAmount: 100000,
    maxAmount: 10000000,
    minTenure: 12,
    maxTenure: 84,
    processingFee: '0.75% + GST',
    eligibility: { minAge: 21, maxAge: 60, minIncome: 30000, employmentType: 'Salaried or Self-Employed', minCibilScore: 700 },
    documentsRequired: ['Existing loan foreclosure / outstanding letters', 'Last 12 months EMI repayment track record', 'Current salary slips / ITR', 'KYC documents'],
    features: ['Lower monthly EMI by up to 35%', 'Additional Top-Up loan available simultaneously', 'Zero prepayment fees with partner banks']
  }
];

const defaultPartners = [
  { id: 'partner-sbi', name: 'State Bank of India', code: 'SBI', type: 'Public Sector Bank', logoText: 'SBI', maxLtv: '90%', approvalRate: '95%' },
  { id: 'partner-hdfc', name: 'HDFC Bank', code: 'HDFC', type: 'Private Bank', logoText: 'HDFC', maxLtv: '85%', approvalRate: '96%' },
  { id: 'partner-icici', name: 'ICICI Bank', code: 'ICICI', type: 'Private Bank', logoText: 'ICICI', maxLtv: '85%', approvalRate: '94%' },
  { id: 'partner-bajaj', name: 'Bajaj Finserv', code: 'BAJAJ', type: 'NBFC', logoText: 'BAJAJ', maxLtv: '95%', approvalRate: '98%' },
  { id: 'partner-tata', name: 'Tata Capital', code: 'TATA', type: 'NBFC', logoText: 'TATA', maxLtv: '90%', approvalRate: '97%' },
  { id: 'partner-kotak', name: 'Kotak Mahindra Bank', code: 'KOTAK', type: 'Private Bank', logoText: 'KOTAK', maxLtv: '85%', approvalRate: '93%' }
];

const defaultTestimonials = [
  {
    id: 't-1',
    name: 'Ramesh Reddy',
    location: 'Hyderabad, Telangana',
    loanType: 'Business Growth Loan',
    amount: '₹ 15,00,000',
    rating: 5,
    comment: 'Got my business expansion loan sanctioned in just 3 days without any collateral hassles. The process was completely transparent and smooth!',
    date: '2026-10-14'
  },
  {
    id: 't-2',
    name: 'Lakshmi Narayana',
    location: 'Vijayawada, Andhra Pradesh',
    loanType: 'Gold Loan',
    amount: '₹ 4,50,000',
    rating: 5,
    comment: 'Offered the highest per-gram gold valuation and lowest interest rate. The gold appraisal and cash transfer were completed in under 20 minutes.',
    date: '2026-10-20'
  },
  {
    id: 't-3',
    name: 'Kavitha Devi',
    location: 'Visakhapatnam, Andhra Pradesh',
    loanType: 'Home Loan',
    amount: '₹ 32,00,000',
    rating: 5,
    comment: 'VGS Prime Housing Loan made our dream home a reality. The 8.5% interest rate and flexible 20-year repayment schedule fit our monthly budget perfectly.',
    date: '2026-10-25'
  }
];

// Phase 6 Customer Contact Workflow Seed Leads:
// Customer → Loan Product → Enquiry → Admin → Follow-up → Financial Institution / Applicable Loan Process
const defaultLeads = [
  {
    id: 'LD-2026-101',
    customerName: 'Suresh Kumar',
    phone: '+91 98480 12345',
    email: 'suresh.kumar@example.com',
    city: 'Hyderabad',
    employmentType: 'Salaried',
    monthlyIncome: 45000,
    productName: 'VGS Express Personal Loan',
    requestedAmount: 300000,
    tenureMonths: 36,
    status: 'FOLLOW_UP', // Stage 5: Follow-up
    priority: 'HIGH',
    leadSource: 'Customer Website Portal',
    assignedTo: 'Rajesh (Senior Loan Officer)',
    assignedBank: 'HDFC Bank',
    partnerBankId: 'partner-hdfc',
    bankApplicationNo: 'HDFC-PL-2026-1049',
    bankProcessStage: 'DOC_VERIFICATION',
    sanctionedAmount: 300000,
    sanctionedRate: 11.25,
    bankRemarks: 'Salary slips and KYC lodged with HDFC Bank underwriting desk.'
  },
  {
    id: 'LD-2026-102',
    customerName: 'Venkat Rao',
    phone: '+91 99890 54321',
    email: 'venkat.mills@example.com',
    city: 'Guntur',
    employmentType: 'Business Owner',
    monthlyIncome: 120000,
    productName: 'VGS Business Growth Loan',
    requestedAmount: 2500000,
    tenureMonths: 60,
    status: 'PROCESSING', // Stage 6: In Bank Processing
    priority: 'URGENT',
    leadSource: 'Direct Enquiry Form',
    assignedTo: 'Ananya (Commercial Lending)',
    assignedBank: 'State Bank of India',
    partnerBankId: 'partner-sbi',
    bankApplicationNo: 'SBI-SME-2026-8812',
    bankProcessStage: 'SANCTION_APPROVED',
    sanctionedAmount: 2500000,
    sanctionedRate: 13.0,
    bankRemarks: 'Sanction letter issued by SBI SME Hub. Awaiting final mortgage sign-off.'
  },
  {
    id: 'LD-2026-103',
    customerName: 'Anil Varman',
    phone: '+91 98765 99887',
    email: 'anil.v@example.com',
    city: 'Tirupati',
    employmentType: 'Self-Employed',
    monthlyIncome: 35000,
    productName: 'VGS Super Fast Gold Loan',
    requestedAmount: 500000,
    tenureMonths: 12,
    status: 'COMPLETED_CLOSED', // Stage 6 Completed: Disbursed
    priority: 'MEDIUM',
    leadSource: 'Branch Walk-in',
    assignedTo: 'Praveen (Gold Desk)',
    assignedBank: 'Bajaj Finserv',
    partnerBankId: 'partner-bajaj',
    bankApplicationNo: 'BJ-GL-2026-4401',
    bankProcessStage: 'DISBURSED',
    sanctionedAmount: 500000,
    sanctionedRate: 8.9,
    bankRemarks: 'Loan successfully disbursed via NEFT into customer bank account.',
    disbursedDate: '2026-10-31'
  },
  {
    id: 'LD-2026-104',
    customerName: 'Deepika Sharma',
    phone: '+91 97000 55443',
    email: 'deepika.s@example.com',
    city: 'Bangalore',
    employmentType: 'Salaried',
    monthlyIncome: 75000,
    productName: 'VGS Auto & Two-Wheeler Loan',
    requestedAmount: 800000,
    tenureMonths: 48,
    status: 'CONTACTED', // Stage 4: Admin Contacted
    priority: 'HIGH',
    leadSource: 'Online EMI Calculator',
    assignedTo: 'Rajesh (Senior Loan Officer)',
    assignedBank: 'ICICI Bank',
    partnerBankId: 'partner-icici',
    bankApplicationNo: 'ICICI-AL-2026-3390',
    bankProcessStage: 'SUBMITTED_TO_BANK',
    sanctionedAmount: 0,
    sanctionedRate: 10.25,
    bankRemarks: 'Pre-qualified with ICICI Bank. Dealer invoice being gathered.'
  },
  {
    id: 'LD-2026-105',
    customerName: 'Mohan Krishna',
    phone: '+91 91234 44556',
    email: 'mohan.k@example.com',
    city: 'Vijayawada',
    employmentType: 'Business Owner',
    monthlyIncome: 90000,
    productName: 'VGS Prime Housing Loan',
    requestedAmount: 4500000,
    tenureMonths: 180,
    status: 'NEW_ENQUIRY', // Stage 3: Enquiry Received
    priority: 'URGENT',
    leadSource: 'Website Portal Enquiry',
    assignedTo: 'Unassigned',
    assignedBank: 'Not Assigned Yet',
    partnerBankId: null,
    bankApplicationNo: null,
    bankProcessStage: 'NOT_ROUTED',
    sanctionedAmount: 0,
    sanctionedRate: 0,
    bankRemarks: 'Fresh customer enquiry awaiting Admin review and partner institution selection.'
  }
];

// Initialize Database Function
async function initDB() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');

    if (sequelize.getDialect() === 'sqlite') {
      await sequelize.query('PRAGMA foreign_keys = OFF;');
      await sequelize.query('DROP TABLE IF EXISTS loan_leads_backup;');
      await sequelize.query('DROP TABLE IF EXISTS loan_follow_ups_backup;');
      await sequelize.query('DROP TABLE IF EXISTS loan_categories_backup;');
      await sequelize.query('DROP TABLE IF EXISTS loan_products_backup;');
      await sequelize.query('DROP TABLE IF EXISTS partner_institutions_backup;');
      await sequelize.query('DROP TABLE IF EXISTS customer_testimonials_backup;');
    }
    await sequelize.sync({ alter: true });
    if (sequelize.getDialect() === 'sqlite') {
      await sequelize.query('PRAGMA foreign_keys = ON;');
    }
    console.log('✅ All database tables and columns synchronized automatically.');

    // Synchronize all 18 Loan Categories
    console.log('🌱 Synchronizing all 18 loan categories...');
    const canonicalCatIds = defaultCategories.map((c) => c.id);
    const canonicalProdIds = defaultProducts.map((p) => p.id);

    const syncFlag = await WebsiteContent.findByPk('sync_18_loans_v1');
    if (!syncFlag) {
      await Product.destroy({ where: { id: { [Op.notIn]: canonicalProdIds } } });
      await Category.destroy({ where: { id: { [Op.notIn]: canonicalCatIds } } });
      await WebsiteContent.create({
        key: 'sync_18_loans_v1',
        section: 'system',
        title: '18 Loans Canonical Sync',
        content: { syncedAt: new Date().toISOString(), count: 18 },
        lastUpdatedBy: 'System'
      });
    }

    for (const cat of defaultCategories) {
      const existing = await Category.findByPk(cat.id);
      if (!existing) {
        await Category.create(cat);
      } else {
        await existing.update(cat);
      }
    }

    // Synchronize Loan Products across all categories
    console.log('🌱 Synchronizing loan products across categories...');
    for (const prod of defaultProducts) {
      const existing = await Product.findByPk(prod.id);
      if (!existing) {
        await Product.create(prod);
      } else {
        await existing.update(prod);
      }
    }

    const partnerCount = await Partner.count();
    if (partnerCount === 0) {
      console.log('🌱 Seeding partner institutions...');
      await Partner.bulkCreate(defaultPartners);
    }

    const testimonialCount = await Testimonial.count();
    if (testimonialCount === 0) {
      console.log('🌱 Seeding testimonials...');
      await Testimonial.bulkCreate(defaultTestimonials);
    }

    const customerCount = await Customer.count();
    if (customerCount === 0) {
      console.log('🌱 Seeding customer profiles table...');
      const defaultCustomers = [
        { id: 'CUST-101', fullName: 'Suresh Kumar', phone: '+91 98480 12345', email: 'suresh.kumar@example.com', city: 'Hyderabad', employmentType: 'Salaried', monthlyIncome: 45000, cibilScore: 745, kycStatus: 'VERIFIED', totalLoansEnquired: 1, totalAmountEnquired: 300000 },
        { id: 'CUST-102', fullName: 'Venkat Rao', phone: '+91 99890 54321', email: 'venkat.mills@example.com', city: 'Guntur', employmentType: 'Business Owner', monthlyIncome: 120000, cibilScore: 760, kycStatus: 'VERIFIED', totalLoansEnquired: 1, totalAmountEnquired: 2500000 },
        { id: 'CUST-103', fullName: 'Anil Varman', phone: '+91 98765 99887', email: 'anil.v@example.com', city: 'Tirupati', employmentType: 'Self-Employed', monthlyIncome: 35000, cibilScore: 710, kycStatus: 'VERIFIED', totalLoansEnquired: 1, totalAmountEnquired: 500000 },
        { id: 'CUST-104', fullName: 'Deepika Sharma', phone: '+91 97000 55443', email: 'deepika.s@example.com', city: 'Bangalore', employmentType: 'Salaried', monthlyIncome: 75000, cibilScore: 780, kycStatus: 'VERIFIED', totalLoansEnquired: 1, totalAmountEnquired: 800000 },
        { id: 'CUST-105', fullName: 'Mohan Krishna', phone: '+91 91234 44556', email: 'mohan.k@example.com', city: 'Vijayawada', employmentType: 'Business Owner', monthlyIncome: 90000, cibilScore: 735, kycStatus: 'PENDING', totalLoansEnquired: 1, totalAmountEnquired: 4500000 }
      ];
      await Customer.bulkCreate(defaultCustomers);
    }

    const defaultAdminUsers = [
      {
        id: 'ADM-001',
        username: 'admin',
        passwordHash: 'VgsFin@2026',
        fullName: 'System Super Administrator',
        email: 'admin@vgsfinance.in',
        phone: '+91 98480 12345',
        role: 'SUPER_ADMIN',
        permissions: ['ALL', 'LEAD_MANAGEMENT', 'LOAN_ROUTING', 'CATALOG_MANAGEMENT', 'REPORTS_ACCESS', 'USER_MANAGEMENT', 'SETTINGS_CONFIG'],
        isActive: true,
        lastLoginAt: new Date()
      },
      {
        id: 'ADM-002',
        username: 'officer1',
        passwordHash: 'officer123',
        fullName: 'Rajesh Sharma (Senior Credit Officer)',
        email: 'rajesh.sharma@vgsfinance.com',
        phone: '+91 98480 23456',
        role: 'LOAN_OFFICER',
        permissions: ['LEAD_MANAGEMENT', 'LOAN_ROUTING', 'FOLLOW_UP_MANAGE'],
        isActive: true,
        lastLoginAt: null
      },
      {
        id: 'ADM-003',
        username: 'manager1',
        passwordHash: 'manager123',
        fullName: 'Kavitha Reddy (Credit Approval Manager)',
        email: 'kavitha.reddy@vgsfinance.com',
        phone: '+91 98480 34567',
        role: 'CREDIT_MANAGER',
        permissions: ['LEAD_MANAGEMENT', 'LOAN_ROUTING', 'BANK_ASSIGN', 'REPORTS_ACCESS'],
        isActive: true,
        lastLoginAt: null
      }
    ];
    const adminCount = await AdminUser.count();
    if (adminCount === 0) {
      await AdminUser.create(defaultAdminUsers[0]);
    } else {
      const superAdmin = await AdminUser.findByPk('ADM-001');
      if (superAdmin && (superAdmin.passwordHash === 'admin123' || superAdmin.passwordHash === 'VgsFin@2026#Admin' || superAdmin.email === 'admin@vgsfinance.com')) {
        await superAdmin.update({
          email: 'admin@vgsfinance.in',
          passwordHash: 'VgsFin@2026'
        });
      }
    }

    // Make legacy login-only employees assignable once, respecting later deletions.
    await sequelize.transaction(async transaction => {
      const [, firstRun] = await AppMigration.findOrCreate({
        where: { migration_key: 'employee_directory_v1' }, transaction
      });
      if (!firstRun) return;
      for (const employee of defaultAdminUsers.slice(1)) {
        const { id, username, email } = employee;
        const existing = await AdminUser.findOne({
          where: { [Op.or]: [{ id }, { username }, { email }] }, transaction
        });
        if (!existing) await AdminUser.create(employee, { transaction });
      }
    });

    const webContentCount = await WebsiteContent.count();
    if (webContentCount === 0) {
      console.log('🌱 Seeding website content table...');
      const defaultWebContent = [
        {
          key: 'company_profile',
          section: 'company',
          title: 'Company Overview & Corporate Presentation',
          content: {
            companyName: 'VGS Finance & Loans Management Services Pvt Ltd',
            tagline: 'Your Trusted Multi-Bank Financial Supermarket',
            establishedYear: 2018,
            cin: 'U65999TG2018PTC123456',
            gstNumber: '36AAACV1234F1Z8',
            headquarters: 'Plot 42, Financial District, Gachibowli, Hyderabad, Telangana 500032',
            authorizedCapital: '₹ 10,00,00,000',
            dsaPartnerships: 'Direct Sales Associate with 15+ Scheduled Commercial Banks & Top NBFCs',
            missionStatement: 'Democratizing transparent credit access across retail, agriculture, MSME, and commercial sectors with zero upfront charges.'
          },
          lastUpdatedBy: 'Admin'
        },
        {
          key: 'contact_desk',
          section: 'contact',
          title: 'Customer Contact & Advisory Desk',
          content: {
            tollFree: '1800-425-9988',
            hotline: '+91 98480 12345',
            whatsappDesk: '+91 98480 12345',
            supportEmail: 'contact@vgsfinance.com',
            grievanceEmail: 'nodal.officer@vgsfinance.com',
            workingHours: 'Monday to Saturday: 9:30 AM – 6:30 PM (IST)',
            branchOffices: ['Hyderabad (HQ)', 'Vijayawada', 'Visakhapatnam', 'Guntur', 'Tirupati', 'Bangalore']
          },
          lastUpdatedBy: 'Admin'
        },
        {
          key: 'regulatory_disclaimer',
          section: 'compliance',
          title: 'Statutory Regulatory & Indicative Calculations Disclaimer',
          content: {
            disclaimerText: 'EMI calculations, interest rates, and loan tenures displayed on this platform are indicative in nature and subject to underwriting guidelines of lending institutions. Final sanction, terms, and processing charges remain at the sole discretion of partner banks/NBFCs.',
            rbiComplianceNote: 'VGS Finance operates as an authorized lending facilitator and financial technology marketplace. We do not charge borrowers any advance fees for loan sanctioning.',
            dataPrivacyStatement: 'All customer data and KYC documents submitted are protected by 256-bit AES encryption in accordance with Digital Personal Data Protection (DPDP) Act.'
          },
          lastUpdatedBy: 'Admin'
        },
        {
          key: 'cloud_services_config',
          section: 'integrations',
          title: 'Cloud Infrastructure & External Services Registry',
          content: {
            vpsProvider: 'Hostinger Cloud / AWS EC2 Ubuntu 24.04 LTS',
            nginxVersion: 'Nginx 1.24+ Reverse Proxy with HTTP/2 & Let\'s Encrypt SSL',
            otpSmsProvider: 'Fast2SMS / MSG91 Enterprise DLT Gateway',
            whatsappBusinessApi: 'Meta WhatsApp Cloud API v19.0',
            smtpEmailServer: 'Google Workspace SMTP / Amazon SES (contact@vgsfinance.com)',
            financialApis: 'Experian & CIBIL Bureau Connect, NSDL PAN Verification, NPCI Penny Drop'
          },
          lastUpdatedBy: 'Admin'
        }
      ];
      await WebsiteContent.bulkCreate(defaultWebContent);
    }

    const leadCount = await Lead.count();
    if (leadCount === 0) {
      console.log('🌱 Seeding initial Phase 6 workflow leads...');
      await Lead.bulkCreate(defaultLeads);

      await FollowUp.create({
        id: 'f-101',
        leadId: 'LD-2026-101',
        date: '2026-10-29',
        notes: 'Initial call made. Customer requested callback for evening to discuss pay slip uploads.',
        nextDate: '2026-11-01'
      });

      await FollowUp.create({
        id: 'f-102',
        leadId: 'LD-2026-102',
        date: '2026-10-30',
        notes: 'Underwriting verification in progress. CIBIL verified at 752. Moving to bank sanction note.',
        nextDate: '2026-11-02'
      });

      console.log('✅ Initial database seed completed successfully.');
    } else {
      // Ensure all seed leads exist and Phase 6 columns are populated
      for (const defLead of defaultLeads) {
        const existing = await Lead.findByPk(defLead.id);
        if (!existing) {
          await Lead.create(defLead);
        } else if (!existing.assignedBank || existing.assignedBank === 'Not Assigned Yet') {
          await existing.update({
            assignedBank: defLead.assignedBank,
            partnerBankId: defLead.partnerBankId,
            bankApplicationNo: defLead.bankApplicationNo,
            bankProcessStage: defLead.bankProcessStage,
            sanctionedAmount: defLead.sanctionedAmount,
            sanctionedRate: defLead.sanctionedRate,
            bankRemarks: defLead.bankRemarks,
            disbursedDate: defLead.disbursedDate || null
          });
        }
      }
    }

    // Seed Loans table if empty so all user-side loan products have active records
    const loanCount = await Loan.count();
    if (loanCount === 0) {
      await Loan.bulkCreate([
        { id: 'LN-2026-001', borrowerName: 'Suresh Kumar', phone: '+91 98480 12345', loanType: 'Personal Loan', amount: 300000, interestRate: 10.50, tenureMonths: 36, monthlyEmi: 9751, status: 'ACTIVE', appliedDate: '2026-11-01', purpose: 'Personal Expenses' },
        { id: 'LN-2026-002', borrowerName: 'Venkat Rao', phone: '+91 99890 54321', loanType: 'Business & MSME Loan', amount: 2500000, interestRate: 11.50, tenureMonths: 60, monthlyEmi: 54982, status: 'ACTIVE', appliedDate: '2026-11-02', purpose: 'Working Capital' },
        { id: 'LN-2026-003', borrowerName: 'Satish Varma', phone: '9849911223', loanType: 'Home & Housing Loan', amount: 3800000, interestRate: 8.40, tenureMonths: 180, monthlyEmi: 37195, status: 'ACTIVE', appliedDate: '2026-11-03', purpose: 'Home Purchase' },
        { id: 'LN-2026-004', borrowerName: 'Anil Varman', phone: '+91 98765 99887', loanType: 'Gold Loan (Doorstep)', amount: 500000, interestRate: 8.50, tenureMonths: 12, monthlyEmi: 43610, status: 'ACTIVE', appliedDate: '2026-11-04', purpose: 'Gold Pledge' },
        { id: 'LN-2026-005', borrowerName: 'Deepika Sharma', phone: '+91 97000 55443', loanType: 'Car & Auto Finance', amount: 800000, interestRate: 8.85, tenureMonths: 48, monthlyEmi: 19847, status: 'ACTIVE', appliedDate: '2026-11-05', purpose: 'New Car Purchase' },
        { id: 'LN-2026-006', borrowerName: 'Venkat Rao', phone: '+91 99890 54321', loanType: 'Loan Against Property (LAP)', amount: 3500000, interestRate: 9.15, tenureMonths: 120, monthlyEmi: 44606, status: 'ACTIVE', appliedDate: '2026-11-06', purpose: 'Commercial Expansion' },
        { id: 'LN-2026-007', borrowerName: 'Suresh Kumar', phone: '+91 98480 12345', loanType: 'Doctor & Medical Loan', amount: 1500000, interestRate: 9.50, tenureMonths: 60, monthlyEmi: 31503, status: 'ACTIVE', appliedDate: '2026-11-07', purpose: 'Clinic Setup' },
        { id: 'LN-2026-008', borrowerName: 'Deepika Sharma', phone: '+91 97000 55443', loanType: 'School & Education Funding Loan', amount: 2000000, interestRate: 9.75, tenureMonths: 84, monthlyEmi: 32968, status: 'ACTIVE', appliedDate: '2026-11-08', purpose: 'Campus Infrastructure' },
        { id: 'LN-2026-009', borrowerName: 'Anil Varman', phone: '+91 98765 99887', loanType: 'Commercial Vehicle & Fleet Loan', amount: 1800000, interestRate: 10.50, tenureMonths: 60, monthlyEmi: 38689, status: 'ACTIVE', appliedDate: '2026-11-09', purpose: 'Fleet Expansion' },
        { id: 'LN-2026-010', borrowerName: 'Mohan Krishna', phone: '+91 91234 44556', loanType: 'Insurance & Wealth Protection', amount: 500000, interestRate: 0.00, tenureMonths: 120, monthlyEmi: 4167, status: 'ACTIVE', appliedDate: '2026-11-10', purpose: 'Loan Shield & Term Cover' }
      ]);
    }

    // Seed SubLoans table with all Related Specialized Loan Options from LoanDetailsPage
    const defaultSubLoans = [
      // Home Loan
      { id: 'SUB-HOME-01', productId: 'prod-home-prime', categoryId: 'cat-home', parentLoanName: 'Home Loan', title: 'New Flat & Villa Purchase Loan', icon: '🏡', tag: 'READY & UNDER-CONSTRUCTION', description: 'Funding for ready-to-move apartments, independent houses, gated communities, and builder flats.', rate: 'From 8.40% p.a.', sanctionLimit: 'Up to ₹ 1.5 Crores', tenure: 'Up to 30 Years', defaultAmount: 3500000 },
      { id: 'SUB-HOME-02', productId: 'prod-home-prime', categoryId: 'cat-home', parentLoanName: 'Home Loan', title: 'Plot Purchase & Construction Loan', icon: '🏗️', tag: 'COMPOSITE HOUSING', description: 'Composite loan to buy approved residential plots and construct your custom architect-designed home.', rate: 'From 8.65% p.a.', sanctionLimit: 'Up to ₹ 1 Crore', tenure: 'Up to 25 Years', defaultAmount: 2500000 },
      { id: 'SUB-HOME-03', productId: 'prod-home-prime', categoryId: 'cat-home', parentLoanName: 'Home Loan', title: 'Home Renovation & Extension Loan', icon: '🔨', tag: 'INTERIORS & UPGRADES', description: 'Funds for interior design, floor extension, modular kitchens, solar roof installation, and home repairs.', rate: 'From 8.75% p.a.', sanctionLimit: 'Up to ₹ 35 Lakhs', tenure: 'Up to 15 Years', defaultAmount: 1000000 },
      { id: 'SUB-HOME-04', productId: 'prod-home-prime', categoryId: 'cat-home', parentLoanName: 'Home Loan', title: 'Home Loan Balance Transfer + Top-Up', icon: '🔄', tag: 'LOWER YOUR EXISTING EMI', description: 'Switch your high-interest existing home loan from other banks and unlock additional low-cost top-up cash.', rate: 'From 8.35% p.a.', sanctionLimit: 'Up to ₹ 2 Crores', tenure: 'Up to 30 Years', defaultAmount: 4000000 },
      // Personal Loan
      { id: 'SUB-PERS-01', productId: 'prod-personal-express', categoryId: 'cat-personal', parentLoanName: 'Personal Loan', title: 'Instant Cash Personal Loan', icon: '⚡', tag: '2-HR DISBURSAL', description: 'Unsecured emergency cash for salaried employees credited directly to your bank account.', rate: 'From 10.50% p.a.', sanctionLimit: '₹ 1L – ₹ 1 Cr', tenure: '12 - 60 Months', defaultAmount: 500000 },
      { id: 'SUB-PERS-02', productId: 'prod-personal-express', categoryId: 'cat-personal', parentLoanName: 'Personal Loan', title: 'Wedding & Family Celebration Loan', icon: '💍', tag: 'ZERO COLLATERAL', description: 'Tailored financing for wedding venues, jewelry, catering, and family milestone celebrations.', rate: 'From 10.75% p.a.', sanctionLimit: 'Up to ₹ 25 Lakhs', tenure: '12 - 60 Months', defaultAmount: 800000 },
      { id: 'SUB-PERS-03', productId: 'prod-personal-express', categoryId: 'cat-personal', parentLoanName: 'Personal Loan', title: 'Holiday & Vacation Travel Loan', icon: '✈️', tag: 'EASY MONTHLY EMIS', description: 'Cover international flights, hotel bookings, and family tour packages with instant digital approval.', rate: 'From 11.00% p.a.', sanctionLimit: 'Up to ₹ 10 Lakhs', tenure: '12 - 48 Months', defaultAmount: 300000 },
      { id: 'SUB-PERS-04', productId: 'prod-personal-express', categoryId: 'cat-personal', parentLoanName: 'Personal Loan', title: 'Debt Consolidation & Credit Card Balance Loan', icon: '💳', tag: 'SAVE ON HIGH APR', description: 'Combine multiple credit card dues and small loans into one single affordable monthly EMI.', rate: 'From 10.50% p.a.', sanctionLimit: 'Up to ₹ 30 Lakhs', tenure: '12 - 60 Months', defaultAmount: 600000 },
      // Business Loan
      { id: 'SUB-BUS-01', productId: 'prod-business-growth', categoryId: 'cat-business', parentLoanName: 'Business Loan', title: 'Unsecured Business Working Capital', icon: '💼', tag: 'NO PROPERTY MORTGAGE', description: 'Fast collateral-free funding for inventory restocking, vendor payments, and retail expansion.', rate: 'From 11.50% p.a.', sanctionLimit: 'Up to ₹ 50 Lakhs', tenure: '12 - 48 Months', defaultAmount: 1500000 },
      { id: 'SUB-BUS-02', productId: 'prod-business-growth', categoryId: 'cat-business', parentLoanName: 'Business Loan', title: 'Revolving Cash Credit (CC) & Overdraft (OD)', icon: '📈', tag: 'PAY ONLY ON USED LIMIT', description: 'Flexible credit line where interest is charged strictly on utilized daily funds.', rate: 'From 11.25% p.a.', sanctionLimit: 'Up to ₹ 5 Crores', tenure: '12 Months (Renewable)', defaultAmount: 2500000 },
      { id: 'SUB-BUS-03', productId: 'prod-business-growth', categoryId: 'cat-business', parentLoanName: 'Business Loan', title: 'MSME Machinery & Enterprise Expansion Loan', icon: '🏭', tag: 'CGTMSE ELIGIBLE', description: 'Government-backed MSME growth capital for plant setup, automation, and capacity scaling.', rate: 'From 10.95% p.a.', sanctionLimit: 'Up to ₹ 2 Crores', tenure: '12 - 84 Months', defaultAmount: 3000000 },
      { id: 'SUB-BUS-04', productId: 'prod-business-growth', categoryId: 'cat-business', parentLoanName: 'Business Loan', title: 'GST Invoice Trade Financing', icon: '🧾', tag: 'BASED ON GST TURNOVER', description: 'Instant credit line sanctioned purely on your monthly GSTR-3B filings and banking turnover.', rate: 'From 11.75% p.a.', sanctionLimit: 'Up to ₹ 75 Lakhs', tenure: '12 - 36 Months', defaultAmount: 1200000 },
      // Education Loan
      { id: 'SUB-EDU-01', productId: 'prod-education-global', categoryId: 'cat-education', parentLoanName: 'Education Loan', title: 'Overseas Higher Education Loan (USA, UK, Canada, Australia)', icon: '🌍', tag: '100% TUITION + LIVING', description: 'Comprehensive international study financing covering university tuition, visa, airfare, and living expenses.', rate: 'From 9.25% p.a.', sanctionLimit: 'Up to ₹ 1 Crore', tenure: 'Up to 15 Years', defaultAmount: 3000000 },
      { id: 'SUB-EDU-02', productId: 'prod-education-global', categoryId: 'cat-education', parentLoanName: 'Education Loan', title: 'Domestic Premier Institute Loan (IITs, IIMs, AIIMS, BITS)', icon: '🎓', tag: 'ZERO COLLATERAL', description: 'Special scholar loan for top-ranked Indian universities with preferential interest rates.', rate: 'From 8.75% p.a.', sanctionLimit: 'Up to ₹ 40 Lakhs', tenure: 'Up to 15 Years', defaultAmount: 1500000 },
      { id: 'SUB-EDU-03', productId: 'prod-education-global', categoryId: 'cat-education', parentLoanName: 'Education Loan', title: 'Executive MBA & Tech Certification Loan', icon: '💻', tag: 'WORKING PROFESSIONALS', description: 'Skill-upgrade financing for executive programs, AI/ML bootcamps, and management diplomas.', rate: 'From 9.50% p.a.', sanctionLimit: 'Up to ₹ 25 Lakhs', tenure: '12 - 84 Months', defaultAmount: 800000 },
      { id: 'SUB-EDU-04', productId: 'prod-education-global', categoryId: 'cat-education', parentLoanName: 'Education Loan', title: 'Aviation, Pilot & Commercial Training Loan', icon: '✈️', tag: 'SPECIALIZED CAREERS', description: 'Dedicated funding for CPL flight training, maritime courses, and specialized medical fellowships.', rate: 'From 9.75% p.a.', sanctionLimit: 'Up to ₹ 60 Lakhs', tenure: 'Up to 12 Years', defaultAmount: 2500000 },
      // Mortgage / LAP
      { id: 'SUB-LAP-01', productId: 'prod-lap-prime', categoryId: 'cat-lap', parentLoanName: 'Loan Against Property (LAP)', title: 'Residential Property Mortgage Loan (LAP)', icon: '🏠', tag: 'UP TO 75% MARKET VALUE', description: 'Unlock high-value liquidity against your self-occupied or rented residential flat or house.', rate: 'From 9.15% p.a.', sanctionLimit: 'Up to ₹ 3 Crores', tenure: 'Up to 15 Years', defaultAmount: 3500000 },
      { id: 'SUB-LAP-02', productId: 'prod-lap-prime', categoryId: 'cat-lap', parentLoanName: 'Loan Against Property (LAP)', title: 'Commercial Property & Office Space Mortgage', icon: '🏢', tag: 'BUSINESS EXPANSION', description: 'Mortgage your shop, showroom, or office suite to raise low-cost capital for business growth.', rate: 'From 9.35% p.a.', sanctionLimit: 'Up to ₹ 5 Crores', tenure: 'Up to 15 Years', defaultAmount: 5000000 },
      { id: 'SUB-LAP-03', productId: 'prod-lap-prime', categoryId: 'cat-lap', parentLoanName: 'Loan Against Property (LAP)', title: 'Industrial Plot, Factory & Warehouse LAP', icon: '🏭', tag: 'INDUSTRIAL ASSETS', description: 'High-ticket funding secured against industrial sheds, godowns, and manufacturing premises.', rate: 'From 9.50% p.a.', sanctionLimit: 'Up to ₹ 5 Crores', tenure: 'Up to 12 Years', defaultAmount: 7500000 },
      { id: 'SUB-LAP-04', productId: 'prod-lap-prime', categoryId: 'cat-lap', parentLoanName: 'Loan Against Property (LAP)', title: 'Lease Rental Discounting (LRD)', icon: '📜', tag: 'AGAINST RENT RECEIVABLES', description: 'Term loan against future rental cashflows from commercial properties leased to corporates/banks.', rate: 'From 8.95% p.a.', sanctionLimit: 'Up to ₹ 10 Crores', tenure: 'Up to 15 Years', defaultAmount: 10000000 },
      // Car Loan
      { id: 'SUB-CAR-01', productId: 'prod-car-express', categoryId: 'cat-car', parentLoanName: 'Car Loan', title: 'New Car Purchase Loan', icon: '🚗', tag: 'UP TO 95% ON-ROAD', description: 'Drive home your new sedan, SUV, or hatchback with instant dealer-tie-up sanction.', rate: 'From 8.85% p.a.', sanctionLimit: 'Up to ₹ 50 Lakhs', tenure: '12 - 84 Months', defaultAmount: 1000000 },
      { id: 'SUB-CAR-02', productId: 'prod-car-express', categoryId: 'cat-car', parentLoanName: 'Car Loan', title: 'Certified Pre-Owned Used Car Loan', icon: '🚘', tag: 'FAST VALUATION', description: 'Hassle-free financing for quality verified used cars up to 80% of valuation.', rate: 'From 10.25% p.a.', sanctionLimit: 'Up to ₹ 25 Lakhs', tenure: '12 - 60 Months', defaultAmount: 600000 },
      { id: 'SUB-CAR-03', productId: 'prod-car-express', categoryId: 'cat-car', parentLoanName: 'Car Loan', title: 'Green Electric Vehicle (EV) Car Loan', icon: '⚡', tag: 'GREEN RATE DISCOUNT', description: 'Preferential eco-friendly interest rates for Tata EV, MG, Hyundai, and BYD electric cars.', rate: 'From 8.50% p.a.', sanctionLimit: 'Up to ₹ 50 Lakhs', tenure: '12 - 84 Months', defaultAmount: 1500000 },
      { id: 'SUB-CAR-04', productId: 'prod-car-express', categoryId: 'cat-car', parentLoanName: 'Car Loan', title: 'Two-Wheeler & Superbike Loan', icon: '🏍️', tag: 'INSTANT APPROVAL', description: 'Quick financing for commuter scooters, motorcycles, and premium superbikes.', rate: 'From 9.99% p.a.', sanctionLimit: 'Up to ₹ 10 Lakhs', tenure: '12 - 48 Months', defaultAmount: 200000 },
      // Gold Loan
      { id: 'SUB-GOLD-01', productId: 'prod-gold-instant', categoryId: 'cat-gold', parentLoanName: 'Gold Loan', title: 'Instant 15-Minute Gold Loan', icon: '🪙', tag: 'MAX PER GRAM VALUE', description: 'Walk in with gold ornaments and get instant NEFT/RTGS credit within 15 minutes.', rate: 'From 8.50% p.a.', sanctionLimit: 'Up to ₹ 30 Lakhs', tenure: '3 - 36 Months', defaultAmount: 300000 },
      { id: 'SUB-GOLD-02', productId: 'prod-gold-instant', categoryId: 'cat-gold', parentLoanName: 'Gold Loan', title: 'Doorstep VIP Gold Evaluation Loan', icon: '🏠', tag: 'HOME VISIT SERVICE', description: 'Certified appraiser visits your home with sealed GPS-tracked vault transport.', rate: 'From 8.75% p.a.', sanctionLimit: 'Up to ₹ 50 Lakhs', tenure: '6 - 24 Months', defaultAmount: 500000 },
      { id: 'SUB-GOLD-03', productId: 'prod-gold-instant', categoryId: 'cat-gold', parentLoanName: 'Gold Loan', title: 'Gold Overdraft Credit Line (Pay-Per-Use)', icon: '💳', tag: 'ZERO IDLE INTEREST', description: 'Keep gold pledged and withdraw/repay anytime via UPI/NetBanking; pay only for days used.', rate: 'From 9.00% p.a.', sanctionLimit: 'Up to ₹ 25 Lakhs', tenure: '12 Months', defaultAmount: 400000 },
      { id: 'SUB-GOLD-04', productId: 'prod-gold-instant', categoryId: 'cat-gold', parentLoanName: 'Gold Loan', title: 'Bullet Repayment Gold Loan', icon: '📅', tag: 'PAY AT MATURITY', description: 'Pay zero monthly EMIs and settle principal + interest together at loan closure.', rate: 'From 8.90% p.a.', sanctionLimit: 'Up to ₹ 20 Lakhs', tenure: '6 - 12 Months', defaultAmount: 250000 },
      // Doctor Loan
      { id: 'SUB-DOC-01', productId: 'prod-doctor-med', categoryId: 'cat-doctor', parentLoanName: 'Doctor Loan', title: 'Doctor & Clinic Practice Loan', icon: '🩺', tag: 'FOR DOCTORS & DENTISTS', description: 'High-ticket unsecured capital for MBBS, MD, MS, BDS practitioners to establish or expand private clinics.', rate: 'From 9.99% p.a.', sanctionLimit: 'Up to ₹ 75 Lakhs', tenure: '12 - 84 Months', defaultAmount: 2000000 },
      { id: 'SUB-DOC-02', productId: 'prod-doctor-med', categoryId: 'cat-doctor', parentLoanName: 'Doctor Loan', title: 'Medical Equipment & Diagnostic Loan', icon: '🔬', tag: '85% INVOICE FUNDING', description: 'Equipment financing for MRI, CT Scan, X-Ray, ultrasound, dental chairs, and pathology lab setups.', rate: 'From 10.25% p.a.', sanctionLimit: 'Up to ₹ 2 Crores', tenure: '12 - 84 Months', defaultAmount: 2500000 },
      { id: 'SUB-DOC-03', productId: 'prod-doctor-med', categoryId: 'cat-doctor', parentLoanName: 'Doctor Loan', title: 'Emergency Medical Treatment Loan', icon: '🚑', tag: 'FAST 2-HR CLEARANCE', description: 'Immediate funds for urgent hospital admissions, surgeries, critical care, and medical procedures.', rate: 'From 9.50% p.a.', sanctionLimit: 'Up to ₹ 15 Lakhs', tenure: '12 - 48 Months', defaultAmount: 300000 },
      { id: 'SUB-DOC-04', productId: 'prod-doctor-med', categoryId: 'cat-doctor', parentLoanName: 'Doctor Loan', title: 'Health Insurance & Hospitalization Loan', icon: '🛡️', tag: 'COVERS DEDUCTIBLES', description: 'Financing for insurance co-pays, room rent upgrades, non-covered therapies, and post-discharge care.', rate: 'From 9.00% p.a.', sanctionLimit: 'Up to ₹ 10 Lakhs', tenure: '12 - 36 Months', defaultAmount: 200000 },
      // Insurance
      { id: 'SUB-INS-01', productId: 'prod-insurance-shield', categoryId: 'cat-insurance', parentLoanName: 'Insurance', title: 'Term & Life Insurance', icon: '🛡️', tag: 'FAMILY PROTECTION', description: 'High life cover with tax benefits under 80C and flexible payout options for family security.', rate: 'From ₹490/mo', sanctionLimit: 'Up to ₹ 5 Crores', tenure: 'Up to Age 85', defaultAmount: 5000000 },
      { id: 'SUB-INS-02', productId: 'prod-insurance-shield', categoryId: 'cat-insurance', parentLoanName: 'Insurance', title: 'Comprehensive Health Insurance', icon: '❤️', tag: 'CASHLESS NETWORK', description: 'Individual and family floater plans covering hospitalization, day-care, and critical illnesses.', rate: 'From ₹650/mo', sanctionLimit: 'Up to ₹ 1 Crore', tenure: 'Annual / Multi-Year', defaultAmount: 1000000 },
      { id: 'SUB-INS-03', productId: 'prod-insurance-shield', categoryId: 'cat-insurance', parentLoanName: 'Insurance', title: 'Motor & Vehicle Insurance', icon: '🚗', tag: 'ZERO DEPRECIATION', description: 'Instant digital policy issuance for cars, bikes, and commercial vehicles with cashless garages.', rate: 'Custom Quote', sanctionLimit: '100% IDV Cover', tenure: '1 - 3 Years', defaultAmount: 500000 },
      { id: 'SUB-INS-04', productId: 'prod-insurance-shield', categoryId: 'cat-insurance', parentLoanName: 'Insurance', title: 'Loan & Property Protection Cover', icon: '🏠', tag: 'CREDIT SHIELD', description: 'Safeguard your home loan, business loan, or property against unforeseen risks and liabilities.', rate: 'Single / EMI Add-on', sanctionLimit: 'Matches Loan Value', tenure: 'Matches Loan Tenure', defaultAmount: 2000000 },
      // School Funding Loan
      { id: 'SUB-SCH-01', productId: 'prod-school-funding', categoryId: 'cat-school-funding', parentLoanName: 'School Funding Loan', title: 'School Campus & Infrastructure Loan', icon: '🏫', tag: 'BUILDING & EXPANSION', description: 'Long-term institutional funding for school building construction, new blocks, and campus expansion.', rate: 'From 9.75% p.a.', sanctionLimit: 'Up to ₹ 10 Crores', tenure: 'Up to 15 Years', defaultAmount: 5000000 },
      { id: 'SUB-SCH-02', productId: 'prod-school-funding', categoryId: 'cat-school-funding', parentLoanName: 'School Funding Loan', title: 'Smart Classrooms & Lab Equipment Loan', icon: '💻', tag: 'DIGITAL UPGRADATION', description: 'Finance digital smart boards, computer labs, science laboratories, and sports facilities.', rate: 'From 10.25% p.a.', sanctionLimit: 'Up to ₹ 1 Crore', tenure: '12 - 60 Months', defaultAmount: 1500000 },
      { id: 'SUB-SCH-03', productId: 'prod-school-funding', categoryId: 'cat-school-funding', parentLoanName: 'School Funding Loan', title: 'School Bus & Transport Fleet Loan', icon: '🚌', tag: 'UP TO 90% FUNDING', description: 'Dedicated fleet financing for new school buses and student transport vans with easy EMIs.', rate: 'From 9.95% p.a.', sanctionLimit: 'Up to ₹ 2 Crores', tenure: '12 - 60 Months', defaultAmount: 2500000 },
      { id: 'SUB-SCH-04', productId: 'prod-school-funding', categoryId: 'cat-school-funding', parentLoanName: 'School Funding Loan', title: 'Institutional Working Capital & Payroll Line', icon: '📚', tag: 'SEASONAL CASHFLOW', description: 'Flexible overdraft / working capital facility to manage term expenses and academic operations.', rate: 'From 10.75% p.a.', sanctionLimit: 'Up to ₹ 1.5 Crores', tenure: '12 - 36 Months', defaultAmount: 2000000 }
    ];

    for (const sl of defaultSubLoans) {
      const existingSub = await SubLoan.findByPk(sl.id);
      if (!existingSub) {
        await SubLoan.create(sl);
      } else {
        await existingSub.update(sl);
      }
    }
  } catch (error) {
    console.error('❌ Database initialization error:', error);
    throw error;
  }
}

module.exports = {
  sequelize,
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
  SubLoan,
  initDB
};
