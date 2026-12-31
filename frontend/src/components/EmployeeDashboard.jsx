import { withCustomerDetails } from './customerDetails';
import EmployeeAssignment from './EmployeeAssignment';
import DocumentPreview from './DocumentPreview';
import React, { useState, useEffect, useMemo } from 'react';
import { API_BASE_URL } from '../config/api';
import logoImg from '../assets/Logo.jpeg';

const API_BASE = `${API_BASE_URL}/api`;

const formatINR = (num) => {
  const n = Number(num) || 0;
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
};

const calcEMI = (principal, annualRate, months) => {
  const p = Number(principal) || 0;
  const r = (Number(annualRate) || 10.5) / 12 / 100;
  const n = Number(months) || 36;
  if (p <= 0 || n <= 0) return 0;
  if (r <= 0) return Math.round(p / n);
  return Math.round((p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
};

const EmployeeDashboard = ({
  currentUser: propCurrentUser,
  onSignOut,
  onSwitchToWebsite
}) => {
  const [empAuthenticated, setEmpAuthenticated] = useState(() => {
    if (propCurrentUser) return true;
    return localStorage.getItem('vgs_employee_auth') === 'true';
  });
  const [empUser, setEmpUser] = useState(() => {
    if (propCurrentUser) return propCurrentUser;
    try {
      const saved = localStorage.getItem('vgs_employee_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [empAuthForm, setEmpAuthForm] = useState({ email: '', password: '' });
  const [showEmpPass, setShowEmpPass] = useState(false);
  const [empAuthError, setEmpAuthError] = useState('');
  const [empAuthLoading, setEmpAuthLoading] = useState(false);

  const currentUser = propCurrentUser || empUser;

  const [activeTab, setActiveTab] = useState('assigned');
  const [assignmentFilter, setAssignmentFilter] = useState('all');
  const [employeeSearch, setEmployeeSearch] = useState('');
  const [employeeError, setEmployeeError] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [leads, setLeads] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Selected application for Step-by-Step Review Workspace
  const [selectedLead, setSelectedLead] = useState(null);
  const [reviewForm, setReviewForm] = useState({
    eligibilityStatus: 'PENDING',
    existingEmi: 0,
    interestRate: 10.5,
    employeeRecommendation: 'NONE',
    employeeRemarks: ''
  });
  const [savingReview, setSavingReview] = useState(false);

  // Follow-up Modal / Inline form
  const [followUpLead, setFollowUpLead] = useState(null);
  const [followUpForm, setFollowUpForm] = useState({ notes: '', nextDate: '', updateStatus: 'FOLLOW_UP' });

  // Document viewer
  const [previewDoc, setPreviewDoc] = useState(null);
  const [docRemarksMap, setDocRemarksMap] = useState({});

  const employeeName = currentUser?.name || currentUser?.fullName || currentUser?.email || 'Loan Officer';
  const employeeEmail = currentUser?.email || '';
  const employeeId = currentUser?.id || '';

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [leadsRes, docsRes, loansRes, options] = await Promise.all([
        fetch(`${API_BASE}/leads`),
        fetch(`${API_BASE}/documents?role=EMPLOYEE&userId=${encodeURIComponent(employeeId)}`),
        fetch(`${API_BASE}/loans`),
        fetch(`${API_BASE}/assignment-options`).then(res => res.json()).catch(() => null)
      ]);
      const [leadsData, docsData, loansData] = await Promise.all([
        leadsRes.json(),
        docsRes.json(),
        loansRes.json()
      ]);

      setEmployeeError(!options?.success);
      setEmployees(options?.success ? options.data : []);
      if (leadsData.success) {
        const rows = (leadsData.data || []).map(withCustomerDetails);
        setLeads(rows);
        setSelectedLead(prev => prev ? rows.find(row => row.id === prev.id) || null : null);
      }
      setDocuments(docsData.success ? docsData.data || [] : []);
      if (!docsData.success) showToast('Unable to load documents. Please refresh.', 'error');
      if (loansData.success) setLoans(loansData.data || []);
    } catch (err) {
      showToast('Failed to load employee workspace data.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (empAuthenticated) {
      fetchAllData();
    }
  }, [empAuthenticated, employeeId]);

  const handleEmpLogin = async (e) => {
    e.preventDefault();
    setEmpAuthError('');
    setEmpAuthLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: empAuthForm.email.trim(),
          username: empAuthForm.email.trim(),
          password: empAuthForm.password
        })
      });
      const data = await res.json();
      if (data.success && data.admin) {
        if (data.admin.role === 'SUPER_ADMIN') {
          setEmpAuthError('Please use /admin for Super Admin login. Enter Employee email & password here.');
          setEmpAuthLoading(false);
          return;
        }
        localStorage.setItem('vgs_employee_auth', 'true');
        localStorage.setItem('vgs_employee_user', JSON.stringify(data.admin));
        setEmpUser(data.admin);
        setEmpAuthenticated(true);
      } else {
        setEmpAuthError(data.message || 'Invalid employee email or password.');
      }
    } catch {
      setEmpAuthError('Unable to connect to authentication service.');
    } finally {
      setEmpAuthLoading(false);
    }
  };

  const handleEmpLogout = () => {
    localStorage.removeItem('vgs_employee_auth');
    localStorage.removeItem('vgs_employee_user');
    setEmpAuthenticated(false);
    setEmpUser(null);
    if (onSignOut) onSignOut();
  };

  const renderLogin = () => {
    return (
      <div className="min-h-screen bg-slate-50/70 text-slate-900 flex items-center justify-center p-4">
        <div className="bg-white border border-slate-200 rounded-3xl p-8 max-w-md w-full space-y-5 shadow-2xl shadow-[#0A5C80]/10">
          <div className="text-center space-y-2.5">
            <img src={logoImg} alt="VGS Finance Logo" className="w-16 h-16 object-contain mx-auto" />
            <h2 className="text-2xl font-black text-[#041E2B] tracking-tight">
              VGS <span className="text-[#0A5C80]">Employee</span> <span className="text-[#6EA928]">Portal</span>
            </h2>
            <p className="text-xs text-slate-500">
              Loan Officers & Credit Managers • Sign in with your Employee Email & Password
            </p>
          </div>

          {empAuthError && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-700 text-xs text-center font-semibold">
              ⚠️ {empAuthError}
            </div>
          )}

          <form onSubmit={handleEmpLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Employee Email Address
              </label>
              <input
                type="email"
                required
                placeholder="rajesh.sharma@vgsfinance.com"
                value={empAuthForm.email}
                onChange={(e) => setEmpAuthForm({ ...empAuthForm, email: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-[#0A5C80]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showEmpPass ? 'text' : 'password'}
                  required
                  placeholder="Enter employee password"
                  value={empAuthForm.password}
                  onChange={(e) => setEmpAuthForm({ ...empAuthForm, password: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-4 pr-11 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-[#0A5C80]"
                />
                <button
                  type="button"
                  onClick={() => setShowEmpPass((p) => !p)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#0A5C80] p-1 cursor-pointer"
                >
                  {showEmpPass ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={empAuthLoading}
              className="w-full py-3 bg-gradient-to-r from-[#041E2B] via-[#0A5C80] to-[#6EA928] hover:opacity-95 text-white font-bold text-xs rounded-xl shadow-lg cursor-pointer"
            >
              {empAuthLoading ? 'Verifying Employee Credentials...' : '👔 Sign In to Employee Workspace'}
            </button>
          </form>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 space-y-1.5">
            <div className="font-bold text-[#0A5C80]">Demo Employee Accounts (Click to fill):</div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setEmpAuthForm({ email: 'rajesh.sharma@vgsfinance.com', password: 'officer123' })}
                className="px-2 py-1 rounded-lg bg-white border border-slate-300 hover:border-[#0A5C80] font-semibold cursor-pointer"
              >
                Loan Officer (rajesh.sharma@vgsfinance.com)
              </button>
              <button
                type="button"
                onClick={() => setEmpAuthForm({ email: 'kavitha.reddy@vgsfinance.com', password: 'manager123' })}
                className="px-2 py-1 rounded-lg bg-white border border-slate-300 hover:border-[#0A5C80] font-semibold cursor-pointer"
              >
                Credit Manager (kavitha.reddy@vgsfinance.com)
              </button>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200 flex justify-between items-center text-xs">
            <span className="text-slate-500 text-[11px]">Pass: officer123 / manager123</span>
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
  };

  // Filtered Lists
  const byEmployee = useMemo(() => {
    const groups = new Map(employees.map(emp => [emp.id, []]));
    const names = new Map();
    for (const emp of employees) {
      const key = emp.fullName.trim().toLowerCase();
      names.set(key, names.has(key) ? null : emp.id);
    }
    if (!groups.has(employeeId)) groups.set(employeeId, []);
    if (employeeEmail) names.set(employeeEmail.toLowerCase(), employeeId);
    if (!employees.length) names.set(employeeName.toLowerCase(), employeeId);
    for (const lead of leads) {
      const id = lead.assignedEmployeeId || names.get(lead.assignedTo?.trim().toLowerCase());
      if (id) groups.get(id)?.push(lead);
    }
    return groups;
  }, [employees, leads, employeeId, employeeName, employeeEmail]);
  const assignedLeads = byEmployee.get(employeeId);
  const matchingEmployees = employees.filter(emp =>
    [emp.fullName, emp.id, emp.role.replaceAll('_', ' ')].some(value =>
      String(value).toLowerCase().includes(employeeSearch.trim().toLowerCase())
    )
  );

  const newLoanRequests = useMemo(() => {
    return leads.filter((l) => l.status === 'NEW' || l.status === 'NEW_ENQUIRY' || !l.assignedTo || l.assignedTo === 'Unassigned');
  }, [leads]);

  const pendingVerificationLeads = useMemo(() => {
    return leads.filter((l) => {
      const vs = l.verificationStatus || 'PENDING_VERIFICATION';
      return vs === 'PENDING_VERIFICATION' || vs === 'DOCUMENTS_VERIFIED' || vs === 'ELIGIBLE';
    });
  }, [leads]);

  const sentToAdminLeads = useMemo(() => {
    return leads.filter((l) => l.verificationStatus === 'SENT_TO_ADMIN');
  }, [leads]);

  const openReviewWorkspace = (lead) => {
    setSelectedLead(lead);
    const income = Number(lead.monthlyIncome) || 0;
    const estEmi = calcEMI(lead.requestedAmount, lead.sanctionedRate || 10.5, lead.tenureMonths || 36);
    const foir = income > 0 ? Math.round((estEmi / income) * 100) : 0;
    let autoEligibility = 'PENDING';
    if (lead.requestedAmount > 0 && income > 0 && lead.tenureMonths > 0) {
      autoEligibility = lead.eligibilityStatus && lead.eligibilityStatus !== 'PENDING'
        ? lead.eligibilityStatus
        : foir <= 50 ? 'ELIGIBLE' : foir <= 65 ? 'BORDERLINE' : 'NOT_ELIGIBLE';
    }

    setReviewForm({
      eligibilityStatus: autoEligibility,
      existingEmi: 0,
      interestRate: lead.sanctionedRate || 10.5,
      employeeRecommendation: lead.employeeRecommendation || 'NONE',
      employeeRemarks: lead.employeeRemarks || ''
    });
    setActiveTab('review');
  };

  const updateAssignment = (id, assignment) => {
    const update = lead => lead?.id === id ? { ...lead, ...assignment } : lead;
    setLeads(rows => rows.map(update));
    setSelectedLead(update);
    showToast(assignment.assignedEmployeeId ? id + ' assigned to ' + assignment.assignedTo : id + ' unassigned.');
  };

  const handleVerifyDocument = async (doc, status) => {
    try {
      const remarks = docRemarksMap[doc.id] || doc.verificationRemarks || '';
      const res = await fetch(`${API_BASE}/documents/${doc.id}/verify`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          verificationStatus: status,
          verificationRemarks: remarks,
          verifiedBy: employeeName
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Document "${doc.documentType}" marked as ${status}.`);
        await fetchAllData();
      } else {
        showToast(data.message || 'Document verification failed.', 'error');
      }
    } catch {
      showToast('Error updating document verification.', 'error');
    }
  };

  const handleSaveEmployeeReview = async (sendToAdmin = false) => {
    if (!selectedLead) return;
    if (sendToAdmin && reviewForm.employeeRecommendation === 'NONE') {
      showToast('Please select Recommend Approval or Recommend Rejection before sending to Admin.', 'error');
      return;
    }
    setSavingReview(true);
    try {
      const nextStatus = sendToAdmin
        ? 'SENT_TO_ADMIN'
        : reviewForm.eligibilityStatus !== 'PENDING'
          ? 'ELIGIBLE'
          : 'DOCUMENTS_VERIFIED';

      const res = await fetch(`${API_BASE}/leads/${selectedLead.id}/employee-review`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          verificationStatus: nextStatus,
          employeeRecommendation: reviewForm.employeeRecommendation,
          employeeRemarks: reviewForm.employeeRemarks,
          eligibilityStatus: reviewForm.eligibilityStatus,
          verifiedBy: employeeName
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast(
          sendToAdmin
            ? `Application ${selectedLead.id} sent to Admin for Final Approval!`
            : `Verification & Eligibility saved for ${selectedLead.id}.`
        );
        await fetchAllData();
        setSelectedLead((prev) => ({
          ...prev,
          verificationStatus: nextStatus,
          employeeRecommendation: reviewForm.employeeRecommendation,
          employeeRemarks: reviewForm.employeeRemarks,
          eligibilityStatus: reviewForm.eligibilityStatus,
          verifiedBy: employeeName
        }));
      } else {
        showToast(data.message || 'Failed to save review.', 'error');
      }
    } catch {
      showToast('Network error saving review.', 'error');
    } finally {
      setSavingReview(false);
    }
  };

  const handleLogFollowUp = async (e) => {
    e.preventDefault();
    if (!followUpLead || !followUpForm.notes.trim()) return;
    try {
      const res = await fetch(`${API_BASE}/leads/${followUpLead.id}/follow-up`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(followUpForm)
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Follow-up logged for ${followUpLead.customerName}.`);
        setFollowUpLead(null);
        setFollowUpForm({ notes: '', nextDate: '', updateStatus: 'FOLLOW_UP' });
        await fetchAllData();
      } else {
        showToast(data.message || 'Failed to log follow-up.', 'error');
      }
    } catch {
      showToast('Network error logging follow-up.', 'error');
    }
  };

  const renderDocumentActions = (doc) => (
    doc.fileData && !doc.isLockedForEmployee ? (
      <>
        <button
          type="button"
          onClick={() => setPreviewDoc(doc)}
          className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-[11px] font-bold cursor-pointer"
        >
          👁️ View
        </button>
        <button
          type="button"
          onClick={() => handleVerifyDocument(doc, 'VERIFIED')}
          className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold cursor-pointer"
        >
          ✓ Verify Doc
        </button>
        <button
          type="button"
          onClick={() => handleVerifyDocument(doc, 'REJECTED')}
          className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-bold cursor-pointer"
        >
          ✕ Reject Doc
        </button>
      </>
    ) : (
      <span className="text-xs font-semibold text-amber-800">
        {!doc.employeeVisible
          ? 'Hidden by admin. Ask an admin to allow employee access.'
          : doc.isLockedForEmployee
            ? 'Ask an admin for document viewing permission.'
            : 'File missing. Please request a new upload.'}
      </span>
    )
  );

  // Matching documents for selectedLead
  const selectedLeadDocs = useMemo(() => {
    if (!selectedLead) return [];
    return documents.filter(
      (d) =>
        d.leadId === selectedLead.id ||
        (d.phone && selectedLead.phone && d.phone === selectedLead.phone)
    );
  }, [selectedLead, documents]);

  // Live FOIR calculation for selectedLead
  const eligibilityCalc = useMemo(() => {
    if (!selectedLead) return { estEmi: 0, maxAllowedEmi: 0, foirPercent: 0, maxLoanAmount: 0 };
    const income = Number(selectedLead.monthlyIncome) || 0;
    const existing = Number(reviewForm.existingEmi) || 0;
    const rate = Number(reviewForm.interestRate) || 10.5;
    const tenure = Number(selectedLead.tenureMonths) || 36;
    const estEmi = calcEMI(selectedLead.requestedAmount, rate, tenure);
    const maxAllowedEmi = Math.max(0, Math.round(income * 0.5 - existing));
    const totalObligation = estEmi + existing;
    const foirPercent = income > 0 ? Math.round((totalObligation / income) * 100) : 0;
    const r = rate / 12 / 100;
    const maxLoanAmount =
      r > 0 && tenure > 0 && maxAllowedEmi > 0
        ? Math.round((maxAllowedEmi * (Math.pow(1 + r, tenure) - 1)) / (r * Math.pow(1 + r, tenure)))
        : maxAllowedEmi * tenure;
    return { estEmi, maxAllowedEmi, foirPercent, maxLoanAmount };
  }, [selectedLead, reviewForm.existingEmi, reviewForm.interestRate]);

  if (!empAuthenticated) return renderLogin();

  const filterBySearch = (list) => {
    if (!searchTerm.trim()) return list;
    const q = searchTerm.trim().toLowerCase();
    return list.filter(
      (l) =>
        (l.id || '').toLowerCase().includes(q) ||
        (l.customerName || '').toLowerCase().includes(q) ||
        (l.phone || '').toLowerCase().includes(q) ||
        (l.email || '').toLowerCase().includes(q) ||
        (l.productName || '').toLowerCase().includes(q)
    );
  };

  const renderVerificationBadge = (status) => {
    const map = {
      PENDING_VERIFICATION: 'bg-amber-50 text-amber-700 border-amber-200',
      DOCUMENTS_VERIFIED: 'bg-sky-50 text-sky-700 border-sky-200',
      ELIGIBLE: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      SENT_TO_ADMIN: 'bg-purple-50 text-purple-700 border-purple-200',
      ADMIN_APPROVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      ADMIN_REJECTED: 'bg-rose-50 text-rose-700 border-rose-200'
    };
    return (
      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${map[status] || map.PENDING_VERIFICATION}`}>
        {(status || 'PENDING_VERIFICATION').replace(/_/g, ' ')}
      </span>
    );
  };

  const renderApplicationTable = (rows, emptyText) => {
    const filtered = filterBySearch(rows);
    return (
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-100 uppercase text-[10px] text-slate-600 font-bold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Lead ID & Date</th>
                <th className="px-4 py-3">Customer Details</th>
                <th className="px-4 py-3">Loan Request</th>
                <th className="px-4 py-3">Assigned Officer</th>
                <th className="px-4 py-3">Verification Stage</th>
                <th className="px-4 py-3">Recommendation</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-400 font-semibold">
                    {emptyText}
                  </td>
                </tr>
              ) : (
                filtered.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-black text-[#0A5C80]">{lead.id}</div>
                      <div className="text-[10px] text-slate-400">
                        {lead.createdAt ? new Date(lead.createdAt).toLocaleDateString('en-IN') : 'Recent'}
                      </div>
                    </td>
                    <td className="min-w-[190px] max-w-[240px] px-4 py-3 break-words">
                      <div className="font-bold text-slate-900">{lead.customerName || 'Name unavailable'}</div>
                      <div className="mt-1 font-semibold text-[#0A5C80]">{lead.phone || 'Phone unavailable'}</div>
                      {lead.email && <div className="text-[11px] text-slate-600 break-all">{lead.email}</div>}
                      <div className="text-[11px] text-slate-600">{[lead.city, lead.employmentType].filter(Boolean).join(' | ')}</div>
                      <div className="text-[11px] font-semibold text-emerald-700">
                        {lead.monthlyIncome > 0 ? formatINR(lead.monthlyIncome) + '/mo' : 'Income unavailable'}
                      </div>
                      {lead.fromProfile && <span className="text-[10px] text-slate-500">Includes customer profile details</span>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900">{lead.productName || 'Product unavailable'}</div>
                      <div className="text-xs font-black text-[#041E2B]">
                        {lead.requestedAmount > 0 ? formatINR(lead.requestedAmount) : 'Amount unavailable'}
                        {lead.requestedAmount > 0 && lead.tenureMonths > 0 && <span className="font-normal text-slate-500"> ({lead.tenureMonths}m)</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <EmployeeAssignment lead={lead} employees={employees} currentId={employeeId} onSaved={updateAssignment} />
                    </td>
                    <td className="px-4 py-3">{renderVerificationBadge(lead.verificationStatus)}</td>
                    <td className="px-4 py-3">
                      {lead.employeeRecommendation === 'RECOMMEND_APPROVAL' && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          👍 Recommend Approval
                        </span>
                      )}
                      {lead.employeeRecommendation === 'RECOMMEND_REJECTION' && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                          👎 Recommend Rejection
                        </span>
                      )}
                      {(!lead.employeeRecommendation || lead.employeeRecommendation === 'NONE') && (
                        <span className="text-[10px] text-slate-400">Pending Review</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openReviewWorkspace(lead)}
                        className="px-3 py-1.5 rounded-lg bg-[#0A5C80] hover:bg-[#041E2B] text-white text-[11px] font-bold cursor-pointer"
                      >
                        Review & Verify ➔
                      </button>
                      <button
                        type="button"
                        onClick={() => setFollowUpLead(lead)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold cursor-pointer"
                      >
                        📞 Follow-up
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const flowSteps = [
    { id: 1, label: '1. Login', done: true },
    { id: 2, label: '2. View Assigned Applications', done: activeTab !== 'assigned' || Boolean(selectedLead) },
    { id: 3, label: '3. Check Customer Details', done: Boolean(selectedLead) },
    { id: 4, label: '4. Verify Documents', done: selectedLeadDocs.some((d) => d.verificationStatus === 'VERIFIED') },
    { id: 5, label: '5. Check Eligibility', done: reviewForm.eligibilityStatus && reviewForm.eligibilityStatus !== 'PENDING' },
    { id: 6, label: '6. Add Remarks', done: Boolean(reviewForm.employeeRemarks?.trim()) },
    { id: 7, label: '7. Send to Admin for Final Approval', done: selectedLead?.verificationStatus === 'SENT_TO_ADMIN' || selectedLead?.verificationStatus === 'ADMIN_APPROVED' }
  ];

  const menuItems = [
    { id: 'assigned', icon: '📋', label: 'Assigned Applications', count: assignedLeads.length },
    { id: 'employees', icon: '\u{1F465}', label: 'Employee List', count: employees.length },
    { id: 'new_requests', icon: '🆕', label: 'New Loan Requests', count: newLoanRequests.length },
    { id: 'pending_verification', icon: '⏳', label: 'Pending Verification', count: pendingVerificationLeads.length },
    { id: 'review', icon: '🔍', label: 'Verify & Review Desk', count: selectedLead ? 1 : 0 },
    { id: 'documents', icon: '📄', label: 'Document Verification', count: documents.length },
    { id: 'followups', icon: '📞', label: 'Customer Follow-up', count: leads.filter((l) => l.status === 'FOLLOW_UP').length },
    { id: 'emi_tracking', icon: '💳', label: 'EMI Payment Tracking', count: loans.length }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* Top Bar */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-6 py-3.5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-sm">
        <div className="flex items-center gap-3.5">
          <img src={logoImg} alt="VGS Finance Logo" className="w-11 h-11 object-contain shrink-0" />
          <div>
            <h1 className="text-lg font-black text-[#041E2B] tracking-tight flex items-center flex-wrap gap-2">
              <span>VGS</span>
              <span className="text-[#0A5C80]">Employee Workspace</span>
              <span className="text-[10px] bg-[#6EA928]/15 text-[#466E18] border border-[#6EA928]/40 px-2.5 py-0.5 rounded-full font-bold">
                {currentUser?.role || 'LOAN_OFFICER'}
              </span>
            </h1>
            <p className="text-xs text-slate-500">
              Logged in as <span className="font-bold text-[#041E2B]">{employeeName}</span> • Verify Documents, Check Eligibility & Send to Admin
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={fetchAllData}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
          >
            🔄 Refresh
          </button>
          <button
            type="button"
            onClick={onSwitchToWebsite}
            className="px-3.5 py-2 rounded-xl bg-[#0A5C80]/10 hover:bg-[#0A5C80]/20 text-[#0A5C80] text-xs font-bold cursor-pointer"
          >
            🌐 Website
          </button>
          <button
            type="button"
            onClick={handleEmpLogout}
            className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold cursor-pointer"
          >
            🚪 Sign Out
          </button>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-5 py-3.5 rounded-2xl shadow-2xl text-xs font-bold text-white ${
            toast.type === 'error' ? 'bg-rose-600' : 'bg-[#041E2B] border border-[#6EA928]'
          }`}
        >
          {toast.type === 'error' ? '⚠️ ' : '✅ '}
          {toast.msg}
        </div>
      )}

      {/* Employee Flow Progress Strip */}
      <div className="bg-white border-b border-slate-200 px-6 py-3 overflow-x-auto">
        <div className="flex items-center gap-2 min-w-max">
          <span className="text-[10px] font-black uppercase tracking-wider text-[#0A5C80] mr-2">Employee Flow:</span>
          {flowSteps.map((st, idx) => (
            <React.Fragment key={st.id}>
              <span
                className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                  st.done
                    ? 'bg-[#6EA928]/15 text-[#466E18] border-[#6EA928]/40'
                    : 'bg-slate-50 text-slate-500 border-slate-200'
                }`}
              >
                {st.done ? '✓ ' : ''}
                {st.label}
              </span>
              {idx < flowSteps.length - 1 && <span className="text-slate-300 font-bold">→</span>}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Main Layout: Sticky Sidebar + Right Content */}
      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="lg:w-72 shrink-0 bg-gradient-to-b from-[#041E2B] via-[#073B52] to-[#114B32] text-white p-4 lg:sticky lg:top-[73px] lg:h-[calc(100vh-73px)] overflow-y-auto">
          <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-300/80 px-3 mb-2">
            Employee Menu
          </div>
          <nav className="space-y-1.5">
            {menuItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#6EA928] text-white shadow-lg shadow-[#6EA928]/30'
                      : 'text-slate-200 hover:bg-white/10'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </span>
                  {item.count > 0 && (
                    <span className={`px-2 py-0.5 rounded-full text-[10px] ${isActive ? 'bg-white/25 text-white' : 'bg-white/10 text-slate-200'}`}>
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Quick Summary Card */}
          <div className="mt-6 p-4 rounded-2xl bg-white/10 border border-white/15 space-y-2 text-xs">
            <div className="font-black text-[#8ED33C]">WORKLOAD SUMMARY</div>
            <div className="flex justify-between">
              <span className="text-slate-300">Assigned to Me:</span>
              <span className="font-bold">{assignedLeads.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">Pending Verification:</span>
              <span className="font-bold text-amber-300">{pendingVerificationLeads.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">Sent to Admin:</span>
              <span className="font-bold text-emerald-300">{sentToAdminLeads.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">Active EMI Loans:</span>
              <span className="font-bold">{loans.length}</span>
            </div>
          </div>
        </aside>

        {/* Right Content Area */}
        <main className="flex-1 p-6 space-y-6 bg-white">
          {/* Top KPI Cards + Search */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full md:w-auto flex-1">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="text-[10px] font-bold uppercase text-slate-500">Assigned Applications</div>
                <div className="text-xl font-black text-[#041E2B]">{assignedLeads.length}</div>
              </div>
              <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200">
                <div className="text-[10px] font-bold uppercase text-sky-700">New Loan Requests</div>
                <div className="text-xl font-black text-sky-900">{newLoanRequests.length}</div>
              </div>
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200">
                <div className="text-[10px] font-bold uppercase text-amber-700">Pending Verification</div>
                <div className="text-xl font-black text-amber-900">{pendingVerificationLeads.length}</div>
              </div>
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
                <div className="text-[10px] font-bold uppercase text-emerald-700">Sent to Admin</div>
                <div className="text-xl font-black text-emerald-900">{sentToAdminLeads.length}</div>
              </div>
            </div>

            <input
              type="text"
              placeholder={activeTab === 'employees' ? 'Search employee, ID or role' : 'Search Lead ID, Customer, Phone...'}
              value={activeTab === 'employees' ? employeeSearch : searchTerm}
              onChange={e => activeTab === 'employees' ? setEmployeeSearch(e.target.value) : setSearchTerm(e.target.value)}
              className="w-full md:w-64 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs focus:outline-none focus:border-[#0A5C80]"
            />
          </div>

          {loading ? (
            <div className="py-16 text-center text-slate-400 font-bold text-sm">Loading Employee Workspace...</div>
          ) : (
            <>
              {activeTab === 'employees' && (
                <section className="space-y-4">
                  <h2 className="text-lg font-black text-[#041E2B]">Employee List ({employees.length})</h2>
                  <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-200">
                    {matchingEmployees.map(emp => (
                      <div key={emp.id} className="flex flex-wrap items-center gap-3 p-4">
                        <span aria-hidden="true" className="grid h-10 w-10 place-items-center rounded-full bg-sky-50 text-sm font-bold text-[#0A5C80]">
                          {emp.fullName.trim().slice(0, 1).toUpperCase()}
                        </span>
                        <div className="flex-1 min-w-36">
                          <div className="text-sm font-bold text-slate-900">{emp.fullName}{emp.id === employeeId && ' (You)'}</div>
                          <div className="text-xs text-slate-500"><span className="capitalize">{emp.role.replaceAll('_', ' ').toLowerCase()}</span> &middot; {emp.id}</div>
                        </div>
                        <button type="button" className="rounded-lg bg-sky-50 px-3 py-2 text-xs font-bold text-[#0A5C80] hover:bg-sky-100 cursor-pointer"
                          aria-label={'View applications for ' + emp.fullName + ' ' + emp.id}
                          onClick={() => {
                            setSearchTerm('');
                            setAssignmentFilter('employee:' + emp.id);
                            setActiveTab('assigned');
                          }}>
                          {byEmployee.get(emp.id).length} assigned &rarr;
                        </button>
                      </div>
                    ))}
                    {!matchingEmployees.length && (
                      <p className="p-5 text-sm text-slate-600">
                        {employeeError ? 'Unable to load employees. Click Refresh to retry.' : employees.length ? 'No matching employees.' : 'No active employees.'}
                      </p>
                    )}
                  </div>
                </section>
              )}

              {/* 1. Assigned Applications */}
              {activeTab === 'assigned' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-3 justify-between items-center">
                    <div>
                      <h2 className="text-lg font-black text-[#041E2B]">📋 Assigned Applications</h2>
                      <p className="text-xs text-slate-500">Choose an employee under Assigned Officer. Changes save immediately.</p>
                    </div>
                    <select aria-label="Filter by assignment" value={assignmentFilter} onChange={e => setAssignmentFilter(e.target.value)}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-[#0A5C80]">
                      <option value="all">All applications ({leads.length})</option>
                      <option value="mine">Assigned to me ({assignedLeads.length})</option>
                      <option value="unassigned">Unassigned</option>
                      {employees.map(emp => <option key={emp.id} value={'employee:' + emp.id}>{emp.fullName} ({emp.id})</option>)}
                    </select>
                  </div>
                  {renderApplicationTable(
                    assignmentFilter === 'mine' ? assignedLeads : assignmentFilter === 'unassigned'
                      ? leads.filter(lead => !lead.assignedTo || lead.assignedTo === 'Unassigned')
                      : assignmentFilter.startsWith('employee:') ? byEmployee.get(assignmentFilter.slice(9)) || [] : leads,
                    'No applications available.'
                  )}
                </div>
              )}

              {/* 2. New Loan Requests */}
              {activeTab === 'new_requests' && (
                <div className="space-y-4">
                  <div>
                    <h2 className="text-lg font-black text-[#041E2B]">🆕 New Loan Requests</h2>
                    <p className="text-xs text-slate-500">Incoming customer loan applications ready to be claimed and verified.</p>
                  </div>
                  {renderApplicationTable(newLoanRequests, 'No new loan requests right now.')}
                </div>
              )}

              {/* 3. Pending Verification */}
              {activeTab === 'pending_verification' && (
                <div className="space-y-4">
                  <div>
                    <h2 className="text-lg font-black text-[#041E2B]">⏳ Pending Verification Queue</h2>
                    <p className="text-xs text-slate-500">Applications awaiting document check, FOIR eligibility review, and Admin submission.</p>
                  </div>
                  {renderApplicationTable(pendingVerificationLeads, 'All applications have been verified and sent to Admin!')}
                </div>
              )}

              {/* 4. Review & Verify Workspace (Customer Details + Document Verification + Credit/Eligibility + Remarks + Recommend + Send to Admin) */}
              {activeTab === 'review' && (
                <div className="space-y-6">
                  {!selectedLead ? (
                    <div className="p-10 rounded-3xl border border-dashed border-slate-300 text-center space-y-3">
                      <div className="text-3xl">🔍</div>
                      <h3 className="text-base font-black text-[#041E2B]">Select an Application to Review & Verify</h3>
                      <p className="text-xs text-slate-500 max-w-md mx-auto">
                        Go to Assigned Applications, New Loan Requests, or Pending Verification and click "Review & Verify" on any customer application.
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveTab('assigned')}
                        className="px-4 py-2 rounded-xl bg-[#0A5C80] text-white text-xs font-bold cursor-pointer"
                      >
                        View Assigned Applications
                      </button>
                    </div>
                  ) : (
                    <>
                      {/* Application Header */}
                      <div className="p-5 rounded-2xl bg-gradient-to-r from-[#041E2B] to-[#0A5C80] text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black bg-white/15 px-2.5 py-0.5 rounded-full">{selectedLead.id}</span>
                            {renderVerificationBadge(selectedLead.verificationStatus)}
                          </div>
                          <h2 className="text-xl font-black mt-1">{selectedLead.customerName || 'Name unavailable'} — {selectedLead.productName || 'Product unavailable'}</h2>
                          <p className="text-xs text-slate-200">
                            Requested: <span className="font-bold text-[#8ED33C]">{selectedLead.requestedAmount > 0 ? formatINR(selectedLead.requestedAmount) : 'Amount unavailable'}</span> {selectedLead.requestedAmount > 0 && selectedLead.tenureMonths > 0 && 'for ' + selectedLead.tenureMonths + ' months'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveTab('assigned')}
                          className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer"
                        >
                          ← Back to List
                        </button>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Step 3: Check Customer Details */}
                        <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
                          <h3 className="text-sm font-black text-[#041E2B] flex items-center gap-2">
                            <span>👤</span> Step 3: Customer Details
                          </h3>
                          {selectedLead.fromProfile && <p className="text-xs text-slate-600">Missing details filled from customer profile {selectedLead.customerId}. Confirm with the applicant.</p>}
                          <div className="grid grid-cols-2 gap-3 text-xs break-words">
                            <div className="p-3 rounded-xl bg-white border border-slate-200">
                              <div className="text-[10px] text-slate-400 uppercase font-bold">Full Name</div>
                              <div className="font-bold text-slate-900">{selectedLead.customerName || 'Name unavailable'}</div>
                            </div>
                            <div className="p-3 rounded-xl bg-white border border-slate-200">
                              <div className="text-[10px] text-slate-400 uppercase font-bold">Mobile Number</div>
                              <div className="font-bold text-slate-900">{selectedLead.phone || 'Not provided'}</div>
                            </div>
                            <div className="p-3 rounded-xl bg-white border border-slate-200">
                              <div className="text-[10px] text-slate-400 uppercase font-bold">Email Address</div>
                              <div className="font-bold text-slate-900">{selectedLead.email || 'Not provided'}</div>
                            </div>
                            <div className="p-3 rounded-xl bg-white border border-slate-200">
                              <div className="text-[10px] text-slate-400 uppercase font-bold">City / Location</div>
                              <div className="font-bold text-slate-900">{selectedLead.city || 'Not provided'}</div>
                            </div>
                            <div className="p-3 rounded-xl bg-white border border-slate-200">
                              <div className="text-[10px] text-slate-400 uppercase font-bold">Employment Type</div>
                              <div className="font-bold text-slate-900">{selectedLead.employmentType || 'Not provided'}</div>
                            </div>
                            <div className="p-3 rounded-xl bg-white border border-slate-200">
                              <div className="text-[10px] text-slate-400 uppercase font-bold">Monthly Income</div>
                              <div className="font-black text-emerald-700">{selectedLead.monthlyIncome > 0 ? formatINR(selectedLead.monthlyIncome) + '/mo' : 'Not provided'}</div>
                            </div>
                          </div>
                          {selectedLead.notes && (
                            <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs">
                              <div className="text-[10px] text-slate-400 uppercase font-bold mb-1">Applicant Notes</div>
                              <div className="text-slate-700 whitespace-pre-line">{selectedLead.notes}</div>
                            </div>
                          )}
                        </div>

                        {/* Step 5: Credit / Eligibility Review (50% FOIR Engine) */}
                        <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-4">
                          <h3 className="text-sm font-black text-[#041E2B] flex items-center gap-2">
                            <span>📊</span> Step 5: Credit / Eligibility Review (50% FOIR)
                          </h3>
                          <div className="grid grid-cols-2 gap-3 text-xs">
                            <div>
                              <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Existing Monthly EMI (₹)</label>
                              <input
                                type="number"
                                min="0"
                                value={reviewForm.existingEmi}
                                onChange={(e) => setReviewForm({ ...reviewForm, existingEmi: e.target.value })}
                                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 font-bold"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Assumed Rate (% p.a.)</label>
                              <input
                                type="number"
                                step="0.25"
                                value={reviewForm.interestRate}
                                onChange={(e) => setReviewForm({ ...reviewForm, interestRate: e.target.value })}
                                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 font-bold"
                              />
                            </div>
                          </div>

                          {selectedLead.requestedAmount > 0 && selectedLead.monthlyIncome > 0 && selectedLead.tenureMonths > 0 ? (
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
                            <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                              <div className="text-[10px] text-slate-400 font-bold">Proposed EMI</div>
                              <div className="text-sm font-black text-[#041E2B]">{formatINR(eligibilityCalc.estEmi)}</div>
                            </div>
                            <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                              <div className="text-[10px] text-slate-400 font-bold">FOIR Ratio</div>
                              <div className={`text-sm font-black ${eligibilityCalc.foirPercent <= 50 ? 'text-emerald-700' : eligibilityCalc.foirPercent <= 65 ? 'text-amber-600' : 'text-rose-600'}`}>
                                {eligibilityCalc.foirPercent}%
                              </div>
                            </div>
                            <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                              <div className="text-[10px] text-slate-400 font-bold">Max Eligible EMI</div>
                              <div className="text-sm font-black text-[#0A5C80]">{formatINR(eligibilityCalc.maxAllowedEmi)}</div>
                            </div>
                            <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                              <div className="text-[10px] text-slate-400 font-bold">Max Eligible Loan</div>
                              <div className="text-sm font-black text-[#6EA928]">{formatINR(eligibilityCalc.maxLoanAmount)}</div>
                            </div>
                          </div>
                          ) : (
                            <p className="text-xs text-amber-800">Confirm the loan amount, tenure and income before calculating eligibility.</p>
                          )}

                          <div>
                            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1.5">Eligibility Assessment</label>
                            <div className="flex flex-wrap gap-2">
                              {['ELIGIBLE', 'BORDERLINE', 'NOT_ELIGIBLE'].map((status) => (
                                <button
                                  key={status}
                                  type="button"
                                  onClick={() => setReviewForm({ ...reviewForm, eligibilityStatus: status })}
                                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                                    reviewForm.eligibilityStatus === status
                                      ? status === 'ELIGIBLE'
                                        ? 'bg-emerald-600 text-white border-emerald-600'
                                        : status === 'BORDERLINE'
                                          ? 'bg-amber-500 text-white border-amber-500'
                                          : 'bg-rose-600 text-white border-rose-600'
                                      : 'bg-white text-slate-600 border-slate-300'
                                  }`}
                                >
                                  {status.replace(/_/g, ' ')}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Step 4: Document Verification */}
                      <div className="p-5 rounded-2xl border border-slate-200 bg-white space-y-3">
                        <h3 className="text-sm font-black text-[#041E2B] flex items-center gap-2">
                          <span>📄</span> Step 4: Verify Customer Documents ({selectedLeadDocs.length})
                        </h3>
                        {selectedLeadDocs.length === 0 ? (
                          <div className="p-4 rounded-xl bg-slate-50 text-xs text-slate-500">
                            No visible documents matched this application yet (or Admin has not enabled employee visibility).
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {selectedLeadDocs.map((doc) => (
                              <div key={doc.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5">
                                <div className="flex justify-between items-start gap-2">
                                  <div>
                                    <div className="font-bold text-xs text-slate-900">{doc.documentType}</div>
                                    <div className="text-[11px] text-slate-500">{doc.fileName}</div>
                                  </div>
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                      doc.verificationStatus === 'VERIFIED'
                                        ? 'bg-emerald-100 text-emerald-700'
                                        : doc.verificationStatus === 'REJECTED'
                                          ? 'bg-rose-100 text-rose-700'
                                          : 'bg-amber-100 text-amber-700'
                                    }`}
                                  >
                                    {doc.verificationStatus || 'PENDING'}
                                  </span>
                                </div>
                                <input
                                  type="text"
                                  placeholder="Document verification remark..."
                                  value={docRemarksMap[doc.id] ?? doc.verificationRemarks ?? ''}
                                  onChange={(e) => setDocRemarksMap({ ...docRemarksMap, [doc.id]: e.target.value })}
                                  className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-[11px]"
                                />
                                <div className="flex flex-wrap gap-2">
                                  {renderDocumentActions(doc)}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Step 6 & 7: Verification Remarks, Recommend Approval/Rejection & Send to Admin */}
                      <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50 space-y-4">
                        <h3 className="text-sm font-black text-[#041E2B]">
                          ✍️ Step 6 & 7: Verification Remarks, Recommendation & Send to Admin for Final Approval
                        </h3>

                        <div>
                          <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1.5">
                            Verification Remarks (Visible to Admin)
                          </label>
                          <textarea
                            rows={3}
                            placeholder="Enter KYC check summary, salary credit verification, CIBIL/FOIR observations..."
                            value={reviewForm.employeeRemarks}
                            onChange={(e) => setReviewForm({ ...reviewForm, employeeRemarks: e.target.value })}
                            className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-xs focus:outline-none focus:border-[#0A5C80]"
                          />
                        </div>

                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => setReviewForm({ ...reviewForm, employeeRecommendation: 'RECOMMEND_APPROVAL' })}
                              className={`px-4 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                                reviewForm.employeeRecommendation === 'RECOMMEND_APPROVAL'
                                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-md'
                                  : 'bg-white text-emerald-700 border-emerald-300'
                              }`}
                            >
                              👍 Recommend Approval
                            </button>
                            <button
                              type="button"
                              onClick={() => setReviewForm({ ...reviewForm, employeeRecommendation: 'RECOMMEND_REJECTION' })}
                              className={`px-4 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                                reviewForm.employeeRecommendation === 'RECOMMEND_REJECTION'
                                  ? 'bg-rose-600 text-white border-rose-600 shadow-md'
                                  : 'bg-white text-rose-700 border-rose-300'
                              }`}
                            >
                              👎 Recommend Rejection
                            </button>
                          </div>

                          <div className="flex flex-wrap gap-2.5">
                            <button
                              type="button"
                              disabled={savingReview}
                              onClick={() => handleSaveEmployeeReview(false)}
                              className="px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs font-bold cursor-pointer"
                            >
                              💾 Save Draft Review
                            </button>
                            <button
                              type="button"
                              disabled={savingReview}
                              onClick={() => handleSaveEmployeeReview(true)}
                              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#041E2B] via-[#0A5C80] to-[#6EA928] text-white text-xs font-black shadow-lg cursor-pointer"
                            >
                              {savingReview ? 'Sending...' : '🚀 Send to Admin for Final Approval'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* 5. Document Verification Tab */}
              {activeTab === 'documents' && (
                <div className="space-y-4">
                  <div>
                    <h2 className="text-lg font-black text-[#041E2B]">📄 Customer Document Verification</h2>
                    <p className="text-xs text-slate-500">Verify KYC & income documents uploaded by customers.</p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                    <table className="w-full text-left text-xs text-slate-700">
                      <thead className="bg-slate-100 uppercase text-[10px] text-slate-600 font-bold border-b border-slate-200">
                        <tr>
                          <th className="px-4 py-3">Customer</th>
                          <th className="px-4 py-3">Document Type</th>
                          <th className="px-4 py-3">File Name</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3">Remarks</th>
                          <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/70">
                        {documents.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="px-4 py-10 text-center text-slate-400 font-semibold">
                              No customer documents available for employee verification.
                            </td>
                          </tr>
                        ) : (
                          documents.map((doc) => (
                            <tr key={doc.id} className="hover:bg-slate-50">
                              <td className="px-4 py-3">
                                <div className="font-bold text-slate-900">{doc.customerName}</div>
                                <div className="text-[10px] text-slate-500">{doc.phone} • {doc.leadId || 'Direct'}</div>
                              </td>
                              <td className="px-4 py-3 font-bold text-[#0A5C80]">{doc.documentType}</td>
                              <td className="px-4 py-3">{doc.fileName}</td>
                              <td className="px-4 py-3">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    doc.verificationStatus === 'VERIFIED'
                                      ? 'bg-emerald-50 text-emerald-700'
                                      : doc.verificationStatus === 'REJECTED'
                                        ? 'bg-rose-50 text-rose-700'
                                        : 'bg-amber-50 text-amber-700'
                                  }`}
                                >
                                  {doc.verificationStatus || 'PENDING'}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <input
                                  type="text"
                                  placeholder="Add remark..."
                                  value={docRemarksMap[doc.id] ?? doc.verificationRemarks ?? ''}
                                  onChange={(e) => setDocRemarksMap({ ...docRemarksMap, [doc.id]: e.target.value })}
                                  className="px-2.5 py-1 rounded-lg border border-slate-300 text-[11px] w-44"
                                />
                              </td>
                              <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                                {renderDocumentActions(doc)}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 6. Customer Follow-up Tab */}
              {activeTab === 'followups' && (
                <div className="space-y-4">
                  <div>
                    <h2 className="text-lg font-black text-[#041E2B]">📞 Customer Follow-up Management</h2>
                    <p className="text-xs text-slate-500">Log customer call interactions, pending document reminders, and schedule follow-up dates.</p>
                  </div>
                  {renderApplicationTable(leads, 'No leads found for follow-up.')}
                </div>
              )}

              {/* 7. EMI Payment Tracking Tab */}
              {activeTab === 'emi_tracking' && (
                <div className="space-y-4">
                  <div>
                    <h2 className="text-lg font-black text-[#041E2B]">💳 EMI Payment Tracking</h2>
                    <p className="text-xs text-slate-500">Monitor disbursed loans, monthly EMI amounts, paid EMIs, and last payment dates.</p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                    <table className="w-full text-left text-xs text-slate-700">
                      <thead className="bg-slate-100 uppercase text-[10px] text-slate-600 font-bold border-b border-slate-200">
                        <tr>
                          <th className="px-4 py-3">Loan ID</th>
                          <th className="px-4 py-3">Borrower</th>
                          <th className="px-4 py-3">Loan Type & Principal</th>
                          <th className="px-4 py-3">Monthly EMI</th>
                          <th className="px-4 py-3">EMIs Paid</th>
                          <th className="px-4 py-3">Last Payment</th>
                          <th className="px-4 py-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/70">
                        {loans.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="px-4 py-10 text-center text-slate-400 font-semibold">
                              No active loans found for EMI tracking.
                            </td>
                          </tr>
                        ) : (
                          loans.map((ln) => {
                            const paid = Number(ln.emisPaid) || 0;
                            const total = Number(ln.tenureMonths) || 36;
                            const emi = ln.monthlyEmi || calcEMI(ln.amount, ln.interestRate, total);
                            return (
                              <tr key={ln.id} className="hover:bg-slate-50">
                                <td className="px-4 py-3 font-black text-[#0A5C80]">{ln.id}</td>
                                <td className="px-4 py-3">
                                  <div className="font-bold text-slate-900">{ln.borrowerName || 'Customer'}</div>
                                  <div className="text-[10px] text-slate-500">{ln.phone || ''}</div>
                                </td>
                                <td className="px-4 py-3">
                                  <div className="font-bold">{ln.loanType}</div>
                                  <div className="text-[11px] text-slate-500">{formatINR(ln.amount)} @ {ln.interestRate}%</div>
                                </td>
                                <td className="px-4 py-3 font-black text-[#041E2B]">{formatINR(emi)}/mo</td>
                                <td className="px-4 py-3">
                                  <div className="font-bold">{paid} / {total} EMIs</div>
                                  <div className="w-24 h-1.5 bg-slate-200 rounded-full overflow-hidden mt-1">
                                    <div
                                      className="h-full bg-[#6EA928]"
                                      style={{ width: `${Math.min(100, Math.round((paid / total) * 100))}%` }}
                                    />
                                  </div>
                                </td>
                                <td className="px-4 py-3 text-[11px] text-slate-500">{ln.lastPaymentDate || 'No payment yet'}</td>
                                <td className="px-4 py-3">
                                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${ln.status === 'CLOSED' ? 'bg-slate-100 text-slate-600' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
                                    {ln.status || 'ACTIVE'}
                                  </span>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Follow-up Modal */}
      {followUpLead && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-black text-[#041E2B]">📞 Log Follow-up — {followUpLead.customerName}</h3>
              <button type="button" onClick={() => setFollowUpLead(null)} className="text-slate-400 hover:text-slate-700 font-bold cursor-pointer">✕</button>
            </div>
            <form onSubmit={handleLogFollowUp} className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Call / Follow-up Notes *</label>
                <textarea
                  required
                  rows={3}
                  value={followUpForm.notes}
                  onChange={(e) => setFollowUpForm({ ...followUpForm, notes: e.target.value })}
                  placeholder="Spoke with customer regarding PAN & 6 months bank statement..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Next Follow-up Date</label>
                  <input
                    type="date"
                    value={followUpForm.nextDate}
                    onChange={(e) => setFollowUpForm({ ...followUpForm, nextDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Update Lead Status</label>
                  <select
                    value={followUpForm.updateStatus}
                    onChange={(e) => setFollowUpForm({ ...followUpForm, updateStatus: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  >
                    <option value="FOLLOW_UP">FOLLOW_UP</option>
                    <option value="DOCUMENT_COLLECTION">DOCUMENT_COLLECTION</option>
                    <option value="PROCESSING">PROCESSING</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setFollowUpLead(null)} className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold cursor-pointer">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-[#0A5C80] text-white text-xs font-bold cursor-pointer">Save Follow-up</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Document Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-base font-black text-[#041E2B]">{previewDoc.documentType}</h3>
                <p className="text-xs text-slate-500">{previewDoc.customerName} • {previewDoc.fileName}</p>
              </div>
              <button type="button" onClick={() => setPreviewDoc(null)} className="px-3 py-1 rounded-lg bg-slate-100 font-bold text-xs cursor-pointer">✕ Close</button>
            </div>
            <DocumentPreview key={previewDoc.id} doc={previewDoc} />
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeDashboard;
