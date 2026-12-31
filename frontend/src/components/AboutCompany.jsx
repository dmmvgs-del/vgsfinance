import { useState, useRef, useEffect } from 'react';
import founderImg from '../assets/founder.jpg';
import founder2Img from '../assets/founder2.jpg';
import heroHomeFamily from '../assets/hero-home-family.jpg';
import heroBusinessGrowth from '../assets/hero-business-growth.jpg';
import heroDigitalBank from '../assets/hero-digital-bank.jpg';
import loanDiscoveryAdvisor from '../assets/loan-discovery-advisor.jpg';
import cardEducationLoan from '../assets/card-education-loan.jpg';
import cardHealthDoctor from '../assets/card-health-doctor.jpg';

const ABOUT_GALLERY = [
  {
    id: 'gal-1',
    img: heroHomeFamily,
    tag: 'Home & Family Finance',
    title: 'Turning Homeownership Dreams Into Reality',
    caption: 'Tailored housing, construction, and property loans with transparent terms and fast bank sanctions.'
  },
  {
    id: 'gal-2',
    img: heroBusinessGrowth,
    tag: 'MSME & Business Growth',
    title: 'Fueling Entrepreneurs & Growing Enterprises',
    caption: 'Working capital, machinery finance, and collateral-free business expansion credit across India.'
  },
  {
    id: 'gal-3',
    img: loanDiscoveryAdvisor,
    tag: 'Personal Advisory Desk',
    title: 'Dedicated Relationship Managers',
    caption: 'One-on-one guidance from eligibility check and document prep to final bank disbursement.'
  },
  {
    id: 'gal-4',
    img: heroDigitalBank,
    tag: '120+ Banking Partners',
    title: 'Multi-Bank Digital Underwriting',
    caption: 'Direct institutional tie-ups with top public banks, private lenders, and RBI-registered NBFCs.'
  },
  {
    id: 'gal-5',
    img: cardHealthDoctor,
    tag: 'Healthcare & Medical Loans',
    title: 'Emergency Medical & Doctor Practice Credit',
    caption: 'Rapid hospital clearance and specialized clinic/diagnostic equipment financing for doctors.'
  },
  {
    id: 'gal-6',
    img: cardEducationLoan,
    tag: 'Education & School Funding',
    title: 'Empowering Students & Institutions',
    caption: 'Higher education, study-abroad, and school infrastructure funding designed for lasting impact.'
  }
];

export default function AboutCompany() {
  const statsRef = useRef(null);
  const [inView, setInView] = useState(false);
  const [counts, setCounts] = useState({ capital: 0, borrowers: 0 });
  const [activeGalleryItem, setActiveGalleryItem] = useState(null);

  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
        } else {
          setInView(false);
          setCounts({ capital: 0, borrowers: 0 });
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) {
      setCounts({ capital: 0, borrowers: 0 });
      return;
    }

    let startTime = null;
    let frameId;
    const duration = 1600;

    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);

      setCounts({
        capital: Math.round(150 * eased),
        borrowers: Math.round(12500 * eased)
      });

      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      } else {
        setCounts({ capital: 150, borrowers: 12500 });
      }
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [inView]);

  return (
    <section id="about" className="scroll-mt-24 pt-12 sm:pt-14 pb-8 sm:pb-10 bg-slate-50 border-t border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
        
        {/* Main About VGS Finance */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E8F5D4] border border-[#6EA928]/30 text-[#466E18] text-xs font-bold uppercase tracking-wider">
              <span>🏛️</span> About VGS Finance & Loans
            </div>
            
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
              A Modern Financial Advisory Hub Built on{' '}
              <span className="bg-gradient-to-r from-[#0A5C80] to-[#6EA928] bg-clip-text text-transparent">
                Trust & Speed
              </span>
            </h2>

            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              VGS Finance is a customer-first financial technology and loan aggregation platform. We democratize access to formal credit across India by bridging borrowers with over 120+ premier public banks, private lenders, and NBFCs through a unified, paperless marketplace.
            </p>

            <p className="text-slate-600 text-sm leading-relaxed">
              Whether you are a salaried professional seeking instant personal credit, a family building your dream home, a doctor upgrading a clinic, or an MSME scaling operations, our experienced financial advisors compare rates across 120+ institutions to secure the right sanction with zero advance fees.
            </p>

            <div ref={statsRef} className="grid grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <div className="text-2xl font-black text-[#6EA928] font-mono tabular-nums">
                  ₹ {counts.capital}+ Cr
                </div>
                <div className="text-xs text-slate-500 mt-1">Disbursed to Date</div>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <div className="text-2xl font-black text-[#0A5C80] font-mono tabular-nums">
                  {counts.borrowers.toLocaleString('en-IN')}+
                </div>
                <div className="text-xs text-slate-500 mt-1">Happy Borrowers</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[#E8F5D4] text-[#466E18] flex items-center justify-center font-bold text-lg">
                🛡️
              </div>
              <h4 className="font-bold text-slate-900 text-sm">100% Transparent</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Clear interest rates, zero hidden charges, and transparent pre-closure terms.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
              <div className="w-10 h-10 rounded-xl bg-sky-100 text-[#0A5C80] flex items-center justify-center font-bold text-lg">
                ⚡
              </div>
              <h4 className="font-bold text-slate-900 text-sm">Instant Processing</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Digital verification ensures sanction notes are generated in as little as 2 hours.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[#E8F5D4] text-[#466E18] flex items-center justify-center font-bold text-lg">
                🤝
              </div>
              <h4 className="font-bold text-slate-900 text-sm">Dedicated Loan Desk</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Assigned loan managers handle documentation, bank liaising, and disbursement.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
              <div className="w-10 h-10 rounded-xl bg-sky-100 text-[#0A5C80] flex items-center justify-center font-bold text-lg">
                🔒
              </div>
              <h4 className="font-bold text-slate-900 text-sm">Bank-Grade Privacy</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                256-bit encryption protects all applicant records in accordance with RBI IT standards.
              </p>
            </div>
          </div>

        </div>

        {/* Founders & Leadership Spotlight */}
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-md grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          <div className="lg:col-span-5 grid grid-cols-2 gap-3 sm:gap-4">
            <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-lg bg-white flex flex-col">
              <div className="bg-slate-100 aspect-[4/5] overflow-hidden">
                <img
                  src={founderImg}
                  alt="Founder & Managing Director — VGS Financial Services"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="px-2.5 py-2.5 bg-[#041E2B] text-white text-center">
                <div className="text-[11px] sm:text-xs font-black tracking-wide leading-tight">Founder & Managing Director</div>
                <div className="text-[10px] text-[#94CF45] font-bold mt-0.5">VGS Financial Services</div>
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-lg bg-white flex flex-col">
              <div className="bg-slate-100 aspect-[4/5] overflow-hidden">
                <img
                  src={founder2Img}
                  alt="Co-Founder & Director — VGS Financial Services"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="px-2.5 py-2.5 bg-[#041E2B] text-white text-center">
                <div className="text-[11px] sm:text-xs font-black tracking-wide leading-tight">Co-Founder & Director</div>
                <div className="text-[10px] text-[#94CF45] font-bold mt-0.5">VGS Financial Services</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E8F5D4] border border-[#6EA928]/30 text-[#0A5C80] text-[11px] font-black uppercase tracking-wider">
              <span>Leadership & Vision</span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-black text-[#041E2B] tracking-tight">
              “Your Growth Is Our Success”
            </h3>

            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              At VGS Financial Services, our mission is to make formal credit simple, transparent, and accessible for every individual, entrepreneur, and growing enterprise. By combining honest advisory with 120+ premier banking and NBFC partnerships, we ensure faster approvals, fair interest rates, and end-to-end support from enquiry to disbursement.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <span className="px-3.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#0A5C80]">
                120+ Premier Banking Partners
              </span>
              <span className="px-3.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#466E18]">
                Zero Advance Fees
              </span>
              <span className="px-3.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700">
                Customer-First Advisory
              </span>
            </div>
          </div>
        </div>

        {/* Mission, Vision & Pan-India Reach Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0A5C80]/10 text-[#0A5C80] text-[11px] font-black uppercase">
              <span>🎯 Our Mission</span>
            </div>
            <h4 className="text-base font-black text-[#041E2B]">Accessible & Honest Credit</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Simplify loan discovery, eliminate hidden charges, and help every eligible borrower access fair institutional finance without running from branch to branch.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#6EA928]/15 text-[#466E18] text-[11px] font-black uppercase">
              <span>🚀 Our Vision</span>
            </div>
            <h4 className="text-base font-black text-[#041E2B]">India’s Trusted Financial Partner</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Become the most reliable multi-bank financial advisory network for individuals, families, schools, healthcare practitioners, and growing businesses.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-[11px] font-black uppercase">
              <span>📍 Pan-India Network</span>
            </div>
            <h4 className="text-base font-black text-[#041E2B]">End-to-End Concierge Desk</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              From eligibility evaluation and KYC verification to bank routing and final disbursement, our specialists manage every step seamlessly.
            </p>
          </div>
        </div>

        {/* Visual Gallery Aligned With Our Services & Mission */}
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E8F5D4] border border-[#6EA928]/30 text-[#466E18] text-[11px] font-black uppercase tracking-wider mb-2">
                <span>📸 VGS Finance Gallery</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-black text-[#041E2B] tracking-tight">
                Empowering Every Financial Milestone
              </h3>
            </div>
            <p className="text-xs text-slate-500 max-w-md">
              Explore how VGS Financial Services supports families, professionals, doctors, schools, and enterprises across India.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {ABOUT_GALLERY.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveGalleryItem(item)}
                className="group text-left bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:border-[#0A5C80]/40 transition-all cursor-pointer flex flex-col"
              >
                <div className="relative h-48 w-full overflow-hidden bg-slate-100">
                  <img
                    src={item.img}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#041E2B]/70 via-transparent to-transparent" />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 text-[#0A5C80] text-[10px] font-black uppercase tracking-wide shadow-sm">
                    {item.tag}
                  </span>
                </div>
                <div className="p-4 space-y-1.5 flex-1">
                  <h4 className="font-bold text-[#041E2B] text-sm group-hover:text-[#0A5C80] transition-colors">
                    {item.title}
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {item.caption}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* Gallery Lightbox Modal */}
      {activeGalleryItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveGalleryItem(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-72 sm:h-80 bg-slate-100">
              <img
                src={activeGalleryItem.img}
                alt={activeGalleryItem.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setActiveGalleryItem(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-slate-800 font-bold text-xs flex items-center justify-center shadow-md cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="p-6 space-y-2">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#E8F5D4] text-[#466E18] text-[10px] font-black uppercase">
                {activeGalleryItem.tag}
              </span>
              <h4 className="text-lg font-black text-[#041E2B]">{activeGalleryItem.title}</h4>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{activeGalleryItem.caption}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
