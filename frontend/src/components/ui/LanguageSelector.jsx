import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useApp } from '../../store/AppContext';
import { Globe, ChevronDown, Check } from 'lucide-react';

const LANGUAGES = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'ta', label: 'தமிழ்', short: 'TA' },
  { code: 'hi', label: 'हिन्दी', short: 'HI' },
  { code: 'ml', label: 'മലയാളം', short: 'ML' },
];

export function LanguageSelector({ variant = 'light', className = '' }) {
  const { language, changeLanguage } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const [horizontalAlign, setHorizontalAlign] = useState('right');
  const dropdownRef = useRef(null);

  const currentLang = LANGUAGES.find(l => l.code === language) || LANGUAGES[0];

  // Dynamically calculate viewport boundaries to prevent cut-off
  const calculatePosition = useCallback(() => {
    if (!dropdownRef.current) return;
    const rect = dropdownRef.current.getBoundingClientRect();
    const dropdownHeight = 180; // approximate menu height
    const dropdownWidth = 148;

    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;

    // Open upward if space below is insufficient and there is more room above
    const shouldOpenUpward = spaceBelow < dropdownHeight && spaceAbove > spaceBelow;
    setOpenUpward(shouldOpenUpward);

    // Horizontal alignment logic
    const isFullWidth = className.includes('w-full');
    if (isFullWidth) {
      setHorizontalAlign('full');
    } else if (rect.right - dropdownWidth < 10 && rect.left + dropdownWidth <= window.innerWidth - 10) {
      setHorizontalAlign('left');
    } else {
      setHorizontalAlign('right');
    }
  }, [className]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function handleResizeOrScroll() {
      if (isOpen) {
        calculatePosition();
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('resize', handleResizeOrScroll);
    window.addEventListener('scroll', handleResizeOrScroll, true);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('resize', handleResizeOrScroll);
      window.removeEventListener('scroll', handleResizeOrScroll, true);
    };
  }, [isOpen, calculatePosition]);

  const toggleDropdown = () => {
    if (!isOpen) {
      calculatePosition();
    }
    setIsOpen(prev => !prev);
  };

  const isDark = variant === 'dark';
  const isFullWidth = className.includes('w-full');

  return (
    <div className={`relative inline-block text-left ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={toggleDropdown}
        aria-expanded={isOpen}
        aria-label="Select Interface Language"
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-pill text-xs font-bold font-outfit uppercase tracking-wider transition-all border select-none cursor-pointer ${
          isFullWidth ? 'w-full justify-between' : ''
        } ${
          isDark
            ? 'bg-[#29170F]/80 text-pc-cream border-[#6B4636]/60 hover:border-pc-orange hover:text-white'
            : 'bg-white text-pc-brown border-pc-cream hover:border-pc-orange hover:text-pc-orange-dark shadow-xs'
        }`}
      >
        <div className="flex items-center gap-1.5">
          <Globe className="w-3.5 h-3.5 text-pc-orange shrink-0" />
          <span>{currentLang.short}</span>
          <span className="hidden sm:inline text-[10px] text-pc-brown-soft font-normal">({currentLang.label})</span>
        </div>
        <ChevronDown 
          className={`w-3 h-3 text-pc-brown-soft transition-transform duration-200 shrink-0 ${
            isOpen ? (openUpward ? 'rotate-0' : 'rotate-180') : (openUpward ? 'rotate-180' : 'rotate-0')
          }`} 
        />
      </button>

      {isOpen && (
        <div 
          role="menu"
          className={`absolute z-50 rounded-2xl bg-white border-2 border-pc-cream shadow-soft py-1.5 max-h-60 overflow-y-auto animate-in fade-in zoom-in-95 duration-150 ${
            openUpward ? 'bottom-full mb-2' : 'top-full mt-2'
          } ${
            horizontalAlign === 'full'
              ? 'w-full left-0 right-0'
              : horizontalAlign === 'left'
              ? 'left-0 w-44'
              : 'right-0 w-44'
          }`}
        >
          <div className="px-3 py-1 text-[10px] font-black font-outfit uppercase tracking-wider text-pc-brown-soft border-b border-pc-cream/60 mb-1">
            Choose Language
          </div>
          {LANGUAGES.map((lang) => {
            const isSelected = lang.code === language;
            return (
              <button
                key={lang.code}
                type="button"
                role="menuitem"
                onClick={() => {
                  changeLanguage(lang.code);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-3 py-2 text-xs font-outfit flex items-center justify-between transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-pc-cream/70 text-pc-orange-dark font-black'
                    : 'text-pc-brown hover:bg-pc-off-white hover:text-pc-orange'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{lang.label}</span>
                  <span className="text-[10px] text-pc-brown-soft font-mono opacity-75">[{lang.short}]</span>
                </div>
                {isSelected && (
                  <Check className="w-3.5 h-3.5 text-pc-orange shrink-0 stroke-[3]" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default LanguageSelector;
