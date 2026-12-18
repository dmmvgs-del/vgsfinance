import { useState, useEffect } from 'react';
import logoImg from '../assets/Logo.jpeg';
import LoanTrackerModal from './LoanTrackerModal';

export default function Navbar({ currentView, setCurrentView, onApplyClick, onViewDetails }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loginDropdownOpen, setLoginDropdownOpen] = useState(false);
  const [servicesDropdownOpen, setServicesDropdownOpen] = useState(false);
  const [trackerModalOpen, setTrackerModalOpen] = useState(false);

  useEffect(() => {
    const handleOpenEvent = () => setTrackerModalOpen(true);
    window.addEventListener('open-loan-tracker', handleOpenEvent);
    const navigateToSection = (sectionId) => {
      if (currentView !== 'website') {
        setCurrentView('website');
        setTimeout(() => document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' }), 100);
      } else {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }
    };

    return () => window.removeEventListener('open-loan-tracker', handleOpenEvent);
  }, []);

  const loanServices = [
    { name: 'Personal Loan', href: '#featured-products', icon: '👤' },
    { name: 'Business Loan', href: '#featured-products', icon: '🏢' },
    { name: 'Professional Loan (Doctor/CA)', href: '#featured-products', icon: '💼' },
    { name: 'Home Loan', href: '#featured-products', icon: '🏠' },
    { name: 'Gold Loan', href: '#featured-products', icon: '🪙' },
    { name: 'Commercial Vehicle Loan', href: '#featured-products', icon: '🚛' },
    { name: 'Mortgage Loan (LAP)', href: '#featured-products', icon: '🏛️' },
    { name: 'Working Capital / Overdraft', href: '#featured-products', icon: '📈' },
    { name: 'Insurance (Life, Health & Motor)', href: '#featured-products', icon: '🛡️' },
    { name: 'School Funding Loan', href: '#featured-products', icon: '🏫' }
  ];

  const navigateToSection = (sectionId) => {
    if (currentView !== 'website') {
      setCurrentView('website');
      setTimeout(() => document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' }), 100);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* =========================================================================
          1. TOP UTILITY BAR (Non-Sticky Announcement / Contact Info Banner)
             Responsive single row on all mobile, tablet, and desktop devices
         ========================================================================= */}
      <div className="bg-[#041E2B] text-slate-300 text-xs border-b border-[#0A5C80]/30 font-sans relative z-30">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 flex items-center justify-between py-1.5 sm:py-2">

          {/* Left Announcement: Tablet & Desktop */}
          <div className="hidden md:flex items-center gap-2 text-[11px] text-[#6EA928] font-bold">
            <span className="w-2 h-2 rounded-full bg-[#6EA928] animate-pulse"></span>
            <span>India's Leading Multi-Bank Lending & Financial Advisory Hub</span>
          </div>

          {/* Contact Details: Clean Single Row on All Devices */}
          <div className="w-full md:w-auto flex items-center justify-between md:justify-end gap-3 sm:gap-6 text-[11px]">
            <a
              href="tel:18004259988"
              className="flex items-center gap-1.5 text-[#6EA928] hover:text-white font-bold transition-colors shrink-0"
            >
              <span>📞</span>
              <span>1800-425-9988</span>
            </a>
            <a
              href="mailto:reachus@ascendmedialabs.com"
              className="flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors truncate max-w-[190px] xs:max-w-none"
            >
              <span>✉️</span>
              <span className="truncate">reachus@ascendmedialabs.com</span>
            </a>
            <span className="hidden lg:flex items-center gap-1.5 text-slate-400 shrink-0">
              <span>📍</span>
              <span>Visakhapatnam, Andhra Pradesh</span>
            </span>
          </div>

        </div>
      </div>

      {/* =========================================================================
          2. MAIN NAVIGATION BAR (Sticky to Top of Viewport Across Entire Website)
         ========================================================================= */}
      <header className="sticky top-0 z-50 shadow-xl font-sans bg-[#061D28]/95 backdrop-blur-md border-b border-[#0A5C80]/30">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-2">

            {/* Left: Borderless Unique Floating Brand Logo & Wordmark */}
            <div
              className="group relative flex items-center gap-3 sm:gap-4 py-1 cursor-pointer select-none min-w-0"
              onClick={() => setCurrentView('website')}
            >
              {/* Borderless Ambient Aura & Floating Emblem */}
              <div className="relative shrink-0 flex items-center justify-center">
                <div className="absolute -inset-2 rounded-full bg-gradient-to-tr from-[#6EA928]/45 via-cyan-400/25 to-[#0A5C80]/40 blur-lg opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500 pointer-events-none"></div>
                <img
                  src={logoImg}
                  alt="VGS Financial Services"
                  className="relative w-11 h-11 sm:w-14 sm:h-14 object-contain rounded-full bg-white/95 p-1.5 shadow-[0_0_22px_rgba(110,169,40,0.4)] group-hover:scale-110 group-hover:-rotate-3 transition-all duration-300"
                />
              </div>

              {/* Sleek Vertical Gradient Accent */}
              <div className="hidden xs:block h-8 sm:h-10 w-[2px] rounded-full bg-gradient-to-b from-transparent via-[#84CC16] to-transparent opacity-90 shrink-0 animate-pulse"></div>

              {/* Brand Wordmark */}
              <div className="min-w-0 animate-nav-wordmark">
                <div className="flex items-center gap-1.5 leading-tight">
                  <span className="text-sm xs:text-base sm:text-xl lg:text-[23px] font-black tracking-tight text-white whitespace-nowrap inline-flex items-center gap-1.5">
                    <span className="animate-nav-vgs-glow group-hover:scale-105 transition-transform duration-300 inline-block">
                      VGS
                    </span>
                    <span className="bg-gradient-to-r from-[#B8F25C] via-[#38BDF8] via-[#84CC16] to-[#B8F25C] bg-clip-text text-transparent animate-nav-shimmer">
                      FINANCIAL SERVICES
                    </span>
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[8.5px] xs:text-[9.5px] sm:text-[10px] font-bold tracking-wider sm:tracking-widest uppercase text-slate-300 whitespace-nowrap leading-none mt-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#84CC16] animate-ping shrink-0" style={{ animationDuration: '2.2s' }}></span>
                  <span className="group-hover:text-white transition-colors">PRIVATE LIMITED</span>
                  <span className="hidden sm:inline text-[#84CC16]">•</span>
                  <span className="hidden sm:inline text-sky-200 group-hover:text-[#B8F25C] transition-colors">FINANCIAL ADVISORY HUB</span>
                </div>
              </div>
            </div>

            {/* Desktop Navigation Links */}
            <div className="hidden lg:flex items-center gap-7 text-xs font-bold text-slate-200">

              <a
                href="#hero"
                onClick={(e) => {
                  if (currentView !== 'website') {
                    e.preventDefault();
                    setCurrentView('website');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
                className={`hover:text-[#6EA928] transition-colors py-2 ${currentView === 'website' ? 'border-b-2 border-[#6EA928] text-[#6EA928]' : ''
                  }`}
              >
                Home
              </a>

              <button
                type="button"
                onClick={() => {
                  setCurrentView('about');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`hover:text-[#6EA928] transition-colors py-2 cursor-pointer ${currentView === 'about' ? 'border-b-2 border-[#6EA928] text-[#6EA928]' : ''
                  }`}
              >
                About us
              </button>

              {/* Services Dropdown */}
              <div
                className="relative"
                onMouseEnter={() => setServicesDropdownOpen(true)}
                onMouseLeave={() => setServicesDropdownOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => {
                    setCurrentView('services');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`hover:text-[#6EA928] transition-colors py-2 flex items-center gap-1 cursor-pointer ${currentView === 'services' ? 'border-b-2 border-[#6EA928] text-[#6EA928]' : ''
                    }`}
                >
                  <span>Services</span>
                  <span className="text-[10px] text-[#6EA928]">▼</span>
                </button>

                {servicesDropdownOpen && (
                  <div className="absolute top-full left-0 w-64 bg-[#041E2B] border border-[#0A5C80]/40 rounded-2xl p-2.5 shadow-2xl space-y-1 z-50">
                    <button
                      onClick={() => {
                        setServicesDropdownOpen(false);
                        setCurrentView('services');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="w-full text-left flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-[#6EA928] hover:bg-[#0A5C80]/30 transition-colors cursor-pointer border-b border-slate-700/50 pb-2 mb-1"
                    >
                      <span>🌟</span>
                      <span>View All 16+ Categories ➔</span>
                    </button>
                    {loanServices.map((srv, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setServicesDropdownOpen(false);
                          if (onViewDetails) {
                            const nameLower = srv.name.toLowerCase();
                            const catKey = nameLower.includes('personal') ? 'cat-personal'
                              : nameLower.includes('business') ? 'cat-business'
                                : (nameLower.includes('doctor') || nameLower.includes('professional')) ? 'cat-doctor'
                                  : nameLower.includes('home') ? 'cat-home'
                                    : nameLower.includes('gold') ? 'cat-gold'
                                      : nameLower.includes('insurance') ? 'cat-insurance'
                                        : nameLower.includes('school') ? 'cat-school-funding'
                                          : nameLower.includes('vehicle') ? 'cat-car'
                                            : (nameLower.includes('mortgage') || nameLower.includes('lap')) ? 'cat-mortgage'
                                              : 'cat-business';

                            onViewDetails({
                              id: `prod-${catKey}`,
                              categoryId: catKey,
                              categoryName: srv.name,
                              name: `${srv.name} Solutions`,
                              tagline: `Comprehensive ${srv.name} financing with transparent pricing.`
                            });
                          } else {
                            setCurrentView('services');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }
                        }}
                        className="w-full text-left flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-slate-300 hover:text-white hover:bg-[#0A5C80]/30 transition-colors cursor-pointer"
                      >
                        <span className="text-base">{srv.icon}</span>
                        <span>{srv.name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setCurrentView('gallery')}
                className={`hover:text-[#6EA928] transition-colors py-2 cursor-pointer ${currentView === 'gallery' ? 'border-b-2 border-[#6EA928] text-[#6EA928]' : ''}`}
              >
                Gallery / Products
              </button>

              <button
                type="button"
                onClick={() => setCurrentView('contact')}
                className={`hover:text-[#6EA928] transition-colors py-2 cursor-pointer ${currentView === 'contact' ? 'border-b-2 border-[#6EA928] text-[#6EA928]' : ''}`}
              >
                Contact us
              </button>

              <button
                type="button"
                onClick={() => setCurrentView('calculator')}
                className={`hover:text-[#6EA928] transition-colors py-2 cursor-pointer ${currentView === 'calculator' ? 'border-b-2 border-[#6EA928] text-[#6EA928]' : ''}`}
              >
                EMI Calculator
              </button>

              {/* Track Loan Status Button (Opens Real-Time Modal Popup) */}
              <button
                type="button"
                onClick={() => setTrackerModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#0A5C80] to-[#6EA928] hover:from-[#094d6b] hover:to-[#5ea020] text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-[#6EA928]/25 transition-all cursor-pointer group"
                title="Track Loan Application & Bank Underwriting Status in Real-Time"
              >
                <span className="text-sm group-hover:scale-110 transition-transform">🔍</span>
                <span>Track Status</span>
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
              </button>

              {/* Login As Dropdown */}
              <div
                className="relative"
                onMouseEnter={() => setLoginDropdownOpen(true)}
                onMouseLeave={() => setLoginDropdownOpen(false)}
              >
                <button
                  type="button"
                  className="px-3.5 py-1.5 rounded-xl bg-[#041E2B] border border-[#0A5C80]/50 hover:border-[#6EA928] text-slate-200 hover:text-white transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <span>Login as</span>
                  <span className="text-[10px] text-[#6EA928]">▼</span>
                </button>

                {loginDropdownOpen && (
                  <div className="absolute right-0 top-full mt-1 w-52 bg-[#041E2B] border border-[#0A5C80]/40 rounded-2xl p-2 shadow-2xl space-y-1 z-50 animate-scale-up">
                    <button
                      onClick={() => {
                        setLoginDropdownOpen(false);
                        setCurrentView('customer');
                      }}
                      className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold text-white hover:bg-[#0A5C80]/30 transition-colors flex items-center gap-2 cursor-pointer"
                    >
                      <span>👤</span> Customer Login / Portal
                    </button>
                    <button
                      onClick={() => {
                        sessionStorage.setItem('vgs_login_mode', 'admin');
                        setLoginDropdownOpen(false);
                        setCurrentView('admin');
                      }}
                      className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold text-[#6EA928] hover:bg-[#0A5C80]/30 transition-colors flex items-center gap-2 cursor-pointer"
                    >
                      <span>🔒</span> Admin Login
                    </button>
                    <button
                      onClick={() => {
                        sessionStorage.setItem('vgs_login_mode', 'employee');
                        setLoginDropdownOpen(false);
                        setCurrentView('employee');
                      }}
                      className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:bg-[#0A5C80]/30 transition-colors flex items-center gap-2 cursor-pointer"
                    >
                      <span>👔</span> Employee / Officer Login
                    </button>
                    <a
                      href="#contact-enquiry"
                      onClick={() => setLoginDropdownOpen(false)}
                      className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:bg-[#0A5C80]/30 transition-colors flex items-center gap-2 block"
                    >
                      <span>🤝</span> DSA Partner / Freelancer
                    </a>
                  </div>
                )}
              </div>

            </div>

            {/* Mobile Menu Button */}
            <div className="flex lg:hidden items-center shrink-0">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-xl text-slate-300 hover:text-white bg-[#041E2B] border border-[#0A5C80]/40 flex items-center justify-center w-9 h-9 text-base shadow-sm cursor-pointer"
                aria-label="Toggle Menu"
              >
                {mobileMenuOpen ? '✕' : '☰'}
              </button>
            </div>

          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#0A5C80]/30 bg-[#061D28] px-4 py-4 space-y-3">
            <a
              href="#hero"
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                setCurrentView('website');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="block py-2 text-sm text-[#6EA928] font-bold"
            >
              Home
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setCurrentView('about');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`block w-full text-left py-2 text-sm font-medium ${currentView === 'about' ? 'text-[#6EA928] font-bold' : 'text-slate-300'}`}
            >
              About us
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setCurrentView('services');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="block w-full text-left py-2 text-sm text-slate-300 font-medium hover:text-[#6EA928]"
            >
              Services & All Loan Categories
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setCurrentView('gallery');
              }}
              className={`block w-full text-left py-2 text-sm font-medium ${currentView === 'gallery' ? 'text-[#6EA928] font-bold' : 'text-slate-300'}`}
            >
              Gallery / Products
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setCurrentView('contact');
              }}
              className={`block w-full text-left py-2 text-sm font-medium ${currentView === 'contact' ? 'text-[#6EA928] font-bold' : 'text-slate-300'}`}
            >
              Contact us
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setCurrentView('calculator');
              }}
              className={`block w-full text-left py-2 text-sm font-medium ${currentView === 'calculator' ? 'text-[#6EA928] font-bold' : 'text-slate-300'}`}
            >
              EMI Calculator
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setCurrentView('customer');
              }}
              className={`block w-full text-left py-2 text-sm font-bold ${currentView === 'customer' ? 'text-[#6EA928]' : 'text-white'}`}
            >
              👤 Customer Login / Portal
            </button>

            {/* Mobile Tracker Button */}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setTrackerModalOpen(true);
              }}
              className="w-full text-left py-2 text-sm text-[#6EA928] font-bold hover:underline flex items-center gap-2 cursor-pointer"
            >
              <span>🔍</span>
              <span>Track Loan Status (Real-Time)</span>
            </button>

            <a href="#contact-enquiry" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-sm text-slate-300 font-medium">Contact us</a>
            <div className="pt-2 flex flex-col gap-2">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setCurrentView(currentView === 'website' ? 'admin' : 'website');
                }}
                className="w-full py-2.5 rounded-xl font-bold bg-[#041E2B] border border-[#0A5C80]/50 text-[#6EA928] text-xs hover:border-[#6EA928] transition-colors"
              >
                {currentView === 'website' ? '🔒 Login as Admin / Officer' : '🌐 Return to Website'}
              </button>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onApplyClick();
                }}
                className="w-full py-2.5 rounded-xl font-bold bg-gradient-to-r from-[#0A5C80] to-[#6EA928] text-white text-xs shadow-md"
              >
                🚀 Apply Now
              </button>
            </div>
          </div>
        )}

      </header>

      {/* Real-time Phase 6 Loan Application Tracker Modal Popup */}
      <LoanTrackerModal
        isOpen={trackerModalOpen}
        onClose={() => setTrackerModalOpen(false)}
      />
    </>
  );
}
