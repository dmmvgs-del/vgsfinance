import { useState, useEffect } from 'react';
import Navbar from './Navbar';
import PopularCategoriesSection from './PopularCategoriesSection';
import Footer from './Footer';
import logoImg from '../assets/Logo.jpeg';

export default function ServicesPage({
  categories = [],
  products = [],
  onSwitchView,
  onSwitchToHome,
  onSwitchToAdmin,
  onSelectProduct,
  onViewDetails,
  onApplyClick,
  onLeadSubmitted,
  initialSearchFilter = null,
  initialCategoryId = 'all'
}) {
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState(initialCategoryId || 'all');
  const [searchFilterData, setSearchFilterData] = useState(initialSearchFilter);

  useEffect(() => {
    if (initialCategoryId) {
      setSelectedCategoryFilter(initialCategoryId);
    }
  }, [initialCategoryId]);

  useEffect(() => {
    if (initialSearchFilter) {
      setSearchFilterData(initialSearchFilter);
      if (initialSearchFilter.selectedCat && initialSearchFilter.selectedCat !== 'ALL') {
        setSelectedCategoryFilter(initialSearchFilter.selectedCat);
      }
      setTimeout(() => {
        const el = document.getElementById('products');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    }
  }, [initialSearchFilter]);

  const handleCategorySelect = (catId) => {
    setSelectedCategoryFilter(catId);
    const el = document.getElementById('products');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSwitchView = (view) => {
    if (view === 'services') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (onSwitchView) {
      onSwitchView(view);
      return;
    }
    if (view === 'website' && onSwitchToHome) onSwitchToHome();
    else if (view === 'admin' && onSwitchToAdmin) onSwitchToAdmin();
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans selection:bg-[#6EA928] selection:text-white">
      {/* 1. TOP NAVBAR */}
      <Navbar
        currentView="services"
        setCurrentView={handleSwitchView}
        onApplyClick={onApplyClick}
        onViewDetails={onViewDetails}
      />

      {/* 2. SECTION A: EXPLORE ALL 18 CATEGORIES */}
      <PopularCategoriesSection
        categories={categories}
        products={products}
        onSelectCategory={handleCategorySelect}
        onViewDetails={onViewDetails}
      />

      {/* 3. SERVICES PAGE PREMIUM MODULAR FOOTER */}
      <Footer onSwitchView={onSwitchToAdmin} />
    </div>
  );
}

