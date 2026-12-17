import { useState, useEffect } from 'react';
import logoImg from '../assets/Logo.jpeg';

export default function BrandPreloader() {
  const [fading, setFading] = useState(false);
  const [mounted, setMounted] = useState(true);
  const [partnerTick, setPartnerTick] = useState(0);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFading(true), 1650);
    const unmountTimer = setTimeout(() => setMounted(false), 2150);

    let start = null;
    let rafId;
    const animateCount = (ts) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / 1150, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setPartnerTick(Math.round(120 * eased));
      if (p < 1) rafId = requestAnimationFrame(animateCount);
    };
    rafId = requestAnimationFrame(animateCount);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(unmountTimer);
      cancelAnimationFrame(rafId);
    };
  }, []);

  if (!mounted) return null;

  return (
    <div
      onClick={() => {
        setFading(true);
        setTimeout(() => setMounted(false), 350);
      }}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-br from-[#031620] via-[#041E2B] to-[#0A5C80] px-6 select-none overflow-hidden transition-all duration-500 ease-out ${
        fading ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Subtle Fintech Grid Backdrop */}
      <div
        className="absolute inset-0 opacity-[0.07] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, #94CF45 1px, transparent 1px), linear-gradient(to bottom, #94CF45 1px, transparent 1px)',
          backgroundSize: '42px 42px'
        }}
      />

      {/* Animated Rising Wealth-Growth SVG Curve in Background */}
      <svg
        viewBox="0 0 600 220"
        className="absolute bottom-8 sm:bottom-12 w-full max-w-2xl opacity-25 pointer-events-none"
        fill="none"
      >
        <path
          d="M20 190 L130 155 L220 168 L330 105 L430 120 L570 30"
          stroke="#94CF45"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-growth-line"
        />
        <circle cx="570" cy="30" r="6" fill="#B8F25C" />
      </svg>

      {/* Ambient Radial Spotlight */}
      <div className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-[#6EA928]/20 blur-3xl animate-pulse pointer-events-none" />

      {/* Center Finance Emblem Showcase */}
      <div className="relative z-10 flex flex-col items-center text-center space-y-5 max-w-md">
        <div className="relative flex items-center justify-center animate-logo-reveal">
          {/* Rotating Fintech Vault Dial Ring */}
          <svg
            viewBox="0 0 160 160"
            className="absolute -inset-6 w-[calc(100%+48px)] h-[calc(100%+48px)] animate-spin-slow pointer-events-none"
          >
            <circle
              cx="80"
              cy="80"
              r="74"
              fill="none"
              stroke="#84CC16"
              strokeWidth="2"
              strokeDasharray="10 8"
              strokeOpacity="0.65"
            />
            <circle
              cx="80"
              cy="80"
              r="65"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="1.5"
              strokeDasharray="4 10"
              strokeOpacity="0.55"
            />
          </svg>

          {/* Floating Rupee Coin Accent (Top-Right) */}
          <span className="absolute -top-3 -right-3 z-20 w-8 h-8 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-300 text-amber-950 font-black text-sm flex items-center justify-center shadow-lg shadow-amber-500/40 animate-bounce">
            ₹
          </span>

          {/* Borderless Floating Logo */}
          <img
            src={logoImg}
            alt="VGS Financial Services Logo"
            className="relative w-24 h-24 sm:w-28 sm:h-28 object-contain rounded-full bg-white p-2.5 shadow-[0_0_45px_rgba(110,169,40,0.55)]"
          />
        </div>

        {/* Company Highlight Typography */}
        <div className="space-y-1.5 animate-text-rise">
          <h1 className="text-xl sm:text-3xl font-black tracking-tight text-white drop-shadow-md">
            VGS{' '}
            <span className="bg-gradient-to-r from-[#B8F25C] via-[#84CC16] to-[#6EA928] bg-clip-text text-transparent">
              FINANCIAL SERVICES
            </span>
          </h1>
          <div className="text-[10px] sm:text-xs font-extrabold tracking-[0.22em] uppercase text-sky-200/90">
            PRIVATE LIMITED • FINANCIAL ADVISORY HUB
          </div>
          <p className="text-xs sm:text-sm font-semibold text-[#B8EB75] pt-0.5">
            “Your Growth Is Our Success”
          </p>
        </div>

        {/* Animated Rising Growth Bars + Live Finance Counter */}
        <div className="flex items-center gap-3 px-4 py-2 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 shadow-lg">
          <div className="flex items-end gap-1 h-5">
            <span className="w-1.5 h-2 rounded-sm bg-sky-300 animate-bar-rise" style={{ animationDelay: '0.05s' }} />
            <span className="w-1.5 h-3 rounded-sm bg-sky-400 animate-bar-rise" style={{ animationDelay: '0.15s' }} />
            <span className="w-1.5 h-4 rounded-sm bg-[#84CC16] animate-bar-rise" style={{ animationDelay: '0.25s' }} />
            <span className="w-1.5 h-5 rounded-sm bg-[#B8F25C] animate-bar-rise" style={{ animationDelay: '0.35s' }} />
          </div>
          <div className="text-left">
            <div className="text-xs font-black text-white tabular-nums">
              {partnerTick}+ Banking & NBFC Channels
            </div>
            <div className="text-[10px] text-sky-200/85 font-semibold">
              ₹150+ Cr Disbursed • Pan-India Lending
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
