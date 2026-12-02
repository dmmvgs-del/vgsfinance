import { useState, useEffect, useRef } from 'react';
import workflowComicImg from '../assets/workflow-comic-journey.jpg';
import workflowComicStep1 from '../assets/workflow-comic-step1.jpg';

const workflowSteps = [
  {
    step: 1,
    title: 'Customer',
    subtitle: 'Self-Service Discovery',
    icon: '👤',
    accent: 'from-blue-600 to-cyan-500',
    image: workflowComicStep1,
    bgStyle: null,
    description: 'Borrower visits the platform, explores loan categories, checks basic eligibility and uses the live EMI calculator to plan financing.'
  },
  {
    step: 2,
    title: 'Loan Product',
    subtitle: 'Tailored Scheme Selection',
    icon: '📑',
    accent: 'from-cyan-500 to-emerald-500',
    image: workflowComicImg,
    bgStyle: { backgroundImage: `url(${workflowComicImg})`, backgroundSize: '212% 212%', backgroundPosition: '3% 4%' },
    description: 'Selects the exact product suited to needs: Personal, Business, Gold, Vehicle, or Housing Loan with lowest interest rates.'
  },
  {
    step: 3,
    title: 'Enquiry',
    subtitle: 'Digital Application Lodged',
    icon: '📝',
    accent: 'from-emerald-500 to-green-500',
    image: workflowComicImg,
    bgStyle: { backgroundImage: `url(${workflowComicImg})`, backgroundSize: '212% 212%', backgroundPosition: '97% 4%' },
    description: 'Enters name, phone, email, income, and requested amount. An official Lead ID is instantly generated and stored in the database.'
  },
  {
    step: 4,
    title: 'Admin Desk',
    subtitle: 'Centralized Lead Triage',
    icon: '🛡️',
    accent: 'from-amber-500 to-orange-500',
    image: workflowComicImg,
    bgStyle: null,
    description: 'VGS Finance administrative desk verifies applicant details, FOIR (50%) capacity, assigns a Senior Loan Officer, and initiates contact.'
  },
  {
    step: 5,
    title: 'Follow-up',
    subtitle: 'Customer Outreach & KYC',
    icon: '📞',
    accent: 'from-purple-500 to-indigo-500',
    image: workflowComicImg,
    bgStyle: { backgroundImage: `url(${workflowComicImg})`, backgroundSize: '212% 212%', backgroundPosition: '3% 96%' },
    description: 'Loan officer calls borrower, logs conversation remarks, collects required documents (PAN, Aadhaar, salary/ITR), and prepares credit note.'
  },
  {
    step: 6,
    title: 'Financial Institution',
    subtitle: 'Bank Process & Disbursement',
    icon: '🏦',
    accent: 'from-emerald-600 to-teal-500',
    image: workflowComicImg,
    bgStyle: { backgroundImage: `url(${workflowComicImg})`, backgroundSize: '212% 212%', backgroundPosition: '97% 96%' },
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

        {/* Compact 2-Column Layout: Left Vertical Auto-Scroll Cards + Right Horizontal Auto-Scroll Comic Images */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">

          {/* Left Side: Vertically Auto-Scrolling Cards (Compact Height to Save Space) */}
          <div className="lg:col-span-6 relative">
            <div
              ref={scrollContainerRef}
              className="h-[240px] sm:h-[260px] overflow-y-auto no-scrollbar pr-1 space-y-3 scroll-smooth"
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
            <div className="relative h-[240px] sm:h-[260px] rounded-3xl overflow-hidden border border-slate-200 bg-white shadow-md">
              {/* Horizontal Sliding Track */}
              <div
                className="flex h-full transition-transform duration-700 ease-in-out"
                style={{ transform: `translateX(-${(activeStep - 1) * 100}%)` }}
              >
                {workflowSteps.map((ws) => (
                  <div key={ws.step} className="w-full h-full shrink-0 relative bg-white">
                    {ws.bgStyle ? (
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
                        className="w-full h-full object-cover"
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
