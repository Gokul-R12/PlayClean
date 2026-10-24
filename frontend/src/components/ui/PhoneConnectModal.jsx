import React, { useState } from 'react';
import { Smartphone, Copy, Check, X, Wifi, QrCode, Download, ExternalLink, ShieldCheck } from 'lucide-react';

export function PhoneConnectModal({ isOpen, onClose }) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  // Determine current host IP: if on localhost or 127.0.0.1, provide the detected LAN IP
  const currentHostname = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
  const resolvedHost = (currentHostname === 'localhost' || currentHostname === '127.0.0.1') 
    ? '172.16.121.43' 
    : currentHostname;

  const phoneUrl = `http://${resolvedHost}:5173`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=10&data=${encodeURIComponent(phoneUrl)}`;

  const handleCopy = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(phoneUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    } catch (e) {
      console.warn('Clipboard write failed:', e);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-pc-brown/60 backdrop-blur-sm animate-fade-in">
      <div 
        className="relative w-full max-w-md bg-white border-2 border-pc-cream rounded-3xl p-6 sm:p-7 shadow-2xl space-y-5 text-pc-brown"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          type="button"
          aria-label="Close"
          className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-pc-cream/60 hover:bg-pc-cream text-pc-brown-soft hover:text-pc-brown flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-pc-orange flex items-center justify-center text-white text-xl shadow-xs shrink-0">
            📱
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black font-outfit uppercase tracking-widest px-2 py-0.5 rounded-pill bg-pc-cream text-pc-orange-dark border border-[#e3d1b8]">
                Mobile Access
              </span>
            </div>
            <h3 className="text-xl font-black font-outfit text-pc-brown tracking-tight m-0">
              Open PlayClean on Phone
            </h3>
          </div>
        </div>

        {/* QR Code Container */}
        <div className="flex flex-col items-center bg-pc-off-white border-2 border-pc-cream rounded-2xl p-5 space-y-3">
          <div className="w-48 h-48 bg-white p-2.5 rounded-2xl border-2 border-[#e3d1b8] shadow-sm flex items-center justify-center overflow-hidden">
            <img 
              src={qrCodeUrl} 
              alt="Scan QR code to open on phone" 
              className="w-full h-full object-contain"
              loading="lazy"
            />
          </div>
          <p className="text-xs font-bold font-outfit text-pc-brown-soft text-center m-0">
            Scan with your phone's camera to open instantly
          </p>
        </div>

        {/* Direct Link + Copy Bar */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-black font-outfit text-pc-brown-soft uppercase tracking-wider block">
            Direct Phone URL
          </span>
          <div className="flex items-center gap-2 bg-pc-cream/40 border-2 border-pc-cream rounded-xl p-2.5">
            <input 
              readOnly 
              value={phoneUrl}
              className="bg-transparent border-none outline-none font-mono text-xs font-bold text-pc-brown flex-1 select-all px-1"
            />
            <button
              onClick={handleCopy}
              type="button"
              className="bg-pc-orange hover:bg-pc-orange-dark text-white text-xs font-black font-outfit px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-xs transition-colors shrink-0 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Step-by-Step Instructions */}
        <div className="space-y-2.5 bg-white border border-pc-cream rounded-2xl p-4 text-xs">
          <div className="flex items-start gap-2.5">
            <div className="w-5 h-5 rounded-full bg-pc-cream text-pc-orange-dark font-black flex items-center justify-center text-[10px] shrink-0 mt-0.5">
              1
            </div>
            <p className="text-pc-brown-soft leading-snug m-0">
              <strong className="text-pc-brown font-bold">Same Wi-Fi:</strong> Ensure your phone is connected to the same Wi-Fi network as this computer.
            </p>
          </div>

          <div className="flex items-start gap-2.5">
            <div className="w-5 h-5 rounded-full bg-pc-cream text-pc-orange-dark font-black flex items-center justify-center text-[10px] shrink-0 mt-0.5">
              2
            </div>
            <p className="text-pc-brown-soft leading-snug m-0">
              <strong className="text-pc-brown font-bold">Medicine Scanner:</strong> You can use your phone camera directly to snap medicine labels and barcodes!
            </p>
          </div>

          <div className="flex items-start gap-2.5">
            <div className="w-5 h-5 rounded-full bg-pc-cream text-pc-orange-dark font-black flex items-center justify-center text-[10px] shrink-0 mt-0.5">
              3
            </div>
            <p className="text-pc-brown-soft leading-snug m-0">
              <strong className="text-pc-brown font-bold">Install as App:</strong> In Chrome or Safari, tap menu (⋮ or Share) → <em>"Add to Home Screen"</em> to use PlayClean like a native phone app.
            </p>
          </div>
        </div>

        {/* Dismiss Button */}
        <button
          onClick={onClose}
          type="button"
          className="w-full bg-pc-cream hover:bg-[#e3d1b8] text-pc-brown font-black font-outfit py-3 rounded-2xl text-xs uppercase tracking-wider transition-colors cursor-pointer"
        >
          Got It!
        </button>

      </div>
    </div>
  );
}

export function GlobalPhoneFloatingWidget() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Floating Action Button - Always visible on desktop screens */}
      <aside aria-label="Mobile Device Connection" className="fixed bottom-6 right-6 z-50 hidden sm:block">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="group bg-pc-orange hover:bg-pc-orange-dark text-white font-black font-outfit px-4 py-3 rounded-2xl shadow-xl hover:shadow-2xl border-2 border-white flex items-center gap-2.5 transition-all transform hover:scale-105 active:scale-95 cursor-pointer ring-4 ring-pc-orange/20"
        >
          <div className="w-7 h-7 rounded-xl bg-white/20 flex items-center justify-center text-base group-hover:rotate-12 transition-transform">
            📱
          </div>
          <span className="text-xs uppercase tracking-wider font-extrabold">Open on Phone</span>
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
        </button>
      </aside>

      <PhoneConnectModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}

