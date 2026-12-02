import { useState, useEffect, useRef } from 'react';
import workflowComicImg from '../assets/workflow-comic-journey.jpg';
import workflowComicStep1 from '../assets/workflow-comic-step1.jpg';

function AdminDeskComicSvg() {
  return (
    <svg
      viewBox="0 0 640 300"
      className="w-full h-full bg-gradient-to-br from-[#EBF6FC] via-[#F7FBFE] to-[#EAF5E1]"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Step 4: Admin Desk - Centralized Lead Triage Comic Illustration"
    >
      {/* Subtle Comic Background Blobs */}
      <circle cx="120" cy="70" r="85" fill="#D4ECF9" opacity="0.7" />
      <circle cx="520" cy="210" r="95" fill="#DCF0C7" opacity="0.7" />

      {/* Desk */}
      <rect x="40" y="232" width="560" height="16" rx="6" fill="#CBD5E1" stroke="#0F172A" strokeWidth="3" />
      <rect x="65" y="248" width="510" height="52" fill="#E2E8F0" stroke="#0F172A" strokeWidth="3" />

      {/* Monitor Stand & Screen */}
      <rect x="330" y="205" width="30" height="28" fill="#64748B" stroke="#0F172A" strokeWidth="3" />
      <rect x="305" y="226" width="80" height="8" rx="4" fill="#475569" stroke="#0F172A" strokeWidth="2.5" />
      <rect x="245" y="72" width="215" height="136" rx="12" fill="#0F172A" stroke="#0F172A" strokeWidth="3" />
      <rect x="253" y="80" width="199" height="118" rx="8" fill="#FFFFFF" />

      {/* Monitor Header Bar */}
      <rect x="253" y="80" width="199" height="24" rx="6" fill="#0A5C80" />
      <circle cx="267" cy="92" r="4" fill="#94CF45" />
      <circle cx="279" cy="92" r="4" fill="#FBBF24" />
      <rect x="292" y="88" width="90" height="8" rx="4" fill="#FFFFFF" opacity="0.85" />

      {/* Monitor UI Lines (FOIR & KYC Verification) */}
      <rect x="267" y="114" width="100" height="12" rx="4" fill="#E2E8F0" />
      <rect x="267" y="134" width="125" height="10" rx="4" fill="#CBD5E1" />
      <rect x="267" y="152" width="85" height="10" rx="4" fill="#CBD5E1" />
      <rect x="267" y="170" width="110" height="14" rx="5" fill="#E8F5D4" stroke="#6EA928" strokeWidth="2" />

      {/* Green Shield Checkmark Badge on Monitor */}
      <circle cx="416" cy="144" r="24" fill="#6EA928" stroke="#0F172A" strokeWidth="3" />
      <path d="M405 144 L413 152 L428 136" fill="none" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />

      {/* Admin Officer Character (Comic Ink Style) */}
      {/* Chair */}
      <rect x="108" y="116" width="76" height="100" rx="16" fill="#94A3B8" stroke="#0F172A" strokeWidth="3" />
      {/* Body / Suit */}
      <path d="M98 232 C98 175, 198 175, 198 232 Z" fill="#0A5C80" stroke="#0F172A" strokeWidth="3" />
      {/* Shirt & Tie */}
      <polygon points="136,184 160,184 148,225" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
      <polygon points="145,190 151,190 153,218 148,224 143,218" fill="#6EA928" stroke="#0F172A" strokeWidth="2" />
      {/* Neck & Head */}
      <rect x="140" y="160" width="16" height="22" rx="6" fill="#D99B72" stroke="#0F172A" strokeWidth="2.5" />
      <circle cx="148" cy="134" r="28" fill="#E3A882" stroke="#0F172A" strokeWidth="3" />
      {/* Hair */}
      <path d="M120 130 C120 100, 176 100, 176 128 C168 115, 132 115, 120 130 Z" fill="#1E293B" stroke="#0F172A" strokeWidth="2.5" />
      {/* Glasses */}
      <rect x="130" y="128" width="15" height="10" rx="3" fill="#FFFFFF" fillOpacity="0.4" stroke="#0F172A" strokeWidth="2.2" />
      <rect x="151" y="128" width="15" height="10" rx="3" fill="#FFFFFF" fillOpacity="0.4" stroke="#0F172A" strokeWidth="2.2" />
      <line x1="145" y1="133" x2="151" y2="133" stroke="#0F172A" strokeWidth="2.2" />
      {/* Smile */}
      <path d="M140 146 Q148 153 156 146" fill="none" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />

      {/* Floating Comic Shield Callout */}
      <g transform="translate(500, 74)">
        <circle cx="38" cy="38" r="34" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
        <path d="M38 16 L54 23 V37 C54 48 46 56 38 60 C30 56 22 48 22 37 V23 Z" fill="#0A5C80" stroke="#0F172A" strokeWidth="2.5" />
        <path d="M31 38 L36 43 L46 32" fill="none" stroke="#94CF45" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* Document Folder on Desk */}
      <rect x="480" y="210" width="68" height="22" rx="4" fill="#FDE68A" stroke="#0F172A" strokeWidth="2.5" />
      <rect x="488" y="204" width="52" height="10" rx="3" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
    </svg>
  );
}

const workflowSteps = [
  {
    step: 1,
    title: 'Customer',
    subtitle: 'Self-Service Discovery',
    icon: '👤',
    accent: 'from-blue-600 to-cyan-500',
    image: workflowComicStep1,
    renderType: 'img',
    description: 'Borrower visits the platform, explores loan categories, checks basic eligibility and uses the live EMI calculator to plan financing.'
  },
  {
    step: 2,
    title: 'Loan Product',
    subtitle: 'Tailored Scheme Selection',
    icon: '📑',
    accent: 'from-cyan-500 to-emerald-500',
    image: workflowComicImg,
    renderType: 'panel',
    bgStyle: { backgroundImage: `url(${workflowComicImg})`, backgroundSize: '198% 202%', backgroundPosition: '2% 8%' },
    description: 'Selects the exact product suited to needs: Personal, Business, Gold, Vehicle, or Housing Loan with lowest interest rates.'
  },
  {
    step: 3,
    title: 'Enquiry',
    subtitle: 'Digital Application Lodged',
    icon: '📝',
    accent: 'from-emerald-500 to-green-500',
    image: workflowComicImg,
    renderType: 'panel',
    bgStyle: { backgroundImage: `url(${workflowComicImg})`, backgroundSize: '198% 202%', backgroundPosition: '98% 8%' },
    description: 'Enters name, phone, email, income, and requested amount. An official Lead ID is instantly generated and stored in the database.'
  },
  {
    step: 4,
    title: 'Admin Desk',
    subtitle: 'Centralized Lead Triage',
    icon: '🛡️',
    accent: 'from-amber-500 to-orange-500',
    renderType: 'svg',
    description: 'VGS Finance administrative desk verifies applicant details, FOIR (50%) capacity, assigns a Senior Loan Officer, and initiates contact.'
  },
  {
    step: 5,
    title: 'Follow-up',
    subtitle: 'Customer Outreach & KYC',
    icon: '📞',
    accent: 'from-purple-500 to-indigo-500',
    image: workflowComicImg,
    renderType: 'panel',
    bgStyle: { backgroundImage: `url(${workflowComicImg})`, backgroundSize: '198% 202%', backgroundPosition: '2% 92%' },
    description: 'Loan officer calls borrower, logs conversation remarks, collects required documents (PAN, Aadhaar, salary/ITR), and prepares credit note.'
  },
  {
    step: 6,
    title: 'Financial Institution',
    subtitle: 'Bank Process & Disbursement',
    icon: '🏦',
    accent: 'from-emerald-600 to-teal-500',
    image: workflowComicImg,
    renderType: 'panel',
    bgStyle: { backgroundImage: `url(${workflowComicImg})`, backgroundSize: '198% 202%', backgroundPosition: '98% 92%' },
    description: 'VGS routes application to the optimal partner Bank or NBFC (SBI, HDFC, ICICI, Bajaj, Tata, Kotak) for fast underwriting and direct disbursement.'
  }
];

export default function CustomerContactWorkflow({ onSelectProductClick }) {
  const [activeStep, setActiveStep] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const scrollContainerRef = useRef(null);
  const cardRefs = useRef({});

  // Auto-advance steps one by one (pauses on hover)
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev >= workflowSteps.length ? 1 : prev + 1));
    }, 3000);
    return () => clearInterval(timer);
  }, [isPaused]);

  // Smoothly scroll the left card container vertically to keep the active card centered/visible
  useEffect(() => {
    const container = scrollContainerRef.current;
    const card = cardRefs.current[activeStep];
    if (container && card) {
      const targetTop = card.offsetTop - container.offsetTop;
      container.scrollTo({
        top: targetTop,
        behavior: 'smooth'
      });
    }
  }, [activeStep]);

  return (
    <section
      id="workflow"
      className="py-10 sm:py-12 bg-white border-t border-b border-slate-200/80 relative"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">

        {/* Compact Left-Aligned Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 text-left">
          <div className="max-w-3xl space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E8F5D4] border border-[#6EA928]/30 text-[#0A5C80] text-[11px] font-black tracking-wide uppercase">
              <span>Workflow</span>
              <span>•</span>
              <span>End-to-End Customer Contact Journey</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-[#041E2B] tracking-tight">
              How Your Loan Journey Moves from <span className="text-[#6EA928]">Enquiry to Bank Disbursement</span>
            </h2>
          </div>

          {/* Step Indicator Pills */}
          <div className="flex items-center gap-1.5 self-start md:self-end">
            {workflowSteps.map((s) => (
              <button
                key={s.step}
                type="button"
                onClick={() => setActiveStep(s.step)}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  activeStep === s.step
                    ? 'w-7 bg-[#6EA928]'
                    : 'w-2 bg-slate-200 hover:bg-slate-300'
                }`}
                aria-label={`Go to Step ${s.step}`}
                title={`Step 0${s.step}: ${s.title}`}
              />
            ))}
          </div>
        </div>

        {/* Compact 2-Column Layout: Left Vertical Auto-Scroll Cards + Right Horizontal Auto-Scroll Comic Illustrations */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">

          {/* Left Side: Vertically Auto-Scrolling Cards (Compact Height to Save Space) */}
          <div className="lg:col-span-6 relative">
            <div
              ref={scrollContainerRef}
              className="h-[250px] sm:h-[275px] overflow-y-auto no-scrollbar pr-1 space-y-3 scroll-smooth"
            >
              {workflowSteps.map((ws) => {
                const isActive = activeStep === ws.step;
                return (
                  <div
                    key={ws.step}
                    ref={(el) => { cardRefs.current[ws.step] = el; }}
                    onClick={() => setActiveStep(ws.step)}
                    className={`rounded-2xl p-4 transition-all duration-300 cursor-pointer border ${
                      isActive
                        ? 'bg-[#E8F5D4]/45 border-[#6EA928] shadow-md shadow-[#6EA928]/10'
                        : 'bg-slate-50 border-slate-200/80 hover:border-[#6EA928]/50 hover:bg-white opacity-75 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${ws.accent} flex items-center justify-center text-lg shadow-sm text-white shrink-0`}>
                        {ws.icon}
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-tight">
                              {ws.title}
                            </h3>
                            <div className="text-[10px] sm:text-[11px] font-bold text-[#6EA928] uppercase tracking-wide">
                              {ws.subtitle}
                            </div>
                          </div>
                          <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border shrink-0 ${
                            isActive
                              ? 'bg-[#6EA928] text-white border-[#6EA928]'
                              : 'bg-white text-slate-600 border-slate-200'
                          }`}>
                            Step 0{ws.step}
                          </span>
                        </div>

                        <p className="text-slate-600 text-xs leading-relaxed line-clamp-2">
                          {ws.description}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Side: Horizontally Auto-Scrolling Comic Illustrations (Synchronized with Active Step) */}
          <div className="lg:col-span-6">
            <div className="relative h-[250px] sm:h-[275px] rounded-3xl overflow-hidden border border-slate-200 bg-white shadow-md">
              {/* Horizontal Sliding Track */}
              <div
                className="flex h-full transition-transform duration-700 ease-in-out"
                style={{ transform: `translateX(-${(activeStep - 1) * 100}%)` }}
              >
                {workflowSteps.map((ws) => (
                  <div key={ws.step} className="w-full h-full shrink-0 relative bg-[#F4FAFE]">
                    {ws.renderType === 'svg' ? (
                      <AdminDeskComicSvg />
                    ) : ws.renderType === 'panel' ? (
                      <div
                        role="img"
                        aria-label={`Step ${ws.step}: ${ws.title} - ${ws.subtitle}`}
                        className="w-full h-full bg-no-repeat"
                        style={ws.bgStyle}
                      />
                    ) : (
                      <img
                        src={ws.image}
                        alt={`Step ${ws.step}: ${ws.title} - ${ws.subtitle}`}
                        className="w-full h-full object-cover object-top"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#041E2B]/85 via-transparent to-transparent" />

                    {/* Top Badge */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 text-[#041E2B] text-[10px] font-black uppercase tracking-wider shadow-sm border border-slate-200">
                        <span>{ws.icon}</span>
                        <span>Step 0{ws.step} of 06</span>
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-[#6EA928] text-white text-[10px] font-bold shadow-sm">
                        {ws.title}
                      </span>
                    </div>

                    {/* Bottom Caption Overlay */}
                    <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-3 text-white">
                      <div className="min-w-0">
                        <div className="text-sm sm:text-base font-black tracking-tight">
                          {ws.subtitle}
                        </div>
                        <p className="text-[11px] text-slate-200 line-clamp-1 mt-0.5">
                          {ws.description}
                        </p>
                      </div>
                      {onSelectProductClick && (
                        <button
                          type="button"
                          onClick={onSelectProductClick}
                          className="px-3.5 py-1.5 rounded-xl bg-[#6EA928] hover:bg-[#5A8B1F] text-white text-[11px] font-bold shadow transition-all cursor-pointer shrink-0 whitespace-nowrap"
                        >
                          Apply Now ➔
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
