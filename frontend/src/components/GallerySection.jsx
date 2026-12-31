import { useState } from 'react';
import heroHome from '../assets/hero-home-family.jpg';
import heroBusiness from '../assets/hero-business-growth.jpg';
import heroDigital from '../assets/hero-digital-bank.jpg';
import loanHome from '../assets/loan-home.jpg';
import loanBusiness from '../assets/loan-business.jpg';
import loanPersonal from '../assets/loan-personal.jpg';
import loanEducation from '../assets/loan-education.jpg';
import loanAdvisor from '../assets/loan-discovery-advisor.jpg';
import cardCar from '../assets/card-car-loan.jpg';
import cardGold from '../assets/card-gold-loan.jpg';
import cardProperty from '../assets/card-property-loan.jpg';
import founderImg from '../assets/founder.jpg';

const galleryItems = [
  {
    id: 'gal-1',
    category: 'Leadership & Advisory',
    title: 'VGS Financial Services Leadership',
    subtitle: 'Dedicated advisory & multi-bank lending desk in Visakhapatnam & Hyderabad',
    image: founderImg
  },
  {
    id: 'gal-2',
    category: 'Leadership & Advisory',
    title: 'Personalized Loan Discovery Consultation',
    subtitle: 'One-on-one credit & eligibility matching across 120+ Banking & NBFC channels',
    image: loanAdvisor
  },
  {
    id: 'gal-3',
    category: 'Loan Showcases',
    title: 'Dream Home & Housing Finance',
    subtitle: 'Tailored home purchase, plot construction & balance transfer solutions',
    image: heroHome
  },
  {
    id: 'gal-4',
    category: 'Loan Showcases',
    title: 'MSME & Enterprise Business Growth',
    subtitle: 'Collateral-free working capital, CC/OD limits & machinery expansion',
    image: heroBusiness
  },
  {
    id: 'gal-5',
    category: 'Digital Banking',
    title: 'Paperless Digital KYC & Fast-Track Disbursal',
    subtitle: '2-hour digital approval & direct bank transfer workflow',
    image: heroDigital
  },
  {
    id: 'gal-6',
    category: 'Loan Showcases',
    title: 'Global & Domestic Education Loans',
    subtitle: '100% tuition & living expense funding for premier universities worldwide',
    image: loanEducation
  },
  {
    id: 'gal-7',
    category: 'Loan Showcases',
    title: 'Instant Personal Finance',
    subtitle: 'Pan-India salaried personal loans from ₹1 Lakh to ₹1 Crore',
    image: loanPersonal
  },
  {
    id: 'gal-8',
    category: 'Loan Showcases',
    title: 'Car & Auto Finance',
    subtitle: 'Up to 95% on-road financing with pre-approved dealer tie-ups',
    image: cardCar
  },
  {
    id: 'gal-9',
    category: 'Loan Showcases',
    title: 'Instant Gold Loan Vault Security',
    subtitle: '15-minute cash or NEFT against gold jewelry at lowest interest rates',
    image: cardGold
  },
  {
    id: 'gal-10',
    category: 'Loan Showcases',
    title: 'Loan Against Property (LAP)',
    subtitle: 'High-value capital unlocked against residential & commercial assets',
    image: cardProperty
  },
  {
    id: 'gal-11',
    category: 'Loan Showcases',
    title: 'Home Construction & Villa Loans',
    subtitle: 'Flexible 30-year tenures with subsidized rates',
    image: loanHome
  },
  {
    id: 'gal-12',
    category: 'Digital Banking',
    title: 'Corporate & Institutional Lending Desk',
    subtitle: 'School funding, commercial fleets & industrial equipment finance',
    image: loanBusiness
  }
];

export default function GallerySection({ onApplyClick }) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [lightboxItem, setLightboxItem] = useState(null);

  const categories = ['All', 'Leadership & Advisory', 'Loan Showcases', 'Digital Banking'];
  const filtered = activeCategory === 'All'
    ? galleryItems
    : galleryItems.filter((item) => item.category === activeCategory);

  return (
    <section className="py-6 sm:py-8 bg-slate-50/70 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E8F5D4] border border-[#6EA928]/35 text-[#0A5C80] text-xs font-black uppercase tracking-wider">
              <span>📸 VGS Visual Gallery</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-[#041E2B] tracking-tight">
              Corporate Gallery & <span className="text-[#0A5C80]">Loan</span> <span className="text-[#6EA928]">Showcases</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              Explore our advisory desk, leadership, digital banking journey, and tailored loan solutions across India.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-[#6EA928] text-white border-[#6EA928] shadow-md shadow-[#6EA928]/25'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-[#0A5C80]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Photo Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <div
              key={item.id}
              onClick={() => setLightboxItem(item)}
              className="group bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col"
            >
              <div className="relative h-64 sm:h-72 overflow-hidden bg-slate-50 flex items-center justify-center p-2">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 rounded-xl"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm text-[10px] font-black text-[#0A5C80] shadow-sm">
                  {item.category}
                </span>
                <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-[#041E2B]/80 text-white text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                  🔍 Click to View
                </span>
              </div>
              <div className="p-5 space-y-1.5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-black text-[#041E2B] group-hover:text-[#0A5C80] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{item.subtitle}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          onClick={() => setLightboxItem(null)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl"
          >
            <div className="relative bg-slate-900">
              <img
                src={lightboxItem.image}
                alt={lightboxItem.title}
                className="w-full max-h-[65vh] object-contain mx-auto"
              />
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-900 font-black text-sm cursor-pointer shadow-lg"
              >
                ✕
              </button>
            </div>
            <div className="p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-[#6EA928]">
                  {lightboxItem.category}
                </span>
                <h3 className="text-lg font-black text-[#041E2B]">{lightboxItem.title}</h3>
                <p className="text-xs text-slate-600 mt-0.5">{lightboxItem.subtitle}</p>
              </div>
              {onApplyClick && (
                <button
                  type="button"
                  onClick={() => {
                    setLightboxItem(null);
                    onApplyClick();
                  }}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#0A5C80] to-[#6EA928] text-white text-xs font-bold shrink-0 cursor-pointer shadow-md"
                >
                  Apply Now ➔
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
