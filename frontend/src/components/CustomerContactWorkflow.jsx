import { useState } from 'react';
import workflowComicImg from '../assets/workflow-comic-journey.jpg';

const workflowSteps = [
  {
    step: 1,
    title: 'Customer',
    subtitle: 'Self-Service Discovery',
    icon: '👤',
    accent: 'from-blue-600 to-cyan-500',
    description: 'Borrower visits the platform, explores loan categories, checks basic eligibility and uses the live EMI calculator to plan financing.'
  },
  {
    step: 2,
    title: 'Loan Product',
    subtitle: 'Tailored Scheme Selection',
    icon: '📑',
    accent: 'from-cyan-500 to-emerald-500',
    description: 'Selects the exact product suited to needs: Personal, Business, Gold, Vehicle, or Housing Loan with lowest interest rates.'
  },
  {
    step: 3,
    title: 'Enquiry',
    subtitle: 'Digital Application Lodged',
    icon: '📝',
    accent: 'from-emerald-500 to-green-500',
    description: 'Enters name, phone, email, income, and requested amount. An official Lead ID is instantly generated and stored in the database.'
  },
  {
    step: 4,
    title: 'Admin Desk',
    subtitle: 'Centralized Lead Triage',
    icon: '🛡️',
    accent: 'from-amber-500 to-orange-500',
    description: 'VGS Finance administrative desk verifies applicant details, FOIR (50%) capacity, assigns a Senior Loan Officer, and initiates contact.'
  },
  {
    step: 5,
    title: 'Follow-up',
    subtitle: 'Customer Outreach & KYC',
    icon: '📞',
    accent: 'from-purple-500 to-indigo-500',
    description: 'Loan officer calls borrower, logs conversation remarks, collects required documents (PAN, Aadhaar, salary/ITR), and prepares credit note.'
  },
  {
    step: 6,
    title: 'Financial Institution',
    subtitle: 'Bank Process & Disbursement',
    icon: '🏦',
    accent: 'from-emerald-600 to-teal-500',
    description: 'VGS routes application to the optimal partner Bank or NBFC (SBI, HDFC, ICICI, Bajaj, Tata, Kotak) for fast underwriting and direct disbursement.'
  }
];

export default function CustomerContactWorkflow({ onSelectProductClick }) {
  const [activeStep, setActiveStep] = useState(1);
  const currentStepObj = workflowSteps.find((s) => s.step === activeStep) || workflowSteps[0];

  return (
    <section id="workflow" className="py-14 sm:py-18 bg-white border-t border-b border-slate-200/80 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        
        {/* Header (Left-Aligned) */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 text-left">
          <div className="max-w-3xl space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E8F5D4] border border-[#6EA928]/30 text-[#0A5C80] text-xs font-black tracking-wide uppercase">
              <span>Workflow</span>
              <span>•</span>
              <span>End-to-End Customer Contact Journey</span>
            </div>
            
            <h2 className="text-3xl sm:text-4xl font-black text-[#041E2B] tracking-tight">
              How Your Loan Journey Moves from <span className="text-[#6EA928]">Enquiry to Bank Disbursement</span>
            </h2>
          </div>

          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#0A5C80] bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200 shrink-0 self-start md:self-end">
            <span>↕️ Scroll Steps (01 – 06)</span>
          </div>
        </div>

        {/* 2-Column Layout: Left Vertically Scrolling Cards + Right Related Comic Storyboard */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          
          {/* Left Side: Vertically Scrolling Workflow Cards */}
          <div className="lg:col-span-6 relative">
            <div className="max-h-[460px] sm:max-h-[500px] overflow-y-auto pr-2 space-y-3.5">
              {workflowSteps.map((ws) => {
                const isActive = activeStep === ws.step;
                return (
                  <div
                    key={ws.step}
                    onMouseEnter={() => setActiveStep(ws.step)}
                    onClick={() => setActiveStep(ws.step)}
                    className={`relative rounded-2xl p-4 sm:p-5 transition-all duration-200 cursor-pointer border ${
                      isActive
                        ? 'bg-[#E8F5D4]/35 border-[#6EA928] shadow-md shadow-[#6EA928]/10'
                        : 'bg-slate-50 border-slate-200/90 hover:border-[#6EA928]/60 hover:bg-white shadow-xs'
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <div className={`w-11 h-11 rounded-xl bg-gradient-to-tr ${ws.accent} flex items-center justify-center text-xl shadow-sm text-white shrink-0`}>
                        {ws.icon}
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <h3 className="text-base font-bold text-slate-900 leading-tight">
                              {ws.title}
                            </h3>
                            <div className="text-[11px] font-bold text-[#6EA928] uppercase tracking-wide">
                              {ws.subtitle}
                            </div>
                          </div>
                          <span className={`text-[11px] font-black px-2.5 py-0.5 rounded-full border shrink-0 ${
                            isActive
                              ? 'bg-[#6EA928] text-white border-[#6EA928]'
                              : 'bg-white text-slate-600 border-slate-200'
                          }`}>
                            Step 0{ws.step}
                          </span>
                        </div>

                        <p className="text-slate-600 text-xs sm:text-[13px] leading-relaxed pt-1">
                          {ws.description}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Side: Related Comic Illustration Panel */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="bg-slate-50 border border-slate-200/90 rounded-3xl p-4 sm:p-5 shadow-md flex-1 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200 text-[#0A5C80] text-[11px] font-black uppercase tracking-wider shadow-2xs">
                  <span>🎨</span>
                  <span>Visual Comic Journey</span>
                </span>
                <span className="text-[11px] font-bold text-[#466E18] bg-[#E8F5D4] px-2.5 py-1 rounded-full border border-[#6EA928]/30">
                  Step 0{currentStepObj.step}: {currentStepObj.title}
                </span>
              </div>

              <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-inner flex-1 flex items-center justify-center">
                <img
                  src={workflowComicImg}
                  alt="End-to-End Customer Loan Journey Comic Illustration"
                  className="w-full h-full max-h-[370px] object-cover"
                />
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-[#041E2B]">
                    {currentStepObj.icon} Step 0{currentStepObj.step} — {currentStepObj.subtitle}
                  </div>
                  <div className="text-[11px] text-slate-500 line-clamp-1">
                    {currentStepObj.description}
                  </div>
                </div>
                {onSelectProductClick && (
                  <button
                    type="button"
                    onClick={onSelectProductClick}
                    className="px-4 py-2 rounded-xl bg-[#6EA928] hover:bg-[#5A8B1F] text-white text-xs font-bold shadow-sm transition-all cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    Explore Loans ➔
                  </button>
                )}
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
