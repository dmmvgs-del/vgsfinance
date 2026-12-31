import { useState } from 'react';
import homePhoto from '../assets/gallery/home.jpg';
import businessPhoto from '../assets/gallery/business.jpg';
import digitalPhoto from '../assets/gallery/digital.jpg';
import villaPhoto from '../assets/gallery/villa.jpg';
import corporatePhoto from '../assets/gallery/corporate.jpg';
import personalPhoto from '../assets/gallery/personal.jpg';
import educationPhoto from '../assets/gallery/education.jpg';
import advisorPhoto from '../assets/gallery/advisor.jpg';
import carPhoto from '../assets/gallery/car.jpg';
import goldPhoto from '../assets/gallery/gold.jpg';
import propertyPhoto from '../assets/gallery/property.jpg';
import founder2Photo from '../assets/founder2.jpg';

const galleryItems = [
  {
    id: 'gal-1',
    category: 'Leadership & Advisory',
    title: 'VGS Financial Services Leadership',
    subtitle: 'Dedicated advisory & multi-bank lending desk in Visakhapatnam & Hyderabad',
    image: founder2Photo
  },
  {
    id: 'gal-2',
    category: 'Leadership & Advisory',
    title: 'Personalized Loan Discovery Consultation',
    subtitle: 'One-on-one credit & eligibility matching across 120+ Banking & NBFC channels',
    image: advisorPhoto
  },
  {
    id: 'gal-3',
    category: 'Loan Showcases',
    title: 'Dream Home & Housing Finance',
    subtitle: 'Tailored home purchase, plot construction & balance transfer solutions',
    image: homePhoto
  },
  {
    id: 'gal-4',
    category: 'Loan Showcases',
    title: 'MSME & Enterprise Business Growth',
    subtitle: 'Collateral-free working capital, CC/OD limits & machinery expansion',
    image: businessPhoto
  },
  {
    id: 'gal-5',
    category: 'Digital Banking',
    title: 'Paperless Digital KYC & Fast-Track Disbursal',
    subtitle: '2-hour digital approval & direct bank transfer workflow',
    image: digitalPhoto
  },
  {
    id: 'gal-6',
    category: 'Loan Showcases',
    title: 'Global & Domestic Education Loans',
    subtitle: '100% tuition & living expense funding for premier universities worldwide',
    image: educationPhoto
  },
  {
    id: 'gal-7',
    category: 'Loan Showcases',
    title: 'Instant Personal Finance',
    subtitle: 'Pan-India salaried personal loans from ₹1 Lakh to ₹1 Crore',
    image: personalPhoto
  },
  {
    id: 'gal-8',
    category: 'Loan Showcases',
    title: 'Car & Auto Finance',
    subtitle: 'Up to 95% on-road financing with pre-approved dealer tie-ups',
    image: carPhoto
  },
  {
    id: 'gal-9',
    category: 'Loan Showcases',
    title: 'Instant Gold Loan Vault Security',
    subtitle: '15-minute cash or NEFT against gold jewelry at lowest interest rates',
    image: goldPhoto
  },
  {
    id: 'gal-10',
    category: 'Loan Showcases',
    title: 'Loan Against Property (LAP)',
    subtitle: 'High-value capital unlocked against residential & commercial assets',
    image: propertyPhoto
  },
  {
    id: 'gal-11',
    category: 'Loan Showcases',
    title: 'Home Construction & Villa Loans',
    subtitle: 'Flexible 30-year tenures with subsidized rates',
    image: villaPhoto
  },
  {
    id: 'gal-12',
    category: 'Digital Banking',
    title: 'Corporate & Institutional Lending Desk',
    subtitle: 'School funding, commercial fleets & industrial equipment finance',
    image: corporatePhoto
  }
];

export default function GallerySection({ onApplyClick }) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxItem, setLightboxItem] = useState(null);

  const categories = ['All', 'Leadership & Advisory', 'Loan Showcases', 'Digital Banking'];
  const filtered = activeCategory === 'All'
    ? galleryItems
    : galleryItems.filter((item) => item.category === activeCategory);

  const safeIndex = activeIndex < filtered.length ? activeIndex : 0;
  const featured = filtered[safeIndex] || filtered[0];

  const handleCategoryChange = (cat) => {
    setActiveCategory(cat);
    setActiveIndex(0);
  };

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % filtered.length);
  };

  // Asymmetric editorial spans for frameless bento mosaic
  const getBentoSpan = (idx) => {
    if (idx === 0) return 'sm:col-span-2 lg:col-span-2 lg:row-span-2 min-h-[280px] sm:min-h-[380px]';
    if (idx === 3 || idx === 6) return 'sm:col-span-2 min-h-[220px]';
    return 'min-h-[220px]';
  };

  return (
    <section className="py-6 sm:py-8 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Editorial Header + Minimal Filter Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-slate-200/80">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E8F5D4] border border-[#6EA928]/35 text-[#0A5C80] text-[11px] font-black uppercase tracking-wider">
              <span>📸 VGS Visual Gallery</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-[#041E2B] tracking-tight">
              Corporate Gallery & <span className="text-[#0A5C80]">Loan</span> <span className="text-[#6EA928]">Showcases</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              Explore our advisory desk, leadership, digital banking journey, and tailored loan solutions across India.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 p-1 rounded-full bg-slate-100 border border-slate-200/80 self-start lg:self-auto">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryChange(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-[#041E2B] text-white shadow-sm'
                    : 'text-slate-600 hover:text-[#0A5C80]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* 1. Interactive Cinema Spotlight + Curated Filmstrip */}
        {featured && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            {/* Large Cinema Frame */}
            <div
              onClick={() => setLightboxItem(featured)}
              className="lg:col-span-8 relative rounded-3xl overflow-hidden bg-[#041E2B] h-[340px] sm:h-[430px] group cursor-pointer shadow-xl"
            >
              {/* Soft Ambient Blurred Backdrop */}
              <img
                src={featured.image}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover opacity-30 blur-xl scale-110 pointer-events-none"
              />
              {/* Crisp Uncropped Foreground Image */}
              <img
                src={featured.image}
                alt={featured.title}
                className="relative z-10 w-full h-full object-contain p-3 sm:p-5 transition-transform duration-500 group-hover:scale-[1.02]"
              />
              <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#041E2B] via-[#041E2B]/75 to-transparent z-20 pointer-events-none" />

              {/* Top Controls */}
              <div className="absolute top-4 left-4 right-4 z-30 flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white text-[10px] font-black uppercase tracking-wider">
                  {featured.category} • {safeIndex + 1} / {filtered.length}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); handlePrev(); }}
                    className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur-md border border-white/25 text-white text-xs font-black cursor-pointer transition-colors"
                    aria-label="Previous image"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); handleNext(); }}
                    className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur-md border border-white/25 text-white text-xs font-black cursor-pointer transition-colors"
                    aria-label="Next image"
                  >
                    ›
                  </button>
                </div>
              </div>

              {/* Bottom Glass Caption */}
              <div className="absolute bottom-4 left-4 right-4 z-30 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div className="space-y-0.5 max-w-xl">
                  <h2 className="text-lg sm:text-2xl font-black text-white tracking-tight">
                    {featured.title}
                  </h2>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    {featured.subtitle}
                  </p>
                </div>
                <span className="px-3.5 py-1.5 rounded-full bg-[#6EA928] text-white text-[11px] font-bold shrink-0 self-start sm:self-auto shadow-md">
                  🔍 Fullscreen View
                </span>
              </div>
            </div>

            {/* Right Curated Filmstrip Selector */}
            <div className="lg:col-span-4 bg-slate-50/90 border border-slate-200/80 rounded-3xl p-3 flex flex-col justify-between max-h-[430px]">
              <div className="px-2 py-1.5 flex items-center justify-between border-b border-slate-200/80 mb-2">
                <span className="text-[11px] font-black uppercase tracking-wider text-[#0A5C80]">
                  Curated Highlights
                </span>
                <span className="text-[10px] font-bold text-slate-500">
                  {filtered.length} Photos
                </span>
              </div>
              <div className="space-y-1.5 overflow-y-auto pr-1 flex-1">
                {filtered.map((item, idx) => {
                  const isActive = idx === safeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className={`w-full text-left p-2 rounded-2xl flex items-center gap-3 transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#041E2B] text-white shadow-md'
                          : 'hover:bg-white text-slate-700'
                      }`}
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-14 h-11 rounded-xl object-cover object-top shrink-0 bg-slate-200"
                      />
                      <div className="min-w-0 flex-1">
                        <div className={`text-[9px] font-black uppercase tracking-wider ${isActive ? 'text-[#94CF45]' : 'text-[#0A5C80]'}`}>
                          {item.category}
                        </div>
                        <div className="text-xs font-bold truncate">{item.title}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* 2. Frameless Editorial Bento Photo Wall (Zero Cards) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 auto-rows-fr">
          {filtered.map((item, idx) => (
            <div
              key={item.id}
              onClick={() => {
                setActiveIndex(idx);
                setLightboxItem(item);
              }}
              className={`group relative rounded-2xl overflow-hidden bg-slate-900 cursor-pointer shadow-sm hover:shadow-xl transition-all duration-300 ${getBentoSpan(idx)}`}
            >
              <img
                src={item.image}
                alt={item.title}
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#041E2B]/90 via-[#041E2B]/20 to-transparent opacity-85 group-hover:opacity-95 transition-opacity" />
              <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-white/90 backdrop-blur-sm text-[9px] font-black uppercase tracking-wider text-[#0A5C80]">
                {item.category}
              </span>
              <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
                <h3 className="text-xs sm:text-sm font-black leading-snug">{item.title}</h3>
                <p className="text-[10px] text-slate-200/90 line-clamp-1 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  {item.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          onClick={() => setLightboxItem(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl"
          >
            <div className="relative bg-[#041E2B]">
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
