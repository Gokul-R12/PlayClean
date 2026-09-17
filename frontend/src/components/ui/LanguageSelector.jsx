import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../store/AppContext';
import { Globe, ChevronDown } from 'lucide-react';

const LANGUAGES = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'ta', label: 'தமிழ்', short: 'TA' },
  { code: 'hi', label: 'हिन्दी', short: 'HI' },
  { code: 'ml', label: 'മലയാളം', short: 'ML' },
];

export function LanguageSelector({ variant = 'light', className = '' }) {
  const { language, changeLanguage } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const currentLang = LANGUAGES.find(l => l.code === language) || LANGUAGES[0];

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isDark = variant === 'dark';

  return (
    <div className={`relative inline-block text-left ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(prev => !prev)}
        aria-label="Select Language"
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-pill text-xs font-bold font-outfit uppercase tracking-wider transition-all border ${
          isDark
            ? 'bg-[#29170F]/80 text-pc-cream border-[#6B4636]/60 hover:border-pc-orange hover:text-white'
            : 'bg-white text-pc-brown border-pc-cream hover:border-pc-orange hover:text-pc-orange-dark shadow-sm'
        }`}
      >
        <Globe className="w-3.5 h-3.5 text-pc-orange" />
        <span>{currentLang.short}</span>
        <ChevronDown className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-1.5 w-36 rounded-xl bg-white border border-pc-cream shadow-soft py-1 z-50 animate-in fade-in zoom-in-95 duration-100">
          {LANGUAGES.map((lang) => {
            const isSelected = lang.code === language;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => {
                  changeLanguage(lang.code);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-3 py-2 text-xs font-outfit flex items-center justify-between transition-colors ${
                  isSelected
                    ? 'bg-pc-cream/60 text-pc-orange-dark font-extrabold'
                    : 'text-pc-brown hover:bg-pc-off-white hover:text-pc-orange'
                }`}
              >
                <span>{lang.label}</span>
                <span className="text-[10px] text-pc-brown-soft opacity-70 font-mono">{lang.short}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default LanguageSelector;
