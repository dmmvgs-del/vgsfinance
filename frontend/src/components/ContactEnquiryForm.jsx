import { useState, useEffect } from 'react';
import { API_BASE_URL } from '../config/api';
import {
  FileCheck2,
  ShieldCheck,
  Clock,
  CheckCircle2,
  Landmark,
  User,
  Phone,
  Mail,
  MapPin,
  IndianRupee,
  Calendar,
  Briefcase,
  MessageSquare,
  ArrowRight,
  Lock,
  Sparkles,
  Headphones
} from 'lucide-react';

export default function ContactEnquiryForm({ selectedProduct, prefillData, onLeadSubmitted }) {
  const [formData, setFormData] = useState({
    productName: 'Personal Loan',
    customerName: '',
    phone: '',
    email: '',
    city: 'Hyderabad',
    requestedAmount: '',
    employmentType: 'Salaried',
    monthlyIncome: '',
    tenureMonths: 36,
    notes: '',
    currentAddress: '',
    officeAddress: '',
    workExperience: '',
    existingEmi: '',
    ref1Name: '',
    ref1Phone: '',
    ref1Location: '',
    ref2Name: '',
    ref2Phone: '',
    ref2Location: ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [submittedLead, setSubmittedLead] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [docTypeToAdd, setDocTypeToAdd] = useState('Aadhaar Card');
  const [attachedDocs, setAttachedDocs] = useState([]);

  const handleDocumentAttach = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage('File size must be under 5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setAttachedDocs((prev) => [
        ...prev,
        {
          id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          documentType: docTypeToAdd,
          fileName: file.name,
          fileType: file.type || 'application/octet-stream',
          fileSize: file.size,
          fileData: reader.result
        }
      ]);
      setErrors((prev) => ({ ...prev, documents: '' }));
      setErrorMessage(null);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const validatePhone = (num) => {
    if (!num || !num.trim()) return 'Mobile number is required';
    if (!/^[6-9]/.test(num)) return 'Indian mobile must start with 6, 7, 8, or 9';
    if (num.length < 10) return `Enter all 10 digits (${num.length}/10 entered)`;
    if (!/^[6-9]\d{9}$/.test(num)) return 'Please enter a valid 10-digit mobile number';
    return '';
  };

  const validateName = (name) => {
    if (!name || !name.trim()) return 'Full name is required';
    if (name.trim().length < 3) return 'Name must be at least 3 characters';
    if (!/^[a-zA-Z\s.]+$/.test(name.trim())) return 'Name can only contain letters and spaces';
    return '';
  };

  const validateEmail = (email) => {
    if (!email || !email.trim()) return 'Email address is required';
    if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email.trim())) {
      return 'Please enter a valid email address (e.g. name@example.com)';
    }
    return '';
  };

  const validateAmount = (amt) => {
    const n = Number(amt);
    if (!amt || isNaN(n) || n <= 0) return 'Loan amount is required';
    if (n < 25000) return 'Minimum loan amount is ₹25,000';
    if (n > 100000000) return 'Maximum loan amount is ₹10 Crores';
    return '';
  };

  const handlePhoneChange = (e) => {
    // Strip non-digits and cap at 10 digits
    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
    setFormData(prev => ({ ...prev, phone: digitsOnly }));
    if (errorMessage) setErrorMessage(null);
    if (touched.phone || digitsOnly.length > 0) {
      setErrors(prev => ({ ...prev, phone: validatePhone(digitsOnly) }));
    }
  };

  const handleNameChange = (e) => {
    const clean = e.target.value.replace(/[^a-zA-Z\s.]/g, '');
    setFormData(prev => ({ ...prev, customerName: clean }));
    if (errorMessage) setErrorMessage(null);
    if (touched.customerName || clean.length > 0) {
      setErrors(prev => ({ ...prev, customerName: validateName(clean) }));
    }
  };

  const handleEmailChange = (e) => {
    const clean = e.target.value.replace(/\s+/g, '');
    setFormData(prev => ({ ...prev, email: clean }));
    if (errorMessage) setErrorMessage(null);
    if (touched.email || clean.length > 0) {
      setErrors(prev => ({ ...prev, email: validateEmail(clean) }));
    }
  };

  const handleAmountChange = (e) => {
    const raw = e.target.value.replace(/\D/g, '');
    setFormData(prev => ({ ...prev, requestedAmount: raw }));
    if (errorMessage) setErrorMessage(null);
    if (touched.requestedAmount || raw.length > 0) {
      setErrors(prev => ({ ...prev, requestedAmount: validateAmount(raw) }));
    }
  };

  useEffect(() => {
    if (selectedProduct) {
      setFormData(prev => ({
        ...prev,
        productName: selectedProduct.name,
        requestedAmount: selectedProduct.minAmount || prev.requestedAmount,
        tenureMonths: selectedProduct.defaultTenure || prev.tenureMonths
      }));
    }
  }, [selectedProduct]);

  useEffect(() => {
    if (prefillData) {
      setFormData(prev => ({
        ...prev,
        requestedAmount: prefillData.requestedAmount || prefillData.amount || prev.requestedAmount,
        productName: prefillData.productName || prev.productName,
        tenureMonths: prefillData.tenureMonths || prev.tenureMonths
      }));
    }
  }, [prefillData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({
      customerName: true,
      phone: true,
      email: true,
      requestedAmount: true,
      documents: true
    });

    const phoneErr = validatePhone(formData.phone);
    const nameErr = validateName(formData.customerName);
    const emailErr = validateEmail(formData.email);
    const amountErr = validateAmount(formData.requestedAmount);
    const docErr = attachedDocs.length === 0 ? 'Please upload at least one KYC / loan document before submitting.' : '';

    const newErrors = {
      phone: phoneErr,
      customerName: nameErr,
      email: emailErr,
      requestedAmount: amountErr,
      documents: docErr
    };
    setErrors(newErrors);

    if (phoneErr || nameErr || emailErr || amountErr || docErr) {
      setErrorMessage(`⚠️ Validation Error: ${nameErr || phoneErr || emailErr || amountErr || docErr}`);
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);

    try {
      const isPersonal = (formData.productName || '').toLowerCase().includes('personal');
      const personalMeta = isPersonal
        ? [
          formData.currentAddress && `Current Address: ${formData.currentAddress}`,
          formData.officeAddress && `Office Address: ${formData.officeAddress}`,
          formData.workExperience && `Experience: ${formData.workExperience}`,
          formData.existingEmi && `Already Paying EMI: ${formData.existingEmi}`,
          (formData.ref1Name || formData.ref1Phone) &&
          `Ref 1: ${formData.ref1Name || '-'} | ${formData.ref1Phone || '-'} | ${formData.ref1Location || '-'}`,
          (formData.ref2Name || formData.ref2Phone) &&
          `Ref 2: ${formData.ref2Name || '-'} | ${formData.ref2Phone || '-'} | ${formData.ref2Location || '-'}`
        ]
          .filter(Boolean)
          .join(' • ')
        : '';

      const payload = {
        ...formData,
        notes: [formData.notes, personalMeta].filter(Boolean).join(' | ')
      };

      const res = await fetch(`${API_BASE_URL}/api/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (res.ok) {
        const createdLead = data.data;
        if (attachedDocs.length > 0) {
          await Promise.all(
            attachedDocs.map((doc) =>
              fetch(`${API_BASE_URL}/api/documents`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  leadId: createdLead?.id || null,
                  customerId: createdLead?.customerId || null,
                  customerName: formData.customerName,
                  phone: formData.phone,
                  documentType: doc.documentType,
                  fileName: doc.fileName,
                  fileType: doc.fileType,
                  fileSize: doc.fileSize,
                  fileData: doc.fileData
                })
              })
            )
          );
          setAttachedDocs([]);
        }
        setSubmittedLead(createdLead);
        setFormData({
          productName: 'Personal Loan',
          customerName: '',
          phone: '',
          email: '',
          city: 'Any Location (Pan India)',
          requestedAmount: '',
          employmentType: 'Salaried',
          monthlyIncome: '',
          tenureMonths: 36,
          notes: '',
          currentAddress: '',
          officeAddress: '',
          workExperience: '',
          existingEmi: '',
          ref1Name: '',
          ref1Phone: '',
          ref1Location: '',
          ref2Name: '',
          ref2Phone: '',
          ref2Location: ''
        });
        if (onLeadSubmitted) onLeadSubmitted();
      } else {
        setErrorMessage(data.message || 'An error occurred while submitting your enquiry.');
      }
    } catch {
      setErrorMessage('Unable to connect to the backend server. Please verify the backend is running.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val || 0);
  };

  const popularLocations = [
    'Any Location (Pan India)',
    'Hyderabad',
    'Bangalore',
    'Chennai',
    'Vijayawada',
    'Visakhapatnam',
    'Guntur',
    'Tirupati',
    'Warangal',
    'Mumbai',
    'Delhi NCR',
    'Pune',
    'Other City'
  ];

  return (
    <section id="contact-enquiry" className="py-6 sm:py-8 bg-gradient-to-b from-slate-50/70 via-white to-slate-50/50 border-t border-b border-slate-200/80 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 relative z-10">

        {/* Section Header (Left-Aligned with Right Trust Strip) */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="text-left max-w-5xl space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E8F5D4] border border-[#6EA928]/30 text-[#0A5C80] text-xs font-black tracking-wide uppercase shadow-2xs">
              <FileCheck2 className="w-3.5 h-3.5 text-[#6EA928]" />
              <span>Phase 3: Loan Enquiry Workflow</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-[#041E2B] tracking-tight">
              Customer Loan <span className="text-[#0A5C80]">Enquiry Portal</span>
            </h2>
            <p className="text-sm text-slate-600 md:whitespace-nowrap">
              Submit your loan requirements below. Your application is directly stored in our secure database for instant review.
            </p>
          </div>

          <div className="hidden sm:inline-flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-white border border-slate-200 shadow-xs text-xs font-bold text-slate-700 shrink-0 self-start lg:self-end">
            <Lock className="w-3.5 h-3.5 text-[#6EA928]" />
            <span>256-Bit Encrypted</span>
            <span className="text-slate-300">•</span>
            <span className="text-[#0A5C80]">Instant Lead ID</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">

          {/* Main Premium Form Card */}
          <div className="lg:col-span-8 bg-white border border-slate-200/90 rounded-3xl shadow-xl shadow-slate-200/50 overflow-hidden">

            {/* Executive Form Top Banner */}
            <div className="bg-gradient-to-r from-[#041E2B] via-[#0A5C80] to-[#0D749E] px-6 sm:px-8 py-4 text-white flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 flex items-center justify-center">
                  <Sparkles className="w-4.5 h-4.5 text-[#94CF45]" />
                </div>
                <div>
                  <div className="text-sm font-extrabold tracking-tight">Express Digital Loan Application</div>
                  <div className="text-[11px] text-sky-100/90">Direct multi-bank matching across 120+ premier lenders</div>
                </div>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[11px] font-bold text-[#B8EB75]">
                <Clock className="w-3.5 h-3.5" />
                <span>Avg. Callback: 15 Mins</span>
              </div>
            </div>

            <div className="p-6 sm:p-8 lg:p-9">
              {/* Step 8 & 9 Result Screen: Saved in database with Lead Tracking ID */}
              {submittedLead ? (
                <div className="p-6 sm:p-8 rounded-3xl bg-slate-50 border border-[#6EA928]/40 text-center space-y-5 animate-fadeIn">
                  <div className="w-16 h-16 rounded-full bg-[#E8F5D4] border border-[#6EA928]/30 text-[#466E18] flex items-center justify-center mx-auto shadow-md">
                    <CheckCircle2 className="w-9 h-9 text-[#6EA928]" />
                  </div>
                  <div>
                    <span className="px-3 py-1 rounded-full bg-[#E8F5D4] text-[#466E18] text-xs font-bold uppercase tracking-wider">
                      Enquiry Registered Successfully
                    </span>
                    <h3 className="text-2xl font-black text-slate-900 mt-2">
                      Thank you, {submittedLead.customerName}!
                    </h3>
                    <p className="text-xs text-slate-600 mt-1">
                      Your enquiry has been securely recorded. Our dedicated loan specialist will contact you shortly.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-white border border-slate-200 max-w-md mx-auto text-left text-xs space-y-2.5 shadow-sm">
                    <div className="flex justify-between border-b border-slate-100 pb-2">
                      <span className="text-slate-500">Lead Tracking ID:</span>
                      <span className="font-mono font-bold text-[#0A5C80] text-sm">{submittedLead.id}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 pb-2">
                      <span className="text-slate-500">Loan Type:</span>
                      <span className="font-bold text-slate-900">{submittedLead.productName}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 pb-2">
                      <span className="text-slate-500">Requested Amount:</span>
                      <span className="font-bold text-[#6EA928]">{formatCurrency(submittedLead.requestedAmount)}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 pb-2">
                      <span className="text-slate-500">Location:</span>
                      <span className="font-bold text-slate-700">{submittedLead.city}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Assigned Lending Officer:</span>
                      <span className="font-bold text-[#0A5C80]">{submittedLead.assignedTo}</span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-[#0A5C80] text-xs max-w-md mx-auto">
                    Our loan officer is reviewing your profile and will call you on <strong>{submittedLead.phone}</strong>.
                  </div>

                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-left text-xs max-w-md mx-auto flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <p className="text-[11px] leading-relaxed">
                      <strong className="text-amber-950">Important:</strong> EMI calculations and loan information displayed on the website are indicative. Final interest rates, eligibility, approval, sanction, tenure, processing fees and loan terms are subject to the respective lender / financial institution.
                    </p>
                  </div>

                  <div className="flex justify-center gap-3 flex-wrap">
                    <a
                      href="#workflow"
                      className="px-6 py-2.5 rounded-xl text-xs font-bold bg-[#6EA928] hover:bg-[#5A8B1F] text-white shadow-lg shadow-[#6EA928]/20 cursor-pointer inline-flex items-center gap-1.5"
                    >
                      Track Loan Journey
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                    <button
                      onClick={() => setSubmittedLead(null)}
                      className="px-6 py-2.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 cursor-pointer"
                    >
                      + Submit Another Loan Enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">

                  {errorMessage && (
                    <div className="p-4 rounded-2xl bg-rose-50 border border-rose-300 text-rose-800 text-xs font-semibold">
                      {errorMessage}
                    </div>
                  )}

                  {/* Pre-fill banner */}
                  {(selectedProduct || prefillData) && (
                    <div className="p-3.5 rounded-2xl bg-[#E8F5D4]/80 border border-[#6EA928]/40 text-[#466E18] text-xs flex items-center justify-between">
                      <span className="font-semibold">
                        Pre-selected: <strong>{formData.productName}</strong>
                        {formData.requestedAmount ? ` — ${formatCurrency(formData.requestedAmount)}` : ''}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setFormData(prev => ({ ...prev, productName: 'Personal Loan', requestedAmount: '' }));
                        }}
                        className="text-[11px] font-bold underline text-[#0A5C80] hover:text-[#041E2B] cursor-pointer"
                      >
                        Reset
                      </button>
                    </div>
                  )}

                  {/* Row 1: Loan Type */}
                  <div>
                    <label className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#0A5C80] mb-1.5">
                      <Landmark className="w-3.5 h-3.5 text-[#6EA928]" />
                      <span>Select Loan Category *</span>
                    </label>
                    <select
                      value={formData.productName}
                      onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
                      className="w-full bg-slate-50/70 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 text-sm font-bold focus:outline-none focus:border-[#0A5C80] focus:ring-2 focus:ring-[#0A5C80]/10 focus:bg-white transition-all cursor-pointer"
                    >
                      <option value="Personal Loan">Personal Loan (Quick Unsecured)</option>
                      <option value="Business Loan">Business Loan (Working Capital)</option>
                      <option value="Home Loan">Home Loan (Housing Purchase & Construction)</option>
                      <option value="Car Loan">Car Loan (New & Used Automobile)</option>
                      <option value="Gold Loan">Gold Loan (Instant Collateral Credit)</option>
                      <option value="Education Loan">Education Loan (Domestic & Overseas Studies)</option>
                      <option value="Mortgage Loan">Mortgage Loan (High-Value Real Estate)</option>
                      <option value="Loan Against Property">Loan Against Property (LAP)</option>
                      <option value="Professional Loan">Professional Loan (CA / CS / Architect)</option>
                      <option value="Doctor Loan">Doctor Loan (Clinics & Medical Equipment)</option>
                      <option value="Equipment Loan">Equipment Loan (Machinery & Tools)</option>
                      <option value="Commercial Vehicle Loan">Commercial Vehicle Loan (Trucks & Fleet)</option>
                      <option value="Working Capital Loan">Working Capital Loan (CC / OD)</option>
                      <option value="Self-Employed Professional Loan">Self-Employed Professional Loan</option>
                      <option value="Construction Equipment Loan">Construction Equipment Loan (Heavy Machinery)</option>
                      <option value="Insurance">Insurance (Life, Health, Motor & Loan Protection)</option>
                      <option value="School Funding Loan">School Funding Loan (Campus, Smart Labs & School Buses)</option>
                      <option value="Other Financial Products">Other Financial Products (Debt Consolidation / BT)</option>
                    </select>
                  </div>

                  {/* Row 2: Full Name & Mobile Number */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-700">
                          <User className="w-3.5 h-3.5 text-[#0A5C80]" />
                          <span>Full Name *</span>
                        </label>
                        {formData.customerName.trim().length >= 3 && !errors.customerName && (
                          <span className="text-[11px] font-bold text-emerald-600">✔ Valid</span>
                        )}
                      </div>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Ramesh Kumar"
                        value={formData.customerName}
                        onChange={handleNameChange}
                        onBlur={() => {
                          setTouched(prev => ({ ...prev, customerName: true }));
                          setErrors(prev => ({ ...prev, customerName: validateName(formData.customerName) }));
                        }}
                        className={`w-full rounded-xl px-4 py-2.5 text-slate-900 text-sm font-medium focus:outline-none focus:bg-white transition-all ${touched.customerName && errors.customerName
                            ? 'border-2 border-rose-400 bg-rose-50/40 focus:border-rose-500'
                            : formData.customerName.trim().length >= 3 && !errors.customerName
                              ? 'border border-emerald-500 bg-emerald-50/20'
                              : 'border border-slate-200 bg-slate-50/70 focus:border-[#0A5C80] focus:ring-2 focus:ring-[#0A5C80]/10'
                          }`}
                      />
                      {touched.customerName && errors.customerName && (
                        <p className="mt-1 text-[11px] font-medium text-rose-600">
                          {errors.customerName}
                        </p>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-700">
                          <Phone className="w-3.5 h-3.5 text-[#0A5C80]" />
                          <span>Mobile Number *</span>
                        </label>
                        {formData.phone ? (
                          <span className={`text-[11px] font-bold ${formData.phone.length === 10 && /^[6-9]\d{9}$/.test(formData.phone)
                              ? 'text-emerald-600'
                              : 'text-amber-600'
                            }`}>
                            {formData.phone.length === 10 && /^[6-9]\d{9}$/.test(formData.phone)
                              ? '✔ Valid 10-digit'
                              : `${formData.phone.length}/10 digits`}
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-400 font-medium">10 Digits Only</span>
                        )}
                      </div>
                      <div className="relative flex rounded-xl overflow-hidden">
                        <span className="inline-flex items-center px-3 bg-slate-100 border border-r-0 border-slate-200 text-slate-700 font-bold text-xs select-none shrink-0">
                          +91
                        </span>
                        <input
                          type="tel"
                          inputMode="numeric"
                          pattern="[6-9][0-9]{9}"
                          maxLength={10}
                          required
                          placeholder="98480 12345"
                          value={formData.phone}
                          onChange={handlePhoneChange}
                          onBlur={() => {
                            setTouched(prev => ({ ...prev, phone: true }));
                            setErrors(prev => ({ ...prev, phone: validatePhone(formData.phone) }));
                          }}
                          className={`w-full rounded-r-xl px-4 py-2.5 text-slate-900 text-sm font-semibold tracking-wider focus:outline-none focus:bg-white transition-all ${touched.phone && errors.phone
                              ? 'border-2 border-rose-400 bg-rose-50/40 focus:border-rose-500'
                              : formData.phone.length === 10 && /^[6-9]\d{9}$/.test(formData.phone)
                                ? 'border border-emerald-500 bg-emerald-50/20 text-emerald-900 font-bold'
                                : 'border border-slate-200 bg-slate-50/70 focus:border-[#0A5C80] focus:ring-2 focus:ring-[#0A5C80]/10'
                            }`}
                        />
                        {formData.phone.length === 10 && /^[6-9]\d{9}$/.test(formData.phone) && (
                          <span className="absolute right-3 top-2.5 text-emerald-600 font-bold text-base pointer-events-none">
                            ✔
                          </span>
                        )}
                      </div>
                      {touched.phone && errors.phone ? (
                        <p className="mt-1 text-[11px] font-medium text-rose-600">
                          {errors.phone}
                        </p>
                      ) : (
                        <p className="mt-1 text-[10px] text-slate-400">
                          Only numbers • Starts with 6, 7, 8, or 9
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Row 3: Email & Location */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-700">
                          <Mail className="w-3.5 h-3.5 text-[#0A5C80]" />
                          <span>Email Address *</span>
                        </label>
                        {formData.email && !validateEmail(formData.email) && (
                          <span className="text-[10px] font-bold text-emerald-600">✔ Valid Email</span>
                        )}
                      </div>
                      <input
                        type="email"
                        required
                        placeholder="name@example.com"
                        value={formData.email}
                        onChange={handleEmailChange}
                        onBlur={() => {
                          setTouched(prev => ({ ...prev, email: true }));
                          setErrors(prev => ({ ...prev, email: validateEmail(formData.email) }));
                        }}
                        className={`w-full rounded-xl px-4 py-2.5 text-slate-900 text-sm focus:outline-none focus:bg-white transition-all ${touched.email && errors.email
                            ? 'border-2 border-rose-400 bg-rose-50/40 focus:border-rose-500'
                            : formData.email && !validateEmail(formData.email)
                              ? 'border border-emerald-500 bg-emerald-50/20 text-emerald-900 font-semibold'
                              : 'border border-slate-200 bg-slate-50/70 focus:border-[#0A5C80] focus:ring-2 focus:ring-[#0A5C80]/10'
                          }`}
                      />
                      {touched.email && errors.email ? (
                        <p className="mt-1 text-[11px] font-medium text-rose-600">{errors.email}</p>
                      ) : (
                        <p className="mt-1 text-[10px] text-slate-400">Valid email required (e.g. name@example.com)</p>
                      )}
                    </div>

                    <div>
                      <label className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#0A5C80]" />
                        <span>City / Location *</span>
                      </label>
                      <select
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        className="w-full bg-slate-50/70 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 text-sm font-medium focus:outline-none focus:border-[#0A5C80] focus:ring-2 focus:ring-[#0A5C80]/10 focus:bg-white cursor-pointer transition-all"
                      >
                        {popularLocations.map((loc) => (
                          <option key={loc} value={loc}>{loc}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Row 4: Required Loan Amount & Preferred Tenure */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#0A5C80]">
                          <IndianRupee className="w-3.5 h-3.5 text-[#6EA928]" />
                          <span>Required Loan Amount (₹) *</span>
                        </label>
                        {formData.requestedAmount > 0 && !errors.requestedAmount && (
                          <span className="text-[11px] font-bold text-[#466E18] bg-[#E8F5D4] px-2 py-0.5 rounded-full">
                            {formatCurrency(formData.requestedAmount)}
                          </span>
                        )}
                      </div>
                      <div className="relative">
                        <span className="absolute left-3.5 top-2.5 text-slate-400 font-bold select-none">₹</span>
                        <input
                          type="text"
                          inputMode="numeric"
                          required
                          placeholder="e.g. 5,00,000"
                          value={formData.requestedAmount ? Number(formData.requestedAmount).toLocaleString('en-IN') : ''}
                          onChange={handleAmountChange}
                          onBlur={() => {
                            setTouched(prev => ({ ...prev, requestedAmount: true }));
                            setErrors(prev => ({ ...prev, requestedAmount: validateAmount(formData.requestedAmount) }));
                          }}
                          className={`w-full rounded-xl pl-8 pr-4 py-2.5 text-slate-900 text-sm focus:outline-none focus:bg-white font-bold transition-all ${touched.requestedAmount && errors.requestedAmount
                              ? 'border-2 border-rose-400 bg-rose-50/40 focus:border-rose-500'
                              : 'border border-slate-200 bg-slate-50/70 focus:border-[#0A5C80] focus:ring-2 focus:ring-[#0A5C80]/10'
                            }`}
                        />
                      </div>
                      {touched.requestedAmount && errors.requestedAmount ? (
                        <p className="mt-1 text-[11px] font-medium text-rose-600">
                          {errors.requestedAmount}
                        </p>
                      ) : (
                        <p className="mt-1 text-[10px] text-slate-400">
                          Min: ₹25,000 • Max: ₹10 Crores
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#0A5C80]" />
                        <span>Preferred Tenure (Months)</span>
                      </label>
                      <input
                        type="number"
                        value={formData.tenureMonths}
                        onChange={(e) => setFormData({ ...formData, tenureMonths: e.target.value })}
                        className="w-full bg-slate-50/70 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 text-sm font-semibold focus:outline-none focus:border-[#0A5C80] focus:ring-2 focus:ring-[#0A5C80]/10 focus:bg-white transition-all"
                      />
                    </div>
                  </div>

                  {/* Row 5: Employment & Income Panel */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/90 border border-slate-200/90 space-y-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#0A5C80]">
                      <Briefcase className="w-3.5 h-3.5 text-[#6EA928]" />
                      <span>Employment & Income Profile</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Employment Type
                        </label>
                        <select
                          value={formData.employmentType}
                          onChange={(e) => setFormData({ ...formData, employmentType: e.target.value })}
                          className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 text-xs font-semibold focus:outline-none focus:border-[#0A5C80] cursor-pointer"
                        >
                          <option value="Salaried">Salaried (Private / Govt Employee)</option>
                          <option value="Business Owner">Business Owner (Sole Prop / LLP / Pvt Ltd)</option>
                          <option value="Self-Employed">Self-Employed Professional (Doctor, CA, etc.)</option>
                          <option value="Agriculture">Agriculture & Farming</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Monthly Net Income / Turnover (₹)
                        </label>
                        <input
                          type="number"
                          placeholder="e.g. 50000"
                          value={formData.monthlyIncome}
                          onChange={(e) => setFormData({ ...formData, monthlyIncome: e.target.value })}
                          className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 text-xs focus:outline-none focus:border-[#0A5C80] font-semibold"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Personal Loan Specific Criteria, Addresses, Existing EMI & 2 Personal References */}
                  {(formData.productName || '').toLowerCase().includes('personal') && (
                    <div className="p-4 sm:p-5 rounded-2xl bg-[#E8F5D4]/30 border border-[#6EA928]/35 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#0A5C80]">
                          Personal Loan Eligibility & Verification Details
                        </div>
                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white border border-[#6EA928]/40 text-[#466E18]">
                          Min ₹12,000 Salary • Bank Credit Only • Pan India
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            Current Address *
                          </label>
                          <input
                            type="text"
                            placeholder="House No, Street, Area, City, PIN"
                            value={formData.currentAddress}
                            onChange={(e) => setFormData({ ...formData, currentAddress: e.target.value })}
                            className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-slate-900 text-xs focus:outline-none focus:border-[#0A5C80]"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            Office Address *
                          </label>
                          <input
                            type="text"
                            placeholder="Company Name, Office Area, City"
                            value={formData.officeAddress}
                            onChange={(e) => setFormData({ ...formData, officeAddress: e.target.value })}
                            className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-slate-900 text-xs focus:outline-none focus:border-[#0A5C80]"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            Total Work Experience
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. 2 Years 6 Months"
                            value={formData.workExperience}
                            onChange={(e) => setFormData({ ...formData, workExperience: e.target.value })}
                            className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-slate-900 text-xs focus:outline-none focus:border-[#0A5C80]"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            Already Paying EMI (Monthly ₹ / Nil)
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. ₹ 4,500/month or Nil"
                            value={formData.existingEmi}
                            onChange={(e) => setFormData({ ...formData, existingEmi: e.target.value })}
                            className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-slate-900 text-xs focus:outline-none focus:border-[#0A5C80]"
                          />
                        </div>
                      </div>

                      {/* 2 Personal References */}
                      <div className="space-y-2.5 pt-1 border-t border-[#6EA928]/25">
                        <div className="text-[11px] font-bold text-[#041E2B]">
                          2 Personal References (Name, Mobile & Location)
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <input
                            type="text"
                            placeholder="Reference 1 Name"
                            value={formData.ref1Name}
                            onChange={(e) => setFormData({ ...formData, ref1Name: e.target.value })}
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900 text-xs focus:outline-none focus:border-[#0A5C80]"
                          />
                          <input
                            type="tel"
                            maxLength={10}
                            placeholder="Reference 1 Mobile"
                            value={formData.ref1Phone}
                            onChange={(e) => setFormData({ ...formData, ref1Phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900 text-xs focus:outline-none focus:border-[#0A5C80]"
                          />
                          <input
                            type="text"
                            placeholder="Reference 1 Location"
                            value={formData.ref1Location}
                            onChange={(e) => setFormData({ ...formData, ref1Location: e.target.value })}
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900 text-xs focus:outline-none focus:border-[#0A5C80]"
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <input
                            type="text"
                            placeholder="Reference 2 Name"
                            value={formData.ref2Name}
                            onChange={(e) => setFormData({ ...formData, ref2Name: e.target.value })}
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900 text-xs focus:outline-none focus:border-[#0A5C80]"
                          />
                          <input
                            type="tel"
                            maxLength={10}
                            placeholder="Reference 2 Mobile"
                            value={formData.ref2Phone}
                            onChange={(e) => setFormData({ ...formData, ref2Phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900 text-xs focus:outline-none focus:border-[#0A5C80]"
                          />
                          <input
                            type="text"
                            placeholder="Reference 2 Location"
                            value={formData.ref2Location}
                            onChange={(e) => setFormData({ ...formData, ref2Location: e.target.value })}
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900 text-xs focus:outline-none focus:border-[#0A5C80]"
                          />
                        </div>
                      </div>

                      <div className="text-[11px] text-slate-600 bg-white/90 border border-slate-200 rounded-xl p-2.5 leading-relaxed">
                        <strong className="text-[#0A5C80]">Required Documents:</strong> Aadhaar Card, PAN Card, 6 Months Bank Statements (Bank Credit Salary Only), 3 Months Pay Slips, Office Address, Work Experience, Current Address, Existing EMI & 2 Personal References.
                      </div>
                    </div>
                  )}

                  {/* Row 6: Remarks */}
                  <div>
                    <label className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-[#0A5C80]" />
                      <span>Purpose of Loan / Remarks</span>
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Briefly describe your loan requirement (e.g. working capital, home renovation, medical)..."
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      className="w-full bg-slate-50/70 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 text-xs focus:outline-none focus:border-[#0A5C80] focus:ring-2 focus:ring-[#0A5C80]/10 focus:bg-white transition-all"
                    ></textarea>
                  </div>

                  {/* Row 7: Customer KYC Document Upload (Optional, Admin-Controlled Access) */}
                  <div className="p-4 rounded-2xl bg-slate-50/90 border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0A5C80]">
                        📎 Upload KYC / Loan Documents (Optional)
                      </span>
                      <span className="text-[10px] font-semibold text-slate-500">
                        PDF, JPG, PNG (Max 5 MB each) • Protected by Admin
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-center">
                      <select
                        value={docTypeToAdd}
                        onChange={(e) => setDocTypeToAdd(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#0A5C80]"
                      >
                        <option value="Aadhaar Card">Aadhaar Card</option>
                        <option value="PAN Card">PAN Card</option>
                        <option value="6 Months Bank Statement">6 Months Bank Statement</option>
                        <option value="3 Months Pay Slips">3 Months Pay Slips</option>
                        <option value="Office / Address Proof">Office / Address Proof</option>
                        <option value="Other Loan Document">Other Loan Document</option>
                      </select>
                      <label className={`w-full px-3.5 py-2 rounded-xl bg-white hover:bg-[#E8F5D4]/40 border border-dashed text-xs font-bold text-center cursor-pointer transition-colors ${touched.documents && errors.documents ? 'border-rose-500 text-rose-600 bg-rose-50/40' : 'border-[#0A5C80]/50 text-[#0A5C80]'}`}>
                        + Choose File to Attach *
                        <input
                          type="file"
                          accept=".pdf,image/*"
                          onChange={handleDocumentAttach}
                          className="hidden"
                        />
                      </label>
                    </div>
                    {touched.documents && errors.documents && (
                      <p className="text-[11px] font-bold text-rose-600">
                        ⚠️ {errors.documents}
                      </p>
                    )}
                    {attachedDocs.length > 0 && (
                      <div className="space-y-1.5">
                        {attachedDocs.map((d) => (
                          <div key={d.id} className="flex items-center justify-between bg-white px-3 py-1.5 rounded-lg border border-slate-200 text-xs">
                            <span className="truncate font-semibold text-slate-700">
                              📄 <strong className="text-[#0A5C80]">{d.documentType}:</strong> {d.fileName}
                            </span>
                            <button
                              type="button"
                              onClick={() => setAttachedDocs((prev) => prev.filter((item) => item.id !== d.id))}
                              className="text-rose-600 font-bold text-[11px] hover:underline ml-2 cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Statutory Regulatory Notice */}
                  <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <p className="leading-relaxed text-[11px]">
                      <strong className="text-amber-950">Important:</strong> EMI calculations and loan information displayed on the website are indicative. Final interest rates, eligibility, approval, sanction, tenure, processing fees and loan terms are subject to the respective lender / financial institution.
                    </p>
                  </div>

                  <p className="text-xs leading-5 text-slate-600">
                    Before submitting, read our <a className="font-semibold text-[#0A5C80] underline" href="/contact#privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a> and <a className="font-semibold text-[#0A5C80] underline" href="/contact#terms" target="_blank" rel="noopener noreferrer">Terms of Service</a>.
                  </p>

                  {/* Submit CTA Button */}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-4 px-6 bg-gradient-to-r from-[#0A5C80] via-[#12728F] to-[#6EA928] hover:brightness-105 text-white font-black text-sm rounded-2xl shadow-xl shadow-[#0A5C80]/20 transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    <span>{submitting ? 'Submitting Enquiry to Database...' : 'Submit Loan Enquiry & Get Instant Lead ID'}</span>
                    {!submitting && <ArrowRight className="w-4 h-4" />}
                  </button>

                </form>
              )}
            </div>
          </div>

          {/* Right Sidebar: Executive Concierge Desk & Security Guarantee */}
          <div className="lg:col-span-4 space-y-6">
            {/* Executive Navy Concierge Card */}
            <div className="bg-gradient-to-br from-[#041E2B] via-[#072C3D] to-[#0A5C80] text-white p-6 sm:p-7 rounded-3xl space-y-5 shadow-xl relative overflow-hidden">
              <div className="absolute -top-12 -right-12 w-36 h-36 rounded-full bg-[#6EA928]/20 blur-2xl pointer-events-none"></div>

              <div className="relative z-10 space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[#B8EB75] text-[10px] font-black uppercase tracking-wider">
                  <Headphones className="w-3.5 h-3.5" />
                  <span>Priority Advisory Desk</span>
                </div>
                <h3 className="text-lg font-black tracking-tight">
                  Need Immediate Assistance?
                </h3>
                <p className="text-xs text-sky-100/85 leading-relaxed">
                  Our senior financial advisors connect with you promptly upon application submission for tailored bank matching.
                </p>
              </div>

              <div className="relative z-10 space-y-3 text-xs">
                <a
                  href="tel:+919848012345"
                  className="p-3.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 flex items-center gap-3 transition-all"
                >
                  <div className="w-9 h-9 rounded-xl bg-[#6EA928] text-white flex items-center justify-center shrink-0 shadow">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sky-200/80 text-[10px] uppercase font-bold tracking-wider">Direct Loan Hotline</div>
                    <div className="font-extrabold text-white text-sm">+91 98480 12345</div>
                  </div>
                </a>

                <a
                  href="mailto:loans@vgsfinance.in"
                  className="p-3.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 flex items-center gap-3 transition-all"
                >
                  <div className="w-9 h-9 rounded-xl bg-sky-500/30 border border-sky-400/40 text-sky-200 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sky-200/80 text-[10px] uppercase font-bold tracking-wider">Official Email Desk</div>
                    <div className="font-bold text-white text-sm truncate">loans@vgsfinance.in</div>
                  </div>
                </a>

                <div className="p-3.5 rounded-2xl bg-white/10 border border-white/15 flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white/10 text-[#B8EB75] flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sky-200/80 text-[10px] uppercase font-bold tracking-wider">Corporate Headquarters</div>
                    <div className="font-semibold text-white/95 text-xs leading-snug mt-0.5">
                      VGS Towers, Plot No 42, Jubilee Hills, Hyderabad - 500033
                    </div>
                  </div>
                </div>
              </div>

              <a
                href="https://wa.me/919848012345?text=Hello%20VGS%20Finance,%20I%20would%20like%20to%20enquire%20about%20a%20loan%20scheme."
                target="_blank"
                rel="noopener noreferrer"
                className="relative z-10 w-full py-3 px-4 bg-[#25D366] hover:bg-[#20bd5a] text-white font-extrabold text-xs rounded-xl shadow-lg shadow-[#25D366]/25 transition-all flex items-center justify-center gap-2"
              >
                <span>Chat on WhatsApp Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Security & SLA Pillars Card */}
            <div className="bg-white border border-slate-200/90 p-5 sm:p-6 rounded-3xl space-y-3.5 shadow-sm">
              <div className="flex items-center gap-2 text-sm font-black text-[#041E2B]">
                <ShieldCheck className="w-4.5 h-4.5 text-[#6EA928]" />
                <span>Applicant Protection Guarantee</span>
              </div>
              <ul className="space-y-2.5 text-xs text-slate-600">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#6EA928] shrink-0 mt-0.5" />
                  <span>Instant database registration with unique Lead Tracking ID</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#6EA928] shrink-0 mt-0.5" />
                  <span>Zero advance fees & 100% transparent bank rate comparison</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#6EA928] shrink-0 mt-0.5" />
                  <span>Dedicated loan officer routing to 120+ RBI-regulated lenders</span>
                </li>
              </ul>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
