import { useState, useEffect } from 'react';
import logoImg from '../assets/Logo.jpeg';

export default function BrandPreloader() {
  const [fading, setFading] = useState(false);
  const [mounted, setMounted] = useState(true);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFading(true), 1450);
    const unmountTimer = setTimeout(() => setMounted(false), 1950);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(unmountTimer);
    };
  }, []);

  if (!mounted) return null;

  return (
    <div
      onClick={() => {
        setFading(true);
        setTimeout(() => setMounted(false), 350);
      }}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-br from-[#031620] via-[#041E2B] to-[#0A5C80] px-6 select-none transition-all duration-500 ease-out ${
        fading ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Ambient Radial Spotlight */}
      <div className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-[#6EA928]/20 blur-3xl animate-pulse pointer-events-none" />
      <div className="absolute w-56 h-56 sm:w-72 sm:h-72 rounded-full bg-cyan-400/15 blur-2xl pointer-events-none" />

      {/* Center Brand Emblem Showcase */}
      <div className="relative z-10 flex flex-col items-center text-center space-y-5 max-w-md">
        <div className="relative flex items-center justify-center animate-logo-reveal">
          {/* Expanding Ripple Rings */}
          <span className="absolute -inset-5 rounded-full bg-[#6EA928]/25 animate-ping pointer-events-none" />
          <span className="absolute -inset-3 rounded-full bg-gradient-to-tr from-[#6EA928]/45 via-cyan-400/30 to-[#0A5C80]/40 blur-xl pointer-events-none" />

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
          <p className="text-xs sm:text-sm font-semibold text-[#B8EB75] pt-1">
            “Your Growth Is Our Success”
          </p>
        </div>

        {/* Smooth Progress Bar */}
        <div className="w-48 sm:w-56 h-1 rounded-full bg-white/15 overflow-hidden">
          <div className="h-full rounded-full bg-gradient-to-r from-[#0A5C80] via-[#84CC16] to-[#B8F25C] animate-splash-progress" />
        </div>
      </div>
    </div>
  );
}
