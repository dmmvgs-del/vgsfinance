import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import LoanProcessSteps from './components/LoanProcessSteps';
import WhyChooseUs from './components/WhyChooseUs';
import FinancialCalculatorSuite from './components/FinancialCalculatorSuite';
import DocumentsInfo from './components/DocumentsInfo';
import CustomerContactWorkflow from './components/CustomerContactWorkflow';
import PartnersSection from './components/PartnersSection';
import TestimonialsSection from './components/TestimonialsSection';
import ContactEnquiryForm from './components/ContactEnquiryForm';
import AboutCompany from './components/AboutCompany';
import Footer from './components/Footer';
import AdminDashboard from './components/AdminDashboard';
import LoanDetailsPage from './components/LoanDetailsPage';
import ServicesPage from './components/ServicesPage';
import WhatsAppStickyButton from './components/WhatsAppStickyButton';
import BrandPreloader from './components/BrandPreloader';
import { API_BASE_URL } from './config/api';
import logoImg from './assets/Logo.jpeg';

const defaultMedicalLoanProduct = {
  id: 'prod-doctor-medical',
  name: 'Doctor & Medical Loan Solutions',
  title: 'Doctor & Medical Loan Solutions',
  categoryName: 'Doctor & Medical Loan',
  categoryId: 'cat-doctor',
  badge: '🏥 Specialized Doctor & Medical Financing',
  tagline: 'Comprehensive financing for Doctor clinic setups, emergency medical treatments, health insurance bills, and diagnostic equipment.',
  description: 'Our Medical & Healthcare Loan program offers swift financial relief when health emergencies arise or when medical practitioners need capital to expand their practice. Covering everything from immediate surgical admissions and insurance co-pay deductibles to doctor clinic setups and advanced medical equipment acquisitions.',
  interestRate: 9.50,
  minAmount: 50000,
  maxAmount: 20000000,
  minTenure: 12,
  maxTenure: 84,
  processingFee: '0.75% + GST',
  features: [
    'Fast 2-hour hospital clearance & direct hospital NEFT disbursal',
    'Covers health insurance co-pays, deductibles & non-covered therapies',
    'Special high-ticket unsecured capital up to ₹75 Lakhs for Doctors & Dentists',
    'Up to 85% machinery invoice financing up to ₹2 Crores for medical diagnostic equipment',
    'Minimal documentation with paperless digital KYC verification',
    'Flexible repayment tenures from 12 to 84 months with zero prepayment penalties'
  ],
  subOptions: [
    {
      id: 'opt-emergency',
      title: 'Emergency Medical Treatment Loan',
      icon: '🚑',
      tag: 'FAST 2-HR CLEARANCE',
      description: 'Immediate funds for urgent hospital admissions, surgeries, critical care, and medical procedures with direct hospital disbursal.',
      rate: 'From 9.50% p.a.',
      limit: 'Up to ₹ 15 Lakhs',
      tenure: '12 - 48 Months',
      defaultAmount: 300000,
      benefits: ['Direct Hospital NEFT Disbursal', 'Minimal Paperwork in 2 Hours', 'Zero Prepayment Penalty']
    },
    {
      id: 'opt-insurance',
      title: 'Health Insurance & Hospitalization Loan',
      icon: '🛡️',
      tag: 'COVERS DEDUCTIBLES',
      description: 'Financing for insurance co-pays, hospital room upgrades, non-covered therapies, post-discharge medicines, and deductibles.',
      rate: 'From 9.00% p.a.',
      limit: 'Up to ₹ 10 Lakhs',
      tenure: '12 - 36 Months',
      defaultAmount: 200000,
      benefits: ['No Collateral Required', 'Cashless Hospital Assistance', 'Low Pocket-Friendly EMIs']
    },
    {
      id: 'opt-doctor',
      title: 'Doctor & Clinic Practice Loan',
      icon: '🩺',
      tag: 'FOR DOCTORS & DENTISTS',
      description: 'High-ticket unsecured capital for MBBS, MD, MS, BDS practitioners to establish, expand, or renovate private clinics.',
      rate: 'From 9.99% p.a.',
      limit: 'Up to ₹ 75 Lakhs',
      tenure: '12 - 84 Months',
      defaultAmount: 1500000,
      benefits: ['Exclusive Practitioner Rates', 'Doorstep Document Pickup', 'Fast-Track Sanctions']
    },
    {
      id: 'opt-equipment',
      title: 'Medical Equipment & Diagnostic Loan',
      icon: '🔬',
      tag: 'MACHINERY & LAB ASSETS',
      description: 'Asset financing for ultrasound units, digital X-Ray machines, dental chairs, pathology lab tools, and ICU monitors.',
      rate: 'From 10.25% p.a.',
      limit: 'Up to ₹ 2 Crores',
      tenure: '24 - 84 Months',
      defaultAmount: 2500000,
      benefits: ['Up to 85% Machine Invoice Value', 'Flexible Balloon EMIs', 'OEM Dealer Partnerships']
    }
  ],
  eligibility: {
    minAge: 21,
    maxAge: 68,
    minIncome: 25000,
    employmentType: 'Salaried, Self-Employed & Registered Doctors',
    minCibilScore: 680
  },
  documentsRequired: [
    'Aadhaar Card, PAN Card & Current Address Proof',
    'Hospital Admission Estimate / Proforma Invoice / Medical Treatment Bills',
    'Last 6 Months Bank Statement & Latest 3 Months Salary Slips (for salaried)',
    'Medical Degree / MCI / DCI State Registration Certificate (for Doctor loans)',
    'Equipment Quotation / Proforma Invoice from authorized OEM dealer (for Equipment loans)'
  ]
};

function App() {
  const getViewFromLocation = () => {
    if (typeof window === 'undefined') return 'website';
    const path = window.location.pathname.toLowerCase().replace(/\/+$/, '') || '/';
    const hash = window.location.hash.toLowerCase();
    const search = window.location.search.toLowerCase();

    if (path === '/admin' || hash === '#admin' || search.includes('view=admin')) return 'admin';
    if (path === '/services' || hash === '#services' || search.includes('view=services')) return 'services';
    if (path === '/about' || hash === '#about' || search.includes('view=about')) return 'about';
    if (path === '/loan-details' || path === '/details' || hash === '#loan-details' || hash === '#details' || search.includes('view=details')) {
      return 'loan-details';
    }
    return 'website';
  };

  const [currentView, setCurrentView] = useState(getViewFromLocation);
  const [landingData, setLandingData] = useState({
    categories: [],
    products: [],
    partners: [],
    testimonials: []
  });
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [detailedProduct, setDetailedProduct] = useState(null);
  const [prefillData, setPrefillData] = useState(null);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('all');
  const [searchFilterData, setSearchFilterData] = useState(null);

  // Sync browser back/forward (popstate) and legacy hash links with clean path URLs
  useEffect(() => {
    const syncViewFromUrl = () => {
      const nextView = getViewFromLocation();
      setCurrentView(nextView);
      if (nextView !== 'website' && nextView !== 'admin') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    window.addEventListener('popstate', syncViewFromUrl);
    window.addEventListener('hashchange', syncViewFromUrl);
    return () => {
      window.removeEventListener('popstate', syncViewFromUrl);
      window.removeEventListener('hashchange', syncViewFromUrl);
    };
  }, []);

  const handleSwitchView = (view) => {
    setCurrentView(view);
    const pathMap = {
      admin: '/admin',
      services: '/services',
      about: '/about',
      'loan-details': '/loan-details',
      website: '/'
    };
    const nextPath = pathMap[view] || '/';
    if (window.location.pathname !== nextPath || window.location.hash) {
      window.history.pushState({}, '', nextPath);
    }
    if (view !== 'admin') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Fetch landing page bundle
  const fetchLandingData = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/public/landing-data`);
      if (res.ok) {
        const json = await res.json();
        setLandingData(json.data);
      }
    } catch (err) {
      console.warn('Backend not reached yet, using default landing dataset', err);
    }
  };

  useEffect(() => {
    fetchLandingData();
    // Auto-sync MySQL database tables in production if needed
    if (!import.meta.env.DEV) {
      fetch('/init-db.php').catch(() => { });
    }
  }, []);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleApplyClick = () => {
    scrollToSection('contact-enquiry');
  };

  const handleSelectProduct = (prod) => {
    setSelectedProduct(prod);
    scrollToSection('contact-enquiry');
  };

  const handleApplyWithCalculation = (calc) => {
    setPrefillData(calc);
    scrollToSection('contact-enquiry');
  };

  const handleApplyWithEligibleAmount = (elig) => {
    setPrefillData(elig);
    scrollToSection('contact-enquiry');
  };

  const handleCategorySelect = (catId) => {
    setSelectedCategoryFilter(catId);
    scrollToSection('loan-search');
  };

  const handleSearchFilter = (filter) => {
    setSearchFilterData(filter);
    if (filter.selectedCat && filter.selectedCat !== 'ALL') {
      setSelectedCategoryFilter(filter.selectedCat);
    }
    handleSwitchView('services');
  };

  const handleQuickApply = ({ categoryId, requestedAmount, searchTerm, productName }) => {
    let catName = productName || 'Personal Loan';
    if (!productName) {
      if (categoryId && categoryId !== 'ALL') {
        const found = landingData.categories?.find(c => c.id === categoryId);
        if (found) catName = found.name;
      } else if (searchTerm) {
        const s = String(searchTerm).toLowerCase();
        if (['kia', 'car', 'auto', 'vehicle', 'maruti', 'hyundai', 'tata'].some(w => s.includes(w))) catName = 'Car Loan';
        else if (['home', 'house', 'flat', 'villa', 'plot', 'apartment'].some(w => s.includes(w))) catName = 'Home Loan';
        else if (['gold', 'jewel', 'ornament'].some(w => s.includes(w))) catName = 'Gold Loan';
        else if (['doctor', 'clinic', 'dentist', 'hospital', 'medical', 'emergency', 'health insurance'].some(w => s.includes(w))) catName = 'Medical Loan';
        else if (['business', 'working capital', 'msme', 'gst'].some(w => s.includes(w))) catName = 'Business Loan';
        else if (['education', 'college', 'study', 'university'].some(w => s.includes(w))) catName = 'Education Loan';
        else if (['truck', 'lorry', 'commercial vehicle'].some(w => s.includes(w))) catName = 'Commercial Vehicle Loan';
      }
    }

    setPrefillData({
      requestedAmount,
      categoryId,
      productName: catName,
      source: 'discovery_engine'
    });
    scrollToSection('quick-enquiry');
  };

  const renderActiveView = () => {
    // If Admin view is active
    if (currentView === 'admin') {
      return (
        <AdminDashboard
          onSwitchToWebsite={() => {
            fetchLandingData();
            handleSwitchView('website');
          }}
        />
      );
    }

    // If Dedicated About Us Page view is active
    if (currentView === 'about') {
      return (
        <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans selection:bg-[#6EA928] selection:text-white">
          <Navbar
            currentView={currentView}
            setCurrentView={handleSwitchView}
            onApplyClick={(prod) => {
              handleApplyClick(prod);
              handleSwitchView('website');
              setTimeout(() => scrollToSection('contact-enquiry'), 100);
            }}
            onViewDetails={(prod) => {
              setDetailedProduct(prod);
              handleSwitchView('loan-details');
            }}
          />

          <div className="bg-slate-50 border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-3">
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => handleSwitchView('website')}
                  className="px-3 py-1.5 rounded-lg bg-[#0A5C80] hover:bg-[#084E6D] text-white font-bold cursor-pointer transition-colors"
                >
                  ← Back to Home
                </button>
                <span className="text-slate-400">/</span>
                <span className="font-bold text-[#041E2B]">About VGS Financial Services</span>
              </div>
              <button
                type="button"
                onClick={() => handleSwitchView('services')}
                className="text-xs font-bold text-[#0A5C80] hover:text-[#6EA928] cursor-pointer"
              >
                Explore All Loan Services ➔
              </button>
            </div>
          </div>

          <main className="flex-1 bg-white">
            <AboutCompany />
          </main>

          <Footer
            onGoToServices={() => handleSwitchView('services')}
            onApplyClick={() => {
              handleSwitchView('website');
              setTimeout(() => scrollToSection('contact-enquiry'), 100);
            }}
          />
          <WhatsAppStickyButton />
        </div>
      );
    }

    // If Services view is active
    if (currentView === 'services') {
      return (
        <>
          <ServicesPage
            categories={landingData.categories || []}
            products={landingData.products || []}
            onSwitchToHome={() => handleSwitchView('website')}
            onSwitchToAdmin={() => handleSwitchView('admin')}
            onSelectProduct={handleSelectProduct}
            onViewDetails={(prod) => {
              setDetailedProduct(prod);
              handleSwitchView('loan-details');
            }}
            onApplyClick={handleApplyClick}
            onLeadSubmitted={fetchLandingData}
            initialSearchFilter={searchFilterData}
            initialCategoryId={selectedCategoryFilter}
          />
          <WhatsAppStickyButton />
        </>
      );
    }

    // If Dedicated Loan Details Page view is active
    if (currentView === 'loan-details') {
      return (
        <>
          <LoanDetailsPage
            product={detailedProduct || defaultMedicalLoanProduct}
            categories={landingData.categories || []}
            onSwitchToHome={() => handleSwitchView('website')}
            onSwitchToServices={() => handleSwitchView('services')}
            onSwitchToAdmin={() => handleSwitchView('admin')}
            onClose={() => handleSwitchView('website')}
            onApplyNow={(data) => {
              setSelectedProduct(data.product);
              setPrefillData({
                requestedAmount: data.requestedAmount,
                tenureMonths: data.tenureMonths,
                monthlyEmi: data.monthlyEmi,
                productName: data.product?.name
              });
              handleSwitchView('website');
              setTimeout(() => scrollToSection('contact-enquiry'), 100);
            }}
            onEnquireNow={(data) => {
              setPrefillData({
                requestedAmount: data?.requestedAmount,
                productName: data?.product?.name || (detailedProduct || defaultMedicalLoanProduct).name
              });
              handleSwitchView('website');
              setTimeout(() => scrollToSection('contact-enquiry'), 100);
            }}
          />
          <WhatsAppStickyButton />
        </>
      );
    }

    // Public Landing Website view (Home Page Scope)
    return (
      <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans selection:bg-[#6EA928] selection:text-white">

      {/* Top Header & Navigation */}
      <Navbar
        currentView={currentView}
        setCurrentView={handleSwitchView}
        onApplyClick={handleApplyClick}
        onViewDetails={(prod) => {
          setDetailedProduct(prod);
          handleSwitchView('loan-details');
        }}
      />

      {/* Main Home Page Content */}
      <main className="flex-1 space-y-0 bg-white">

        {/* 1. Hero Banner */}
        <HeroSection
          onApplyClick={handleApplyClick}
          onCalcClick={() => scrollToSection('emi-calc')}
          onSelectCategory={handleCategorySelect}
          onSelectProduct={handleSelectProduct}
          onGoToServices={() => handleSwitchView('services')}
          onQuickApply={handleQuickApply}
          onViewDetails={(prod) => {
            setDetailedProduct(prod);
            handleSwitchView('loan-details');
          }}
        />

        {/* 2. Fast Loan Disbursal 3-Step Process Flow (30 Mins - 6 Hours) */}
        <LoanProcessSteps
          onApplyClick={handleApplyClick}
        />


        {/* Unified Financial Calculation Suite (EMI, Eligibility & Balance Transfer in One Unified Hub) */}
        <FinancialCalculatorSuite
          onApplyWithCalculation={handleApplyWithCalculation}
          onApplyWithEligibleAmount={handleApplyWithEligibleAmount}
        />

        <DocumentsInfo />

        {/* 5. Why Choose Us */}
        <WhyChooseUs
          onApplyClick={handleApplyClick}
        />

        {/* 6. Customer Contact & Loan Lifecycle Tracker */}
        <CustomerContactWorkflow
          onSelectProductClick={() => scrollToSection('featured-products')}
        />

        {/* 6. Financial Partner Section */}
        <PartnersSection
          partners={landingData.partners || []}
        />

        {/* 7. Customer Testimonials */}
        <TestimonialsSection
          testimonials={landingData.testimonials || []}
        />

        {/* 8. Contact Section & Detailed Application Desk */}
        <ContactEnquiryForm
          selectedProduct={selectedProduct}
          prefillData={prefillData}
          onLeadSubmitted={fetchLandingData}
        />

        {/* Corporate Profile & Transparency Disclosures */}
        <AboutCompany />

      </main>

      {/* Premium Modular Footer */}
      <Footer onSwitchView={handleSwitchView} />

      {/* Sticky Floating WhatsApp Button */}
      <WhatsAppStickyButton />

    </div>
    );
  };

  return (
    <>
      {currentView !== 'admin' && <BrandPreloader />}
      {renderActiveView()}
    </>
  );
}

export default App;
