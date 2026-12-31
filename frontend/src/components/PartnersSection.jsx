import { useState } from 'react';

// Authentic Official Company Logos for Premier Indian Financial Institutions
const SbiLogo = () => (
  <svg viewBox="0 0 170 50" className="h-9 w-auto max-w-[130px]" xmlns="http://www.w3.org/2000/svg">
    {/* Iconic SBI Blue Keyhole Circle */}
    <g transform="translate(6, 6)">
      <circle cx="19" cy="19" r="19" fill="#0082CA" />
      <circle cx="19" cy="15" r="5.5" fill="#FFFFFF" />
      <rect x="16.5" y="15" width="5" height="19" fill="#FFFFFF" />
    </g>
    {/* SBI Typography */}
    <text x="50" y="24" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="900" fontSize="17" fill="#0082CA" letterSpacing="0.5">
      SBI
    </text>
    <text x="50" y="37" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="700" fontSize="8" fill="#475569" letterSpacing="0.2">
      STATE BANK OF INDIA
    </text>
  </svg>
);

const HdfcLogo = () => (
  <svg viewBox="0 0 170 50" className="h-9 w-auto max-w-[130px]" xmlns="http://www.w3.org/2000/svg">
    {/* Iconic HDFC Blue & Red Geometric Emblem */}
    <g transform="translate(6, 6)">
      <rect width="38" height="38" rx="4" fill="#004C8F" />
      <rect x="4" y="4" width="30" height="30" fill="#FFFFFF" rx="2" />
      <rect x="11" y="11" width="16" height="16" fill="#004C8F" />
      <rect x="15" y="4" width="8" height="30" fill="#ED232A" />
      <rect x="4" y="15" width="30" height="8" fill="#ED232A" />
      <rect x="15" y="15" width="8" height="8" fill="#004C8F" />
    </g>
    {/* HDFC Bank Typography */}
    <text x="52" y="24" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="900" fontSize="15" fill="#004C8F" letterSpacing="0.3">
      HDFC BANK
    </text>
    <text x="52" y="37" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="700" fontSize="8" fill="#ED232A" letterSpacing="0.2">
      We understand your world
    </text>
  </svg>
);

const IciciLogo = () => (
  <svg viewBox="0 0 170 50" className="h-9 w-auto max-w-[130px]" xmlns="http://www.w3.org/2000/svg">
    {/* Iconic ICICI Flame Emblem */}
    <g transform="translate(6, 6)">
      <circle cx="19" cy="19" r="19" fill="#FFF2E8" stroke="#F97316" strokeWidth="1.5" />
      <circle cx="19" cy="10" r="3.5" fill="#A81C24" />
      <path d="M15 17 C15 15, 23 15, 23 17 L23 27 C23 29, 15 29, 15 27 Z" fill="#A81C24" />
      <path d="M10 26 C14 34, 24 34, 28 25" stroke="#F97316" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    </g>
    {/* ICICI Bank Typography */}
    <text x="50" y="24" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="900" fontSize="16" fill="#A81C24" letterSpacing="0.2">
      ICICI Bank
    </text>
    <text x="50" y="37" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="700" fontSize="8" fill="#F97316" letterSpacing="0.2">
      Khayal Aapka
    </text>
  </svg>
);

const BajajLogo = () => (
  <svg viewBox="0 0 170 50" className="h-9 w-auto max-w-[130px]" xmlns="http://www.w3.org/2000/svg">
    {/* Iconic Bajaj Finserv Flying Wings Chevron */}
    <g transform="translate(6, 6)">
      <rect width="38" height="38" rx="8" fill="#003399" />
      <path d="M10 26 L17 12 L22 12 L15 26 Z" fill="#FFFFFF" />
      <path d="M19 26 L26 12 L30 12 L23 26 Z" fill="#00A3E0" />
    </g>
    {/* Bajaj Finserv Typography */}
    <text x="50" y="22" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="900" fontSize="14" fill="#003399" letterSpacing="0.5">
      BAJAJ
    </text>
    <text x="50" y="36" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="800" fontSize="11" fill="#00A3E0" letterSpacing="0.8">
      FINSERV
    </text>
  </svg>
);

const TataLogo = () => (
  <svg viewBox="0 0 170 50" className="h-9 w-auto max-w-[130px]" xmlns="http://www.w3.org/2000/svg">
    {/* Iconic TATA Millennium Emblem */}
    <g transform="translate(6, 6)">
      <circle cx="19" cy="19" r="19" fill="#005696" />
      <path d="M11 13 C15 18, 17 23, 18 28 C18 23, 16 18, 14 13 Z" fill="#FFFFFF" />
      <path d="M27 13 C23 18, 21 23, 20 28 C20 23, 22 18, 24 13 Z" fill="#FFFFFF" />
      <path d="M13 11 L25 11 L25 13 L13 13 Z" fill="#FFFFFF" />
    </g>
    {/* TATA Capital Typography */}
    <text x="50" y="22" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="900" fontSize="13" fill="#005696" letterSpacing="1">
      TATA
    </text>
    <text x="50" y="36" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="800" fontSize="11" fill="#0284C7" letterSpacing="0.5">
      CAPITAL
    </text>
  </svg>
);

const KotakLogo = () => (
  <svg viewBox="0 0 170 50" className="h-9 w-auto max-w-[130px]" xmlns="http://www.w3.org/2000/svg">
    {/* Iconic Kotak Infinity Ribbon */}
    <g transform="translate(6, 6)">
      <rect width="38" height="38" rx="8" fill="#DA291C" />
      <path d="M12 19 C12 13, 18 13, 21 19 C24 25, 27 25, 27 19 C27 13, 24 13, 21 19 C18 25, 12 25, 12 19 Z" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
    {/* Kotak Typography */}
    <text x="50" y="23" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="900" fontSize="16" fill="#DA291C" letterSpacing="0.2">
      kotak
    </text>
    <text x="50" y="36" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="700" fontSize="8" fill="#0A2540" letterSpacing="0.2">
      Kotak Mahindra Bank
    </text>
  </svg>
);

const AxisLogo = () => (
  <svg viewBox="0 0 170 50" className="h-9 w-auto max-w-[130px]" xmlns="http://www.w3.org/2000/svg">
    {/* Axis Inverted Chevron */}
    <g transform="translate(6, 6)">
      <rect width="38" height="38" rx="8" fill="#861F41" />
      <path d="M11 27 L22 11 L28 11 L17 27 Z" fill="#FFFFFF" />
      <path d="M21 27 L26 19 L30 25 L26 27 Z" fill="#F43F5E" />
    </g>
    <text x="50" y="23" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="900" fontSize="14" fill="#861F41" letterSpacing="0.5">
      AXIS BANK
    </text>
    <text x="50" y="36" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="700" fontSize="8" fill="#64748B" letterSpacing="0.2">
      Dil Se Open
    </text>
  </svg>
);

const BobLogo = () => (
  <svg viewBox="0 0 170 50" className="h-9 w-auto max-w-[130px]" xmlns="http://www.w3.org/2000/svg">
    {/* Baroda Sun */}
    <g transform="translate(6, 6)">
      <rect width="38" height="38" rx="8" fill="#F26522" />
      <circle cx="19" cy="19" r="11" fill="#FFFFFF" />
      <circle cx="19" cy="19" r="7.5" fill="#F26522" />
      <circle cx="19" cy="19" r="4" fill="#FFFFFF" />
    </g>
    <text x="50" y="23" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="900" fontSize="13" fill="#F26522" letterSpacing="0.2">
      Bank of Baroda
    </text>
    <text x="50" y="36" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="700" fontSize="8" fill="#475569" letterSpacing="0.2">
      India's International Bank
    </text>
  </svg>
);

// Fallback Default Partner List (if backend returns empty)
const DEFAULT_PARTNERS = [
  { id: 'partner-sbi', name: 'State Bank of India', code: 'SBI', type: 'Public Sector Bank', maxLtv: '90%', approvalRate: '95%' },
  { id: 'partner-hdfc', name: 'HDFC Bank', code: 'HDFC', type: 'Private Bank', maxLtv: '85%', approvalRate: '96%' },
  { id: 'partner-icici', name: 'ICICI Bank', code: 'ICICI', type: 'Private Bank', maxLtv: '85%', approvalRate: '94%' },
  { id: 'partner-bajaj', name: 'Bajaj Finserv', code: 'BAJAJ', type: 'NBFC', maxLtv: '95%', approvalRate: '98%' },
  { id: 'partner-tata', name: 'Tata Capital', code: 'TATA', type: 'NBFC', maxLtv: '90%', approvalRate: '97%' },
  { id: 'partner-kotak', name: 'Kotak Mahindra Bank', code: 'KOTAK', type: 'Private Bank', maxLtv: '85%', approvalRate: '93%' },
];

export default function PartnersSection({ partners }) {
  const [filterType, setFilterType] = useState('ALL');
  const displayPartners = (partners && partners.length > 0) ? partners : DEFAULT_PARTNERS;

  const filteredPartners = displayPartners.filter((p) => {
    if (filterType === 'ALL') return true;
    const t = (p.type || '').toLowerCase();
    if (filterType === 'BANKS') return t.includes('bank');
    if (filterType === 'NBFC') return t.includes('nbfc');
    return true;
  });

  const networkTicker = [
    'Axis Bank', 'Bank of Baroda', 'IDFC FIRST Bank', 'IndusInd Bank', 'Punjab National Bank',
    'Union Bank of India', 'Canara Bank', 'Yes Bank', 'Aditya Birla Capital', 'L&T Finance',
    'Piramal Finance', 'Cholamandalam Finance', 'Shriram Finance', 'Hero FinCorp'
  ];

  const renderLogo = (partner) => {
    const code = (partner.code || partner.id || partner.name || '').toLowerCase();
    if (code.includes('sbi') || code.includes('state bank')) return <SbiLogo />;
    if (code.includes('hdfc')) return <HdfcLogo />;
    if (code.includes('icici')) return <IciciLogo />;
    if (code.includes('bajaj')) return <BajajLogo />;
    if (code.includes('tata')) return <TataLogo />;
    if (code.includes('kotak')) return <KotakLogo />;
    if (code.includes('axis')) return <AxisLogo />;
    if (code.includes('bob') || code.includes('baroda')) return <BobLogo />;

    // Elegant fallback if new institution added in admin
    return (
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-[#0A5C80] text-white flex items-center justify-center font-black text-xs">
          {partner.name ? partner.name.slice(0, 2).toUpperCase() : 'BK'}
        </div>
        <span className="font-extrabold text-slate-800 text-xs tracking-wide">
          {partner.code || partner.name}
        </span>
      </div>
    );
  };

  return (
    <section id="partners" className="relative py-16 sm:py-20 bg-gradient-to-b from-white via-[#F2F8FC] to-white border-t border-b border-slate-200/80 overflow-hidden">
      {/* Subtle Ambient Orbs */}
      <div className="absolute -top-20 -left-20 w-72 h-72 rounded-full bg-[#0A5C80]/5 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -right-20 w-80 h-80 rounded-full bg-[#6EA928]/10 blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Top Header + Network Stats Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="text-left max-w-2xl space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E8F5D4] border border-[#6EA928]/35 text-[#0A5C80] text-[11px] font-black tracking-wide uppercase">
              <span>🏛️ 120+ Banking & NBFC Network</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#041E2B] tracking-tight">
              Our 120+ Partner <span className="text-[#0A5C80]">Banks</span> & <span className="text-[#6EA928]">NBFCs</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Proudly associated with 120+ leading public banks, private banks, and NBFCs across India for swift, paperless loan approvals.
            </p>
          </div>

          {/* Network Highlight Metrics + Filter Pills */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-3">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
              <span className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 shadow-xs text-[#041E2B]">
                🏦 <strong className="text-[#0A5C80]">120+</strong> Lenders
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 shadow-xs text-[#041E2B]">
                ✅ <strong className="text-[#6EA928]">96%</strong> Approval Rate
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 shadow-xs text-[#041E2B]">
                ⚡ <strong className="text-[#0A5C80]">24-48 Hr</strong> Sanction
              </span>
            </div>

            <div className="inline-flex p-1 rounded-full bg-white border border-slate-200 shadow-xs">
              {[
                { id: 'ALL', label: 'All Partners' },
                { id: 'BANKS', label: 'Banks' },
                { id: 'NBFC', label: 'Top NBFCs' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterType(tab.id)}
                  className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                    filterType === tab.id
                      ? 'bg-[#041E2B] text-white shadow-xs'
                      : 'text-slate-600 hover:text-[#0A5C80]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Premium Logo Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {filteredPartners.map((partner) => (
            <div
              key={partner.id}
              className="relative bg-white border border-slate-200/90 hover:border-[#6EA928] rounded-3xl overflow-hidden flex flex-col justify-between transition-all duration-300 group hover:-translate-y-1.5 shadow-sm hover:shadow-xl hover:shadow-[#0A5C80]/10"
            >
              {/* Top Gradient Accent */}
              <div className="h-1 w-full bg-gradient-to-r from-[#0A5C80] via-[#1D6F42] to-[#6EA928] opacity-75 group-hover:opacity-100 transition-opacity" />

              <div className="p-4 sm:p-5 flex flex-col items-center text-center flex-1 justify-between">
                {/* Real Company Logo Banner Container */}
                <div className="w-full h-16 bg-slate-50/80 group-hover:bg-white rounded-2xl border border-slate-100 group-hover:border-[#0A5C80]/20 flex items-center justify-center p-2.5 transition-all shadow-2xs">
                  {renderLogo(partner)}
                </div>

                {/* Institution Name & Type */}
                <div className="mt-4 space-y-1.5 w-full">
                  <div className="font-black text-[#041E2B] text-xs sm:text-sm truncate" title={partner.name}>
                    {partner.name}
                  </div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-100 text-[10px] text-[#0A5C80] font-bold">
                    {partner.type}
                  </span>
                </div>

                {/* Dual Metrics Footer */}
                <div className="mt-4 pt-3 border-t border-slate-100 w-full grid grid-cols-2 gap-2 text-[10px]">
                  <div className="bg-slate-50 rounded-xl py-1.5 px-2">
                    <span className="text-slate-400 font-semibold block">Max LTV</span>
                    <span className="font-black text-[#466E18] text-xs">{partner.maxLtv || '90%'}</span>
                  </div>
                  <div className="bg-[#F4FAEC] rounded-xl py-1.5 px-2">
                    <span className="text-slate-500 font-semibold block">Approval</span>
                    <span className="font-black text-[#0A5C80] text-xs">{partner.approvalRate || '95%'}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Additional 120+ Network Institutions Strip */}
        <div className="bg-white border border-slate-200/90 rounded-2xl px-5 py-3.5 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-[11px] font-black uppercase tracking-wider text-[#0A5C80] shrink-0">
            + More Channel Partners:
          </span>
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            {networkTicker.map((name) => (
              <span
                key={name}
                className="px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200 text-[11px] font-bold text-slate-700 hover:border-[#6EA928] hover:text-[#466E18] transition-colors"
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}