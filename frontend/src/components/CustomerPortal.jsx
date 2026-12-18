import { useState, useEffect } from 'react';
import { API_BASE_URL } from '../config/api';
import logoImg from '../assets/Logo.jpeg';

const FLOW_STEPS = [
  { id: 1, key: 'apply', label: '1. Select Loan Type' },
  { id: 2, key: 'amount', label: '2. Loan Amount' },
  { id: 3, key: 'details', label: '3. Personal Details' },
  { id: 4, key: 'docs', label: '4. Upload Documents' },
  { id: 5, key: 'submit', label: '5. Submit Application' },
  { id: 6, key: 'track', label: '6. Track Status' },
  { id: 7, key: 'approval', label: '7. Loan Approval' },
  { id: 8, key: 'repayment', label: '8. Repayment' }
];

export default function CustomerPortal({ products = [], categories = [], onBackToWebsite, onLeadSubmitted }) {
  const [customer, setCustomer] = useState(() => {
    try {
      const saved = localStorage.getItem('vgs_customer_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [authTab, setAuthTab] = useState('login'); // 'login' | 'register'
  const [showPass, setShowPass] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [loginForm, setLoginForm] = useState({ identifier: '', password: '' });
  const [registerForm, setRegisterForm] = useState({
    fullName: '', phone: '', email: '', password: '',
    city: 'Hyderabad', employmentType: 'Salaried', monthlyIncome: 50000
  });

  // Portal Navigation: 'wizard' (Steps 1-5) | 'track' (Steps 6-7) | 'repayment' (Step 8)
  const [activeTab, setActiveTab] = useState('wizard');
  const [wizardStep, setWizardStep] = useState(1); // 1: Loan Type, 2: Amount, 3: Personal Details, 4: Upload Docs, 5: Review & Submit

  const [dashboardData, setDashboardData] = useState({ leads: [], documents: [], loans: [] });
  const [loadingDash, setLoadingDash] = useState(false);

  // Application Wizard Form
  const [appForm, setAppForm] = useState({
    productName: products[0]?.name || 'VGS Express Personal Loan',
    requestedAmount: 500000,
    tenureMonths: 36,
    fullName: customer?.fullName || '',
    phone: customer?.phone || '',
    email: customer?.email || '',
    city: customer?.city || 'Hyderabad',
    employmentType: customer?.employmentType || 'Salaried',
    monthlyIncome: customer?.monthlyIncome || 50000,
    currentAddress: '',
    officeAddress: '',
    notes: ''
  });

  const [docType, setDocType] = useState('Aadhaar Card');
  const [attachedDocs, setAttachedDocs] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [submittedLead, setSubmittedLead] = useState(null);
  const [repayMessage, setRepayMessage] = useState('');

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val || 0);

  const selectedProductObj = products.find((p) => p.name === appForm.productName) || products[0] || { interestRate: 10.5 };
  const calcMonthlyEmi = (principal, rate, months) => {
    const p = Number(principal) || 0;
    const r = (Number(rate) || 10.5) / 12 / 100;
    const n = Number(months) || 36;
    if (p <= 0 || n <= 0) return 0;
    if (r <= 0) return Math.round(p / n);
    return Math.round((p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
  };

  const fetchCustomerDashboard = async (custObj) => {
    const c = custObj || customer;
    if (!c?.id) return;
    setLoadingDash(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/customer/${c.id}/dashboard`);
      if (res.ok) {
        const json = await res.json();
        setDashboardData(json.data || { leads: [], documents: [], loans: [] });
      }
    } catch (err) {
      console.error('Customer dashboard error:', err);
    } finally {
      setLoadingDash(false);
    }
  };

  useEffect(() => {
    if (customer) {
      setAppForm((prev) => ({
        ...prev,
        fullName: customer.fullName || prev.fullName,
        phone: customer.phone || prev.phone,
        email: customer.email || prev.email,
        city: customer.city || prev.city,
        employmentType: customer.employmentType || prev.employmentType,
        monthlyIncome: customer.monthlyIncome || prev.monthlyIncome
      }));
      fetchCustomerDashboard(customer);
    }
  }, [customer?.id]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/customer/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        localStorage.setItem('vgs_customer_user', JSON.stringify(data.customer));
        setCustomer(data.customer);
      } else {
        setAuthError(data.message || 'Invalid credentials.');
      }
    } catch {
      setAuthError('Unable to connect to authentication service.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/customer/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registerForm)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        localStorage.setItem('vgs_customer_user', JSON.stringify(data.customer));
        setCustomer(data.customer);
      } else {
        setAuthError(data.message || 'Registration failed.');
      }
    } catch {
      setAuthError('Unable to connect to registration service.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('vgs_customer_user');
    setCustomer(null);
    setDashboardData({ leads: [], documents: [], loans: [] });
  };

  const handleAttachDoc = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert('File must be under 5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setAttachedDocs((prev) => [
        ...prev,
        {
          id: `doc-${Date.now()}`,
          documentType: docType,
          fileName: file.name,
          fileType: file.type || 'application/octet-stream',
          fileSize: file.size,
          fileData: reader.result
        }
      ]);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const notesCombined = [
        appForm.notes,
        appForm.currentAddress && `Current Address: ${appForm.currentAddress}`,
        appForm.officeAddress && `Office Address: ${appForm.officeAddress}`
      ].filter(Boolean).join(' | ');

      const res = await fetch(`${API_BASE_URL}/api/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: appForm.fullName,
          phone: appForm.phone,
          email: appForm.email,
          city: appForm.city,
          employmentType: appForm.employmentType,
          monthlyIncome: appForm.monthlyIncome,
          productName: appForm.productName,
          requestedAmount: appForm.requestedAmount,
          tenureMonths: appForm.tenureMonths,
          notes: notesCombined,
          leadSource: 'Customer Self-Service Portal'
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        const createdLead = data.data;
        if (attachedDocs.length > 0) {
          await Promise.all(
            attachedDocs.map((d) =>
              fetch(`${API_BASE_URL}/api/documents`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  leadId: createdLead?.id || null,
                  customerId: customer?.id || null,
                  customerName: appForm.fullName,
                  phone: appForm.phone,
                  documentType: d.documentType,
                  fileName: d.fileName,
                  fileType: d.fileType,
                  fileSize: d.fileSize,
                  fileData: d.fileData
                })
              })
            )
          );
          setAttachedDocs([]);
        }
        setSubmittedLead(createdLead);
        await fetchCustomerDashboard();
        if (onLeadSubmitted) onLeadSubmitted();
      } else {
        alert(data.message || 'Failed to submit application.');
      }
    } catch {
      alert('Unable to submit application.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePayEmi = async (loan) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/loans/${loan.id}/repay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setRepayMessage(`✅ ${data.message} Receipt: ${data.receiptNo}`);
        fetchCustomerDashboard();
        setTimeout(() => setRepayMessage(''), 5000);
      }
    } catch {
      alert('Failed to record payment.');
    }
  };

  // =========================================================================
  // STEP 1 & 2: CUSTOMER REGISTER & LOGIN SCREEN
  // =========================================================================
  if (!customer) {
    return (
      <div className="min-h-screen bg-slate-50/70 flex items-center justify-center p-4 font-sans">
        <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-7 sm:p-8 shadow-2xl shadow-[#0A5C80]/10 space-y-5">
          <div className="text-center space-y-2">
            <img src={logoImg} alt="VGS Finance" className="w-16 h-16 object-contain mx-auto drop-shadow-md" />
            <h2 className="text-2xl font-black text-[#041E2B]">
              VGS <span className="text-[#0A5C80]">Customer</span> <span className="text-[#6EA928]">Portal</span>
            </h2>
            <p className="text-xs text-slate-500">
              Register or Sign In to apply for loans, upload KYC, track approval & pay EMIs
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-100 border border-slate-200">
            <button
              type="button"
              onClick={() => { setAuthTab('login'); setAuthError(''); }}
              className={`py-2 rounded-xl text-xs font-bold cursor-pointer ${authTab === 'login' ? 'bg-[#041E2B] text-white shadow-sm' : 'text-slate-600'}`}
            >
              🔐 Login
            </button>
            <button
              type="button"
              onClick={() => { setAuthTab('register'); setAuthError(''); }}
              className={`py-2 rounded-xl text-xs font-bold cursor-pointer ${authTab === 'register' ? 'bg-[#0A5C80] text-white shadow-sm' : 'text-slate-600'}`}
            >
              📝 Register
            </button>
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold text-center">
              ⚠️ {authError}
            </div>
          )}

          {authTab === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-600 uppercase block mb-1">Email or Mobile Number *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. suresh.kumar@example.com or +91 98480 12345"
                  value={loginForm.identifier}
                  onChange={(e) => setLoginForm({ ...loginForm, identifier: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-900"
                />
              </div>
              <div>
                <label className="font-bold text-slate-600 uppercase block mb-1">Password *</label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    placeholder="Enter password"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-4 pr-10 py-2.5 text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 cursor-pointer"
                  >
                    {showPass ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#041E2B] via-[#0A5C80] to-[#6EA928] text-white font-bold cursor-pointer shadow-md"
              >
                {authLoading ? 'Signing In...' : '🔐 Login to Customer Portal'}
              </button>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 flex items-center justify-between gap-2">
                <span>Demo: <strong>suresh.kumar@example.com</strong> / <strong>customer123</strong></span>
                <button
                  type="button"
                  onClick={() => setLoginForm({ identifier: 'suresh.kumar@example.com', password: 'customer123' })}
                  className="px-2 py-1 rounded bg-white border border-slate-300 font-bold text-[#0A5C80] cursor-pointer"
                >
                  Fill
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Full Name *</label>
                  <input type="text" required value={registerForm.fullName} onChange={(e) => setRegisterForm({ ...registerForm, fullName: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2" />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Mobile *</label>
                  <input type="text" required value={registerForm.phone} onChange={(e) => setRegisterForm({ ...registerForm, phone: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2" />
                </div>
              </div>
              <div>
                <label className="font-bold text-slate-600 block mb-1">Email Address</label>
                <input type="email" value={registerForm.email} onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2" />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="font-bold text-slate-600 block mb-1">City</label>
                  <input type="text" value={registerForm.city} onChange={(e) => setRegisterForm({ ...registerForm, city: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2" />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Monthly Income (₹)</label>
                  <input type="number" value={registerForm.monthlyIncome} onChange={(e) => setRegisterForm({ ...registerForm, monthlyIncome: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2" />
                </div>
              </div>
              <div>
                <label className="font-bold text-slate-600 block mb-1">Create Password *</label>
                <input type="password" required value={registerForm.password} onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2" />
              </div>
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#0A5C80] to-[#6EA928] text-white font-bold cursor-pointer shadow-md"
              >
                {authLoading ? 'Creating Account...' : '📝 Register & Continue'}
              </button>
            </form>
          )}

          <div className="pt-2 border-t border-slate-200 text-center">
            <button type="button" onClick={onBackToWebsite} className="text-xs font-bold text-[#0A5C80] hover:underline cursor-pointer">
              ← Back to Public Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // LOGGED-IN CUSTOMER PORTAL (STEPS 3 TO 10)
  // =========================================================================
  const currentFlowIndex =
    activeTab === 'wizard' ? wizardStep - 1 : activeTab === 'track' ? 5 : 7;

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900 flex flex-col font-sans">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 py-3.5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 shadow-sm">
        <div className="flex items-center gap-3">
          <img src={logoImg} alt="VGS Finance" className="w-10 h-10 object-contain" />
          <div>
            <h1 className="text-base sm:text-lg font-black text-[#041E2B]">
              Welcome, <span className="text-[#0A5C80]">{customer.fullName}</span>
            </h1>
            <p className="text-[11px] text-slate-500">
              Customer ID: {customer.id} • 📞 {customer.phone} • KYC: <strong className="text-[#466E18]">{customer.kycStatus}</strong>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => fetchCustomerDashboard()}
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
          >
            🔄 Refresh
          </button>
          <button
            onClick={onBackToWebsite}
            className="px-3 py-1.5 rounded-xl bg-[#0A5C80] text-white text-xs font-bold cursor-pointer"
          >
            🌐 Website
          </button>
          <button
            onClick={handleLogout}
            className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold cursor-pointer"
          >
            🔒 Logout
          </button>
        </div>
      </header>

      <div className="max-w-6xl w-full mx-auto p-4 sm:p-6 space-y-6 flex-1">
        {/* Visual End-to-End Customer Flow Stepper */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
          <div className="text-[10px] font-black uppercase tracking-wider text-[#0A5C80]">
            Your Complete Loan Journey
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
            {FLOW_STEPS.map((st, idx) => {
              const isDoneOrActive = idx <= currentFlowIndex;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    if (st.id <= 5) {
                      setActiveTab('wizard');
                      setWizardStep(st.id);
                    } else if (st.id <= 7) {
                      setActiveTab('track');
                    } else {
                      setActiveTab('repayment');
                    }
                  }}
                  className={`p-2 rounded-xl border text-[10px] font-bold text-left cursor-pointer transition-all ${isDoneOrActive
                    ? 'bg-[#E8F5D4] text-[#466E18] border-[#6EA928]/40'
                    : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
                    }`}
                >
                  {st.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTab('wizard')}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${activeTab === 'wizard' ? 'bg-gradient-to-r from-[#0A5C80] to-[#6EA928] text-white shadow-md' : 'bg-white border border-slate-200 text-slate-700'}`}
          >
            📝 Apply New Loan (Steps 1-5)
          </button>
          <button
            onClick={() => setActiveTab('track')}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${activeTab === 'track' ? 'bg-gradient-to-r from-[#0A5C80] to-[#6EA928] text-white shadow-md' : 'bg-white border border-slate-200 text-slate-700'}`}
          >
            🔍 Track Status & Approvals ({dashboardData.leads.length})
          </button>
          <button
            onClick={() => setActiveTab('repayment')}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${activeTab === 'repayment' ? 'bg-gradient-to-r from-[#0A5C80] to-[#6EA928] text-white shadow-md' : 'bg-white border border-slate-200 text-slate-700'}`}
          >
            💳 Approved Loans & Repayment ({dashboardData.loans.length})
          </button>
        </div>

        {/* TAB 1: LOAN APPLICATION WIZARD */}
        {activeTab === 'wizard' && (
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-md space-y-6">
            {submittedLead ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-3xl mx-auto">✔</div>
                <h3 className="text-xl font-black text-[#041E2B]">Application Submitted Successfully!</h3>
                <p className="text-xs text-slate-600">
                  Your Lead ID is <span className="font-mono font-black text-[#0A5C80] text-sm">{submittedLead.id}</span> for <strong>{submittedLead.productName}</strong>.
                </p>
                <div className="flex justify-center gap-3 pt-2">
                  <button
                    onClick={() => { setSubmittedLead(null); setActiveTab('track'); }}
                    className="px-5 py-2.5 rounded-xl bg-[#0A5C80] text-white text-xs font-bold cursor-pointer"
                  >
                    🔍 Track Status & Approval ➔
                  </button>
                  <button
                    onClick={() => { setSubmittedLead(null); setWizardStep(1); }}
                    className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                  >
                    + Apply Another Loan
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitApplication} className="space-y-6">
                {wizardStep === 1 && (
                  <div className="space-y-4">
                    <h3 className="text-base font-black text-[#041E2B]">Step 1: Select Loan Type</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {(products.length > 0 ? products : [
                        { id: 'p1', name: 'Personal Loan', interestRate: 10.5 },
                        { id: 'p2', name: 'Home & Housing Loan', interestRate: 8.4 },
                        { id: 'p3', name: 'Business & MSME Loan', interestRate: 11.5 },
                        { id: 'p4', name: 'Gold Loan (Doorstep)', interestRate: 8.5 },
                        { id: 'p5', name: 'Car & Auto Finance', interestRate: 8.85 },
                        { id: 'p6', name: 'School & Education Funding Loan', interestRate: 9.75 }
                      ]).map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setAppForm({ ...appForm, productName: p.name })}
                          className={`p-4 rounded-2xl border text-left cursor-pointer transition-all ${appForm.productName === p.name
                            ? 'bg-[#E8F5D4]/60 border-[#6EA928] ring-2 ring-[#6EA928]/25'
                            : 'bg-slate-50 border-slate-200 hover:border-[#0A5C80]/40'
                            }`}
                        >
                          <div className="font-bold text-[#041E2B] text-sm">{p.name}</div>
                          <div className="text-xs font-black text-[#466E18] mt-1">From {p.interestRate}% p.a.</div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {wizardStep === 2 && (
                  <div className="space-y-4">
                    <h3 className="text-base font-black text-[#041E2B]">Step 2: Enter Loan Amount & Tenure</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Requested Loan Amount (₹) *</label>
                        <input
                          type="number"
                          required
                          min={25000}
                          value={appForm.requestedAmount}
                          onChange={(e) => setAppForm({ ...appForm, requestedAmount: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm font-bold"
                        />
                      </div>
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Tenure (Months) *</label>
                        <input
                          type="number"
                          required
                          min={6}
                          max={360}
                          value={appForm.tenureMonths}
                          onChange={(e) => setAppForm({ ...appForm, tenureMonths: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm font-bold"
                        />
                      </div>
                    </div>
                    <div className="p-4 rounded-2xl bg-[#041E2B] text-white flex flex-wrap justify-between items-center gap-3">
                      <div>
                        <div className="text-[10px] uppercase text-[#9BE048] font-bold">Estimated Monthly EMI ({selectedProductObj.interestRate}% p.a.)</div>
                        <div className="text-2xl font-black">{formatCurrency(calcMonthlyEmi(appForm.requestedAmount, selectedProductObj.interestRate, appForm.tenureMonths))}/mo</div>
                      </div>
                      <div className="text-xs text-white/80">Loan Type: <strong>{appForm.productName}</strong></div>
                    </div>
                  </div>
                )}

                {wizardStep === 3 && (
                  <div className="space-y-4 text-xs">
                    <h3 className="text-base font-black text-[#041E2B]">Step 3: Fill Personal Details</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Full Name *</label>
                        <input type="text" required value={appForm.fullName} onChange={(e) => setAppForm({ ...appForm, fullName: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5" />
                      </div>
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Mobile *</label>
                        <input type="text" required value={appForm.phone} onChange={(e) => setAppForm({ ...appForm, phone: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5" />
                      </div>
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Email</label>
                        <input type="email" value={appForm.email} onChange={(e) => setAppForm({ ...appForm, email: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5" />
                      </div>
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">City</label>
                        <input type="text" value={appForm.city} onChange={(e) => setAppForm({ ...appForm, city: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5" />
                      </div>
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Employment Type</label>
                        <select value={appForm.employmentType} onChange={(e) => setAppForm({ ...appForm, employmentType: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5">
                          <option value="Salaried">Salaried</option>
                          <option value="Business Owner">Business Owner</option>
                          <option value="Self-Employed">Self-Employed</option>
                        </select>
                      </div>
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Monthly Income (₹)</label>
                        <input type="number" value={appForm.monthlyIncome} onChange={(e) => setAppForm({ ...appForm, monthlyIncome: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5" />
                      </div>
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Current Address</label>
                        <input type="text" value={appForm.currentAddress} onChange={(e) => setAppForm({ ...appForm, currentAddress: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5" />
                      </div>
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Office Address</label>
                        <input type="text" value={appForm.officeAddress} onChange={(e) => setAppForm({ ...appForm, officeAddress: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5" />
                      </div>
                    </div>
                  </div>
                )}

                {wizardStep === 4 && (
                  <div className="space-y-4 text-xs">
                    <h3 className="text-base font-black text-[#041E2B]">Step 4: Upload KYC & Income Documents</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <select value={docType} onChange={(e) => setDocType(e.target.value)} className="bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 font-semibold">
                        <option value="Aadhaar Card">Aadhaar Card</option>
                        <option value="PAN Card">PAN Card</option>
                        <option value="6 Months Bank Statement">6 Months Bank Statement</option>
                        <option value="3 Months Pay Slips">3 Months Pay Slips</option>
                        <option value="Address Proof">Address Proof</option>
                      </select>
                      <label className="px-4 py-2.5 rounded-xl bg-[#0A5C80]/10 hover:bg-[#0A5C80]/20 border border-dashed border-[#0A5C80] text-[#0A5C80] font-bold text-center cursor-pointer">
                        + Choose PDF / Image File
                        <input type="file" accept=".pdf,image/*" onChange={handleAttachDoc} className="hidden" />
                      </label>
                    </div>
                    {attachedDocs.length > 0 && (
                      <div className="space-y-2">
                        {attachedDocs.map((d) => (
                          <div key={d.id} className="flex justify-between items-center p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                            <span>📄 <strong>{d.documentType}:</strong> {d.fileName}</span>
                            <button type="button" onClick={() => setAttachedDocs((p) => p.filter((x) => x.id !== d.id))} className="text-rose-600 font-bold cursor-pointer">Remove</button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {wizardStep === 5 && (
                  <div className="space-y-4 text-xs">
                    <h3 className="text-base font-black text-[#041E2B]">Step 5: Review & Submit Application</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                      <div><span className="text-slate-400 block">Loan Type</span><strong>{appForm.productName}</strong></div>
                      <div><span className="text-slate-400 block">Amount</span><strong>{formatCurrency(appForm.requestedAmount)}</strong></div>
                      <div><span className="text-slate-400 block">Tenure</span><strong>{appForm.tenureMonths} Months</strong></div>
                      <div><span className="text-slate-400 block">Applicant</span><strong>{appForm.fullName}</strong></div>
                      <div><span className="text-slate-400 block">Phone</span><strong>{appForm.phone}</strong></div>
                      <div><span className="text-slate-400 block">Documents Attached</span><strong>{attachedDocs.length} File(s)</strong></div>
                    </div>
                  </div>
                )}

                <div className="flex justify-between items-center pt-4 border-t border-slate-200">
                  <button
                    type="button"
                    disabled={wizardStep === 1}
                    onClick={() => setWizardStep((s) => Math.max(1, s - 1))}
                    className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold disabled:opacity-40 cursor-pointer"
                  >
                    ← Previous
                  </button>
                  {wizardStep < 5 ? (
                    <button
                      type="button"
                      onClick={() => setWizardStep((s) => Math.min(5, s + 1))}
                      className="px-5 py-2.5 rounded-xl bg-[#0A5C80] text-white text-xs font-bold cursor-pointer"
                    >
                      Next Step ➔
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#0A5C80] to-[#6EA928] text-white text-xs font-bold cursor-pointer shadow-md"
                    >
                      {submitting ? 'Submitting...' : '✔ Submit Loan Application'}
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>
        )}

        {/* TAB 2: TRACK STATUS & LOAN APPROVAL (STEPS 6 & 7) */}
        {activeTab === 'track' && (
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-md space-y-4">
            <h3 className="text-base font-black text-[#041E2B]">🔍 Application Status & Bank Approval</h3>
            {loadingDash ? (
              <p className="text-xs text-slate-500">Loading applications...</p>
            ) : dashboardData.leads.length === 0 ? (
              <p className="text-xs text-slate-500">No applications found yet. Submit a loan application first.</p>
            ) : (
              <div className="space-y-3">
                {dashboardData.leads.map((l) => (
                  <div key={l.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row justify-between gap-3 text-xs">
                    <div className="space-y-1">
                      <div className="font-mono font-black text-[#0A5C80]">{l.id} • {l.productName}</div>
                      <div className="font-bold text-slate-900">Requested: {formatCurrency(l.requestedAmount)} ({l.tenureMonths}M)</div>
                      <div className="text-slate-500">Bank: <strong>{l.assignedBank || 'Awaiting Bank Routing'}</strong> {l.bankProcessStage ? `• ${l.bankProcessStage}` : ''}</div>
                    </div>
                    <div className="flex flex-col sm:items-end justify-center gap-1">
                      <span className="px-3 py-1 rounded-full bg-[#E8F5D4] text-[#466E18] border border-[#6EA928]/40 font-black">
                        Status: {l.status}
                      </span>
                      {l.sanctionedAmount > 0 && (
                        <span className="text-emerald-700 font-bold">
                          ✔ Approved: {formatCurrency(l.sanctionedAmount)} @ {l.sanctionedRate || 10.5}% p.a.
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: REPAYMENT (STEP 8) */}
        {activeTab === 'repayment' && (
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-md space-y-4">
            <h3 className="text-base font-black text-[#041E2B]">💳 Approved Loans & EMI Repayment</h3>
            {repayMessage && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                {repayMessage}
              </div>
            )}
            {dashboardData.loans.length === 0 ? (
              <p className="text-xs text-slate-500">No active disbursed loans yet. Once your loan is approved and disbursed, your EMI repayment schedule appears here.</p>
            ) : (
              <div className="space-y-3">
                {dashboardData.loans.map((ln) => {
                  const paid = ln.emisPaid || 0;
                  const total = ln.tenureMonths || 36;
                  const emiAmt = ln.monthlyEmi || calcMonthlyEmi(ln.amount, ln.interestRate, total);
                  return (
                    <div key={ln.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs">
                      <div className="space-y-1">
                        <div className="font-mono font-black text-[#0A5C80]">{ln.id} • {ln.loanType}</div>
                        <div className="font-bold text-slate-900">
                          Loan: {formatCurrency(ln.amount)} • Monthly EMI: <span className="text-[#466E18]">{formatCurrency(emiAmt)}</span>
                        </div>
                        <div className="text-slate-500">
                          EMIs Paid: <strong>{paid} / {total}</strong> {ln.lastPaymentDate ? `• Last Paid: ${ln.lastPaymentDate}` : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={ln.status === 'CLOSED'}
                        onClick={() => handlePayEmi(ln)}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0A5C80] to-[#6EA928] text-white font-bold cursor-pointer disabled:opacity-50"
                      >
                        {ln.status === 'CLOSED' ? '✔ Loan Fully Repaid' : `💳 Pay EMI (${formatCurrency(emiAmt)})`}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
