import { useState, useEffect } from 'react';
import { API_BASE_URL } from '../config/api';
import logoImg from '../assets/Logo.jpeg';
import EmployeeDashboard from './EmployeeDashboard';

export default function AdminDashboard({ onSwitchToWebsite, defaultLoginMode }) {
  // Admin Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('vgs_admin_auth') === 'true';
  });
  const [currentAdmin, setCurrentAdmin] = useState(() => {
    try {
      const saved = localStorage.getItem('vgs_admin_user');
      return saved ? JSON.parse(saved) : { role: 'SUPER_ADMIN', fullName: 'VGS Administrator' };
    } catch {
      return { role: 'SUPER_ADMIN', fullName: 'VGS Administrator' };
    }
  });
  const [loginMode, setLoginMode] = useState(() => {
    if (defaultLoginMode) return defaultLoginMode;
    return sessionStorage.getItem('vgs_login_mode') === 'employee' ? 'employee' : 'admin';
  });
  const [authForm, setAuthForm] = useState(() => {
    const mode = defaultLoginMode || sessionStorage.getItem('vgs_login_mode');
    return mode === 'employee'
      ? { email: 'rajesh.sharma@vgsfinance.com', password: 'officer123' }
      : { email: 'admin@vgsfinance.in', password: '' };
  });
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [activeAdminTab, setActiveAdminTab] = useState('dashboard'); // 'dashboard' | 'leads' | 'overview' | 'products' | 'partners' | 'customers' | 'documents' | 'admins' | 'cms' | 'cloud'
  const [leads, setLeads] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [partners, setPartners] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [customerDocs, setCustomerDocs] = useState([]);
  const [previewDoc, setPreviewDoc] = useState(null);
  const [adminUsers, setAdminUsers] = useState([]);
  const [webContent, setWebContent] = useState({});
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncingDb, setSyncingDb] = useState(false);

  // Auto-Sync Database Tables on Hostinger Server
  const handleAutoSyncDatabase = async () => {
    setSyncingDb(true);
    try {
      const res = await fetch('/init-db.php');
      const data = await res.json();
      if (data.success) {
        alert(`🎉 Database Auto-Sync Successful!\n\nAll ${data.totalTables || 10} tables have been automatically created and seeded in MySQL database ${data.database}!\n\nCreated Tables:\n• ${data.tablesCreated ? data.tablesCreated.join('\n• ') : 'All tables ready'}`);
        fetchAdminData();
      } else {
        alert(`Database Auto-Sync Notice:\n${data.error || 'Server response received'}`);
      }
    } catch (err) {
      alert('Auto-sync call sent to server. Please refresh phpMyAdmin to verify tables.');
    } finally {
      setSyncingDb(false);
    }
  };

  // Admin Users & Staff state
  const [showAddAdmin, setShowAddAdmin] = useState(false);
  const [newAdminForm, setNewAdminForm] = useState({
    username: '',
    password: '',
    fullName: '',
    email: '',
    phone: '',
    role: 'LOAN_OFFICER'
  });

  // Cloud & External Services Interactive Testing State
  const [otpTestPhone, setOtpTestPhone] = useState('+91 99887 76655');
  const [otpSentData, setOtpSentData] = useState(null);
  const [otpVerifyCode, setOtpVerifyCode] = useState('');
  const [otpVerifyResult, setOtpVerifyResult] = useState(null);

  const [waTestPhone, setWaTestPhone] = useState('+91 98480 12345');
  const [waTestResult, setWaTestResult] = useState(null);

  const [emailTestAddress, setEmailTestAddress] = useState('customer@example.com');
  const [emailTestType, setEmailTestType] = useState('ENQUIRY_ACKNOWLEDGEMENT');
  const [emailTestResult, setEmailTestResult] = useState(null);

  const [cibilTestPan, setCibilTestPan] = useState('ABCDE1234F');
  const [cibilTestResult, setCibilTestResult] = useState(null);

  const [panTestNumber, setPanTestNumber] = useState('ABCDE1234F');
  const [panTestResult, setPanTestResult] = useState(null);

  const [bankTestAcc, setBankTestAcc] = useState('123456789012');
  const [bankTestIfsc, setBankTestIfsc] = useState('HDFC0001234');
  const [bankTestResult, setBankTestResult] = useState(null);

  const [cmsSaveStatus, setCmsSaveStatus] = useState('');

  // Filters (Phase 4 Stages)
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected Lead for Follow-up & Contact Modal (Phase 4 maintenance)
  const [selectedLead, setSelectedLead] = useState(null);
  const [followUpNotes, setFollowUpNotes] = useState('');
  const [followUpNextDate, setFollowUpNextDate] = useState('');
  const [followUpNewStatus, setFollowUpNewStatus] = useState('FOLLOW_UP');

  // Phase 6 – Financial Institution / Partner Bank Routing Modal & State
  const [showBankRoutingModal, setShowBankRoutingModal] = useState(false);
  const [bankRoutingLead, setBankRoutingLead] = useState(null);
  const [bankFilter, setBankFilter] = useState('ALL');
  const [bankRoutingForm, setBankRoutingForm] = useState({
    partnerBankId: 'partner-hdfc',
    assignedBank: 'HDFC Bank',
    bankApplicationNo: '',
    bankProcessStage: 'SUBMITTED_TO_BANK',
    sanctionedAmount: '',
    sanctionedRate: '',
    bankRemarks: '',
    updateStatus: 'PROCESSING'
  });

  // Modals / Inline Page Views for Products, Categories, Partners
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [productViewMode, setProductViewMode] = useState('list'); // 'list' | 'create' | 'edit' | 'view'
  const [viewingProduct, setViewingProduct] = useState(null);
  const [editingProductId, setEditingProductId] = useState(null);
  const [newProductForm, setNewProductForm] = useState({
    name: '',
    categoryId: 'cat-personal',
    interestRate: 11.5,
    minAmount: 50000,
    maxAmount: 1500000,
    minTenure: 12,
    maxTenure: 60,
    tagline: '',
    processingFee: '1.5% + GST',
    documentsRequired: 'Aadhaar Card & PAN Card, Income Proof, 6 Months Bank Statement',
    features: 'Quick Verification, Instant Approval'
  });

  const [showAddCategory, setShowAddCategory] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [newCategoryForm, setNewCategoryForm] = useState({ name: '', icon: '📄', description: '' });

  const [showAddPartner, setShowAddPartner] = useState(false);
  const [editingPartnerId, setEditingPartnerId] = useState(null);
  const [newPartnerForm, setNewPartnerForm] = useState({
    name: '',
    code: '',
    type: 'Private Bank',
    logoText: '',
    maxLtv: '85%',
    approvalRate: '95%'
  });

  // Full CRUD modals for Leads, Customers, Staff
  const [showLeadCrudModal, setShowLeadCrudModal] = useState(false);
  const [editingLeadId, setEditingLeadId] = useState(null);
  const [leadCrudForm, setLeadCrudForm] = useState({
    customerName: '', phone: '', email: '', city: 'Hyderabad',
    productName: 'Personal Loan', requestedAmount: 500000,
    employmentType: 'Salaried', monthlyIncome: 50000, tenureMonths: 36,
    status: 'NEW_ENQUIRY', notes: ''
  });

  const [showCustomerCrudModal, setShowCustomerCrudModal] = useState(false);
  const [editingCustomerId, setEditingCustomerId] = useState(null);
  const [customerCrudForm, setCustomerCrudForm] = useState({
    fullName: '', phone: '', email: '', city: 'Hyderabad',
    employmentType: 'Salaried', monthlyIncome: 50000, cibilScore: 750, kycStatus: 'PENDING'
  });

  const [editingAdminId, setEditingAdminId] = useState(null);
  const [loansList, setLoansList] = useState([]);
  const [subLoansList, setSubLoansList] = useState([]);
  const [viewingSubLoan, setViewingSubLoan] = useState(null);
  const [rateDrafts, setRateDrafts] = useState({});

  const isSuperAdmin = !currentAdmin?.role || currentAdmin.role === 'SUPER_ADMIN';

  const fetchAdminData = async (adminOverride) => {
    setLoading(true);
    const activeUser = adminOverride || currentAdmin;
    const roleParam = activeUser?.role || 'SUPER_ADMIN';
    const userIdParam = activeUser?.id || '';
    try {
      const [leadsRes, prodsRes, catsRes, partnersRes, reportsRes, custRes, adminsRes, contentRes, docsRes, loansRes, subLoansRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/leads`),
        fetch(`${API_BASE_URL}/api/products`),
        fetch(`${API_BASE_URL}/api/categories`),
        fetch(`${API_BASE_URL}/api/partners`),
        fetch(`${API_BASE_URL}/api/reports/summary`),
        fetch(`${API_BASE_URL}/api/customers`),
        fetch(`${API_BASE_URL}/api/admin/users`),
        fetch(`${API_BASE_URL}/api/content`),
        fetch(`${API_BASE_URL}/api/documents?role=${encodeURIComponent(roleParam)}&userId=${encodeURIComponent(userIdParam)}`),
        fetch(`${API_BASE_URL}/api/loans`),
        fetch(`${API_BASE_URL}/api/sub-loans`)
      ]);

      if (leadsRes.ok) setLeads((await leadsRes.json()).data);
      if (prodsRes.ok) setProducts((await prodsRes.json()).data);
      if (catsRes.ok) setCategories((await catsRes.json()).data);
      if (partnersRes.ok) setPartners((await partnersRes.json()).data);
      if (reportsRes.ok) setReports((await reportsRes.json()).data);
      if (custRes.ok) setCustomers((await custRes.json()).data);
      if (adminsRes.ok) setAdminUsers((await adminsRes.json()).data);
      if (contentRes.ok) setWebContent((await contentRes.json()).data);
      if (docsRes.ok) setCustomerDocs((await docsRes.json()).data || []);
      if (loansRes.ok) setLoansList((await loansRes.json()).data || []);
      if (subLoansRes.ok) setSubLoansList((await subLoansRes.json()).data || []);
    } catch (err) {
      console.error('Admin data fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleDocEmployeeVisibility = async (doc) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/documents/${doc.id}/visibility`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeVisible: !doc.employeeVisible,
          reviewedByAdmin: currentAdmin?.name || currentAdmin?.email || 'Super Admin'
        })
      });
      if (res.ok) {
        fetchAdminData();
      }
    } catch (err) {
      console.error('Document visibility update error:', err);
    }
  };

  const handleToggleEmployeeDocPermission = async (staffUser) => {
    let existingPerms = ['LEADS_VIEW', 'LEADS_UPDATE'];
    if (Array.isArray(staffUser.permissions)) {
      existingPerms = staffUser.permissions;
    } else if (typeof staffUser.permissions === 'string') {
      try {
        const parsed = JSON.parse(staffUser.permissions);
        if (Array.isArray(parsed)) existingPerms = parsed;
      } catch { }
    }
    const hasDocAccess = existingPerms.includes('VIEW_DOCUMENTS') || existingPerms.includes('ALL');
    const updatedPerms = hasDocAccess
      ? existingPerms.filter((p) => p !== 'VIEW_DOCUMENTS' && p !== 'ALL')
      : [...existingPerms, 'VIEW_DOCUMENTS'];

    // Optimistic UI update
    setAdminUsers((prev) =>
      prev.map((item) => (item.id === staffUser.id ? { ...item, permissions: updatedPerms } : item))
    );

    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/users/${staffUser.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ permissions: updatedPerms })
      });
      if (res.ok) {
        fetchAdminData();
      }
    } catch (err) {
      console.error('Employee permission update error:', err);
      fetchAdminData();
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: authForm.email,
          username: authForm.email,
          password: authForm.password
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        localStorage.setItem('vgs_admin_auth', 'true');
        localStorage.setItem('vgs_admin_token', data.token);
        if (data.admin) {
          localStorage.setItem('vgs_admin_user', JSON.stringify(data.admin));
          setCurrentAdmin(data.admin);
        }
        setActiveAdminTab('dashboard');
        setIsAuthenticated(true);
        fetchAdminData(data.admin);
      } else {
        setAuthError(data.message || 'Authentication failed. Please check credentials.');
      }
    } catch (err) {
      setAuthError('Unable to connect to authentication service.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('vgs_admin_auth');
    localStorage.removeItem('vgs_admin_token');
    setIsAuthenticated(false);
    onSwitchToWebsite();
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  // Phase 4: Maintain Customer Enquiry Status
  const handleUpdateStatus = async (leadId, newStatus) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/leads/${leadId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) fetchAdminData();
    } catch (err) {
      console.error('Status update failed', err);
    }
  };

  // Phase 4: Maintain Follow-up Information
  const handleAddFollowUp = async (e) => {
    e.preventDefault();
    if (!selectedLead || !followUpNotes) return;

    try {
      const res = await fetch(`${API_BASE_URL}/api/leads/${selectedLead.id}/follow-up`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notes: followUpNotes,
          nextDate: followUpNextDate,
          updateStatus: followUpNewStatus || undefined
        })
      });

      if (res.ok) {
        setFollowUpNotes('');
        setFollowUpNextDate('');
        setSelectedLead(null);
        fetchAdminData();
      }
    } catch (err) {
      console.error('Follow-up error:', err);
    }
  };

  // Product, Category, Partner Management
  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE_URL}/api/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProductForm)
      });
      if (res.ok) {
        setShowAddProduct(false);
        fetchAdminData();
      }
    } catch (err) {
      console.error('Create product error:', err);
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE_URL}/api/categories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCategoryForm)
      });
      if (res.ok) {
        setShowAddCategory(false);
        fetchAdminData();
      }
    } catch (err) {
      console.error('Create category error:', err);
    }
  };

  const handleCreatePartner = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE_URL}/api/partners`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPartnerForm)
      });
      if (res.ok) {
        setShowAddPartner(false);
        fetchAdminData();
      }
    } catch (err) {
      console.error('Create partner error:', err);
    }
  };

  const handleDeletePartner = async (id) => {
    if (!confirm('Are you sure you want to remove this partner institution?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/partners/${id}`, { method: 'DELETE' });
      if (res.ok) fetchAdminData();
    } catch (err) {
      console.error('Delete partner error:', err);
    }
  };

  // Full CRUD Handlers for Products, Categories, Partners, Leads, Customers, Documents & Staff
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      const url = editingProductId
        ? `${API_BASE_URL}/api/products/${editingProductId}`
        : `${API_BASE_URL}/api/products`;
      const method = editingProductId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProductForm)
      });
      if (res.ok) {
        setShowAddProduct(false);
        setProductViewMode('list');
        setViewingProduct(null);
        setEditingProductId(null);
        fetchAdminData();
      }
    } catch (err) {
      console.error('Save product error:', err);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!confirm('Delete this loan product?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/products/${id}`, { method: 'DELETE' });
      if (res.ok) fetchAdminData();
    } catch (err) {
      console.error('Delete product error:', err);
    }
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    try {
      const url = editingCategoryId
        ? `${API_BASE_URL}/api/categories/${editingCategoryId}`
        : `${API_BASE_URL}/api/categories`;
      const method = editingCategoryId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCategoryForm)
      });
      if (res.ok) {
        setShowAddCategory(false);
        setEditingCategoryId(null);
        fetchAdminData();
      }
    } catch (err) {
      console.error('Save category error:', err);
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!confirm('Delete this loan category?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/categories/${id}`, { method: 'DELETE' });
      if (res.ok) fetchAdminData();
    } catch (err) {
      console.error('Delete category error:', err);
    }
  };

  const handleSavePartner = async (e) => {
    e.preventDefault();
    try {
      const url = editingPartnerId
        ? `${API_BASE_URL}/api/partners/${editingPartnerId}`
        : `${API_BASE_URL}/api/partners`;
      const method = editingPartnerId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPartnerForm)
      });
      if (res.ok) {
        setShowAddPartner(false);
        setEditingPartnerId(null);
        fetchAdminData();
      }
    } catch (err) {
      console.error('Save partner error:', err);
    }
  };

  const handleSaveLeadCrud = async (e) => {
    e.preventDefault();
    try {
      const url = editingLeadId
        ? `${API_BASE_URL}/api/leads/${editingLeadId}`
        : `${API_BASE_URL}/api/leads`;
      const method = editingLeadId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(leadCrudForm)
      });
      if (res.ok) {
        setShowLeadCrudModal(false);
        setEditingLeadId(null);
        fetchAdminData();
      } else {
        const err = await res.json();
        alert(err.message || 'Failed to save lead');
      }
    } catch (err) {
      console.error('Save lead error:', err);
    }
  };

  const handleDeleteLead = async (id) => {
    if (!confirm('Are you sure you want to delete this loan request?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/leads/${id}`, { method: 'DELETE' });
      if (res.ok) fetchAdminData();
    } catch (err) {
      console.error('Delete lead error:', err);
    }
  };

  const handleSaveCustomerCrud = async (e) => {
    e.preventDefault();
    try {
      const url = editingCustomerId
        ? `${API_BASE_URL}/api/customers/${editingCustomerId}`
        : `${API_BASE_URL}/api/customers`;
      const method = editingCustomerId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(customerCrudForm)
      });
      if (res.ok) {
        setShowCustomerCrudModal(false);
        setEditingCustomerId(null);
        fetchAdminData();
      } else {
        const err = await res.json();
        alert(err.message || 'Failed to save customer');
      }
    } catch (err) {
      console.error('Save customer error:', err);
    }
  };

  const handleDeleteCustomer = async (id) => {
    if (!confirm('Delete this customer profile?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/customers/${id}`, { method: 'DELETE' });
      if (res.ok) fetchAdminData();
    } catch (err) {
      console.error('Delete customer error:', err);
    }
  };

  const handleDeleteDocument = async (id) => {
    if (!confirm('Delete this uploaded document?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/documents/${id}`, { method: 'DELETE' });
      if (res.ok) fetchAdminData();
    } catch (err) {
      console.error('Delete document error:', err);
    }
  };

  const handleDeleteAdminUser = async (id) => {
    if (!confirm('Delete this staff user?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/users/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchAdminData();
      } else {
        const err = await res.json();
        alert(err.message || 'Failed to delete staff user');
      }
    } catch (err) {
      console.error('Delete admin user error:', err);
    }
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    try {
      const url = editingAdminId
        ? `${API_BASE_URL}/api/admin/users/${editingAdminId}`
        : `${API_BASE_URL}/api/admin/users`;
      const method = editingAdminId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAdminForm)
      });
      if (res.ok) {
        setShowAddAdmin(false);
        setEditingAdminId(null);
        setNewAdminForm({ username: '', password: '', fullName: '', email: '', phone: '', role: 'LOAN_OFFICER' });
        fetchAdminData();
      } else {
        const err = await res.json();
        alert(err.message || 'Failed to save staff user');
      }
    } catch (err) {
      console.error('Save admin user error:', err);
    }
  };

  const handleToggleAdminStatus = async (id, currentStatus) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/users/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !currentStatus })
      });
      if (res.ok) fetchAdminData();
    } catch (err) {
      console.error('Update admin user error:', err);
    }
  };

  const handleSaveWebContent = async (key, updatedContent) => {
    try {
      setCmsSaveStatus('Saving changes...');
      const res = await fetch(`${API_BASE_URL}/api/content/${key}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: updatedContent })
      });
      if (res.ok) {
        setCmsSaveStatus('Saved successfully!');
        setTimeout(() => setCmsSaveStatus(''), 2500);
        fetchAdminData();
      }
    } catch (err) {
      setCmsSaveStatus('Failed to save content.');
    }
  };

  const handleTestOtpSend = async () => {
    try {
      setOtpVerifyResult(null);
      const res = await fetch(`${API_BASE_URL}/api/otp/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: otpTestPhone, purpose: 'ADMIN_DESK_TEST' })
      });
      const data = await res.json();
      setOtpSentData(data);
      if (data.demoOtp) setOtpVerifyCode(data.demoOtp);
    } catch (err) {
      console.error('OTP Send error:', err);
    }
  };

  const handleTestOtpVerify = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/otp/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: otpTestPhone, otp: otpVerifyCode })
      });
      const data = await res.json();
      setOtpVerifyResult(data);
    } catch (err) {
      console.error('OTP Verify error:', err);
    }
  };

  const handleTestWhatsApp = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/notifications/whatsapp-business`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: waTestPhone,
          templateName: 'vgs_lead_acknowledgement',
          variables: { customerName: 'Test Borrower', leadId: 'LD-TEST-99', productName: 'VGS Express Personal Loan' }
        })
      });
      const data = await res.json();
      setWaTestResult(data);
    } catch (err) {
      console.error('WhatsApp Test error:', err);
    }
  };

  const handleTestEmail = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/notifications/email-dispatch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: emailTestAddress,
          subject: 'VGS Finance: Loan Verification Notification',
          type: emailTestType,
          payload: { customerName: 'Test Borrower', leadId: 'LD-TEST-99', requestedAmount: 500000, productName: 'Express Personal Loan' }
        })
      });
      const data = await res.json();
      setEmailTestResult(data);
    } catch (err) {
      console.error('Email Test error:', err);
    }
  };

  const handleTestCibil = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/financial/check-cibil`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pan: cibilTestPan, phone: '+91 99887 76655', fullName: 'Raghavendra Rao' })
      });
      const data = await res.json();
      setCibilTestResult(data);
    } catch (err) {
      console.error('CIBIL Test error:', err);
    }
  };

  const handleTestPan = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/financial/verify-pan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ panNumber: panTestNumber, expectedName: 'Raghavendra Rao' })
      });
      const data = await res.json();
      setPanTestResult(data);
    } catch (err) {
      console.error('PAN Test error:', err);
    }
  };

  const handleTestBank = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/financial/verify-bank`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accountNumber: bankTestAcc, ifscCode: bankTestIfsc, accountHolderName: 'Raghavendra Rao' })
      });
      const data = await res.json();
      setBankTestResult(data);
    } catch (err) {
      console.error('Bank Verify Test error:', err);
    }
  };

  // Phase 6 – Open Financial Institution Routing Modal
  const handleOpenBankRoutingModal = (lead) => {
    setBankRoutingLead(lead);
    const matchedPartner = partners.find(p => p.id === lead.partnerBankId) || partners.find(p => p.name === lead.assignedBank) || partners[0] || { id: 'partner-hdfc', name: 'HDFC Bank', code: 'HDFC' };
    const bankCode = matchedPartner.code || 'BNK';
    const autoRef = `${bankCode}-${lead.id.replace('LD-', '')}-${Date.now().toString().slice(-4)}`;

    setBankRoutingForm({
      partnerBankId: lead.partnerBankId || matchedPartner.id,
      assignedBank: lead.assignedBank && lead.assignedBank !== 'Not Assigned Yet' ? lead.assignedBank : matchedPartner.name,
      bankApplicationNo: lead.bankApplicationNo || autoRef,
      bankProcessStage: lead.bankProcessStage && lead.bankProcessStage !== 'NOT_ROUTED' ? lead.bankProcessStage : 'SUBMITTED_TO_BANK',
      sanctionedAmount: lead.sanctionedAmount || lead.requestedAmount || '',
      sanctionedRate: lead.sanctionedRate || 10.5,
      bankRemarks: lead.bankRemarks || '',
      updateStatus: lead.status === 'COMPLETED_CLOSED' ? 'COMPLETED_CLOSED' : 'PROCESSING'
    });
    setShowBankRoutingModal(true);
  };

  // Phase 6 – Save Financial Institution Routing
  const handleSaveBankRouting = async (e) => {
    e.preventDefault();
    if (!bankRoutingLead) return;

    try {
      const res = await fetch(`${API_BASE_URL}/api/leads/${bankRoutingLead.id}/assign-bank`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bankRoutingForm)
      });

      if (res.ok) {
        setShowBankRoutingModal(false);
        setBankRoutingLead(null);
        fetchAdminData();
      }
    } catch (err) {
      console.error('Failed to assign financial institution:', err);
    }
  };

  // Filtered Leads (Phase 4 Stages & Phase 6 Institution Routing)
  const filteredLeads = leads.filter(l => {
    const isStageMatch = statusFilter === 'ALL' || l.status === statusFilter ||
      (statusFilter === 'NEW_ENQUIRY' && ['NEW_ENQUIRY', 'NEW'].includes(l.status)) ||
      (statusFilter === 'PROCESSING' && ['PROCESSING', 'DOCUMENT_COLLECTION', 'DOCUMENT_PROCESSING'].includes(l.status)) ||
      (statusFilter === 'COMPLETED_CLOSED' && ['COMPLETED_CLOSED', 'CONVERTED_DISBURSED'].includes(l.status));

    const isBankMatch = bankFilter === 'ALL' ||
      (bankFilter === 'UNASSIGNED' && (!l.assignedBank || l.assignedBank === 'Not Assigned Yet')) ||
      (l.assignedBank === bankFilter);

    const matchesSearch = searchQuery === '' ||
      l.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.phone.includes(searchQuery) ||
      l.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (l.assignedBank && l.assignedBank.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (l.bankApplicationNo && l.bankApplicationNo.toLowerCase().includes(searchQuery.toLowerCase()));

    return isStageMatch && isBankMatch && matchesSearch;
  });

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val || 0);
  };

  // Phase 4 Workflow Stage Counts
  const phase4Stages = [
    { key: 'NEW_ENQUIRY', label: '1. New Enquiry', icon: '📥', color: 'from-sky-500 to-indigo-600' },
    { key: 'CONTACTED', label: '2. Contacted', icon: '📞', color: 'from-amber-500 to-orange-600' },
    { key: 'FOLLOW_UP', label: '3. Follow-up', icon: '🗓️', color: 'from-purple-500 to-pink-600' },
    { key: 'PROCESSING', label: '4. Processing', icon: '⚙️', color: 'from-indigo-500 to-blue-600' },
    { key: 'COMPLETED_CLOSED', label: '5. Completed / Closed', icon: '✅', color: 'from-emerald-500 to-teal-600' }
  ];

  const getStageBadgeStyle = (status) => {
    if (['NEW_ENQUIRY', 'NEW'].includes(status)) return 'bg-sky-50 text-sky-700 border-sky-200';
    if (status === 'CONTACTED') return 'bg-amber-50 text-amber-700 border-amber-200';
    if (status === 'FOLLOW_UP') return 'bg-purple-50 text-purple-700 border-purple-200';
    if (['PROCESSING', 'DOCUMENT_COLLECTION'].includes(status)) return 'bg-blue-50 text-blue-700 border-blue-200';
    if (['COMPLETED_CLOSED', 'CONVERTED_DISBURSED'].includes(status)) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    return 'bg-rose-50 text-rose-700 border-rose-200';
  };

  const formatStageLabel = (status) => {
    if (['NEW_ENQUIRY', 'NEW'].includes(status)) return 'New Enquiry';
    if (status === 'CONTACTED') return 'Contacted';
    if (status === 'FOLLOW_UP') return 'Follow-up';
    if (['PROCESSING', 'DOCUMENT_COLLECTION'].includes(status)) return 'Processing';
    if (['COMPLETED_CLOSED', 'CONVERTED_DISBURSED'].includes(status)) return 'Completed / Closed';
    if (status === 'REJECTED') return 'Closed - Rejected';
    return status;
  };

  // Sub-Loan catalog mapping for Main Loan -> Sub-Loan Variants
  const SUB_LOAN_MAP = {
    'Personal Loan': ['Instant Cash Personal Loan', 'Wedding & Family Celebration Loan', 'Holiday & Vacation Travel Loan', 'Debt Consolidation & Credit Card Balance Loan'],
    'Home & Housing Loan': ['New Home Purchase Loan', 'Home Construction Loan', 'Home Extension & Renovation Loan', 'Home Loan Balance Transfer & Top-up'],
    'Business & MSME Loan': ['Unsecured Business Expansion Loan', 'Working Capital & Overdraft Facility', 'MSME CGTMSE Collateral-Free Loan', 'Machinery & Equipment Finance'],
    'Car & Auto Finance': ['New Car Loan (Up to 100% On-Road)', 'Pre-Owned / Used Car Loan', 'Car Top-up & Refinance', 'Commercial Vehicle & Fleet Loan'],
    'Gold Loan (Doorstep)': ['Instant Doorstep Gold Loan', 'Overdraft Against Gold', 'Bullet Repayment Gold Scheme', 'Agriculture Gold Loan'],
    'Loan Against Property': ['Residential Property LAP', 'Commercial Property LAP', 'Lease Rental Discounting (LRD)', 'Industrial Property Mortgage'],
    'Medical & Doctor Loan': ['Emergency Medical Treatment Loan', 'Health Insurance & Hospitalization Loan', 'Doctor & Clinic Practice Loan', 'Medical Equipment & Diagnostic Loan'],
    'Doctor & Medical Loan Solutions': ['Emergency Medical Treatment Loan', 'Health Insurance & Hospitalization Loan', 'Doctor & Clinic Practice Loan', 'Medical Equipment & Diagnostic Loan'],
    'School & Education Funding Loan': ['School Infrastructure & Expansion Loan', 'Higher Education & Study Abroad Loan', 'Coaching & EdTech Institute Finance', 'Student Tuition & Fee Funding'],
    'Insurance & Wealth Protection': ['Term Life & Family Protection Plan', 'Comprehensive Health & Critical Illness Cover', 'Motor & Commercial Vehicle Insurance', 'Loan Shield & Credit Protection']
  };

  const CATEGORY_SUB_LOAN_MAP = {
    'cat-personal': ['Instant Cash Personal Loan', 'Wedding & Family Celebration Loan', 'Holiday & Vacation Travel Loan', 'Debt Consolidation & Credit Card Balance Loan'],
    'cat-home': ['New Home Purchase Loan', 'Home Construction Loan', 'Home Extension & Renovation Loan', 'Home Loan Balance Transfer & Top-up'],
    'cat-business': ['Unsecured Business Expansion Loan', 'Working Capital & Overdraft Facility', 'MSME CGTMSE Collateral-Free Loan', 'Machinery & Equipment Finance'],
    'cat-car': ['New Car Loan (Up to 100% On-Road)', 'Pre-Owned / Used Car Loan', 'Car Top-up & Refinance', 'Electric Vehicle (EV) Loan'],
    'cat-vehicle': ['Two-Wheeler & Superbike Loan', 'New Car Auto Finance', 'Pre-Owned Vehicle Refinance'],
    'cat-gold': ['Instant Doorstep Gold Loan', 'Overdraft Against Gold', 'Bullet Repayment Gold Scheme', 'Agriculture Gold Loan'],
    'cat-lap': ['Residential Property LAP', 'Commercial Property LAP', 'Lease Rental Discounting (LRD)', 'Industrial Property Mortgage'],
    'cat-mortgage': ['Residential Real Estate Mortgage', 'Commercial Asset Mortgage', 'Plot + Construction Mortgage'],
    'cat-doctor': ['Emergency Medical Treatment Loan', 'Health Insurance & Hospitalization Loan', 'Doctor & Clinic Practice Loan', 'Medical Equipment & Diagnostic Loan'],
    'cat-education': ['Domestic Higher Studies Loan', 'Overseas University Study Abroad Loan', 'Skill & Executive MBA Loan'],
    'cat-school-funding': ['School Infrastructure & Expansion Loan', 'Smart Classroom & Lab Upgrade Loan', 'School Transport / Bus Fleet Finance', 'Coaching & EdTech Institute Finance'],
    'cat-insurance': ['Term Life & Family Protection Plan', 'Comprehensive Health & Critical Illness Cover', 'Motor & Commercial Vehicle Insurance', 'Loan Shield & Credit Protection'],
    'cat-professional': ['CA / CS / CMA Practice Loan', 'Architect & Engineering Firm Credit', 'Advocate & Legal Chamber Finance'],
    'cat-equipment': ['CNC & Manufacturing Machinery Loan', 'Diagnostic & Pathology Equipment Loan', 'Printing & Packaging Machinery Finance'],
    'cat-commercial-vehicle': ['Heavy Truck & Tipper Finance', 'LCV & Cargo Van Loan', 'Passenger Bus & Fleet Expansion Loan'],
    'cat-working-capital': ['Cash Credit (CC) Limit', 'Bank Overdraft (OD) Facility', 'Invoice & Bill Discounting'],
    'cat-sep': ['Consultant Unsecured Term Loan', 'Freelancer & Agency Working Capital', 'Designer & Tech Studio Equipment Loan'],
    'cat-construction-equipment': ['Excavator & Backhoe Loader Loan', 'Crane & Earthmoving Machinery Finance', 'Road Roller & Concrete Mixer Loan'],
    'cat-other': ['Smart Balance Transfer', 'Top-Up Consolidation Loan', 'Microfinance Group Credit']
  };

  const getSubLoansForProduct = (product) => {
    if (Array.isArray(product?.subOptions) && product.subOptions.length > 0) {
      return product.subOptions.map((s) => s.title || s.name || s).filter(Boolean);
    }
    if (Array.isArray(product?.options) && product.options.length > 0) {
      return product.options.map((s) => s.title || s.name || s).filter(Boolean);
    }
    if (product?.categoryId && CATEGORY_SUB_LOAN_MAP[product.categoryId]) {
      return CATEGORY_SUB_LOAN_MAP[product.categoryId];
    }
    const matchedKey = Object.keys(SUB_LOAN_MAP).find(
      (k) => product?.name?.toLowerCase().includes(k.toLowerCase()) || k.toLowerCase().includes((product?.name || '').toLowerCase())
    );
    return matchedKey ? SUB_LOAN_MAP[matchedKey] : ['Standard Retail Scheme', 'Balance Transfer / Top-Up'];
  };

  const parseLeadDetails = (lead) => {
    const rawProduct = (lead?.productName || 'General Loan').trim();
    let mainLoan = rawProduct;
    let subLoan = 'Standard Scheme';

    if (rawProduct.includes(' - ')) {
      const parts = rawProduct.split(' - ');
      mainLoan = parts[0].trim();
      subLoan = parts.slice(1).join(' - ').trim();
    } else if (rawProduct.includes('(') && rawProduct.endsWith(')')) {
      const idx = rawProduct.indexOf('(');
      mainLoan = rawProduct.slice(0, idx).trim();
      subLoan = rawProduct.slice(idx + 1, -1).trim();
    } else {
      for (const [parent, subs] of Object.entries(SUB_LOAN_MAP)) {
        const foundSub = subs.find((s) => rawProduct.toLowerCase() === s.toLowerCase());
        if (foundSub) {
          mainLoan = parent;
          subLoan = foundSub;
          break;
        }
      }
    }

    const rawNotes = lead?.notes || '';
    const detailItems = [];
    if (rawNotes) {
      const segments = rawNotes.split(/\s*\|\s*|\n+/).map((s) => s.trim()).filter(Boolean);
      segments.forEach((seg) => {
        const colonIdx = seg.indexOf(':');
        if (colonIdx > 0 && colonIdx < 32) {
          const label = seg.slice(0, colonIdx).trim();
          const value = seg.slice(colonIdx + 1).trim();
          if (label.toLowerCase().includes('sub-loan') || label.toLowerCase().includes('variant')) {
            subLoan = value || subLoan;
          } else if (value) {
            detailItems.push({ label, value });
          }
        } else {
          detailItems.push({ label: 'Remarks', value: seg });
        }
      });
    }

    return { mainLoan, subLoan, detailItems, rawNotes };
  };

  const handleAdminFinalDecision = async (lead, decision) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/leads/${lead.id}/admin-final-decision`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision })
      });
      const data = await res.json();
      if (data.success) {
        fetchAdminData();
      }
    } catch (err) {
      console.error('Final decision error:', err);
    }
  };

  const handleAssignLeadEmployee = async (leadId, assignedTo) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/leads/${leadId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assignedTo })
      });
      if ((await res.json()).success) fetchAdminData();
    } catch (err) {
      console.error('Assign employee error:', err);
    }
  };

  const handleRecordEmiPayment = async (loanId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/loans/${loanId}/repay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      if ((await res.json()).success) fetchAdminData();
    } catch (err) {
      console.error('Record EMI error:', err);
    }
  };

  const handleUpdateLoanStatus = async (loanId, status) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/loans/${loanId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if ((await res.json()).success) fetchAdminData();
    } catch (err) {
      console.error('Update loan status error:', err);
    }
  };

  const handleQuickRateUpdate = async (product, newRate) => {
    const parsed = parseFloat(newRate);
    if (Number.isNaN(parsed) || parsed < 0) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/products/${product.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ interestRate: parsed })
      });
      if ((await res.json()).success) fetchAdminData();
    } catch (err) {
      console.error('Quick rate update error:', err);
    }
  };

  const handleDownloadCsvReport = () => {
    const headers = ['Lead ID', 'Customer', 'Phone', 'Loan Type', 'Requested Amount', 'Status', 'Assigned Employee', 'Verification Stage', 'Employee Recommendation'];
    const rows = leads.map((l) => [
      l.id,
      `"${(l.customerName || '').replace(/"/g, '""')}"`,
      l.phone || '',
      `"${(l.productName || '').replace(/"/g, '""')}"`,
      l.requestedAmount || 0,
      l.status || '',
      `"${(l.assignedTo || 'Unassigned').replace(/"/g, '""')}"`,
      l.verificationStatus || 'PENDING_VERIFICATION',
      l.employeeRecommendation || 'NONE'
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vgs-finance-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // If unauthenticated, render the Admin / Employee Login screen
  if (!isAuthenticated) {
    const handleSwitchLoginMode = (mode) => {
      setLoginMode(mode);
      sessionStorage.setItem('vgs_login_mode', mode);
      setAuthError('');
      if (mode === 'employee') {
        setAuthForm({ email: 'rajesh.sharma@vgsfinance.com', password: 'officer123' });
      } else {
        setAuthForm({ email: 'admin@vgsfinance.in', password: '' });
      }
    };

    return (
      <div className="min-h-screen bg-slate-50/60 text-slate-900 flex items-center justify-center p-4">
        <div className="bg-white border border-slate-200 rounded-3xl p-8 max-w-md w-full space-y-5 shadow-2xl shadow-[#0A5C80]/10">
          <div className="text-center space-y-2.5">
            <div className="relative inline-flex items-center justify-center mx-auto">
              <div className="absolute -inset-2 rounded-full bg-gradient-to-tr from-[#0A5C80]/20 via-[#6EA928]/20 to-transparent blur-md pointer-events-none" />
              <img
                src={logoImg}
                alt="VGS Finance Logo"
                className="relative w-16 h-16 object-contain drop-shadow-[0_4px_14px_rgba(10,92,128,0.28)]"
              />
            </div>
            <h2 className="text-2xl font-black text-[#041E2B] tracking-tight">
              VGS <span className="text-[#0A5C80]">{loginMode === 'employee' ? 'Employee' : 'Admin'}</span> <span className="text-[#6EA928]">Portal</span>
            </h2>
            <p className="text-xs text-slate-500">
              {loginMode === 'employee'
                ? 'Loan Officers & Credit Managers • Handle Leads, Follow-ups & Bank Routing'
                : 'VGS Financial Services • Full Admin Control & Staff Management'}
            </p>
          </div>

          {/* Admin vs Employee Mode Switcher */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-100 border border-slate-200">
            <button
              type="button"
              onClick={() => handleSwitchLoginMode('admin')}
              className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${loginMode === 'admin'
                ? 'bg-[#041E2B] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              🔒 Admin Login
            </button>
            <button
              type="button"
              onClick={() => handleSwitchLoginMode('employee')}
              className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${loginMode === 'employee'
                ? 'bg-[#0A5C80] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              👔 Employee Login
            </button>
          </div>

          {authError && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-700 text-xs text-center font-semibold">
              ⚠️ {authError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                {loginMode === 'employee' ? 'Employee Email Address' : 'Admin Email Address'}
              </label>
              <input
                type="email"
                required
                placeholder={loginMode === 'employee' ? 'rajesh.sharma@vgsfinance.com' : 'admin@vgsfinance.in'}
                value={authForm.email}
                onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-[#0A5C80]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter password"
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-4 pr-11 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-[#0A5C80]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#0A5C80] p-1 rounded-lg cursor-pointer transition-colors"
                  title={showPassword ? 'Hide password' : 'Show password'}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3 bg-gradient-to-r from-[#041E2B] via-[#0A5C80] to-[#6EA928] hover:opacity-95 text-white font-bold text-xs rounded-xl shadow-lg shadow-[#0A5C80]/25 transition-all cursor-pointer"
            >
              {authLoading
                ? 'Verifying Credentials...'
                : loginMode === 'employee'
                  ? '👔 Sign In to Employee Workspace'
                  : '🔒 Sign In to Admin Desk'}
            </button>
          </form>

          {loginMode === 'employee' && (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 space-y-1.5">
              <div className="font-bold text-[#0A5C80]">Demo Employee Accounts (Click to fill):</div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setAuthForm({ email: 'rajesh.sharma@vgsfinance.com', password: 'officer123' })}
                  className="px-2 py-1 rounded-lg bg-white border border-slate-300 hover:border-[#0A5C80] font-semibold cursor-pointer"
                >
                  Loan Officer (rajesh.sharma@vgsfinance.com)
                </button>
                <button
                  type="button"
                  onClick={() => setAuthForm({ email: 'kavitha.reddy@vgsfinance.com', password: 'manager123' })}
                  className="px-2 py-1 rounded-lg bg-white border border-slate-300 hover:border-[#0A5C80] font-semibold cursor-pointer"
                >
                  Credit Manager (kavitha.reddy@vgsfinance.com)
                </button>
              </div>
            </div>
          )}

          <div className="pt-2 border-t border-slate-200 flex justify-between items-center text-xs">
            <span className="text-slate-500 text-[11px]">
              {loginMode === 'employee' ? 'Pass: officer123 / manager123' : 'Secured Admin Access • admin@vgsfinance.in'}
            </span>
            <button
              type="button"
              onClick={onSwitchToWebsite}
              className="text-emerald-700 hover:underline font-bold cursor-pointer"
            >
              Return to Website ➔
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isSuperAdmin) {
    return (
      <EmployeeDashboard
        currentUser={currentAdmin}
        onSignOut={handleLogout}
        onSwitchToWebsite={onSwitchToWebsite}
      />
    );
  }

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans">

      {/* Admin Top Bar */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-6 py-3.5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="relative flex items-center justify-center shrink-0">
            <div className="absolute -inset-1.5 rounded-full bg-gradient-to-tr from-[#0A5C80]/20 via-[#6EA928]/20 to-transparent blur-sm pointer-events-none" />
            <img
              src={logoImg}
              alt="VGS Finance Logo"
              className="relative w-11 h-11 object-contain drop-shadow-[0_3px_10px_rgba(10,92,128,0.25)] shrink-0"
            />
          </div>
          <div>
            <h1 className="text-lg font-black text-[#041E2B] tracking-tight flex items-center flex-wrap gap-2">
              <span>VGS</span>
              <span className="text-[#0A5C80]">Financial Services</span>
              <span className="text-[10px] bg-[#6EA928]/15 text-[#466E18] border border-[#6EA928]/40 px-2.5 py-0.5 rounded-full font-bold">
                {isSuperAdmin ? 'Admin Portal' : `Employee Desk • ${currentAdmin?.role || 'OFFICER'}`}
              </span>
            </h1>
            <p className="text-xs text-slate-500">
              {isSuperAdmin
                ? 'View customer loan requests, check applicant details, update follow-ups, and send files to Banks / NBFCs'
                : `Logged in as ${currentAdmin?.name || currentAdmin?.fullName || currentAdmin?.email} • Handle customer loan requests, follow-ups & bank routing`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {isSuperAdmin && (
            <button
              onClick={handleAutoSyncDatabase}
              disabled={syncingDb}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-[#0A5C80] to-[#6EA928] hover:opacity-90 text-white shadow-md shadow-[#0A5C80]/30 cursor-pointer flex items-center gap-1.5 transition-all"
              title="Sync database tables"
            >
              <span>{syncingDb ? '⏳' : '⚡'}</span>
              <span>{syncingDb ? 'Syncing...' : 'Sync Database'}</span>
            </button>
          )}
          <button
            onClick={fetchAdminData}
            className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 cursor-pointer transition-colors"
          >
            🔄 Refresh Data
          </button>
          <button
            onClick={onSwitchToWebsite}
            className="px-3 py-2 rounded-xl text-xs font-bold bg-[#0A5C80] hover:bg-[#084E6D] text-white shadow-md cursor-pointer flex items-center gap-1.5 transition-colors"
          >
            🌐 View Website
          </button>
        </div>
      </div>

      {/* Admin Workspace: Left Sidebar + Right Related Data Panel */}
      <div className="flex-1 flex flex-col lg:flex-row bg-white">

        {/* Left Sidebar Navigation - Sticky & VGS Logo Blue-Green Theme */}
        <aside className="w-full lg:w-64 xl:w-72 shrink-0 bg-gradient-to-b from-[#041E2B] via-[#0A5C80] to-[#1D6F42] text-white border-b lg:border-b-0 lg:border-r border-[#0A5C80]/40 p-4 flex flex-col justify-between gap-4 lg:sticky lg:top-[73px] lg:h-[calc(100vh-73px)] lg:overflow-y-auto shadow-lg">
          <div className="space-y-1.5">
            <div className="px-3 pb-2 text-[10px] font-black uppercase tracking-wider text-[#9BE048]">
              Admin Menu
            </div>

            <nav className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-1.5">
              <button
                onClick={() => setActiveAdminTab('dashboard')}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between gap-2 cursor-pointer text-left ${activeAdminTab === 'dashboard'
                  ? 'bg-[#6EA928] text-white border border-[#8CD33A]/50 shadow-md shadow-black/20'
                  : 'text-white/85 hover:bg-white/10 hover:text-white border border-transparent'
                  }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <span>🏠</span>
                  <span className="truncate">Overview Dashboard</span>
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] shrink-0 font-black ${activeAdminTab === 'dashboard' ? 'bg-white text-[#041E2B]' : 'bg-white/15 text-white'}`}>
                  Home
                </span>
              </button>

              <button
                onClick={() => setActiveAdminTab('leads')}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between gap-2 cursor-pointer text-left ${activeAdminTab === 'leads'
                  ? 'bg-[#6EA928] text-white border border-[#8CD33A]/50 shadow-md shadow-black/20'
                  : 'text-white/85 hover:bg-white/10 hover:text-white border border-transparent'
                  }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <span>📋</span>
                  <span className="truncate">Loan Requests (Leads)</span>
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] shrink-0 font-black ${activeAdminTab === 'leads' ? 'bg-white text-[#041E2B]' : 'bg-white/15 text-white'}`}>
                  {leads.length}
                </span>
              </button>

              <button
                onClick={() => setActiveAdminTab('overview')}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer text-left ${activeAdminTab === 'overview'
                  ? 'bg-[#6EA928] text-white border border-[#8CD33A]/50 shadow-md shadow-black/20'
                  : 'text-white/85 hover:bg-white/10 hover:text-white border border-transparent'
                  }`}
              >
                <span>📊</span>
                <span className="truncate">Reports & Conversion</span>
              </button>

              <button
                onClick={() => setActiveAdminTab('products')}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between gap-2 cursor-pointer text-left ${activeAdminTab === 'products'
                  ? 'bg-[#6EA928] text-white border border-[#8CD33A]/50 shadow-md shadow-black/20'
                  : 'text-white/85 hover:bg-white/10 hover:text-white border border-transparent'
                  }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <span>⚙️</span>
                  <span className="truncate">Main Loans</span>
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] shrink-0 font-black ${activeAdminTab === 'products' ? 'bg-white text-[#041E2B]' : 'bg-white/15 text-white'}`}>
                  {products.length}
                </span>
              </button>

              <button
                onClick={() => setActiveAdminTab('subloans')}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between gap-2 cursor-pointer text-left ${activeAdminTab === 'subloans'
                  ? 'bg-[#6EA928] text-white border border-[#8CD33A]/50 shadow-md shadow-black/20'
                  : 'text-white/85 hover:bg-white/10 hover:text-white border border-transparent'
                  }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <span>🧩</span>
                  <span className="truncate">Sub-Loans Table</span>
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] shrink-0 font-black ${activeAdminTab === 'subloans' ? 'bg-white text-[#041E2B]' : 'bg-white/15 text-white'}`}>
                  {subLoansList.length}
                </span>
              </button>

              <button
                onClick={() => setActiveAdminTab('repayments')}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between gap-2 cursor-pointer text-left ${activeAdminTab === 'repayments'
                  ? 'bg-[#6EA928] text-white border border-[#8CD33A]/50 shadow-md shadow-black/20'
                  : 'text-white/85 hover:bg-white/10 hover:text-white border border-transparent'
                  }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <span>💳</span>
                  <span className="truncate">Disbursement & EMI</span>
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] shrink-0 font-black ${activeAdminTab === 'repayments' ? 'bg-white text-[#041E2B]' : 'bg-white/15 text-white'}`}>
                  {loansList.length}
                </span>
              </button>

              <button
                onClick={() => setActiveAdminTab('rates')}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer text-left ${activeAdminTab === 'rates'
                  ? 'bg-[#6EA928] text-white border border-[#8CD33A]/50 shadow-md shadow-black/20'
                  : 'text-white/85 hover:bg-white/10 hover:text-white border border-transparent'
                  }`}
              >
                <span>📈</span>
                <span className="truncate">Interest Rate Mgmt</span>
              </button>

              <button
                onClick={() => setActiveAdminTab('partners')}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer text-left ${activeAdminTab === 'partners'
                  ? 'bg-[#6EA928] text-white border border-[#8CD33A]/50 shadow-md shadow-black/20'
                  : 'text-white/85 hover:bg-white/10 hover:text-white border border-transparent'
                  }`}
              >
                <span>🏦</span>
                <span className="truncate">Partner Banks / NBFC</span>
              </button>

              <button
                onClick={() => setActiveAdminTab('customers')}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between gap-2 cursor-pointer text-left ${activeAdminTab === 'customers'
                  ? 'bg-[#6EA928] text-white border border-[#8CD33A]/50 shadow-md shadow-black/20'
                  : 'text-white/85 hover:bg-white/10 hover:text-white border border-transparent'
                  }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <span>👤</span>
                  <span className="truncate">Customers & KYC</span>
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] shrink-0 font-black ${activeAdminTab === 'customers' ? 'bg-white text-[#041E2B]' : 'bg-white/15 text-white'}`}>
                  {customers.length}
                </span>
              </button>

              <button
                onClick={() => setActiveAdminTab('documents')}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between gap-2 cursor-pointer text-left ${activeAdminTab === 'documents'
                  ? 'bg-[#6EA928] text-white border border-[#8CD33A]/50 shadow-md shadow-black/20'
                  : 'text-white/85 hover:bg-white/10 hover:text-white border border-transparent'
                  }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <span>📄</span>
                  <span className="truncate">Customer Documents</span>
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] shrink-0 font-black ${activeAdminTab === 'documents' ? 'bg-white text-[#041E2B]' : 'bg-white/15 text-white'}`}>
                  {customerDocs.length}
                </span>
              </button>

              {isSuperAdmin && (
                <>
                  <button
                    onClick={() => setActiveAdminTab('admins')}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between gap-2 cursor-pointer text-left ${activeAdminTab === 'admins'
                      ? 'bg-[#6EA928] text-white border border-[#8CD33A]/50 shadow-md shadow-black/20'
                      : 'text-white/85 hover:bg-white/10 hover:text-white border border-transparent'
                      }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span>🛡️</span>
                      <span className="truncate">Admin Staff & Roles</span>
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] shrink-0 font-black ${activeAdminTab === 'admins' ? 'bg-white text-[#041E2B]' : 'bg-white/15 text-white'}`}>
                      {adminUsers.length}
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveAdminTab('cms')}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer text-left ${activeAdminTab === 'cms'
                      ? 'bg-[#6EA928] text-white border border-[#8CD33A]/50 shadow-md shadow-black/20'
                      : 'text-white/85 hover:bg-white/10 hover:text-white border border-transparent'
                      }`}
                  >
                    <span>📝</span>
                    <span className="truncate">Website Text & Info</span>
                  </button>

                  <button
                    onClick={() => setActiveAdminTab('cloud')}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer text-left ${activeAdminTab === 'cloud'
                      ? 'bg-[#6EA928] text-white border border-[#8CD33A]/50 shadow-md shadow-black/20'
                      : 'text-white/85 hover:bg-white/10 hover:text-white border border-transparent'
                      }`}
                  >
                    <span>☁️</span>
                    <span className="truncate">SMS & Cloud Setup</span>
                  </button>
                </>
              )}
            </nav>
          </div>

          {/* Sidebar Footer Sign Out */}
          <div className="pt-2">
            <button
              onClick={handleLogout}
              className="w-full px-3.5 py-2.5 rounded-xl text-xs font-bold bg-rose-500/90 hover:bg-rose-600 text-white border border-rose-300/40 shadow-md cursor-pointer flex items-center justify-center gap-2 transition-colors"
            >
              <span>🔒</span>
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Right Side: Related Data Main Body */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 bg-white space-y-6">

          {/* TAB 0: Comprehensive Executive Admin Dashboard (Every Detail) */}
          {activeAdminTab === 'dashboard' && (() => {
            const totalRequestedAmt = leads.reduce((sum, l) => sum + Number(l.requestedAmount || 0), 0);
            const completedLeads = leads.filter((l) => ['COMPLETED_CLOSED', 'CONVERTED_DISBURSED'].includes(l.status));
            const totalDisbursedAmt = completedLeads.reduce((sum, l) => sum + Number(l.requestedAmount || 0), 0);
            const newLeadsCount = leads.filter((l) => ['NEW_ENQUIRY', 'NEW'].includes(l.status)).length;
            const activeProcessCount = leads.filter((l) => ['CONTACTED', 'FOLLOW_UP', 'PROCESSING', 'DOCUMENT_COLLECTION'].includes(l.status)).length;
            const totalSubLoansCount = products.reduce((sum, p) => sum + getSubLoansForProduct(p).length, 0);

            // Aggregate demand by Main Loan & Sub-Loan
            const loanDemandMap = {};
            leads.forEach((l) => {
              const p = parseLeadDetails(l);
              const key = `${p.mainLoan}|||${p.subLoan}`;
              if (!loanDemandMap[key]) {
                loanDemandMap[key] = { mainLoan: p.mainLoan, subLoan: p.subLoan, count: 0, volume: 0 };
              }
              loanDemandMap[key].count += 1;
              loanDemandMap[key].volume += Number(l.requestedAmount || 0);
            });
            const loanDemandList = Object.values(loanDemandMap).sort((a, b) => b.count - a.count);

            // Aggregate by Assigned Bank
            const bankCounts = {};
            leads.forEach((l) => {
              const bank = l.assignedBank && l.assignedBank !== 'Not Assigned Yet' ? l.assignedBank : 'Unassigned';
              bankCounts[bank] = (bankCounts[bank] || 0) + 1;
            });
            const bankDistribution = Object.entries(bankCounts).sort((a, b) => b[1] - a[1]);

            return (
              <div className="space-y-6">
                {/* Admin Flow Strip */}
                <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 overflow-x-auto shadow-sm">
                  <div className="flex items-center gap-1.5 min-w-max text-[11px] font-bold">
                    <span className="text-[10px] font-black uppercase tracking-wider text-[#0A5C80] mr-1">Admin Flow:</span>
                    {[
                      { label: '1. Admin Login ✓', tab: 'dashboard', active: true },
                      { label: '2. Dashboard', tab: 'dashboard', active: true },
                      { label: '3. Manage Employees', tab: 'admins', active: adminUsers.length > 0 },
                      { label: '4. Assign Applications', tab: 'leads', active: leads.some((l) => l.assignedTo && l.assignedTo !== 'Unassigned') },
                      { label: '5. Review Employee Verification', tab: 'leads', active: leads.some((l) => l.verificationStatus === 'SENT_TO_ADMIN') },
                      { label: '6. Final Decision (Approve / Reject)', tab: 'leads', active: leads.some((l) => ['ADMIN_APPROVED', 'ADMIN_REJECTED'].includes(l.verificationStatus)) },
                      { label: '7. Manage Disbursement', tab: 'repayments', active: loansList.length > 0 },
                      { label: '8. Track Repayments', tab: 'repayments', active: loansList.some((ln) => (ln.emisPaid || 0) > 0) },
                      { label: '9. Generate Reports', tab: 'overview', active: false }
                    ].map((step, i, arr) => (
                      <div key={step.label} className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setActiveAdminTab(step.tab)}
                          className={`px-2.5 py-1 rounded-full border cursor-pointer transition-colors ${step.active
                            ? 'bg-[#6EA928]/15 text-[#466E18] border-[#6EA928]/40'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                            }`}
                        >
                          {step.label}
                        </button>
                        {i < arr.length - 1 && <span className="text-slate-300">→</span>}
                      </div>
                    ))}
                  </div>
                </div>

                {/* 8 Comprehensive Admin KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow">
                    <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">Total Customers</div>
                    <div className="text-2xl font-black text-[#041E2B] mt-1">{customers.length}</div>
                    <div className="text-[11px] font-bold text-[#0A5C80] mt-1">Registered & KYC Profiles</div>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow">
                    <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">Total Loan Applications</div>
                    <div className="text-2xl font-black text-[#041E2B] mt-1">{leads.length}</div>
                    <div className="text-[11px] font-bold text-[#0A5C80] mt-1">{formatCurrency(totalRequestedAmt)} Requested</div>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow">
                    <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">Pending Applications</div>
                    <div className="text-2xl font-black text-amber-600 mt-1">
                      {leads.filter((l) => !['COMPLETED_CLOSED', 'CONVERTED_DISBURSED', 'REJECTED'].includes(l.status)).length}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">
                      {leads.filter((l) => l.verificationStatus === 'SENT_TO_ADMIN').length} Awaiting Admin Decision
                    </div>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow">
                    <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">Approved Loans</div>
                    <div className="text-2xl font-black text-emerald-700 mt-1">{Math.max(completedLeads.length, loansList.length)}</div>
                    <div className="text-[11px] font-bold text-[#6EA928] mt-1">{loansList.length} Active Loan Accounts</div>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow">
                    <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">Rejected Loans</div>
                    <div className="text-2xl font-black text-rose-600 mt-1">
                      {leads.filter((l) => l.status === 'REJECTED' || l.verificationStatus === 'ADMIN_REJECTED').length}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">Declined Applications</div>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow">
                    <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">Total Disbursed Amount</div>
                    <div className="text-xl font-black text-[#466E18] mt-1">
                      {formatCurrency(loansList.reduce((s, ln) => s + (Number(ln.amount) || 0), 0) || totalDisbursedAmt)}
                    </div>
                    <div className="text-[11px] font-bold text-[#6EA928] mt-1">Sanctioned & Disbursed</div>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow">
                    <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">EMI Collections</div>
                    <div className="text-xl font-black text-[#0A5C80] mt-1">
                      {formatCurrency(loansList.reduce((s, ln) => s + ((Number(ln.emisPaid) || 0) * (Number(ln.monthlyEmi) || Math.round((Number(ln.amount) || 0) / (Number(ln.tenureMonths) || 36)))), 0))}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">
                      {loansList.reduce((s, ln) => s + (Number(ln.emisPaid) || 0), 0)} EMIs Collected
                    </div>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow">
                    <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">Overdue Payments</div>
                    <div className="text-2xl font-black text-rose-600 mt-1">
                      {loansList.filter((ln) => ln.status === 'OVERDUE' || (ln.status === 'ACTIVE' && !(ln.emisPaid > 0))).length}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">Accounts Needing Follow-up</div>
                  </div>
                </div>

                {/* Employee Verified Applications Awaiting Admin Final Decision */}
                {leads.some((l) => l.verificationStatus === 'SENT_TO_ADMIN') && (
                  <div className="bg-purple-50 border border-purple-200 rounded-2xl p-5 space-y-3">
                    <div className="flex justify-between items-center">
                      <h3 className="text-sm font-black text-purple-900">
                        👔 Employee Verified Applications — Awaiting Admin Final Decision ({leads.filter((l) => l.verificationStatus === 'SENT_TO_ADMIN').length})
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveAdminTab('leads')}
                        className="text-xs font-bold text-[#0A5C80] hover:underline cursor-pointer"
                      >
                        Open All Requests ➔
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {leads.filter((l) => l.verificationStatus === 'SENT_TO_ADMIN').map((lead) => (
                        <div key={lead.id} className="bg-white border border-purple-200 rounded-xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                          <div className="space-y-1">
                            <div className="font-black text-xs text-[#041E2B]">
                              {lead.id} • {lead.customerName} ({formatCurrency(lead.requestedAmount)})
                            </div>
                            <div className="text-[11px] text-slate-600">
                              Verified by <span className="font-bold">{lead.verifiedBy || lead.assignedTo || 'Officer'}</span> •{' '}
                              <span className={lead.employeeRecommendation === 'RECOMMEND_APPROVAL' ? 'text-emerald-700 font-bold' : 'text-rose-700 font-bold'}>
                                {lead.employeeRecommendation === 'RECOMMEND_APPROVAL' ? '👍 Recommend Approval' : '👎 Recommend Rejection'}
                              </span>
                            </div>
                            {lead.employeeRemarks && (
                              <div className="text-[11px] text-slate-500 italic">"{lead.employeeRemarks}"</div>
                            )}
                          </div>
                          <div className="flex gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleAdminFinalDecision(lead, 'APPROVE')}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                            >
                              ✔ Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => handleAdminFinalDecision(lead, 'REJECT')}
                              className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                            >
                              ✕ Reject
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Pipeline Stage Progress Strip */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black uppercase tracking-wider text-[#041E2B]">
                      🔄 Loan Request Status (Click any stage box to open those requests)
                    </h3>
                    <button
                      onClick={() => setActiveAdminTab('overview')}
                      className="text-[11px] font-bold text-[#0A5C80] hover:underline cursor-pointer"
                    >
                      View Conversion Report ➔
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {phase4Stages.map((st) => {
                      const count = leads.filter(l => {
                        if (st.key === 'NEW_ENQUIRY') return ['NEW_ENQUIRY', 'NEW'].includes(l.status);
                        if (st.key === 'CONTACTED') return l.status === 'CONTACTED';
                        if (st.key === 'FOLLOW_UP') return l.status === 'FOLLOW_UP';
                        if (st.key === 'PROCESSING') return ['PROCESSING', 'DOCUMENT_COLLECTION', 'DOCUMENT_PROCESSING'].includes(l.status);
                        if (st.key === 'COMPLETED_CLOSED') return ['COMPLETED_CLOSED', 'CONVERTED_DISBURSED'].includes(l.status);
                        return false;
                      }).length;
                      const pct = leads.length > 0 ? Math.round((count / leads.length) * 100) : 0;
                      return (
                        <button
                          key={st.key}
                          onClick={() => {
                            setStatusFilter(st.key);
                            setActiveAdminTab('leads');
                          }}
                          className="p-3.5 rounded-xl bg-slate-50 hover:bg-[#E8F5D4]/50 border border-slate-200 hover:border-[#6EA928]/50 text-left transition-all cursor-pointer space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-lg">{st.icon}</span>
                            <span className="text-lg font-black text-[#041E2B]">{count}</span>
                          </div>
                          <div className="text-[11px] font-bold text-slate-700 truncate">{st.label}</div>
                          <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-[#0A5C80] to-[#6EA928]" style={{ width: `${pct}%` }} />
                          </div>
                          <div className="text-[10px] text-slate-500 font-semibold">{pct}% of total</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Recent Loan Enquiries & Full Requester Snapshot Table */}
                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-md">
                  <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-black text-[#041E2B]">🧾 Recent Customer Loan Requests & Requester Details</h3>
                      <p className="text-[11px] text-slate-500">Latest enquiries showing applicant info, main loan, sub-loan, income, and bank status</p>
                    </div>
                    <button
                      onClick={() => setActiveAdminTab('leads')}
                      className="px-3 py-1.5 rounded-lg bg-[#0A5C80] hover:bg-[#084E6D] text-white text-xs font-bold cursor-pointer self-start sm:self-auto"
                    >
                      View All {leads.length} Leads ➔
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-700">
                      <thead className="bg-gradient-to-r from-[#041E2B] to-[#0A5C80] text-white uppercase text-[11px] font-bold">
                        <tr>
                          <th className="px-4 py-3">Lead ID & Date</th>
                          <th className="px-4 py-3">Requester Details</th>
                          <th className="px-4 py-3">Main Loan & Sub-Loan</th>
                          <th className="px-4 py-3">Stage & Bank</th>
                          <th className="px-4 py-3 text-right">Full Details</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/70">
                        {leads.slice(0, 6).map((lead) => {
                          const parsed = parseLeadDetails(lead);
                          const dt = lead.createdAt
                            ? new Date(lead.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
                            : 'Recent';
                          return (
                            <tr key={lead.id} className="hover:bg-slate-50 transition-colors">
                              <td className="px-4 py-3 whitespace-nowrap">
                                <div className="font-mono font-black text-[#0A5C80]">{lead.id}</div>
                                <div className="text-[10px] text-slate-500">{dt}</div>
                              </td>
                              <td className="px-4 py-3">
                                <div className="font-bold text-slate-900">{lead.customerName}</div>
                                <div className="text-[11px] text-slate-600">
                                  📞 {lead.phone} • 📍 {lead.city || 'India'} {lead.email ? `• ✉️ ${lead.email}` : ''}
                                </div>
                                <div className="text-[10px] text-[#466E18] font-bold mt-0.5">
                                  {lead.employmentType || 'Salaried'} • Income: {formatCurrency(lead.monthlyIncome)}/m
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <div className="font-black text-[#041E2B]">{formatCurrency(lead.requestedAmount)}</div>
                                <div className="text-[11px] font-bold text-[#0A5C80]">{parsed.mainLoan}</div>
                                <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full bg-[#6EA928]/15 text-[#466E18] border border-[#6EA928]/35 text-[10px] font-bold">
                                  Sub: {parsed.subLoan}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStageBadgeStyle(lead.status)}`}>
                                  {formatStageLabel(lead.status)}
                                </span>
                                <div className="text-[10px] text-slate-600 mt-1 font-semibold">
                                  🏦 {lead.assignedBank || 'Not Assigned Yet'}
                                </div>
                              </td>
                              <td className="px-4 py-3 text-right whitespace-nowrap">
                                <button
                                  onClick={() => {
                                    setSelectedLead(lead);
                                    setFollowUpNewStatus(lead.status);
                                  }}
                                  className="px-3 py-1.5 rounded-lg bg-[#0A5C80] hover:bg-[#084E6D] text-white text-xs font-bold cursor-pointer"
                                >
                                  👁️ View Details
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* 2-Column Analytics: Loan/Sub-Loan Demand + Bank Distribution & Quick Module Access */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Main Loan & Sub-Loan Demand Table */}
                  <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                    <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                      <h3 className="text-sm font-black text-[#041E2B]">📌 Requests by Main Loan & Sub-Loan</h3>
                      <button
                        onClick={() => setActiveAdminTab('products')}
                        className="text-[11px] font-bold text-[#0A5C80] hover:underline cursor-pointer"
                      >
                        Master Table ➔
                      </button>
                    </div>
                    <div className="overflow-x-auto max-h-72">
                      <table className="w-full text-left text-xs text-slate-700">
                        <thead className="bg-slate-100 text-[10px] uppercase text-slate-600 font-bold border-b border-slate-200">
                          <tr>
                            <th className="px-4 py-2.5">Main Loan</th>
                            <th className="px-4 py-2.5">Sub-Loan / Variant</th>
                            <th className="px-4 py-2.5 text-center">Requests</th>
                            <th className="px-4 py-2.5 text-right">Total Volume</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200/70">
                          {loanDemandList.length === 0 ? (
                            <tr>
                              <td colSpan={4} className="px-4 py-6 text-center text-slate-400">No loan requests yet.</td>
                            </tr>
                          ) : (
                            loanDemandList.map((item, idx) => (
                              <tr key={idx} className="hover:bg-slate-50">
                                <td className="px-4 py-2.5 font-bold text-[#041E2B]">{item.mainLoan}</td>
                                <td className="px-4 py-2.5">
                                  <span className="px-2 py-0.5 rounded-full bg-[#6EA928]/15 text-[#466E18] text-[10px] font-bold">
                                    {item.subLoan}
                                  </span>
                                </td>
                                <td className="px-4 py-2.5 text-center font-black text-[#0A5C80]">{item.count}</td>
                                <td className="px-4 py-2.5 text-right font-bold text-slate-900">{formatCurrency(item.volume)}</td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Partner Bank Distribution & Quick Module Shortcuts */}
                  <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                        <h3 className="text-sm font-black text-[#041E2B]">🏦 Bank / NBFC Routing Distribution</h3>
                        <button
                          onClick={() => setActiveAdminTab('partners')}
                          className="text-[11px] font-bold text-[#0A5C80] hover:underline cursor-pointer"
                        >
                          Manage Partners ➔
                        </button>
                      </div>
                      <div className="p-4 space-y-2.5 max-h-56 overflow-y-auto">
                        {bankDistribution.map(([bankName, count]) => {
                          const pct = leads.length > 0 ? Math.round((count / leads.length) * 100) : 0;
                          return (
                            <div key={bankName} className="space-y-1">
                              <div className="flex justify-between text-xs font-bold">
                                <span className={bankName === 'Unassigned' ? 'text-amber-700' : 'text-slate-800'}>
                                  {bankName === 'Unassigned' ? '⏳ Unassigned / Pending Routing' : `🏦 ${bankName}`}
                                </span>
                                <span className="text-[#0A5C80]">{count} leads ({pct}%)</span>
                              </div>
                              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${bankName === 'Unassigned' ? 'bg-amber-500' : 'bg-gradient-to-r from-[#0A5C80] to-[#6EA928]'}`}
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Quick Module Links */}
                    <div className="p-4 bg-slate-50 border-t border-slate-200 grid grid-cols-3 gap-2">
                      <button
                        onClick={() => setActiveAdminTab('customers')}
                        className="p-2.5 rounded-xl bg-white hover:bg-[#E8F5D4]/40 border border-slate-200 text-left cursor-pointer transition-colors"
                      >
                        <div className="text-xs font-black text-[#041E2B]">👤 {customers.length} KYC</div>
                        <div className="text-[10px] text-slate-500">Customer Profiles</div>
                      </button>
                      <button
                        onClick={() => setActiveAdminTab('admins')}
                        className="p-2.5 rounded-xl bg-white hover:bg-[#E8F5D4]/40 border border-slate-200 text-left cursor-pointer transition-colors"
                      >
                        <div className="text-xs font-black text-[#041E2B]">🛡️ {adminUsers.length} Staff</div>
                        <div className="text-[10px] text-slate-500">Roles & Access</div>
                      </button>
                      <button
                        onClick={() => setActiveAdminTab('cms')}
                        className="p-2.5 rounded-xl bg-white hover:bg-[#E8F5D4]/40 border border-slate-200 text-left cursor-pointer transition-colors"
                      >
                        <div className="text-xs font-black text-[#041E2B]">📝 CMS</div>
                        <div className="text-[10px] text-slate-500">Website Content</div>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* TAB 1: Phase 4 Lead Management Workflow */}
          {activeAdminTab === 'leads' && (
            <div className="space-y-6">

              {/* Filter, Search & Status Bar */}
              <div className="flex flex-col sm:flex-row justify-between gap-3 bg-white border border-slate-200 p-4 rounded-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setStatusFilter('ALL')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${statusFilter === 'ALL' ? 'bg-[#0A5C80] text-white border-[#0A5C80] shadow-md' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                  >
                    All ({leads.length})
                  </button>
                  {phase4Stages.map(st => (
                    <button
                      key={st.key}
                      onClick={() => setStatusFilter(st.key)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${statusFilter === st.key ? 'bg-[#0A5C80] text-white border-[#0A5C80] shadow-md' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                        }`}
                    >
                      {st.label.split('. ')[1]}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <input
                    type="text"
                    placeholder="Search customer, phone, location..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full sm:w-64 bg-slate-50 border border-slate-300 rounded-xl px-4 py-2 text-xs text-slate-900 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    onClick={() => {
                      setEditingLeadId(null);
                      setLeadCrudForm({
                        customerName: '', phone: '', email: '', city: 'Hyderabad',
                        productName: 'Personal Loan', requestedAmount: 500000,
                        employmentType: 'Salaried', monthlyIncome: 50000, tenureMonths: 36,
                        status: 'NEW_ENQUIRY', notes: ''
                      });
                      setShowLeadCrudModal(true);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#0A5C80] to-[#6EA928] text-white text-xs font-bold whitespace-nowrap cursor-pointer shadow-sm"
                  >
                    + Add Lead
                  </button>
                </div>
              </div>

              {/* Phase 6: Financial Institution Filter Strip */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
                <span className="text-slate-500 font-bold uppercase text-[10px] whitespace-nowrap">🏦 Lending Partner:</span>
                <button
                  onClick={() => setBankFilter('ALL')}
                  className={`px-2.5 py-1 rounded-lg font-bold transition-all whitespace-nowrap cursor-pointer ${bankFilter === 'ALL' ? 'bg-emerald-600 text-white' : 'bg-slate-50 text-slate-500 hover:text-white'
                    }`}
                >
                  All Partners
                </button>
                {partners.map(p => (
                  <button
                    key={p.id}
                    onClick={() => setBankFilter(p.name)}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-all whitespace-nowrap cursor-pointer border ${bankFilter === p.name ? 'bg-[#0A5C80] text-white border-[#0A5C80]' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                  >
                    {p.name}
                  </button>
                ))}
                <button
                  onClick={() => setBankFilter('UNASSIGNED')}
                  className={`px-2.5 py-1 rounded-lg font-bold transition-all whitespace-nowrap cursor-pointer border ${bankFilter === 'UNASSIGNED' ? 'bg-amber-600 text-white border-amber-600' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                >
                  Unassigned
                </button>
              </div>

              {/* Leads Workflow Table */}
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-lg shadow-slate-200/60">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-700">
                    <thead className="bg-gradient-to-r from-[#041E2B] to-[#0A5C80] uppercase text-[11px] text-white border-b border-slate-200 font-bold tracking-wide">
                      <tr>
                        <th className="px-4 py-3.5">Lead ID & Date</th>
                        <th className="px-4 py-3.5">Requester / Applicant Details</th>
                        <th className="px-4 py-3.5">Main Loan & Sub-Loan</th>
                        <th className="px-4 py-3.5">Workflow Stage</th>
                        <th className="px-4 py-3.5">Financial Institution & Bank Stage</th>
                        <th className="px-4 py-3.5">Quick Stage Action</th>
                        <th className="px-4 py-3.5 text-right">Outreach & Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/80 font-medium">
                      {filteredLeads.map((lead) => {
                        const parsed = parseLeadDetails(lead);
                        const submittedDate = lead.createdAt
                          ? new Date(lead.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
                          : 'Recent';
                        return (
                          <tr key={lead.id} className="hover:bg-slate-50/90 transition-colors align-top">
                            <td className="px-4 py-3.5 whitespace-nowrap">
                              <div className="font-mono text-[#0A5C80] font-black text-xs">{lead.id}</div>
                              <div className="text-[10px] text-slate-500 mt-0.5">{submittedDate}</div>
                              {lead.leadSource && (
                                <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200 text-[9px] font-bold">
                                  {lead.leadSource}
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3.5 min-w-[230px]">
                              <div className="font-bold text-slate-900 text-sm">{lead.customerName}</div>
                              <div className="text-[11px] text-slate-600 mt-0.5 flex flex-wrap gap-x-2 gap-y-0.5">
                                <span>📞 {lead.phone}</span>
                                <span>📍 {lead.city || 'India'}</span>
                              </div>
                              {lead.email && (
                                <div className="text-[11px] text-[#0A5C80] truncate max-w-[240px]" title={lead.email}>
                                  ✉️ {lead.email}
                                </div>
                              )}
                              <div className="text-[11px] text-slate-600 mt-1 flex items-center gap-1.5 flex-wrap">
                                <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold text-[10px]">
                                  {lead.employmentType || 'Salaried'}
                                </span>
                                <span className="text-[#466E18] font-bold">
                                  {formatCurrency(lead.monthlyIncome)}/mo
                                </span>
                              </div>
                              {parsed.detailItems.length > 0 && (
                                <div className="mt-1.5 text-[10px] text-slate-500 bg-slate-50 border border-slate-200/80 rounded-lg px-2 py-1 space-y-0.5 max-w-[270px]">
                                  {parsed.detailItems.slice(0, 2).map((item, idx) => (
                                    <div key={idx} className="truncate" title={`${item.label}: ${item.value}`}>
                                      <span className="font-bold text-slate-700">{item.label}:</span> {item.value}
                                    </div>
                                  ))}
                                  {parsed.detailItems.length > 2 && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSelectedLead(lead);
                                        setFollowUpNewStatus(lead.status);
                                      }}
                                      className="text-[#0A5C80] font-bold hover:underline cursor-pointer"
                                    >
                                      +{parsed.detailItems.length - 2} more details (View all)
                                    </button>
                                  )}
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3.5 min-w-[180px]">
                              <div className="font-black text-[#041E2B] text-sm">{formatCurrency(lead.requestedAmount)}</div>
                              <div className="text-[11px] font-bold text-[#0A5C80] mt-0.5">{parsed.mainLoan}</div>
                              <div className="mt-1 flex flex-wrap items-center gap-1">
                                <span className="inline-block px-2 py-0.5 rounded-full bg-[#6EA928]/15 text-[#466E18] border border-[#6EA928]/35 text-[10px] font-bold">
                                  Sub: {parsed.subLoan}
                                </span>
                                {lead.tenureMonths && (
                                  <span className="text-[10px] text-slate-500 font-semibold">
                                    • {lead.tenureMonths}M
                                  </span>
                                )}
                              </div>
                            </td>

                            {/* Current Status Dropdown + Assign Employee */}
                            <td className="px-4 py-3.5 space-y-1.5">
                              <select
                                value={lead.status}
                                onChange={(e) => handleUpdateStatus(lead.id, e.target.value)}
                                className={`border rounded-lg px-2.5 py-1 text-xs font-bold focus:outline-none cursor-pointer ${getStageBadgeStyle(lead.status)}`}
                              >
                                <option value="NEW_ENQUIRY">1. New Enquiry</option>
                                <option value="CONTACTED">2. Contacted</option>
                                <option value="FOLLOW_UP">3. Follow-up</option>
                                <option value="PROCESSING">4. Processing</option>
                                <option value="COMPLETED_CLOSED">5. Completed / Closed</option>
                                <option value="REJECTED">Closed - Rejected</option>
                              </select>
                              <div>
                                <select
                                  value={lead.assignedTo || 'Unassigned'}
                                  onChange={(e) => handleAssignLeadEmployee(lead.id, e.target.value)}
                                  title="Assign application to Employee"
                                  className="w-full border border-slate-200 rounded-lg px-2 py-1 text-[10px] font-bold text-[#0A5C80] bg-slate-50 cursor-pointer"
                                >
                                  <option value="Unassigned">👤 Assign Employee...</option>
                                  {adminUsers.filter((u) => u.role !== 'SUPER_ADMIN').map((emp) => (
                                    <option key={emp.id} value={emp.fullName}>{emp.fullName}</option>
                                  ))}
                                  <option value="Rajesh Sharma">Rajesh Sharma</option>
                                  <option value="Kavitha Reddy">Kavitha Reddy</option>
                                </select>
                              </div>
                            </td>

                            {/* Phase 6 – Financial Institution & Bank Loan Process */}
                            <td className="px-4 py-3.5">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-lg border ${lead.assignedBank && lead.assignedBank !== 'Not Assigned Yet'
                                  ? 'bg-sky-500/10 text-sky-700 border-sky-500/30'
                                  : 'bg-slate-50 text-slate-500 border-slate-300'
                                  }`}>
                                  🏦 {lead.assignedBank || 'Not Assigned Yet'}
                                </span>
                              </div>
                              {lead.bankProcessStage && lead.bankProcessStage !== 'NOT_ROUTED' && (
                                <div className="text-[10px] text-emerald-700 font-semibold mt-1 flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-pulse"></span>
                                  <span>{lead.bankProcessStage}</span>
                                  {lead.bankApplicationNo && <span className="font-mono text-slate-500">({lead.bankApplicationNo})</span>}
                                </div>
                              )}
                              <button
                                onClick={() => handleOpenBankRoutingModal(lead)}
                                className="mt-1 text-[11px] font-bold text-indigo-700 hover:text-indigo-700 underline cursor-pointer inline-flex items-center gap-1"
                              >
                                ⚙️ Route / Update Bank ➔
                              </button>
                            </td>

                            {/* Quick 1-click stage progression */}
                            <td className="px-4 py-3.5">
                              {['NEW_ENQUIRY', 'NEW'].includes(lead.status) && (
                                <button
                                  onClick={() => handleUpdateStatus(lead.id, 'CONTACTED')}
                                  className="px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 border border-amber-500/30 font-bold text-[11px] cursor-pointer"
                                >
                                  Mark Contacted ➔
                                </button>
                              )}
                              {lead.status === 'CONTACTED' && (
                                <button
                                  onClick={() => {
                                    setSelectedLead(lead);
                                    setFollowUpNewStatus('FOLLOW_UP');
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 font-bold text-[11px] cursor-pointer"
                                >
                                  Log Follow-up ➔
                                </button>
                              )}
                              {lead.status === 'FOLLOW_UP' && (
                                <button
                                  onClick={() => handleOpenBankRoutingModal(lead)}
                                  className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold text-[11px] cursor-pointer"
                                >
                                  Route to Bank ➔
                                </button>
                              )}
                              {lead.verificationStatus === 'SENT_TO_ADMIN' && (
                                <div className="mt-2 p-2 rounded-xl bg-purple-50 border border-purple-200 space-y-1.5">
                                  <div className="text-[10px] font-black text-purple-800">
                                    👔 Employee Review: {lead.employeeRecommendation === 'RECOMMEND_APPROVAL' ? '👍 Recommend Approval' : lead.employeeRecommendation === 'RECOMMEND_REJECTION' ? '👎 Recommend Rejection' : 'Submitted'}
                                  </div>
                                  {lead.employeeRemarks && (
                                    <div className="text-[10px] text-slate-600 italic">"{lead.employeeRemarks}"</div>
                                  )}
                                  <div className="flex gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => handleAdminFinalDecision(lead, 'APPROVE')}
                                      className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold cursor-pointer"
                                    >
                                      ✔ Final Approve
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleAdminFinalDecision(lead, 'REJECT')}
                                      className="px-2 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-bold cursor-pointer"
                                    >
                                      ✕ Reject
                                    </button>
                                  </div>
                                </div>
                              )}
                              {['PROCESSING', 'DOCUMENT_COLLECTION'].includes(lead.status) && lead.verificationStatus !== 'SENT_TO_ADMIN' && (
                                <button
                                  onClick={() => handleUpdateStatus(lead.id, 'COMPLETED_CLOSED')}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 border border-emerald-500/30 font-bold text-[11px] cursor-pointer"
                                >
                                  Complete / Disburse ✔
                                </button>
                              )}
                              {['COMPLETED_CLOSED', 'CONVERTED_DISBURSED'].includes(lead.status) && (
                                <span className="text-[11px] font-bold text-emerald-700">
                                  🎉 Disbursed
                                </span>
                              )}
                            </td>

                            {/* Actions */}
                            <td className="px-4 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                              <a
                                href={`tel:${lead.phone}`}
                                className="px-2.5 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-700 border border-emerald-500/30 font-bold text-xs inline-flex items-center gap-1"
                                title="Call customer via phone"
                              >
                                📞
                              </a>
                              <a
                                href={`https://wa.me/${lead.phone.replace(/\D/g, '')}?text=Dear%20${encodeURIComponent(lead.customerName)},%20Greetings%20from%20VGS%20Finance.%20Your%20loan%20enquiry%20(${lead.id})%20for%20${encodeURIComponent(lead.productName)}%20is%20currently%20under%20review.`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2.5 py-1.5 rounded-lg bg-green-50 hover:bg-green-100 text-green-700 border border-green-200 font-bold text-xs inline-flex items-center gap-1"
                                title="Chat with borrower on WhatsApp"
                              >
                                💬
                              </a>
                              <button
                                onClick={() => {
                                  setSelectedLead(lead);
                                  setFollowUpNewStatus(lead.status);
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-[#0A5C80] hover:bg-[#084E6D] text-white font-bold text-xs cursor-pointer shadow-sm"
                              >
                                👁️ Details ({lead.followUps?.length || 0})
                              </button>
                              <button
                                onClick={() => handleOpenBankRoutingModal(lead)}
                                className="px-2.5 py-1.5 rounded-lg bg-sky-600/20 hover:bg-sky-600/40 text-sky-700 border border-sky-500/30 font-bold text-xs cursor-pointer"
                                title="Route to Bank / NBFC"
                              >
                                🏦 Bank
                              </button>
                              <button
                                onClick={() => {
                                  setEditingLeadId(lead.id);
                                  setLeadCrudForm({
                                    customerName: lead.customerName || '',
                                    phone: lead.phone || '',
                                    email: lead.email || '',
                                    city: lead.city || '',
                                    productName: lead.productName || 'Personal Loan',
                                    requestedAmount: lead.requestedAmount || 0,
                                    employmentType: lead.employmentType || 'Salaried',
                                    monthlyIncome: lead.monthlyIncome || 0,
                                    tenureMonths: lead.tenureMonths || 36,
                                    status: lead.status || 'NEW_ENQUIRY',
                                    notes: lead.notes || ''
                                  });
                                  setShowLeadCrudModal(true);
                                }}
                                className="px-2 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 font-bold text-xs cursor-pointer"
                                title="Edit Loan Request"
                              >
                                ✏️
                              </button>
                              {isSuperAdmin && (
                                <button
                                  onClick={() => handleDeleteLead(lead.id)}
                                  className="px-2 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs cursor-pointer"
                                  title="Delete Loan Request"
                                >
                                  🗑️
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: Stage Reports & Funnel Analysis */}
          {activeAdminTab === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white border border-slate-200 p-5 rounded-2xl">
                <div>
                  <h2 className="text-base font-black text-[#041E2B]">📊 Reports & Analytics</h2>
                  <p className="text-xs text-slate-500">Live loan pipeline conversion, disbursed volume, and downloadable CSV report.</p>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadCsvReport}
                  className="px-4 py-2 rounded-xl bg-[#0A5C80] hover:bg-[#041E2B] text-white text-xs font-bold cursor-pointer shadow-sm"
                >
                  📥 Download CSV Report
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-200 p-5 rounded-2xl">
                  <div className="text-xs uppercase text-slate-500 font-bold">Total Enquiries</div>
                  <div className="text-3xl font-black text-slate-900 mt-1">{reports?.metrics?.totalLeads || 0}</div>
                  <div className="text-xs text-sky-700 mt-1">Total Leads In Database</div>
                </div>

                <div className="bg-white border border-slate-200 p-5 rounded-2xl">
                  <div className="text-xs uppercase text-slate-500 font-bold">Completed / Closed</div>
                  <div className="text-3xl font-black text-emerald-700 mt-1">
                    {reports?.metrics?.stageCounts?.COMPLETED_CLOSED || 0}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">Conversion: {reports?.metrics?.conversionRate || '0%'}</div>
                </div>

                <div className="bg-white border border-slate-200 p-5 rounded-2xl">
                  <div className="text-xs uppercase text-slate-500 font-bold">Pipeline Requested</div>
                  <div className="text-2xl font-black text-amber-700 mt-1">
                    {formatCurrency(reports?.metrics?.totalRequestedVolume)}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">Across all loan applications</div>
                </div>

                <div className="bg-white border border-slate-200 p-5 rounded-2xl">
                  <div className="text-xs uppercase text-slate-500 font-bold">Disbursed Capital</div>
                  <div className="text-2xl font-black text-emerald-700 mt-1">
                    {formatCurrency(reports?.metrics?.totalDisbursedVolume)}
                  </div>
                  <div className="text-xs text-emerald-700 mt-1">Completed Loans Volume</div>
                </div>
              </div>

              {/* Funnel Stage Visualization */}
              <div className="bg-white border border-slate-200 p-6 rounded-3xl space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                  Phase 4 Funnel Conversion Analysis
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                  {phase4Stages.map((st) => {
                    const count = reports?.metrics?.stageCounts?.[st.key] || 0;
                    const total = reports?.metrics?.totalLeads || 1;
                    const pct = Math.round((count / total) * 100);

                    return (
                      <div key={st.key} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-2">
                        <div className="text-2xl">{st.icon}</div>
                        <div className="text-xs font-bold text-slate-900">{st.label.split('. ')[1]}</div>
                        <div className="text-xl font-black text-emerald-700">{count}</div>
                        <div className="text-[11px] text-slate-500">{pct}% of pipeline</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB: Disbursement & EMI Repayments */}
          {activeAdminTab === 'repayments' && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 p-6 rounded-3xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-lg font-black text-[#041E2B]">💳 Manage Disbursements, EMI Collections & Overdue Payments</h2>
                  <p className="text-xs text-slate-500">Track active disbursed loans, record monthly EMI payments, and flag overdue accounts.</p>
                </div>
                <div className="flex flex-wrap gap-2 text-xs font-bold">
                  <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Active Loans: {loansList.length}
                  </span>
                  <span className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200">
                    Overdue: {loansList.filter((ln) => ln.status === 'OVERDUE').length}
                  </span>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-700">
                    <thead className="bg-slate-100 uppercase text-[10px] text-slate-600 font-bold border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-3">Loan ID</th>
                        <th className="px-4 py-3">Borrower</th>
                        <th className="px-4 py-3">Loan & Disbursed Amt</th>
                        <th className="px-4 py-3">Monthly EMI</th>
                        <th className="px-4 py-3">EMIs Paid</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/70">
                      {loansList.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-4 py-10 text-center text-slate-400 font-semibold">
                            No disbursed loans yet. Approve a loan application to create a loan account.
                          </td>
                        </tr>
                      ) : (
                        loansList.map((ln) => {
                          const paid = Number(ln.emisPaid) || 0;
                          const total = Number(ln.tenureMonths) || 36;
                          return (
                            <tr key={ln.id} className="hover:bg-slate-50">
                              <td className="px-4 py-3 font-black text-[#0A5C80]">{ln.id}</td>
                              <td className="px-4 py-3">
                                <div className="font-bold text-slate-900">{ln.borrowerName || 'Customer'}</div>
                                <div className="text-[10px] text-slate-500">{ln.phone || ''}</div>
                              </td>
                              <td className="px-4 py-3">
                                <div className="font-bold">{ln.loanType}</div>
                                <div className="text-xs font-black text-[#041E2B]">{formatCurrency(ln.amount)} @ {ln.interestRate}%</div>
                              </td>
                              <td className="px-4 py-3 font-black text-[#466E18]">{formatCurrency(ln.monthlyEmi || 0)}/mo</td>
                              <td className="px-4 py-3">
                                <div className="font-bold">{paid} / {total}</div>
                                <div className="text-[10px] text-slate-400">{ln.lastPaymentDate || 'No payment yet'}</div>
                              </td>
                              <td className="px-4 py-3">
                                <select
                                  value={ln.status || 'ACTIVE'}
                                  onChange={(e) => handleUpdateLoanStatus(ln.id, e.target.value)}
                                  className={`px-2 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${ln.status === 'OVERDUE'
                                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                                    : ln.status === 'CLOSED'
                                      ? 'bg-slate-100 text-slate-600 border-slate-300'
                                      : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    }`}
                                >
                                  <option value="ACTIVE">ACTIVE</option>
                                  <option value="OVERDUE">OVERDUE</option>
                                  <option value="CLOSED">CLOSED</option>
                                </select>
                              </td>
                              <td className="px-4 py-3 text-right whitespace-nowrap">
                                <button
                                  type="button"
                                  disabled={ln.status === 'CLOSED'}
                                  onClick={() => handleRecordEmiPayment(ln.id)}
                                  className="px-3 py-1.5 rounded-lg bg-[#6EA928] hover:bg-[#5c8f20] disabled:opacity-40 text-white text-[11px] font-bold cursor-pointer"
                                >
                                  + Record EMI Payment
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB: Interest Rate Management */}
          {activeAdminTab === 'rates' && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 p-6 rounded-3xl">
                <h2 className="text-lg font-black text-[#041E2B]">📈 Interest Rate Management</h2>
                <p className="text-xs text-slate-500 mt-0.5">Adjust base interest rates (% p.a.) across all loan products in real time.</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <table className="w-full text-left text-xs text-slate-700">
                  <thead className="bg-slate-100 uppercase text-[10px] text-slate-600 font-bold border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">Loan Product</th>
                      <th className="px-4 py-3">Amount Range</th>
                      <th className="px-4 py-3">Current Rate (% p.a.)</th>
                      <th className="px-4 py-3">Update Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70">
                    {products.map((prod) => (
                      <tr key={prod.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-bold text-[#041E2B]">{prod.name}</td>
                        <td className="px-4 py-3 text-slate-500">{formatCurrency(prod.minAmount)} – {formatCurrency(prod.maxAmount)}</td>
                        <td className="px-4 py-3 font-black text-[#0A5C80]">{prod.interestRate}% p.a.</td>
                        <td className="px-4 py-3 flex items-center gap-2">
                          <input
                            type="number"
                            step="0.05"
                            value={rateDrafts[prod.id] ?? prod.interestRate}
                            onChange={(e) => setRateDrafts({ ...rateDrafts, [prod.id]: e.target.value })}
                            className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                          />
                          <button
                            type="button"
                            onClick={() => handleQuickRateUpdate(prod, rateDrafts[prod.id] ?? prod.interestRate)}
                            className="px-3 py-1.5 rounded-lg bg-[#0A5C80] hover:bg-[#041E2B] text-white text-xs font-bold cursor-pointer"
                          >
                            Update Rate
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: Products (Inline Create / Edit / View Page + List of Loans) */}
          {activeAdminTab === 'products' && (
            <div className="space-y-6">
              {productViewMode !== 'list' ? (
                <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-lg space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setProductViewMode('list');
                          setViewingProduct(null);
                          setEditingProductId(null);
                        }}
                        className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer transition-colors"
                      >
                        ← Back to Loans List
                      </button>
                      <div>
                        <h2 className="text-lg font-black text-[#041E2B]">
                          {productViewMode === 'view'
                            ? `👁️ ${viewingProduct?.name || 'Loan Product Details'}`
                            : productViewMode === 'edit'
                              ? '✏️ Edit Loan Product'
                              : '⚙️ Create New Loan Product'}
                        </h2>
                        <p className="text-xs text-slate-500">
                          {productViewMode === 'view'
                            ? 'Complete loan specifications synced with database & user portal'
                            : 'Changes save directly to database and update on user website'}
                        </p>
                      </div>
                    </div>
                    {productViewMode === 'view' && viewingProduct && (
                      <button
                        type="button"
                        onClick={() => {
                          const p = viewingProduct;
                          setEditingProductId(p.id);
                          setNewProductForm({
                            name: p.name || '',
                            categoryId: p.categoryId || 'cat-personal',
                            interestRate: p.interestRate ?? 11.5,
                            minAmount: p.minAmount || 50000,
                            maxAmount: p.maxAmount || 1500000,
                            minTenure: p.minTenure || 12,
                            maxTenure: p.maxTenure || 60,
                            tagline: p.tagline || '',
                            processingFee: p.processingFee || '1.5% + GST',
                            documentsRequired: Array.isArray(p.documentsRequired) ? p.documentsRequired.join(', ') : (p.documentsRequired || ''),
                            features: Array.isArray(p.features) ? p.features.join(', ') : (p.features || '')
                          });
                          setProductViewMode('edit');
                        }}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0A5C80] to-[#6EA928] text-white text-xs font-bold cursor-pointer shadow-md"
                      >
                        ✏️ Edit This Loan
                      </button>
                    )}
                  </div>

                  {productViewMode === 'view' && viewingProduct ? (
                    <div className="space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                          <div className="text-[10px] font-bold uppercase text-slate-400">Category</div>
                          <div className="font-black text-[#0A5C80] text-sm mt-1">
                            {categories.find((c) => c.id === viewingProduct.categoryId)?.name || viewingProduct.categoryName || 'Retail & Finance'}
                          </div>
                        </div>
                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                          <div className="text-[10px] font-bold uppercase text-slate-400">Interest Rate & Fee</div>
                          <div className="font-black text-[#466E18] text-sm mt-1">
                            {viewingProduct.interestRate}% p.a. • {viewingProduct.processingFee || '1.5% + GST'}
                          </div>
                        </div>
                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                          <div className="text-[10px] font-bold uppercase text-slate-400">Sanction Limit</div>
                          <div className="font-black text-[#041E2B] text-sm mt-1">
                            {formatCurrency(viewingProduct.minAmount)} - {formatCurrency(viewingProduct.maxAmount)}
                          </div>
                        </div>
                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                          <div className="text-[10px] font-bold uppercase text-slate-400">Tenure</div>
                          <div className="font-black text-[#0A5C80] text-sm mt-1">
                            {viewingProduct.minTenure} - {viewingProduct.maxTenure} Months
                          </div>
                        </div>
                      </div>

                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                        <div className="text-[10px] font-bold uppercase text-slate-400">Tagline / Summary</div>
                        <div className="text-xs sm:text-sm text-slate-700 font-medium">{viewingProduct.tagline || 'Tailored financing solution'}</div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                          <div className="text-xs font-black text-[#041E2B]">📄 Required Documents</div>
                          <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1">
                            {(Array.isArray(viewingProduct.documentsRequired)
                              ? viewingProduct.documentsRequired
                              : String(viewingProduct.documentsRequired || 'Aadhaar, PAN, Bank Statement').split(',')
                            ).map((doc, i) => (
                              <li key={i}>{String(doc).trim()}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                          <div className="text-xs font-black text-[#466E18]">✨ Key Features & Sub-Loans</div>
                          <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1">
                            {(Array.isArray(viewingProduct.features)
                              ? viewingProduct.features
                              : String(viewingProduct.features || 'Fast Approval').split(',')
                            ).map((ft, i) => (
                              <li key={i}>{String(ft).trim()}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Product Name *</label>
                          <input type="text" required value={newProductForm.name} onChange={(e) => setNewProductForm({ ...newProductForm, name: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5" />
                        </div>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Category</label>
                          <select value={newProductForm.categoryId} onChange={(e) => setNewProductForm({ ...newProductForm, categoryId: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5">
                            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Interest Rate (% p.a.) *</label>
                          <input type="number" step="0.05" required value={newProductForm.interestRate} onChange={(e) => setNewProductForm({ ...newProductForm, interestRate: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5" />
                        </div>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Processing Fee</label>
                          <input type="text" value={newProductForm.processingFee || ''} onChange={(e) => setNewProductForm({ ...newProductForm, processingFee: e.target.value })} placeholder="e.g. 1.5% + GST" className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5" />
                        </div>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Min Amount (₹) *</label>
                          <input type="number" required value={newProductForm.minAmount} onChange={(e) => setNewProductForm({ ...newProductForm, minAmount: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5" />
                        </div>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Max Amount (₹) *</label>
                          <input type="number" required value={newProductForm.maxAmount} onChange={(e) => setNewProductForm({ ...newProductForm, maxAmount: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5" />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Min Tenure (Months)</label>
                          <input type="number" value={newProductForm.minTenure} onChange={(e) => setNewProductForm({ ...newProductForm, minTenure: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5" />
                        </div>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Max Tenure (Months)</label>
                          <input type="number" value={newProductForm.maxTenure} onChange={(e) => setNewProductForm({ ...newProductForm, maxTenure: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5" />
                        </div>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Tagline</label>
                          <input type="text" value={newProductForm.tagline} onChange={(e) => setNewProductForm({ ...newProductForm, tagline: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5" />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Documents Required (comma separated)</label>
                          <textarea rows={2} value={newProductForm.documentsRequired || ''} onChange={(e) => setNewProductForm({ ...newProductForm, documentsRequired: e.target.value })} placeholder="Aadhaar Card, PAN Card, 6 Months Bank Statement" className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5" />
                        </div>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Key Features (comma separated)</label>
                          <textarea rows={2} value={newProductForm.features || ''} onChange={(e) => setNewProductForm({ ...newProductForm, features: e.target.value })} placeholder="Instant Approval, Zero Hidden Fees" className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5" />
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
                        <button
                          type="button"
                          onClick={() => {
                            setProductViewMode('list');
                            setEditingProductId(null);
                          }}
                          className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 font-bold text-slate-700 cursor-pointer"
                        >
                          Cancel & Back to List
                        </button>
                        <button
                          type="submit"
                          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#0A5C80] to-[#6EA928] text-white font-bold cursor-pointer shadow-md"
                        >
                          {editingProductId ? '✔ Update Product & Return to List' : '✔ Create Product & Return to List'}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              ) : (
                <>
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div>
                      <h2 className="text-lg font-black text-[#041E2B]">Main Loan & Sub-Loan Portfolio Tables</h2>
                      <p className="text-xs text-slate-500">Structured view of loan categories, main loan products, sub-loan variants, rates, and limits</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => {
                          setEditingCategoryId(null);
                          setNewCategoryForm({ name: '', icon: '📄', description: '' });
                          setShowAddCategory(true);
                        }}
                        className="px-3.5 py-2 bg-white hover:bg-slate-50 text-[#0A5C80] border border-[#0A5C80]/30 rounded-xl text-xs font-bold cursor-pointer shadow-xs"
                      >
                        + Add Category
                      </button>
                      <button
                        onClick={() => {
                          setEditingProductId(null);
                          setNewProductForm({
                            name: '', categoryId: categories[0]?.id || 'cat-personal',
                            interestRate: 11.5, minAmount: 50000, maxAmount: 1500000,
                            minTenure: 12, maxTenure: 60, tagline: '',
                            processingFee: '1.5% + GST',
                            documentsRequired: 'Aadhaar Card & PAN Card, Income Proof, 6 Months Bank Statement',
                            features: 'Quick Verification, Instant Approval'
                          });
                          setProductViewMode('create');
                        }}
                        className="px-4 py-2 bg-gradient-to-r from-[#0A5C80] to-[#6EA928] hover:opacity-95 rounded-xl text-xs font-bold text-white cursor-pointer shadow-md"
                      >
                        + Add New Loan Product
                      </button>
                    </div>
                  </div>

                  {/* Table 1: Main Loan Products Master Table */}
                  <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-lg shadow-slate-200/50">
                    <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                      <h3 className="text-sm font-black text-[#041E2B]">📊 Main Loans Master Table</h3>
                      <span className="text-[11px] font-bold text-[#0A5C80] bg-[#0A5C80]/10 px-2.5 py-0.5 rounded-full">
                        {products.length} Main Loans
                      </span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs text-slate-700">
                        <thead className="bg-gradient-to-r from-[#041E2B] to-[#0A5C80] uppercase text-[11px] text-white font-bold tracking-wide">
                          <tr>
                            <th className="px-4 py-3">Main Loan Product</th>
                            <th className="px-4 py-3">Category</th>
                            <th className="px-4 py-3">Rate & Fee</th>
                            <th className="px-4 py-3">Limits & Tenure</th>
                            <th className="px-4 py-3">Required Documents & Features</th>
                            <th className="px-4 py-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200/80">
                          {products.map((p) => {
                            const cat = categories.find((c) => c.id === p.categoryId);
                            return (
                              <tr key={p.id} className="hover:bg-slate-50 transition-colors align-top">
                                <td className="px-4 py-3.5 min-w-[180px]">
                                  <div className="font-bold text-[#041E2B] text-sm">{p.name}</div>
                                  <div className="text-[11px] text-slate-500 mt-0.5">{p.tagline}</div>
                                </td>
                                <td className="px-4 py-3.5 whitespace-nowrap">
                                  <span className="px-2.5 py-1 rounded-lg bg-[#0A5C80]/10 text-[#0A5C80] border border-[#0A5C80]/20 text-[11px] font-bold">
                                    {cat?.name || p.categoryName || 'Retail & Finance'}
                                  </span>
                                </td>
                                <td className="px-4 py-3.5 whitespace-nowrap">
                                  <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 font-black inline-block">
                                    {p.interestRate}% p.a.
                                  </span>
                                  <div className="text-[10px] text-slate-500 mt-1 font-semibold">
                                    Fee: {p.processingFee || '1.5% + GST'}
                                  </div>
                                </td>
                                <td className="px-4 py-3.5 whitespace-nowrap">
                                  <div className="font-bold text-slate-900">{formatCurrency(p.minAmount)} - {formatCurrency(p.maxAmount)}</div>
                                  <div className="text-[11px] font-bold text-[#0A5C80] mt-0.5">{p.minTenure} - {p.maxTenure} Months</div>
                                </td>
                                <td className="px-4 py-3.5 min-w-[220px] max-w-[280px]">
                                  <div className="text-[10px] text-slate-600 space-y-0.5">
                                    <div>
                                      <span className="font-bold text-[#041E2B]">Docs: </span>
                                      {Array.isArray(p.documentsRequired) ? p.documentsRequired.join(', ') : (p.documentsRequired || 'Aadhaar, PAN, Bank Statement')}
                                    </div>
                                    <div>
                                      <span className="font-bold text-[#466E18]">Features: </span>
                                      {Array.isArray(p.features) ? p.features.join(', ') : (p.features || 'Fast Approval')}
                                    </div>
                                  </div>
                                </td>
                                <td className="px-4 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                                  <button
                                    onClick={() => {
                                      setViewingProduct(p);
                                      setProductViewMode('view');
                                    }}
                                    className="px-2 py-1 rounded-lg bg-[#0A5C80]/10 hover:bg-[#0A5C80]/20 text-[#0A5C80] border border-[#0A5C80]/30 font-bold text-xs cursor-pointer"
                                    title="View Full Loan Details"
                                  >
                                    👁️
                                  </button>
                                  <button
                                    onClick={() => {
                                      setEditingProductId(p.id);
                                      setNewProductForm({
                                        name: p.name || '',
                                        categoryId: p.categoryId || 'cat-personal',
                                        interestRate: p.interestRate ?? 11.5,
                                        minAmount: p.minAmount || 50000,
                                        maxAmount: p.maxAmount || 1500000,
                                        minTenure: p.minTenure || 12,
                                        maxTenure: p.maxTenure || 60,
                                        tagline: p.tagline || '',
                                        processingFee: p.processingFee || '1.5% + GST',
                                        documentsRequired: Array.isArray(p.documentsRequired) ? p.documentsRequired.join(', ') : (p.documentsRequired || ''),
                                        features: Array.isArray(p.features) ? p.features.join(', ') : (p.features || '')
                                      });
                                      setProductViewMode('edit');
                                    }}
                                    className="px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 font-bold text-xs cursor-pointer"
                                    title="Edit Product"
                                  >
                                    ✏️
                                  </button>
                                  <button
                                    onClick={() => handleDeleteProduct(p.id)}
                                    className="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs cursor-pointer"
                                    title="Delete Product"
                                  >
                                    🗑️
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Table 2: Loan Categories Summary Table */}
                  {categories.length > 0 && (
                    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-md">
                      <div className="px-5 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                        <h3 className="text-sm font-black text-[#041E2B]">🗂️ Loan Categories Table</h3>
                        <span className="text-[11px] font-bold text-[#466E18] bg-[#6EA928]/15 px-2.5 py-0.5 rounded-full">
                          {categories.length} Categories
                        </span>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs text-slate-700">
                          <thead className="bg-slate-100 uppercase text-[11px] text-slate-600 border-b border-slate-200 font-bold">
                            <tr>
                              <th className="px-4 py-3">Category ID</th>
                              <th className="px-4 py-3">Category Name</th>
                              <th className="px-4 py-3">Linked Main Loans</th>
                              <th className="px-4 py-3">Status</th>
                              <th className="px-4 py-3 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200/70">
                            {categories.map((c) => {
                              const linkedCount = products.filter((p) => p.categoryId === c.id).length;
                              return (
                                <tr key={c.id} className="hover:bg-slate-50">
                                  <td className="px-4 py-3 font-mono text-[#0A5C80] font-bold">{c.id}</td>
                                  <td className="px-4 py-3 font-bold text-slate-900">{c.name}</td>
                                  <td className="px-4 py-3 font-semibold text-slate-600">{linkedCount} Products</td>
                                  <td className="px-4 py-3">
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                                      Active
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                                    <button
                                      onClick={() => {
                                        setEditingCategoryId(c.id);
                                        setNewCategoryForm({ name: c.name || '', icon: c.icon || '📄', description: c.description || '' });
                                        setShowAddCategory(true);
                                      }}
                                      className="px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 font-bold text-xs cursor-pointer"
                                      title="Edit Category"
                                    >
                                      ✏️
                                    </button>
                                    <button
                                      onClick={() => handleDeleteCategory(c.id)}
                                      className="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs cursor-pointer"
                                      title="Delete Category"
                                    >
                                      🗑️
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                  {/* Table 3: Active / Disbursed Loans Table (`loans` DB Table) */}
                  <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-md">
                    <div className="px-5 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-black text-[#041E2B]">💳 Active & Disbursed Loans (`loans` Table)</h3>
                        <p className="text-[11px] text-slate-500">All user-side loan schemes synced with the database `loans` table</p>
                      </div>
                      <span className="text-[11px] font-bold text-[#0A5C80] bg-[#0A5C80]/10 px-2.5 py-0.5 rounded-full">
                        {loansList.length} Loans
                      </span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs text-slate-700">
                        <thead className="bg-slate-100 uppercase text-[11px] text-slate-600 border-b border-slate-200 font-bold">
                          <tr>
                            <th className="px-4 py-3">Loan ID</th>
                            <th className="px-4 py-3">Loan Type</th>
                            <th className="px-4 py-3">Amount</th>
                            <th className="px-4 py-3">Rate & Tenure</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200/70">
                          {loansList.map((ln) => (
                            <tr key={ln.id} className="hover:bg-slate-50">
                              <td className="px-4 py-3 font-mono font-bold text-[#0A5C80]">{ln.id}</td>
                              <td className="px-4 py-3 font-bold text-slate-900">{ln.loanType}</td>
                              <td className="px-4 py-3 font-black text-[#041E2B]">{formatCurrency(ln.amount)}</td>
                              <td className="px-4 py-3 font-semibold text-slate-600">{ln.interestRate}% • {ln.tenureMonths}M</td>
                              <td className="px-4 py-3">
                                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                                  {ln.status || 'ACTIVE'}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-right">
                                <button
                                  onClick={async () => {
                                    if (!confirm('Delete this loan record?')) return;
                                    const res = await fetch(`${API_BASE_URL}/api/loans/${ln.id}`, { method: 'DELETE' });
                                    if (res.ok) fetchAdminData();
                                  }}
                                  className="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs cursor-pointer"
                                  title="Delete Loan Record"
                                >
                                  🗑️
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* TAB 3B: Dedicated Sub-Loans Table Page (Live Database `sub_loans`) */}
          {activeAdminTab === 'subloans' && (
              <div className="space-y-6">
                {viewingSubLoan ? (
                  <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-lg space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setViewingSubLoan(null)}
                          className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                        >
                          ← Back to Sub-Loans List
                        </button>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xl">{viewingSubLoan.icon || '💳'}</span>
                            <h2 className="text-lg font-black text-[#041E2B]">{viewingSubLoan.title}</h2>
                          </div>
                          <p className="text-xs text-slate-500">
                            {viewingSubLoan.id} • Parent Loan: <span className="font-bold text-[#0A5C80]">{viewingSubLoan.parentLoanName}</span>
                          </p>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-[#6EA928]/15 text-[#466E18] border border-[#6EA928]/35 text-xs font-bold">
                        {viewingSubLoan.tag}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                        <div className="text-[10px] font-bold uppercase text-slate-400">Interest Rate</div>
                        <div className="text-base font-black text-[#466E18] mt-1">{viewingSubLoan.rate}</div>
                      </div>
                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                        <div className="text-[10px] font-bold uppercase text-slate-400">Sanction Limit</div>
                        <div className="text-base font-black text-[#041E2B] mt-1">{viewingSubLoan.sanctionLimit}</div>
                      </div>
                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                        <div className="text-[10px] font-bold uppercase text-slate-400">Repayment Tenure</div>
                        <div className="text-base font-black text-[#0A5C80] mt-1">{viewingSubLoan.tenure}</div>
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                      <div className="text-[10px] font-bold uppercase text-slate-400">Full Description</div>
                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                        {viewingSubLoan.description || 'Specialized loan facility tailored for customer needs.'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <h2 className="text-lg font-black text-[#041E2B]">🧩 Related Specialized Sub-Loans (Live Database)</h2>
                    <p className="text-xs text-slate-500">All related specialized loan options shown on loan detail pages, synced with the `sub_loans` database table</p>
                  </div>
                  <span className="px-3.5 py-1.5 rounded-xl bg-[#6EA928]/15 text-[#466E18] border border-[#6EA928]/35 text-xs font-black">
                    Total Sub-Loans: {subLoansList.length}
                  </span>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-lg shadow-slate-200/50">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-700">
                      <thead className="bg-gradient-to-r from-[#041E2B] via-[#0A5C80] to-[#1D6F42] uppercase text-[11px] text-white font-bold tracking-wide">
                        <tr>
                          <th className="px-4 py-3.5">Sub-Loan ID</th>
                          <th className="px-4 py-3.5">Related Specialized Loan Option</th>
                          <th className="px-4 py-3.5">Parent Main Loan</th>
                          <th className="px-4 py-3.5">Rate, Limit & Tenure</th>
                          <th className="px-4 py-3.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/80">
                        {subLoansList.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="px-4 py-10 text-center text-slate-400 font-semibold">
                              No sub-loans found in database.
                            </td>
                          </tr>
                        ) : (
                          subLoansList.map((sl) => {
                            return (
                              <tr key={sl.id} className="hover:bg-slate-50 transition-colors">
                                <td className="px-4 py-3.5 font-mono font-bold text-[#0A5C80] whitespace-nowrap">{sl.id}</td>
                                <td className="px-4 py-3.5">
                                  <div className="flex items-center gap-2.5">
                                    <span className="text-base shrink-0">{sl.icon || '💳'}</span>
                                    <span className="font-bold text-[#041E2B]">{sl.title}</span>
                                    <span className="px-2 py-0.5 rounded-full bg-[#6EA928]/15 text-[#466E18] border border-[#6EA928]/35 font-bold text-[9px] whitespace-nowrap shrink-0">
                                      {sl.tag}
                                    </span>
                                  </div>
                                </td>
                                <td className="px-4 py-3.5 font-bold text-[#0A5C80] whitespace-nowrap">{sl.parentLoanName}</td>
                                <td className="px-4 py-3.5 whitespace-nowrap">
                                  <div className="font-bold text-[#466E18]">{sl.rate}</div>
                                  <div className="text-[11px] text-slate-500">{sl.sanctionLimit} • {sl.tenure}</div>
                                </td>
                                <td className="px-4 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                                  <button
                                    type="button"
                                    onClick={() => setViewingSubLoan(sl)}
                                    className="px-2.5 py-1 rounded-lg bg-[#0A5C80]/10 hover:bg-[#0A5C80]/20 text-[#0A5C80] font-bold text-[11px] cursor-pointer"
                                  >
                                    👁️ View
                                  </button>
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      if (!window.confirm(`Delete sub-loan "${sl.title}"?`)) return;
                                      const res = await fetch(`${API_BASE_URL}/api/sub-loans/${sl.id}`, { method: 'DELETE' });
                                      if ((await res.json()).success) fetchAdminData();
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-[11px] cursor-pointer"
                                  >
                                    🗑️ Delete
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
                  </>
                )}
              </div>
          )}

          {/* TAB 4: Partners */}
          {activeAdminTab === 'partners' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Partner / Bank / NBFC Information Management</h2>
                  <p className="text-xs text-slate-500">Manage participating financial institutions</p>
                </div>
                <button
                  onClick={() => {
                    setEditingPartnerId(null);
                    setNewPartnerForm({ name: '', code: '', type: 'Private Bank', logoText: '', maxLtv: '85%', approvalRate: '95%' });
                    setShowAddPartner(true);
                  }}
                  className="px-4 py-2 bg-gradient-to-r from-[#0A5C80] to-[#6EA928] hover:opacity-95 rounded-xl text-xs font-bold text-white cursor-pointer shadow-md"
                >
                  + Add Partner Bank / NBFC
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {partners.map((pt) => (
                  <div key={pt.id} className="bg-white border border-slate-200 p-5 rounded-2xl flex flex-col justify-between space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-300 flex items-center justify-center font-bold text-slate-900">
                          {pt.logoText}
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 text-sm">{pt.name}</h4>
                          <span className="text-[11px] text-slate-500">{pt.type}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            setEditingPartnerId(pt.id);
                            setNewPartnerForm({
                              name: pt.name || '',
                              code: pt.code || '',
                              type: pt.type || 'Private Bank',
                              logoText: pt.logoText || '',
                              maxLtv: pt.maxLtv || '85%',
                              approvalRate: pt.approvalRate || '95%'
                            });
                            setShowAddPartner(true);
                          }}
                          className="px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 text-xs cursor-pointer"
                          title="Edit Partner"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => handleDeletePartner(pt.id)}
                          className="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs cursor-pointer"
                          title="Delete Partner"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-200 text-slate-700">
                      <div>Max LTV: <span className="font-bold text-emerald-700">{pt.maxLtv}</span></div>
                      <div>Approval Rate: <span className="font-bold text-sky-700">{pt.approvalRate}</span></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: Customer Profiles & Accounts (Customer Tables) */}
          {activeAdminTab === 'customers' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <span>👤</span> Customer Profiles & KYC Management
                    <span className="text-[10px] bg-indigo-500/20 text-indigo-700 border border-indigo-500/30 px-2.5 py-0.5 rounded-full font-bold">
                      Database Layer: Customer Tables
                    </span>
                  </h2>
                  <p className="text-xs text-slate-500">Borrower profile directory, CIBIL credit scores, KYC status, and linked enquiries</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-emerald-700 font-bold bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/20">
                    Total Borrowers: {customers.length}
                  </span>
                  <button
                    onClick={() => {
                      setEditingCustomerId(null);
                      setCustomerCrudForm({
                        fullName: '', phone: '', email: '', city: 'Hyderabad',
                        employmentType: 'Salaried', monthlyIncome: 50000, cibilScore: 750, kycStatus: 'PENDING'
                      });
                      setShowCustomerCrudModal(true);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#0A5C80] to-[#6EA928] text-white text-xs font-bold cursor-pointer shadow-sm"
                  >
                    + Add Customer
                  </button>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-700">
                    <thead className="bg-slate-100 uppercase text-[11px] text-slate-500 border-b border-slate-200 font-bold">
                      <tr>
                        <th className="px-4 py-3.5">Customer ID</th>
                        <th className="px-4 py-3.5">Borrower Name & Location</th>
                        <th className="px-4 py-3.5">Employment & Income</th>
                        <th className="px-4 py-3.5">CIBIL Score</th>
                        <th className="px-4 py-3.5">KYC Verification</th>
                        <th className="px-4 py-3.5">Loan Applications</th>
                        <th className="px-4 py-3.5 text-right">Direct Outreach</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/60 font-medium">
                      {customers.map((cust) => (
                        <tr key={cust.id} className="hover:bg-slate-100/30 transition-colors">
                          <td className="px-4 py-3.5 font-mono text-indigo-700 font-bold">{cust.id}</td>
                          <td className="px-4 py-3.5">
                            <div className="font-bold text-slate-900 text-sm">{cust.fullName}</div>
                            <div className="text-[11px] text-slate-500 mt-0.5">📞 {cust.phone} • 📍 {cust.city}</div>
                            {cust.email && <div className="text-[10px] text-slate-500">✉️ {cust.email}</div>}
                          </td>
                          <td className="px-4 py-3.5">
                            <div>{cust.employmentType}</div>
                            <div className="text-emerald-700 font-bold">{formatCurrency(cust.monthlyIncome)}/m</div>
                          </td>
                          <td className="px-4 py-3.5">
                            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${cust.cibilScore >= 750 ? 'bg-emerald-500/10 text-emerald-700 border-emerald-500/30' :
                              cust.cibilScore >= 700 ? 'bg-sky-500/10 text-sky-700 border-sky-500/30' :
                                'bg-amber-500/10 text-amber-700 border-amber-500/30'
                              }`}>
                              {cust.cibilScore} Score
                            </span>
                          </td>
                          <td className="px-4 py-3.5">
                            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${cust.kycStatus === 'VERIFIED' ? 'bg-emerald-500/10 text-emerald-700 border-emerald-500/30' :
                              'bg-amber-500/10 text-amber-700 border-amber-500/30'
                              }`}>
                              {cust.kycStatus === 'VERIFIED' ? '✔ KYC Verified' : '⏳ Pending KYC'}
                            </span>
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="font-bold text-slate-900">{cust.totalLoansEnquired || 1} Application(s)</div>
                            <div className="text-[11px] text-emerald-700 font-semibold">{formatCurrency(cust.totalAmountEnquired)}</div>
                          </td>
                          <td className="px-4 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                            <a
                              href={`tel:${cust.phone}`}
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-700 border border-emerald-500/30 font-bold text-xs inline-flex items-center gap-1"
                              title="Call customer"
                            >
                              📞
                            </a>
                            <a
                              href={`https://wa.me/${cust.phone.replace(/\D/g, '')}?text=Dear%20${encodeURIComponent(cust.fullName)},%20Greetings%20from%20VGS%20Finance.%20How%20can%20we%20assist%20you%20with%20your%20loan%20requirements%20today?`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2.5 py-1.5 rounded-lg bg-green-50 hover:bg-green-100 text-green-700 border border-green-200 font-bold text-xs inline-flex items-center gap-1"
                              title="WhatsApp customer"
                            >
                              💬
                            </a>
                            <button
                              onClick={() => {
                                setEditingCustomerId(cust.id);
                                setCustomerCrudForm({
                                  fullName: cust.fullName || '',
                                  phone: cust.phone || '',
                                  email: cust.email || '',
                                  city: cust.city || '',
                                  employmentType: cust.employmentType || 'Salaried',
                                  monthlyIncome: cust.monthlyIncome || 0,
                                  cibilScore: cust.cibilScore || 720,
                                  kycStatus: cust.kycStatus || 'PENDING'
                                });
                                setShowCustomerCrudModal(true);
                              }}
                              className="px-2 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 font-bold text-xs cursor-pointer"
                              title="Edit Customer"
                            >
                              ✏️
                            </button>
                            {isSuperAdmin && (
                              <button
                                onClick={() => handleDeleteCustomer(cust.id)}
                                className="px-2 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs cursor-pointer"
                                title="Delete Customer"
                              >
                                🗑️
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* =========================================================================
            TAB 5B: CUSTOMER UPLOADED DOCUMENTS & ADMIN ACCESS CONTROL
           ========================================================================= */}
          {activeAdminTab === 'documents' && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-md flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-lg font-black text-[#041E2B] flex items-center gap-2">
                    <span>📄</span> Customer Uploaded Documents & Employee Access Control
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Admin decides which employees can view customer documents, and which uploaded documents are visible or hidden from employees.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1.5 rounded-xl bg-[#0A5C80]/10 text-[#0A5C80] text-xs font-bold border border-[#0A5C80]/20">
                    Total Docs: {customerDocs.length}
                  </span>
                  <span className="px-3 py-1.5 rounded-xl bg-[#6EA928]/15 text-[#466E18] text-xs font-bold border border-[#6EA928]/30">
                    Visible to Employees: {customerDocs.filter((d) => d.employeeVisible).length}
                  </span>
                </div>
              </div>

              {/* Section 1: Which Employees Can View Customer Documents */}
              {isSuperAdmin && (
                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                  <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-black text-[#041E2B]">🛡️ Employee Document Viewing Permission</h3>
                      <p className="text-[11px] text-slate-500">Turn ON or OFF whether each employee can open customer-uploaded KYC documents</p>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-700">
                      <thead className="bg-slate-100 uppercase text-[10px] text-slate-600 font-bold border-b border-slate-200">
                        <tr>
                          <th className="px-4 py-3">Employee Name</th>
                          <th className="px-4 py-3">Role</th>
                          <th className="px-4 py-3">Account Status</th>
                          <th className="px-4 py-3">Customer Docs Access</th>
                          <th className="px-4 py-3 text-right">Admin Control</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/70">
                        {adminUsers.map((u) => {
                          const isTopAdmin = u.role === 'SUPER_ADMIN';
                          const perms = Array.isArray(u.permissions) ? u.permissions : [];
                          const canViewDocs = isTopAdmin || perms.includes('ALL') || perms.includes('VIEW_DOCUMENTS');
                          return (
                            <tr key={u.id} className="hover:bg-slate-50">
                              <td className="px-4 py-3">
                                <div className="font-bold text-slate-900">{u.fullName}</div>
                                <div className="text-[10px] text-slate-500">{u.email}</div>
                              </td>
                              <td className="px-4 py-3 font-bold text-[#0A5C80]">{u.role}</td>
                              <td className="px-4 py-3">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${u.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                                  {u.isActive ? 'Active' : 'Suspended'}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                {isTopAdmin ? (
                                  <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold border bg-emerald-50 text-emerald-700 border-emerald-200">
                                    👁️ Full Access (Admin)
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleToggleEmployeeDocPermission(u)}
                                    title="Click to toggle Customer Documents viewing access for this employee"
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition-all ${canViewDocs ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200'}`}
                                  >
                                    {canViewDocs ? '👁️ Allowed to View' : '🔒 Blocked by Admin'}
                                  </button>
                                )}
                              </td>
                              <td className="px-4 py-3 text-right">
                                {isTopAdmin ? (
                                  <span className="text-[10px] font-bold text-slate-400">Super Admin (Always Allowed)</span>
                                ) : (
                                  <button
                                    onClick={() => handleToggleEmployeeDocPermission(u)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${canViewDocs
                                      ? 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200'
                                      : 'bg-[#6EA928] hover:bg-[#5f9321] text-white shadow-xs'
                                      }`}
                                  >
                                    {canViewDocs ? '🔒 Block Employee Access' : '✔ Allow Employee Access'}
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Section 2: Customer Uploaded Documents List */}
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-md">
                <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-black text-[#041E2B]">📂 Uploaded Customer Documents</h3>
                    <p className="text-[11px] text-slate-500">Toggle individual documents to allow or hide them from employees</p>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-700">
                    <thead className="bg-gradient-to-r from-[#041E2B] to-[#0A5C80] text-white uppercase text-[11px] font-bold">
                      <tr>
                        <th className="px-4 py-3">Doc ID & Date</th>
                        <th className="px-4 py-3">Customer & Lead</th>
                        <th className="px-4 py-3">Document Type & File</th>
                        <th className="px-4 py-3">Employee Visibility</th>
                        <th className="px-4 py-3 text-right">View / Admin Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/80">
                      {customerDocs.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-4 py-10 text-center text-slate-400">
                            No customer documents uploaded yet. When customers attach KYC documents in the Loan Enquiry Form, they appear here.
                          </td>
                        </tr>
                      ) : (
                        customerDocs.map((doc) => (
                          <tr key={doc.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-4 py-3 whitespace-nowrap">
                              <div className="font-mono font-bold text-[#0A5C80]">{doc.id}</div>
                              <div className="text-[10px] text-slate-500">
                                {doc.createdAt ? new Date(doc.createdAt).toLocaleDateString('en-IN') : 'Recent'}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="font-bold text-slate-900">{doc.customerName}</div>
                              <div className="text-[11px] text-slate-500">📞 {doc.phone} {doc.leadId ? `• Lead: ${doc.leadId}` : ''}</div>
                            </td>
                            <td className="px-4 py-3">
                              <span className="px-2 py-0.5 rounded-full bg-[#0A5C80]/10 text-[#0A5C80] text-[10px] font-bold">
                                {doc.documentType}
                              </span>
                              <div className="text-[11px] text-slate-700 font-semibold mt-1 truncate max-w-[220px]" title={doc.fileName}>
                                📄 {doc.fileName}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <span className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${doc.employeeVisible
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-amber-50 text-amber-700 border-amber-200'
                                }`}>
                                {doc.employeeVisible ? '👁️ Visible to Employees' : '🔒 Hidden from Employees'}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                              {doc.fileData ? (
                                <button
                                  onClick={() => setPreviewDoc(doc)}
                                  className="px-2.5 py-1.5 rounded-lg bg-[#0A5C80] hover:bg-[#084E6D] text-white text-xs font-bold cursor-pointer"
                                >
                                  👁️ Preview
                                </button>
                              ) : (
                                <span className="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-500 text-xs font-bold border border-slate-200">
                                  🔒 Restricted
                                </span>
                              )}
                              {isSuperAdmin && (
                                <>
                                  <button
                                    onClick={() => handleToggleDocEmployeeVisibility(doc)}
                                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${doc.employeeVisible
                                      ? 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200'
                                      : 'bg-[#6EA928] hover:bg-[#5f9321] text-white'
                                      }`}
                                  >
                                    {doc.employeeVisible ? '🔒 Hide from Employees' : '✔ Allow Employees'}
                                  </button>
                                  <button
                                    onClick={() => handleDeleteDocument(doc.id)}
                                    className="px-2 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs cursor-pointer"
                                    title="Delete Document"
                                  >
                                    🗑️
                                  </button>
                                </>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* =========================================================================
            TAB 6: ADMIN TABLES - STAFF & ROLES MANAGEMENT
           ========================================================================= */}
          {activeAdminTab === 'admins' && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    🛡️ Administrative Staff & Roles Management
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700 font-bold border border-emerald-500/30">
                      admin_users Table
                    </span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Manage executive loan officers, credit underwriting managers, role-based access control (RBAC), and authentication credentials.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setEditingAdminId(null);
                    setNewAdminForm({ username: '', password: '', fullName: '', email: '', phone: '', role: 'LOAN_OFFICER' });
                    setShowAddAdmin(true);
                  }}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-[#0A5C80] to-[#6EA928] hover:opacity-95 text-white shadow-lg transition-all cursor-pointer flex items-center gap-1.5"
                >
                  + Add Administrative Officer
                </button>
              </div>

              <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-700">
                    <thead className="bg-slate-100 uppercase text-[11px] text-slate-500 border-b border-slate-200 font-bold">
                      <tr>
                        <th className="px-4 py-3.5">Staff ID</th>
                        <th className="px-4 py-3.5">Officer Name & Contact</th>
                        <th className="px-4 py-3.5">Username</th>
                        <th className="px-4 py-3.5">Assigned Role</th>
                        <th className="px-4 py-3.5">Customer Docs Access</th>
                        <th className="px-4 py-3.5">Assigned Permissions</th>
                        <th className="px-4 py-3.5">Account Status</th>
                        <th className="px-4 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/60 font-medium">
                      {adminUsers.map((u) => (
                        <tr key={u.id} className="hover:bg-slate-100/30 transition-colors">
                          <td className="px-4 py-3.5 font-mono text-indigo-700 font-bold">{u.id}</td>
                          <td className="px-4 py-3.5">
                            <div className="font-bold text-slate-900 text-sm">{u.fullName}</div>
                            <div className="text-[11px] text-slate-500 mt-0.5">✉️ {u.email} {u.phone && `• 📞 ${u.phone}`}</div>
                          </td>
                          <td className="px-4 py-3.5 font-mono text-slate-700">{u.username}</td>
                          <td className="px-4 py-3.5">
                            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${u.role === 'SUPER_ADMIN' ? 'bg-purple-500/10 text-purple-700 border-purple-500/30' :
                              u.role === 'CREDIT_MANAGER' ? 'bg-sky-500/10 text-sky-700 border-sky-500/30' :
                                'bg-emerald-500/10 text-emerald-700 border-emerald-500/30'
                              }`}>
                              {u.role}
                            </span>
                          </td>
                          <td className="px-4 py-3.5">
                            {(() => {
                              const perms = Array.isArray(u.permissions) ? u.permissions : [];
                              const canViewDocs = u.role === 'SUPER_ADMIN' || perms.includes('ALL') || perms.includes('VIEW_DOCUMENTS');
                              if (u.role === 'SUPER_ADMIN') {
                                return <span className="px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">👁️ Full Access</span>;
                              }
                              return (
                                <button
                                  onClick={() => handleToggleEmployeeDocPermission(u)}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer border ${canViewDocs
                                    ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200'
                                    : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200'
                                    }`}
                                  title="Click to allow or block this employee from viewing customer documents"
                                >
                                  {canViewDocs ? '👁️ Allowed (Click to Block)' : '🔒 Blocked (Click to Allow)'}
                                </button>
                              );
                            })()}
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex flex-wrap gap-1 max-w-xs">
                              {(u.permissions || ['ALL']).map((p, idx) => (
                                <span key={idx} className="px-1.5 py-0.5 rounded bg-slate-50 text-[10px] text-slate-700 border border-slate-300">
                                  {p}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${u.isActive ? 'bg-emerald-500/10 text-emerald-700 border-emerald-500/30' : 'bg-rose-500/10 text-rose-700 border-rose-500/30'
                              }`}>
                              {u.isActive ? '✔ Active' : '✕ Suspended'}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                            <button
                              onClick={() => {
                                setEditingAdminId(u.id);
                                setNewAdminForm({
                                  username: u.username || '',
                                  password: '',
                                  fullName: u.fullName || '',
                                  email: u.email || '',
                                  phone: u.phone || '',
                                  role: u.role || 'LOAN_OFFICER'
                                });
                                setShowAddAdmin(true);
                              }}
                              className="px-2 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 text-xs font-bold cursor-pointer"
                              title="Edit Staff"
                            >
                              ✏️
                            </button>
                            <button
                              onClick={() => handleToggleAdminStatus(u.id, u.isActive)}
                              className="px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-bold cursor-pointer"
                            >
                              {u.isActive ? 'Suspend' : 'Activate'}
                            </button>
                            {u.id !== 'ADM-001' && (
                              <button
                                onClick={() => handleDeleteAdminUser(u.id)}
                                className="px-2 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold cursor-pointer"
                                title="Delete Staff"
                              >
                                🗑️
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* =========================================================================
            TAB 7: WEBSITE CONTENT TABLES - CMS MANAGEMENT
           ========================================================================= */}
          {activeAdminTab === 'cms' && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    📝 Website Content & Corporate Disclosures Management
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700 font-bold border border-emerald-500/30">
                      website_content Table
                    </span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Dynamic administrative control over corporate profile, contact desks, statutory disclaimers, and service settings.
                  </p>
                </div>
                {cmsSaveStatus && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-700 border border-emerald-500/30 text-xs font-bold animate-pulse">
                    {cmsSaveStatus}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Card 1: Company Profile */}
                {webContent.company_profile && (
                  <div className="bg-white border border-slate-200 p-5 rounded-3xl space-y-4 shadow-xl">
                    <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                      <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                        🏛️ Corporate Profile & Details
                      </h3>
                      <span className="text-[10px] font-mono text-slate-500">key: company_profile</span>
                    </div>
                    <div className="space-y-3 text-xs">
                      <div>
                        <label className="text-slate-500 block font-semibold mb-1">Company Registered Name</label>
                        <input
                          type="text"
                          defaultValue={webContent.company_profile.content?.companyName}
                          onChange={(e) => {
                            webContent.company_profile.content.companyName = e.target.value;
                          }}
                          className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="text-slate-500 block font-semibold mb-1">Corporate Tagline</label>
                        <input
                          type="text"
                          defaultValue={webContent.company_profile.content?.tagline}
                          onChange={(e) => {
                            webContent.company_profile.content.tagline = e.target.value;
                          }}
                          className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-slate-500 block font-semibold mb-1">CIN Number</label>
                          <input
                            type="text"
                            defaultValue={webContent.company_profile.content?.cin}
                            onChange={(e) => {
                              webContent.company_profile.content.cin = e.target.value;
                            }}
                            className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
                          />
                        </div>
                        <div>
                          <label className="text-slate-500 block font-semibold mb-1">GST Registration</label>
                          <input
                            type="text"
                            defaultValue={webContent.company_profile.content?.gstNumber}
                            onChange={(e) => {
                              webContent.company_profile.content.gstNumber = e.target.value;
                            }}
                            className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-slate-500 block font-semibold mb-1">Headquarters Address</label>
                        <textarea
                          rows={2}
                          defaultValue={webContent.company_profile.content?.headquarters}
                          onChange={(e) => {
                            webContent.company_profile.content.headquarters = e.target.value;
                          }}
                          className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
                        ></textarea>
                      </div>
                    </div>
                    <button
                      onClick={() => handleSaveWebContent('company_profile', webContent.company_profile.content)}
                      className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-bold text-xs text-white shadow-md cursor-pointer"
                    >
                      💾 Save Corporate Profile
                    </button>
                  </div>
                )}

                {/* Card 2: Contact Desk */}
                {webContent.contact_desk && (
                  <div className="bg-white border border-slate-200 p-5 rounded-3xl space-y-4 shadow-xl">
                    <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                      <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                        📞 Customer Contact & Advisory Desk
                      </h3>
                      <span className="text-[10px] font-mono text-slate-500">key: contact_desk</span>
                    </div>
                    <div className="space-y-3 text-xs">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-slate-500 block font-semibold mb-1">Hotline / Direct Number</label>
                          <input
                            type="text"
                            defaultValue={webContent.contact_desk.content?.hotline}
                            onChange={(e) => {
                              webContent.contact_desk.content.hotline = e.target.value;
                            }}
                            className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
                          />
                        </div>
                        <div>
                          <label className="text-slate-500 block font-semibold mb-1">WhatsApp Advisory Desk</label>
                          <input
                            type="text"
                            defaultValue={webContent.contact_desk.content?.whatsappDesk}
                            onChange={(e) => {
                              webContent.contact_desk.content.whatsappDesk = e.target.value;
                            }}
                            className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-slate-500 block font-semibold mb-1">Customer Support Email</label>
                          <input
                            type="email"
                            defaultValue={webContent.contact_desk.content?.supportEmail}
                            onChange={(e) => {
                              webContent.contact_desk.content.supportEmail = e.target.value;
                            }}
                            className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
                          />
                        </div>
                        <div>
                          <label className="text-slate-500 block font-semibold mb-1">Grievance / Nodal Email</label>
                          <input
                            type="email"
                            defaultValue={webContent.contact_desk.content?.grievanceEmail}
                            onChange={(e) => {
                              webContent.contact_desk.content.grievanceEmail = e.target.value;
                            }}
                            className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-slate-500 block font-semibold mb-1">Operating Working Hours</label>
                        <input
                          type="text"
                          defaultValue={webContent.contact_desk.content?.workingHours}
                          onChange={(e) => {
                            webContent.contact_desk.content.workingHours = e.target.value;
                          }}
                          className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
                        />
                      </div>
                    </div>
                    <button
                      onClick={() => handleSaveWebContent('contact_desk', webContent.contact_desk.content)}
                      className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-bold text-xs text-white shadow-md cursor-pointer"
                    >
                      💾 Save Contact Desk Info
                    </button>
                  </div>
                )}

                {/* Card 3: Regulatory & Indicative Calculations Disclaimer */}
                {webContent.regulatory_disclaimer && (
                  <div className="bg-white border border-slate-200 p-5 rounded-3xl space-y-4 shadow-xl lg:col-span-2">
                    <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                      <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                        ⚖️ Statutory Regulatory & Indicative Calculations Disclaimer
                      </h3>
                      <span className="text-[10px] font-mono text-slate-500">key: regulatory_disclaimer</span>
                    </div>
                    <div className="space-y-3 text-xs">
                      <div>
                        <label className="text-slate-500 block font-semibold mb-1">Mandatory Financial Disclaimer Text</label>
                        <textarea
                          rows={3}
                          defaultValue={webContent.regulatory_disclaimer.content?.disclaimerText}
                          onChange={(e) => {
                            webContent.regulatory_disclaimer.content.disclaimerText = e.target.value;
                          }}
                          className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-mono text-xs"
                        ></textarea>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-slate-500 block font-semibold mb-1">Lending Facilitator (DSA) Policy Note</label>
                          <textarea
                            rows={2}
                            defaultValue={webContent.regulatory_disclaimer.content?.rbiComplianceNote}
                            onChange={(e) => {
                              webContent.regulatory_disclaimer.content.rbiComplianceNote = e.target.value;
                            }}
                            className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 text-xs"
                          ></textarea>
                        </div>
                        <div>
                          <label className="text-slate-500 block font-semibold mb-1">Data Privacy Statement (DPDP Act)</label>
                          <textarea
                            rows={2}
                            defaultValue={webContent.regulatory_disclaimer.content?.dataPrivacyStatement}
                            onChange={(e) => {
                              webContent.regulatory_disclaimer.content.dataPrivacyStatement = e.target.value;
                            }}
                            className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 text-xs"
                          ></textarea>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleSaveWebContent('regulatory_disclaimer', webContent.regulatory_disclaimer.content)}
                      className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-bold text-xs text-white shadow-md cursor-pointer"
                    >
                      💾 Save Statutory Disclaimers
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* =========================================================================
            TAB 8: CLOUD / EXTERNAL SERVICES & INTEGRATIONS HUB
           ========================================================================= */}
          {activeAdminTab === 'cloud' && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-xl">
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  ☁️ Cloud Infrastructure & External Services Registry
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-sky-500/20 text-sky-700 font-bold border border-sky-500/30">
                    Step 5 Integration Layer
                  </span>
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Overview of VPS Hosting, Nginx Reverse Proxy, OTP / SMS Providers, WhatsApp Business API, SMTP Business Email, and Third-Party Financial Bureau APIs.
                </p>
              </div>

              {/* Cloud Architecture Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">

                {/* 1. VPS / Hosting Server */}
                <div className="bg-white border border-slate-200 p-5 rounded-3xl space-y-3 shadow-xl">
                  <div className="flex justify-between items-center">
                    <span className="text-xl">🖥️</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 border border-emerald-500/30 text-[10px] font-bold">
                      ONLINE (Port 5000)
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm">VPS / Hosting Server</h3>
                  <p className="text-xs text-slate-500">
                    Node.js Express runtime with PM2 cluster support (`ecosystem.config.js`) and Docker container configuration.
                  </p>
                  <div className="text-[11px] font-mono text-slate-700 bg-slate-100 p-2.5 rounded-xl space-y-1">
                    <div>OS: Linux Ubuntu 24.04 LTS / Win</div>
                    <div>Process: PM2 Cluster Engine</div>
                    <div>DB: Multi-Dialect (SQLite / MySQL)</div>
                  </div>
                </div>

                {/* 2. Nginx Reverse Proxy */}
                <div className="bg-white border border-slate-200 p-5 rounded-3xl space-y-3 shadow-xl">
                  <div className="flex justify-between items-center">
                    <span className="text-xl">🛡️</span>
                    <span className="px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-700 border border-sky-500/30 text-[10px] font-bold">
                      CONFIGURED
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm">Nginx Reverse Proxy</h3>
                  <p className="text-xs text-slate-500">
                    Production reverse proxy file (`deploy/nginx.conf`) handling SSL, rate limiting, and SPA routing.
                  </p>
                  <div className="text-[11px] font-mono text-slate-700 bg-slate-100 p-2.5 rounded-xl space-y-1">
                    <div>SSL: Let's Encrypt / Certbot</div>
                    <div>Rate Limit: 30r/m API, 5r/m Leads</div>
                    <div>Headers: HSTS, CSP, X-Frame</div>
                  </div>
                </div>

                {/* 3. OTP / SMS Provider */}
                <div className="bg-white border border-slate-200 p-5 rounded-3xl space-y-3 shadow-xl">
                  <div className="flex justify-between items-center">
                    <span className="text-xl">📱</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 border border-emerald-500/30 text-[10px] font-bold">
                      ACTIVE GATEWAY
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm">OTP / SMS Provider</h3>
                  <p className="text-xs text-slate-500">
                    Multi-provider adapter supporting Fast2SMS, MSG91, Twilio, and console simulation for phone verification.
                  </p>
                  <div className="space-y-2 pt-1">
                    <input
                      type="text"
                      value={otpTestPhone}
                      onChange={(e) => setOtpTestPhone(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs text-slate-900"
                      placeholder="Enter Phone Number"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={handleTestOtpSend}
                        className="w-1/2 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-[11px] font-bold text-white cursor-pointer"
                      >
                        Send OTP
                      </button>
                      <button
                        onClick={handleTestOtpVerify}
                        className="w-1/2 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-[11px] font-bold text-white cursor-pointer"
                      >
                        Verify OTP
                      </button>
                    </div>
                    {otpSentData && (
                      <div className="text-[10px] bg-slate-50 p-2 rounded-lg text-slate-700">
                        OTP Sent: <span className="text-amber-700 font-bold">{otpSentData.demoOtp || 'Delivered'}</span>
                      </div>
                    )}
                    {otpVerifyResult && (
                      <div className={`text-[10px] p-2 rounded-lg ${otpVerifyResult.success ? 'bg-emerald-500/20 text-emerald-700' : 'bg-rose-500/20 text-rose-700'}`}>
                        {otpVerifyResult.message}
                      </div>
                    )}
                  </div>
                </div>

                {/* 4. WhatsApp Business API */}
                <div className="bg-white border border-slate-200 p-5 rounded-3xl space-y-3 shadow-xl">
                  <div className="flex justify-between items-center">
                    <span className="text-xl">💬</span>
                    <span className="px-2 py-0.5 rounded-full bg-green-500/10 text-green-400 border border-green-500/30 text-[10px] font-bold">
                      CLOUD API + WA.ME
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm">WhatsApp Business API</h3>
                  <p className="text-xs text-slate-500">
                    Meta WhatsApp Cloud API v19.0 with transactional templates and 1-click fallback URL generation.
                  </p>
                  <div className="space-y-2 pt-1">
                    <input
                      type="text"
                      value={waTestPhone}
                      onChange={(e) => setWaTestPhone(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs text-slate-900"
                    />
                    <button
                      onClick={handleTestWhatsApp}
                      className="w-full py-2 rounded-xl bg-green-600 hover:bg-green-500 text-[11px] font-bold text-white cursor-pointer flex items-center justify-center gap-1"
                    >
                      💬 Dispatch WhatsApp Template
                    </button>
                    {waTestResult && (
                      <div className="text-[10px] bg-slate-50 p-2 rounded-lg text-slate-700 space-y-1">
                        <div>Channel: {waTestResult.channel}</div>
                        <a href={waTestResult.directWaUrl} target="_blank" rel="noreferrer" className="text-emerald-700 underline block font-bold">
                          Open WhatsApp Direct Chat ➔
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                {/* 5. SMTP / Business Email */}
                <div className="bg-white border border-slate-200 p-5 rounded-3xl space-y-3 shadow-xl">
                  <div className="flex justify-between items-center">
                    <span className="text-xl">✉️</span>
                    <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-700 border border-indigo-500/30 text-[10px] font-bold">
                      SMTP GATEWAY
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm">SMTP / Business Email</h3>
                  <p className="text-xs text-slate-500">
                    Transactional HTML email dispatcher for borrower loan receipts, sanction letters, and admin alerts.
                  </p>
                  <div className="space-y-2 pt-1">
                    <input
                      type="email"
                      value={emailTestAddress}
                      onChange={(e) => setEmailTestAddress(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs text-slate-900"
                    />
                    <select
                      value={emailTestType}
                      onChange={(e) => setEmailTestType(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs text-slate-900"
                    >
                      <option value="ENQUIRY_ACKNOWLEDGEMENT">Enquiry Acknowledgement</option>
                      <option value="SANCTION_APPROVED">Sanction Letter Approved</option>
                      <option value="ADMIN_LEAD_ALERT">Admin Lead Alert</option>
                    </select>
                    <button
                      onClick={handleTestEmail}
                      className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-[11px] font-bold text-white cursor-pointer"
                    >
                      ✉️ Dispatch Branded Email
                    </button>
                    {emailTestResult && (
                      <div className="text-[10px] bg-slate-50 p-2 rounded-lg text-emerald-700">
                        Dispatched! ID: {emailTestResult.messageId}
                      </div>
                    )}
                  </div>
                </div>

                {/* 6. Third-Party Financial APIs */}
                <div className="bg-white border border-slate-200 p-5 rounded-3xl space-y-3 shadow-xl">
                  <div className="flex justify-between items-center">
                    <span className="text-xl">🏦</span>
                    <span className="px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/30 text-[10px] font-bold">
                      BUREAU & KYC READY
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm">Third-Party Financial APIs</h3>
                  <p className="text-xs text-slate-500">
                    Credit bureau integration (CIBIL/Experian), NSDL PAN card verification, and NPCI penny drop bank account checking.
                  </p>
                  <div className="space-y-2 pt-1">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={cibilTestPan}
                        onChange={(e) => setCibilTestPan(e.target.value)}
                        placeholder="PAN Number"
                        className="w-2/3 bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs text-slate-900"
                      />
                      <button
                        onClick={handleTestCibil}
                        className="w-1/3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-[11px] font-bold text-white cursor-pointer"
                      >
                        CIBIL Check
                      </button>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={panTestNumber}
                        onChange={(e) => setPanTestNumber(e.target.value)}
                        placeholder="Verify PAN"
                        className="w-2/3 bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs text-slate-900"
                      />
                      <button
                        onClick={handleTestPan}
                        className="w-1/3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-[11px] font-bold text-white cursor-pointer"
                      >
                        Verify PAN
                      </button>
                    </div>
                    {cibilTestResult && (
                      <div className="text-[10px] bg-slate-50 p-2 rounded-lg text-slate-700">
                        Score: <span className="text-emerald-700 font-bold">{cibilTestResult.cibilScore}</span> ({cibilTestResult.riskBand}) • Approval: {cibilTestResult.approvalProbability}
                      </div>
                    )}
                    {panTestResult && (
                      <div className="text-[10px] bg-slate-50 p-2 rounded-lg text-sky-700">
                        PAN Status: {panTestResult.status} ({panTestResult.holderCategory})
                      </div>
                    )}
                  </div>
                </div>

              </div>
            </div>
          )}

        </main>
      </div>

      {/* =========================================================================
          MODAL: ADD NEW ADMINISTRATIVE OFFICER
         ========================================================================= */}
      {showAddAdmin && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 max-w-md w-full rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <h3 className="font-bold text-slate-900 text-base">
                {editingAdminId ? '✏️ Edit Staff Member' : '🛡️ Add Administrative Officer'}
              </h3>
              <button
                onClick={() => { setShowAddAdmin(false); setEditingAdminId(null); }}
                className="w-8 h-8 rounded-full bg-slate-50 text-slate-500 hover:text-slate-900 flex items-center justify-center text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateAdmin} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-700 block font-semibold mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Varma"
                  value={newAdminForm.fullName}
                  onChange={(e) => setNewAdminForm({ ...newAdminForm, fullName: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-700 block font-semibold mb-1">Username *</label>
                  <input
                    type="text"
                    required
                    disabled={Boolean(editingAdminId)}
                    placeholder="e.g. officer2"
                    value={newAdminForm.username}
                    onChange={(e) => setNewAdminForm({ ...newAdminForm, username: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="text-slate-700 block font-semibold mb-1">
                    {editingAdminId ? 'New Password (optional)' : 'Password *'}
                  </label>
                  <input
                    type="password"
                    required={!editingAdminId}
                    placeholder="••••••••"
                    value={newAdminForm.password}
                    onChange={(e) => setNewAdminForm({ ...newAdminForm, password: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-700 block font-semibold mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. ramesh.varma@vgsfinance.com"
                  value={newAdminForm.email}
                  onChange={(e) => setNewAdminForm({ ...newAdminForm, email: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-700 block font-semibold mb-1">Phone Number</label>
                  <input
                    type="text"
                    placeholder="+91 98480 XXXXX"
                    value={newAdminForm.phone}
                    onChange={(e) => setNewAdminForm({ ...newAdminForm, phone: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
                  />
                </div>
                <div>
                  <label className="text-slate-700 block font-semibold mb-1">Role</label>
                  <select
                    value={newAdminForm.role}
                    onChange={(e) => setNewAdminForm({ ...newAdminForm, role: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-bold"
                  >
                    <option value="LOAN_OFFICER">Loan Officer</option>
                    <option value="CREDIT_MANAGER">Credit Manager</option>
                    <option value="SUPER_ADMIN">Super Admin</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowAddAdmin(false)}
                  className="w-1/3 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-200 text-slate-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-2/3 py-2.5 rounded-xl bg-gradient-to-r from-[#0A5C80] to-[#6EA928] text-white font-bold shadow-lg cursor-pointer"
                >
                  {editingAdminId ? 'Save Staff Changes' : 'Register Officer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          PHASE 4 FOLLOW-UP & STATUS MAINTENANCE MODAL
         ========================================================================= */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 max-w-xl w-full rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5">

            <div className="flex justify-between items-start border-b border-slate-200 pb-4">
              <div>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getStageBadgeStyle(selectedLead.status)}`}>
                  Current Stage: {formatStageLabel(selectedLead.status)}
                </span>
                <h3 className="text-xl font-bold text-slate-900 mt-1">{selectedLead.customerName}</h3>
                <p className="text-xs text-slate-500">ID: {selectedLead.id} • Mobile: {selectedLead.phone}</p>
              </div>
              <button
                onClick={() => setSelectedLead(null)}
                className="w-8 h-8 rounded-full bg-slate-50 text-slate-500 hover:text-slate-900 flex items-center justify-center text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Quick Outreach Buttons & Bank Routing Trigger */}
            <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex flex-wrap gap-2 items-center justify-between text-xs">
              <span className="font-bold text-emerald-700">Contact Borrower:</span>
              <div className="flex gap-2">
                <a
                  href={`tel:${selectedLead.phone}`}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                >
                  📞 Call: {selectedLead.phone}
                </a>
                {selectedLead.email && (
                  <a
                    href={`mailto:${selectedLead.email}`}
                    className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold"
                  >
                    ✉️ Email
                  </a>
                )}
                <a
                  href={`https://wa.me/${selectedLead.phone.replace(/\D/g, '')}?text=Dear%20${encodeURIComponent(selectedLead.customerName)},%20Greetings%20from%20VGS%20Finance.%20Your%20loan%20enquiry%20(${selectedLead.id})%20for%20${encodeURIComponent(selectedLead.productName)}%20is%20currently%20under%20review.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-green-600 hover:bg-green-500 text-white font-bold inline-flex items-center gap-1"
                >
                  💬 WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => {
                    handleOpenBankRoutingModal(selectedLead);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold cursor-pointer"
                >
                  🏦 Route / Manage Bank
                </button>
              </div>
            </div>

            {/* Phase 6: 6-Stage Customer Contact Workflow Stepper */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex justify-between items-center text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <span>Phase 6 Workflow Journey:</span>
                <span className="text-emerald-700">
                  {selectedLead.assignedBank && selectedLead.assignedBank !== 'Not Assigned Yet'
                    ? `Routed to ${selectedLead.assignedBank} (${selectedLead.bankProcessStage || 'SUBMITTED'})`
                    : 'Awaiting Bank Routing'}
                </span>
              </div>
              <div className="grid grid-cols-6 gap-1 text-center text-[10px] font-bold">
                <div className="p-1.5 rounded bg-emerald-500/20 text-emerald-700 border border-emerald-500/30">
                  1. Customer
                </div>
                <div className="p-1.5 rounded bg-emerald-500/20 text-emerald-700 border border-emerald-500/30">
                  2. Product
                </div>
                <div className="p-1.5 rounded bg-emerald-500/20 text-emerald-700 border border-emerald-500/30">
                  3. Enquiry
                </div>
                <div className={`p-1.5 rounded ${['CONTACTED', 'FOLLOW_UP', 'PROCESSING', 'COMPLETED_CLOSED'].includes(selectedLead.status)
                  ? 'bg-emerald-500/20 text-emerald-700 border border-emerald-500/30'
                  : 'bg-slate-50 text-slate-500 border border-slate-300'
                  }`}>
                  4. Admin
                </div>
                <div className={`p-1.5 rounded ${['FOLLOW_UP', 'PROCESSING', 'COMPLETED_CLOSED'].includes(selectedLead.status)
                  ? 'bg-emerald-500/20 text-emerald-700 border border-emerald-500/30'
                  : 'bg-slate-50 text-slate-500 border border-slate-300'
                  }`}>
                  5. Follow-up
                </div>
                <div className={`p-1.5 rounded ${['PROCESSING', 'COMPLETED_CLOSED'].includes(selectedLead.status) || (selectedLead.bankProcessStage && selectedLead.bankProcessStage !== 'NOT_ROUTED')
                  ? 'bg-emerald-500/20 text-emerald-700 border border-emerald-500/30'
                  : 'bg-slate-50 text-slate-500 border border-slate-300'
                  }`}>
                  6. Institution
                </div>
              </div>
            </div>

            {/* Full Requester & Loan Request Details Card */}
            {(() => {
              const parsed = parseLeadDetails(selectedLead);
              return (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <h4 className="text-xs font-black uppercase tracking-wider text-[#041E2B]">
                      📋 Applicant & Loan Request Details
                    </h4>
                    <span className="text-[10px] font-bold text-[#0A5C80] bg-[#0A5C80]/10 px-2 py-0.5 rounded-full">
                      {selectedLead.createdAt ? new Date(selectedLead.createdAt).toLocaleString('en-IN') : 'Submitted Enquiry'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                      <div className="text-[10px] text-slate-400 font-bold uppercase">Main Loan</div>
                      <div className="font-bold text-[#0A5C80] mt-0.5">{parsed.mainLoan}</div>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                      <div className="text-[10px] text-slate-400 font-bold uppercase">Sub-Loan / Variant</div>
                      <div className="font-bold text-[#466E18] mt-0.5">{parsed.subLoan}</div>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                      <div className="text-[10px] text-slate-400 font-bold uppercase">Requested Amount & Tenure</div>
                      <div className="font-black text-slate-900 mt-0.5">
                        {formatCurrency(selectedLead.requestedAmount)} {selectedLead.tenureMonths ? `• ${selectedLead.tenureMonths}M` : ''}
                      </div>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                      <div className="text-[10px] text-slate-400 font-bold uppercase">Employment & Income</div>
                      <div className="font-bold text-slate-900 mt-0.5">
                        {selectedLead.employmentType || 'N/A'} • {formatCurrency(selectedLead.monthlyIncome)}/m
                      </div>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                      <div className="text-[10px] text-slate-400 font-bold uppercase">Email Address</div>
                      <div className="font-semibold text-slate-800 mt-0.5 truncate" title={selectedLead.email || 'Not Provided'}>
                        {selectedLead.email || 'Not Provided'}
                      </div>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                      <div className="text-[10px] text-slate-400 font-bold uppercase">City & Lead Source</div>
                      <div className="font-semibold text-slate-800 mt-0.5">
                        {selectedLead.city || 'India'} {selectedLead.leadSource ? `(${selectedLead.leadSource})` : ''}
                      </div>
                    </div>
                  </div>

                  {parsed.detailItems.length > 0 && (
                    <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1.5">
                      <div className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                        Submitted Addresses, KYC & Personal References
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {parsed.detailItems.map((item, idx) => (
                          <div key={idx} className="bg-slate-50 rounded-lg px-2.5 py-1.5 border border-slate-200/80">
                            <span className="font-bold text-[#0A5C80]">{item.label}: </span>
                            <span className="text-slate-700 break-words">{item.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Customer Uploaded Documents inside Lead Details */}
                  {(() => {
                    const leadDocs = customerDocs.filter(
                      (d) => d.leadId === selectedLead.id || (selectedLead.phone && d.phone === selectedLead.phone)
                    );
                    if (leadDocs.length === 0) return null;
                    return (
                      <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-black uppercase tracking-wider text-[#041E2B]">
                            📎 Customer Uploaded Documents ({leadDocs.length})
                          </span>
                          <span className="text-[10px] font-semibold text-slate-500">
                            Admin controls employee access
                          </span>
                        </div>
                        <div className="space-y-1.5">
                          {leadDocs.map((doc) => (
                            <div key={doc.id} className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200 text-xs">
                              <div className="min-w-0">
                                <span className="font-bold text-[#0A5C80]">{doc.documentType}: </span>
                                <span className="text-slate-700">{doc.fileName}</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                {doc.fileData ? (
                                  <button
                                    type="button"
                                    onClick={() => setPreviewDoc(doc)}
                                    className="px-2.5 py-1 rounded bg-[#0A5C80] text-white font-bold text-[11px] cursor-pointer"
                                  >
                                    👁️ View
                                  </button>
                                ) : (
                                  <span className="px-2 py-1 rounded bg-rose-50 text-rose-700 border border-rose-200 font-bold text-[10px]">
                                    🔒 Hidden by Admin
                                  </span>
                                )}
                                {isSuperAdmin && (
                                  <button
                                    type="button"
                                    onClick={() => handleToggleDocEmployeeVisibility(doc)}
                                    className={`px-2 py-1 rounded font-bold text-[10px] cursor-pointer ${doc.employeeVisible
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                      : 'bg-amber-50 text-amber-700 border border-amber-200'
                                      }`}
                                  >
                                    {doc.employeeVisible ? '👁️ Employee: ON' : '🔒 Employee: OFF'}
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              );
            })()}

            {/* Follow-up remarks history */}
            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Follow-up History & Logged Remarks:
              </div>
              {selectedLead.followUps?.length === 0 ? (
                <p className="text-xs text-slate-500 italic">No previous follow-up remarks recorded.</p>
              ) : (
                selectedLead.followUps.map((fu, idx) => (
                  <div key={idx} className="p-2.5 rounded-xl bg-slate-100 border border-slate-200 text-xs space-y-1">
                    <div className="flex justify-between text-slate-500 text-[10px]">
                      <span>Date: {fu.date}</span>
                      {fu.nextDate && <span className="text-amber-700">Next Action: {fu.nextDate}</span>}
                    </div>
                    <p className="text-slate-800">{fu.notes}</p>
                  </div>
                ))
              )}
            </div>

            {/* Form to Maintain Follow-up Information and Status */}
            <form onSubmit={handleAddFollowUp} className="space-y-3 pt-2 border-t border-slate-200">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Add Interaction / Call Remarks *
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="Summarize interaction with customer (e.g. Document verification completed, ready for sanction)..."
                  value={followUpNotes}
                  onChange={(e) => setFollowUpNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Next Follow-up Date</label>
                  <input
                    type="date"
                    value={followUpNextDate}
                    onChange={(e) => setFollowUpNextDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Transition Workflow Stage</label>
                  <select
                    value={followUpNewStatus}
                    onChange={(e) => setFollowUpNewStatus(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none font-bold"
                  >
                    <option value="NEW_ENQUIRY">1. New Enquiry</option>
                    <option value="CONTACTED">2. Contacted</option>
                    <option value="FOLLOW_UP">3. Follow-up</option>
                    <option value="PROCESSING">4. Processing</option>
                    <option value="COMPLETED_CLOSED">5. Completed / Closed</option>
                    <option value="REJECTED">Closed - Rejected</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl font-bold text-xs bg-indigo-600 hover:bg-indigo-500 text-white shadow-md cursor-pointer mt-2"
              >
                + Save Follow-up & Maintain Status
              </button>
            </form>

          </div>
        </div>
      )}

      {/* =========================================================================
          PHASE 6: FINANCIAL INSTITUTION ROUTING & LOAN PROCESSING MODAL
         ========================================================================= */}
      {showBankRoutingModal && bankRoutingLead && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 max-w-2xl w-full rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 max-h-[92vh] overflow-y-auto animate-fadeIn">

            <div className="flex justify-between items-start border-b border-slate-200 pb-4">
              <div>
                <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-sky-500/10 text-sky-700 border border-sky-500/20">
                  <span>Phase 6 Workflow</span>
                  <span>•</span>
                  <span>Financial Institution Routing Desk</span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mt-1">
                  Route to Lending Bank / NBFC
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Lead: <span className="font-mono text-indigo-700 font-bold">{bankRoutingLead.id}</span> • Customer: <span className="text-slate-900 font-bold">{bankRoutingLead.customerName}</span> (📞 {bankRoutingLead.phone})
                </p>
              </div>
              <button
                onClick={() => {
                  setShowBankRoutingModal(false);
                  setBankRoutingLead(null);
                }}
                className="w-8 h-8 rounded-full bg-slate-50 text-slate-500 hover:text-slate-900 flex items-center justify-center text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Borrower Snapshot Card */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <span className="text-slate-500 block text-[10px] uppercase">Loan Scheme</span>
                <span className="font-bold text-sky-700">{bankRoutingLead.productName}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase">Requested Amount</span>
                <span className="font-bold text-emerald-700">{formatCurrency(bankRoutingLead.requestedAmount)}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase">Monthly Income</span>
                <span className="font-bold text-slate-900">{formatCurrency(bankRoutingLead.monthlyIncome)}/m</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase">Current Pipeline Stage</span>
                <span className="font-bold text-amber-700">{bankRoutingLead.status}</span>
              </div>
            </div>

            {/* Institution Routing Form */}
            <form onSubmit={handleSaveBankRouting} className="space-y-4">

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                {/* 1. Select Partner Bank / NBFC */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Select Financial Institution / Bank *
                  </label>
                  <select
                    value={bankRoutingForm.assignedBank}
                    onChange={(e) => {
                      const selBankName = e.target.value;
                      const matched = partners.find(p => p.name === selBankName);
                      const partnerCode = matched?.code || 'BNK';
                      setBankRoutingForm({
                        ...bankRoutingForm,
                        assignedBank: selBankName,
                        partnerBankId: matched?.id || null,
                        bankApplicationNo: `${partnerCode}-${bankRoutingLead.id.replace('LD-', '')}-${Date.now().toString().slice(-4)}`
                      });
                    }}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-sky-500 font-bold"
                  >
                    {partners.map(p => (
                      <option key={p.id} value={p.name}>
                        {p.name} ({p.type} - Max LTV: {p.maxLtv})
                      </option>
                    ))}
                    <option value="HDFC Bank">HDFC Bank (Private Bank)</option>
                    <option value="State Bank of India">State Bank of India (Public Sector)</option>
                    <option value="ICICI Bank">ICICI Bank (Private Bank)</option>
                    <option value="Bajaj Finserv">Bajaj Finserv (NBFC)</option>
                    <option value="Tata Capital">Tata Capital (NBFC)</option>
                    <option value="Kotak Mahindra Bank">Kotak Mahindra Bank (Private Bank)</option>
                  </select>
                </div>

                {/* 2. Partner Bank Application Reference */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Bank Application Reference Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={bankRoutingForm.bankApplicationNo}
                    onChange={(e) => setBankRoutingForm({ ...bankRoutingForm, bankApplicationNo: e.target.value })}
                    placeholder="e.g. HDFC-PL-2026-9041"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-xs text-slate-900 font-mono focus:outline-none focus:border-sky-500"
                  />
                </div>

              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                {/* 3. Bank Process Stage */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Applicable Bank Loan Process Stage *
                  </label>
                  <select
                    value={bankRoutingForm.bankProcessStage}
                    onChange={(e) => setBankRoutingForm({ ...bankRoutingForm, bankProcessStage: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-sky-500 font-bold"
                  >
                    <option value="SUBMITTED_TO_BANK">1. Lodged with Financial Institution (Submitted)</option>
                    <option value="DOC_VERIFICATION">2. Document Verification & Credit Underwriting</option>
                    <option value="SANCTION_APPROVED">3. Sanction Letter Approved by Institution</option>
                    <option value="DISBURSED">4. Disbursed to Borrower Bank Account ✔</option>
                    <option value="REJECTED">5. Terminated / Rejected by Bank</option>
                  </select>
                </div>

                {/* 4. Sync Lead Pipeline Status */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Update Lead Pipeline Status
                  </label>
                  <select
                    value={bankRoutingForm.updateStatus}
                    onChange={(e) => setBankRoutingForm({ ...bankRoutingForm, updateStatus: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-sky-500 font-bold"
                  >
                    <option value="PROCESSING">Keep in Processing (Stage 4)</option>
                    <option value="COMPLETED_CLOSED">Completed / Closed (Stage 5 - Disbursed)</option>
                    <option value="FOLLOW_UP">Follow-up Required (Stage 3)</option>
                    <option value="REJECTED">Closed - Rejected</option>
                  </select>
                </div>

              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                {/* 5. Sanctioned Amount */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Sanctioned / Approved Amount (₹)
                  </label>
                  <input
                    type="number"
                    value={bankRoutingForm.sanctionedAmount}
                    onChange={(e) => setBankRoutingForm({ ...bankRoutingForm, sanctionedAmount: e.target.value })}
                    placeholder="e.g. 500000"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-sky-500"
                  />
                </div>

                {/* 6. Sanctioned Interest Rate */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Approved Interest Rate (% p.a.)
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    value={bankRoutingForm.sanctionedRate}
                    onChange={(e) => setBankRoutingForm({ ...bankRoutingForm, sanctionedRate: e.target.value })}
                    placeholder="e.g. 10.75"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-sky-500"
                  />
                </div>

              </div>

              {/* 7. Underwriting / Bank Remarks */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Bank Underwriting & Processing Remarks
                </label>
                <textarea
                  rows={2}
                  value={bankRoutingForm.bankRemarks}
                  onChange={(e) => setBankRoutingForm({ ...bankRoutingForm, bankRemarks: e.target.value })}
                  placeholder="Enter notes from the bank loan manager, sanction terms, conditions precedent, or disbursement details..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-sky-500"
                ></textarea>
              </div>

              {/* Statutory Indicative Notice */}
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-700 text-xs flex items-start gap-2">
                <span className="text-xs mt-0.5">⚠️</span>
                <p className="text-[11px] leading-relaxed">
                  <strong>Important:</strong> EMI calculations and loan information displayed on the website are indicative. Final interest rates, eligibility, approval, sanction, tenure, processing fees and loan terms are subject to the respective lender / financial institution.
                </p>
              </div>

              <div className="flex gap-3 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowBankRoutingModal(false)}
                  className="w-1/3 py-3 rounded-xl font-bold text-xs bg-slate-50 hover:bg-slate-200 text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-2/3 py-3 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-500/20 cursor-pointer"
                >
                  ✔ Confirm Routing to {bankRoutingForm.assignedBank}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* Document Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <h3 className="text-sm font-black text-[#041E2B]">
                  📄 {previewDoc.documentType} — {previewDoc.fileName}
                </h3>
                <p className="text-[11px] text-slate-500">
                  Customer: {previewDoc.customerName} ({previewDoc.phone})
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={previewDoc.fileData}
                  download={previewDoc.fileName}
                  className="px-3 py-1.5 rounded-lg bg-[#0A5C80] hover:bg-[#084E6D] text-white text-xs font-bold"
                >
                  ⬇️ Download
                </a>
                <button
                  onClick={() => setPreviewDoc(null)}
                  className="w-8 h-8 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </div>
            <div className="p-4 flex-1 overflow-auto bg-slate-100 flex items-center justify-center min-h-[360px]">
              {previewDoc.fileType?.includes('pdf') || previewDoc.fileData?.startsWith('data:application/pdf') ? (
                <iframe
                  src={previewDoc.fileData}
                  title={previewDoc.fileName}
                  className="w-full h-[65vh] rounded-xl border border-slate-200 bg-white"
                />
              ) : (
                <img
                  src={previewDoc.fileData}
                  alt={previewDoc.fileName}
                  className="max-w-full max-h-[65vh] object-contain rounded-xl shadow-md"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Category Create / Edit Modal */}
      {showAddCategory && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 max-w-md w-full rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <h3 className="font-black text-[#041E2B] text-base">
                {editingCategoryId ? '✏️ Edit Loan Category' : '🗂️ Add Loan Category'}
              </h3>
              <button onClick={() => setShowAddCategory(false)} className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 font-bold text-xs cursor-pointer">✕</button>
            </div>
            <form onSubmit={handleSaveCategory} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Category Name *</label>
                <input type="text" required value={newCategoryForm.name} onChange={(e) => setNewCategoryForm({ ...newCategoryForm, name: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2" />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Icon (Emoji)</label>
                <input type="text" value={newCategoryForm.icon} onChange={(e) => setNewCategoryForm({ ...newCategoryForm, icon: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2" />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Description</label>
                <textarea rows={2} value={newCategoryForm.description} onChange={(e) => setNewCategoryForm({ ...newCategoryForm, description: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2" />
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowAddCategory(false)} className="w-1/3 py-2.5 rounded-xl bg-slate-100 font-bold text-slate-700 cursor-pointer">Cancel</button>
                <button type="submit" className="w-2/3 py-2.5 rounded-xl bg-gradient-to-r from-[#0A5C80] to-[#6EA928] text-white font-bold cursor-pointer">
                  {editingCategoryId ? 'Update Category' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Partner Create / Edit Modal */}
      {showAddPartner && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 max-w-md w-full rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <h3 className="font-black text-[#041E2B] text-base">
                {editingPartnerId ? '✏️ Edit Partner Bank / NBFC' : '🏦 Add Partner Bank / NBFC'}
              </h3>
              <button onClick={() => setShowAddPartner(false)} className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 font-bold text-xs cursor-pointer">✕</button>
            </div>
            <form onSubmit={handleSavePartner} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Bank / NBFC Name *</label>
                <input type="text" required value={newPartnerForm.name} onChange={(e) => setNewPartnerForm({ ...newPartnerForm, name: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Short Code *</label>
                  <input type="text" required value={newPartnerForm.code} onChange={(e) => setNewPartnerForm({ ...newPartnerForm, code: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2" />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Type</label>
                  <select value={newPartnerForm.type} onChange={(e) => setNewPartnerForm({ ...newPartnerForm, type: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2">
                    <option value="Private Bank">Private Bank</option>
                    <option value="Public Bank">Public Bank</option>
                    <option value="NBFC">NBFC</option>
                    <option value="Housing Finance">Housing Finance</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Max LTV</label>
                  <input type="text" value={newPartnerForm.maxLtv} onChange={(e) => setNewPartnerForm({ ...newPartnerForm, maxLtv: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2" />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Approval Rate</label>
                  <input type="text" value={newPartnerForm.approvalRate} onChange={(e) => setNewPartnerForm({ ...newPartnerForm, approvalRate: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2" />
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowAddPartner(false)} className="w-1/3 py-2.5 rounded-xl bg-slate-100 font-bold text-slate-700 cursor-pointer">Cancel</button>
                <button type="submit" className="w-2/3 py-2.5 rounded-xl bg-gradient-to-r from-[#0A5C80] to-[#6EA928] text-white font-bold cursor-pointer">
                  {editingPartnerId ? 'Update Partner' : 'Add Partner'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lead Create / Edit Modal */}
      {showLeadCrudModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 max-w-lg w-full rounded-3xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <h3 className="font-black text-[#041E2B] text-base">
                {editingLeadId ? '✏️ Edit Loan Request (Lead)' : '📋 Add New Loan Request'}
              </h3>
              <button onClick={() => setShowLeadCrudModal(false)} className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 font-bold text-xs cursor-pointer">✕</button>
            </div>
            <form onSubmit={handleSaveLeadCrud} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Customer Name *</label>
                  <input type="text" required value={leadCrudForm.customerName} onChange={(e) => setLeadCrudForm({ ...leadCrudForm, customerName: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2" />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Phone *</label>
                  <input type="text" required value={leadCrudForm.phone} onChange={(e) => setLeadCrudForm({ ...leadCrudForm, phone: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Email</label>
                  <input type="email" value={leadCrudForm.email} onChange={(e) => setLeadCrudForm({ ...leadCrudForm, email: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2" />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">City</label>
                  <input type="text" value={leadCrudForm.city} onChange={(e) => setLeadCrudForm({ ...leadCrudForm, city: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Loan Product *</label>
                  <input type="text" required value={leadCrudForm.productName} onChange={(e) => setLeadCrudForm({ ...leadCrudForm, productName: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2" />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Requested Amount (₹) *</label>
                  <input type="number" required value={leadCrudForm.requestedAmount} onChange={(e) => setLeadCrudForm({ ...leadCrudForm, requestedAmount: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Employment</label>
                  <select value={leadCrudForm.employmentType} onChange={(e) => setLeadCrudForm({ ...leadCrudForm, employmentType: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2">
                    <option value="Salaried">Salaried</option>
                    <option value="Business Owner">Business Owner</option>
                    <option value="Self-Employed">Self-Employed</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Monthly Income</label>
                  <input type="number" value={leadCrudForm.monthlyIncome} onChange={(e) => setLeadCrudForm({ ...leadCrudForm, monthlyIncome: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2" />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Tenure (M)</label>
                  <input type="number" value={leadCrudForm.tenureMonths} onChange={(e) => setLeadCrudForm({ ...leadCrudForm, tenureMonths: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2" />
                </div>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Notes / Remarks</label>
                <textarea rows={2} value={leadCrudForm.notes} onChange={(e) => setLeadCrudForm({ ...leadCrudForm, notes: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2" />
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowLeadCrudModal(false)} className="w-1/3 py-2.5 rounded-xl bg-slate-100 font-bold text-slate-700 cursor-pointer">Cancel</button>
                <button type="submit" className="w-2/3 py-2.5 rounded-xl bg-gradient-to-r from-[#0A5C80] to-[#6EA928] text-white font-bold cursor-pointer">
                  {editingLeadId ? 'Update Loan Request' : 'Create Loan Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Customer Create / Edit Modal */}
      {showCustomerCrudModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 max-w-md w-full rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <h3 className="font-black text-[#041E2B] text-base">
                {editingCustomerId ? '✏️ Edit Customer Profile' : '👤 Add Customer Profile'}
              </h3>
              <button onClick={() => setShowCustomerCrudModal(false)} className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 font-bold text-xs cursor-pointer">✕</button>
            </div>
            <form onSubmit={handleSaveCustomerCrud} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Full Name *</label>
                  <input type="text" required value={customerCrudForm.fullName} onChange={(e) => setCustomerCrudForm({ ...customerCrudForm, fullName: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2" />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Phone *</label>
                  <input type="text" required value={customerCrudForm.phone} onChange={(e) => setCustomerCrudForm({ ...customerCrudForm, phone: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Email</label>
                  <input type="email" value={customerCrudForm.email} onChange={(e) => setCustomerCrudForm({ ...customerCrudForm, email: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2" />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">City</label>
                  <input type="text" value={customerCrudForm.city} onChange={(e) => setCustomerCrudForm({ ...customerCrudForm, city: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Income (₹)</label>
                  <input type="number" value={customerCrudForm.monthlyIncome} onChange={(e) => setCustomerCrudForm({ ...customerCrudForm, monthlyIncome: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2" />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">CIBIL Score</label>
                  <input type="number" value={customerCrudForm.cibilScore} onChange={(e) => setCustomerCrudForm({ ...customerCrudForm, cibilScore: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2" />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">KYC Status</label>
                  <select value={customerCrudForm.kycStatus} onChange={(e) => setCustomerCrudForm({ ...customerCrudForm, kycStatus: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2">
                    <option value="PENDING">PENDING</option>
                    <option value="VERIFIED">VERIFIED</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowCustomerCrudModal(false)} className="w-1/3 py-2.5 rounded-xl bg-slate-100 font-bold text-slate-700 cursor-pointer">Cancel</button>
                <button type="submit" className="w-2/3 py-2.5 rounded-xl bg-gradient-to-r from-[#0A5C80] to-[#6EA928] text-white font-bold cursor-pointer">
                  {editingCustomerId ? 'Update Customer' : 'Add Customer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
