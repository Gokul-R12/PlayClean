import React from 'react';
import { ArrowRight, Shield } from 'lucide-react';

export const LandingPageView = ({ onGetStarted }) => {
  return (
    <div className="min-h-screen bg-[#090A09] text-white flex flex-col justify-between p-6 sm:p-12 relative overflow-hidden font-sans selection:bg-[#B8F34A] selection:text-black">
      
      {/* Top Navbar */}
      <header className="flex items-center justify-between z-20 max-w-7xl w-full mx-auto">
        <div className="flex items-center space-x-2 cursor-pointer" onClick={onGetStarted}>
          <span className="text-[11px] font-extrabold tracking-widest text-[#B8F34A] uppercase block">PLAYCLEAN</span>
        </div>

        <button
          onClick={onGetStarted}
          className="bg-transparent hover:bg-slate-900 border border-slate-800 text-xs font-extrabold text-slate-200 px-5 py-2.5 rounded-xl tracking-wider uppercase transition-all"
        >
          PLAY NOW
        </button>
      </header>

      {/* Main Hero Container */}
      <div className="max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center my-auto py-12 z-20">
        
        {/* Left Side: Typography & CTA */}
        <div className="space-y-8">
          
          {/* Logo brand indicator */}
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-[#B8F34A] text-black flex items-center justify-center font-black">
              <Shield className="w-5 h-5 fill-black stroke-none" />
            </div>
            <span className="font-extrabold text-lg tracking-tight font-outfit text-[#B8F34A]">PLAYCLEAN</span>
          </div>

          {/* Huge Main Headline */}
          <div className="font-black text-6xl sm:text-7xl lg:text-8xl tracking-tight leading-[0.95] font-outfit uppercase space-y-1">
            <div className="text-white">PLAY</div>
            <div className="text-white">SMART.</div>
            <div className="text-[#B8F34A]">PLAY</div>
            <div className="text-[#B8F34A]">CLEAN.</div>
          </div>

          {/* Subtitle */}
          <p className="text-slate-400 text-lg font-medium tracking-wide">
            Your sport. Your journey. Your integrity.
          </p>

          {/* Lime Green Action Button */}
          <div className="pt-2">
            <button
              onClick={onGetStarted}
              className="bg-[#B8F34A] hover:bg-[#a5e038] text-black font-extrabold text-base px-8 py-4 rounded-2xl flex items-center space-x-3 transition-all transform hover:scale-105 shadow-[0_0_30px_rgba(184,243,74,0.3)] cursor-pointer"
            >
              <span className="tracking-wider uppercase">PLAY NOW</span>
              <ArrowRight className="w-5 h-5 stroke-[3]" />
            </button>
          </div>

        </div>

        {/* Right Side: Futuristic 3D Polygon Polyhedron Geometric Mesh */}
        <div className="relative flex justify-center items-center">
          
          {/* Ambient Glow */}
          <div className="absolute w-96 h-96 bg-[#B8F34A]/10 rounded-full blur-3xl pointer-events-none" />

          {/* Animated 3D Polyhedron Wireframe SVG */}
          <div className="relative w-80 h-80 sm:w-96 sm:h-96 flex items-center justify-center group cursor-pointer" onClick={onGetStarted}>
            
            {/* Outer Wireframe Mesh */}
            <svg viewBox="0 0 200 200" className="w-full h-full animate-spin-slow transition-transform group-hover:scale-105">
              {/* Dark Carbon Facets */}
              <polygon points="100,20 160,60 160,140 100,180 40,140 40,60" fill="#0F120E" stroke="#B8F34A" strokeWidth="0.8" opacity="0.9" />
              <polygon points="100,20 160,60 100,100" fill="#141913" stroke="#B8F34A" strokeWidth="0.6" opacity="0.8" />
              <polygon points="160,60 160,140 100,100" fill="#0A0D09" stroke="#B8F34A" strokeWidth="0.6" opacity="0.8" />
              <polygon points="160,140 100,180 100,100" fill="#182017" stroke="#B8F34A" strokeWidth="0.6" opacity="0.8" />
              <polygon points="100,180 40,140 100,100" fill="#0E120D" stroke="#B8F34A" strokeWidth="0.6" opacity="0.8" />
              <polygon points="40,140 40,60 100,100" fill="#121811" stroke="#B8F34A" strokeWidth="0.6" opacity="0.8" />
              <polygon points="40,60 100,20 100,100" fill="#171F16" stroke="#B8F34A" strokeWidth="0.6" opacity="0.8" />

              {/* Outer Diagonal Connecting Wireframes */}
              <line x1="100" y1="20" x2="175" y2="95" stroke="#4ade80" strokeWidth="0.5" opacity="0.5" />
              <line x1="160" y1="60" x2="115" y2="170" stroke="#B8F34A" strokeWidth="0.5" opacity="0.5" />
              <line x1="160" y1="140" x2="25" y2="105" stroke="#4ade80" strokeWidth="0.5" opacity="0.5" />
              <line x1="100" y1="180" x2="25" y2="95" stroke="#B8F34A" strokeWidth="0.5" opacity="0.5" />
              <line x1="40" y1="140" x2="85" y2="30" stroke="#4ade80" strokeWidth="0.5" opacity="0.5" />
              <line x1="40" y1="60" x2="175" y2="105" stroke="#B8F34A" strokeWidth="0.5" opacity="0.5" />

              {/* Inner Glowing Core Points */}
              <circle cx="100" cy="100" r="3" fill="#B8F34A" className="animate-pulse" />
              <circle cx="100" cy="20" r="2" fill="#B8F34A" />
              <circle cx="160" cy="60" r="2" fill="#B8F34A" />
              <circle cx="160" cy="140" r="2" fill="#B8F34A" />
              <circle cx="100" cy="180" r="2" fill="#B8F34A" />
              <circle cx="40" cy="140" r="2" fill="#B8F34A" />
              <circle cx="40" cy="60" r="2" fill="#B8F34A" />
            </svg>

          </div>

        </div>

      </div>

      {/* Footer */}
      <footer className="max-w-7xl w-full mx-auto flex items-center justify-between text-xs text-slate-500 z-20 border-t border-slate-900 pt-4">
        <span>© 2026 PlayClean AI. All rights reserved.</span>
        <span className="text-slate-400 font-semibold">WADA & NADA Anti-Doping Awareness</span>
      </footer>

    </div>
  );
};
