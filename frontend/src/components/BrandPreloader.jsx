import { useState, useEffect } from 'react';
import logoImg from '../assets/Logo.jpeg';

export default function BrandPreloader() {
  const [fading, setFading] = useState(false);
  const [mounted, setMounted] = useState(true);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    const settleTimer = setTimeout(() => setSettled(true), 1950);
    const fadeTimer = setTimeout(() => setFading(true), 2650);
    const unmountTimer = setTimeout(() => setMounted(false), 3150);

    return () => {
      clearTimeout(settleTimer);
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
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white px-6 select-none overflow-hidden transition-all duration-500 ease-out cursor-pointer ${
        fading ? 'opacity-0 scale-[1.02] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      <style>{`
        @keyframes vgsArcDraw {
          0% { stroke-dashoffset: 760; opacity: 0.2; }
          100% { stroke-dashoffset: 0; opacity: 1; }
        }
        @keyframes vgsHandFlow {
          0% { opacity: 0; transform: translate(-28px, 18px) scale(0.92); }
          100% { opacity: 1; transform: translate(0, 0) scale(1); }
        }
        @keyframes vgsBookUnfoldLeft {
          0% { opacity: 0; transform: rotate(18deg) scaleX(0.2); }
          100% { opacity: 1; transform: rotate(0deg) scaleX(1); }
        }
        @keyframes vgsBookUnfoldRight {
          0% { opacity: 0; transform: rotate(-20deg) scaleX(0.2); }
          100% { opacity: 1; transform: rotate(0deg) scaleX(1); }
        }
        @keyframes vgsPageFan {
          0% { opacity: 0; transform: rotate(-24deg) scale(0.75); }
          100% { opacity: 1; transform: rotate(0deg) scale(1); }
        }
        @keyframes vgsBarGrow {
          0% { opacity: 0; transform: scaleY(0); }
          100% { opacity: 1; transform: scaleY(1); }
        }
        @keyframes vgsFigureWalk {
          0% { opacity: 0; transform: translate(-10px, 12px) scale(0.8); }
          60% { opacity: 1; transform: translate(2px, -2px) scale(1.04); }
          100% { opacity: 1; transform: translate(0, 0) scale(1); }
        }
        @keyframes vgsWordmarkFade {
          0% { opacity: 0; transform: translateY(10px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .vgs-arc-anim {
          stroke-dasharray: 760;
          stroke-dashoffset: 760;
          animation: vgsArcDraw 0.9s cubic-bezier(0.22, 1, 0.36, 1) 0.1s forwards;
        }
        .vgs-hand-anim {
          opacity: 0;
          animation: vgsHandFlow 0.75s cubic-bezier(0.22, 1, 0.36, 1) 0.05s forwards;
        }
        .vgs-book-left {
          opacity: 0;
          transform-origin: 150px 210px;
          animation: vgsBookUnfoldLeft 0.65s cubic-bezier(0.22, 1, 0.36, 1) 0.45s forwards;
        }
        .vgs-book-right {
          opacity: 0;
          transform-origin: 155px 210px;
          animation: vgsBookUnfoldRight 0.65s cubic-bezier(0.22, 1, 0.36, 1) 0.55s forwards;
        }
        .vgs-page-fan-1 {
          opacity: 0;
          transform-origin: 156px 210px;
          animation: vgsPageFan 0.65s cubic-bezier(0.22, 1, 0.36, 1) 0.7s forwards;
        }
        .vgs-page-fan-2 {
          opacity: 0;
          transform-origin: 156px 210px;
          animation: vgsPageFan 0.65s cubic-bezier(0.22, 1, 0.36, 1) 0.85s forwards;
        }
        .vgs-bar-1 {
          opacity: 0;
          transform-origin: 79px 175px;
          animation: vgsBarGrow 0.45s cubic-bezier(0.22, 1, 0.36, 1) 0.95s forwards;
        }
        .vgs-bar-2 {
          opacity: 0;
          transform-origin: 103px 180px;
          animation: vgsBarGrow 0.45s cubic-bezier(0.22, 1, 0.36, 1) 1.1s forwards;
        }
        .vgs-bar-3 {
          opacity: 0;
          transform-origin: 130px 188px;
          animation: vgsBarGrow 0.5s cubic-bezier(0.22, 1, 0.36, 1) 1.25s forwards;
        }
        .vgs-fig-1 {
          opacity: 0;
          animation: vgsFigureWalk 0.55s cubic-bezier(0.22, 1, 0.36, 1) 1.38s forwards;
        }
        .vgs-fig-2 {
          opacity: 0;
          animation: vgsFigureWalk 0.55s cubic-bezier(0.22, 1, 0.36, 1) 1.54s forwards;
        }
        .vgs-wordmark {
          opacity: 0;
          animation: vgsWordmarkFade 0.6s ease-out 1.65s forwards;
        }
      `}</style>

      {/* Centered Logo Stage on Clean White Background */}
      <div className="relative flex flex-col items-center justify-center">
        <div className="relative w-56 h-56 sm:w-64 sm:h-64 flex items-center justify-center">
          {/* Sequential Animated Vector Recreation of the Exact VGS Logo */}
          <svg
            viewBox="0 0 300 300"
            className={`w-full h-full transition-opacity duration-500 ${settled ? 'opacity-0' : 'opacity-100'}`}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* 1. Outer Circular Blue Arc */}
            <path
              d="M 55 215 A 118 118 0 1 1 246 214"
              stroke="#145C80"
              strokeWidth="12"
              strokeLinecap="round"
              className="vgs-arc-anim"
            />

            {/* 2. Flowing Blue Hand at Bottom */}
            <g className="vgs-hand-anim">
              <path
                d="M 24 252 C 58 228, 92 204, 128 214 C 148 220, 152 225, 134 231 C 118 235, 108 234, 114 241 C 122 249, 154 246, 174 232 C 194 218, 224 205, 240 211 C 228 234, 198 268, 154 274 C 112 280, 74 242, 24 252 Z"
                fill="#145C80"
              />
              {/* 3 Palm Accent Cutouts */}
              <path d="M 164 257 Q 174 246 184 243 Q 176 254 168 259 Z" fill="#FFFFFF" />
              <path d="M 183 255 Q 194 241 206 238 Q 197 251 188 257 Z" fill="#FFFFFF" />
              <path d="M 203 249 Q 214 235 224 232 Q 216 245 207 251 Z" fill="#FFFFFF" />
            </g>

            {/* 3. Unfolding Book Pages (Left Green Base + Right Blue Base) */}
            <g className="vgs-book-left">
              <path d="M 52 192 L 66 172 C 98 178, 128 190, 148 208 C 116 196, 86 192, 52 192 Z" fill="#78B337" />
            </g>
            <g className="vgs-book-right">
              <path d="M 156 208 C 184 192, 214 188, 246 188 L 254 204 C 220 202, 188 204, 156 208 Z" fill="#145C80" />
            </g>

            {/* 4. Fanning Right Book Pages & Dollar Note */}
            <g className="vgs-page-fan-1">
              <path
                d="M 155 204 C 184 182, 214 170, 242 162 L 224 128 C 200 144, 178 168, 155 204 Z"
                stroke="#78B337"
                strokeWidth="7"
                strokeLinejoin="round"
                fill="#FFFFFF"
              />
              <path
                d="M 156 202 C 188 168, 214 148, 248 134 L 226 98"
                stroke="#145C80"
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </g>

            <g className="vgs-page-fan-2">
              <path
                d="M 154 202 C 166 154, 184 114, 210 82 L 238 118 C 210 146, 184 172, 154 202 Z"
                fill="#FFFFFF"
                stroke="#78B337"
                strokeWidth="8"
                strokeLinejoin="round"
              />
              <text
                x="196"
                y="148"
                textAnchor="middle"
                fill="#145C80"
                fontSize="44"
                fontWeight="900"
                fontFamily="Arial, sans-serif"
                transform="rotate(-32 196 140)"
              >
                $
              </text>
            </g>

            {/* 5. Growing Ascending Bars */}
            <path d="M 70 171 L 88 176 L 88 128 L 70 135 Z" fill="#145C80" className="vgs-bar-1" />
            <path d="M 94 178 L 112 184 L 112 104 L 94 111 Z" fill="#145C80" className="vgs-bar-2" />
            <path d="M 118 187 L 139 197 L 139 68 L 118 79 Z" fill="#78B337" className="vgs-bar-3" />

            {/* 6. Two Green Climbing / Walking Figures */}
            <g className="vgs-fig-1" fill="#78B337">
              <circle cx="80" cy="103" r="4.5" />
              <path d="M 79 109 L 76 122 L 71 132 L 75 133 L 80 123 L 85 129 L 89 127 L 82 119 L 84 113 L 92 107 L 90 104 L 83 109 Z" />
            </g>
            <g className="vgs-fig-2" fill="#78B337">
              <circle cx="101" cy="83" r="4.5" />
              <path d="M 103 89 L 107 98 L 114 103 L 112 106 L 104 101 L 101 108 L 97 107 L 100 97 L 94 99 L 91 96 L 99 92 Z" />
            </g>
          </svg>

          {/* Exact Original Logo Centered on Clean White Background (cross-fades in at finale) */}
          <img
            src={logoImg}
            alt="VGS Financial Services Logo"
            className={`absolute inset-0 w-full h-full object-contain transition-opacity duration-500 ${
              settled ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </div>

        {/* Clean Minimal Brand Subtitle */}
        <div className="vgs-wordmark text-center mt-3 space-y-0.5">
          <div className="text-sm sm:text-base font-black tracking-[0.18em] text-[#145C80] uppercase">
            VGS <span className="text-[#78B337]">Financial Services</span>
          </div>
          <div className="text-[10px] font-bold tracking-[0.25em] text-slate-400 uppercase">
            Your Growth Is Our Success
          </div>
        </div>
      </div>
    </div>
  );
}
