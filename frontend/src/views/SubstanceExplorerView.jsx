import React, { useState, useEffect } from 'react';
import { Search, ShieldAlert, Info, Check, ExternalLink, Filter, RefreshCw } from 'lucide-react';
import { useApp } from '../store/AppContext';
import apiService from '../services/api';

export const SubstanceExplorerView = () => {
  const { t } = useApp();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubstance, setSelectedSubstance] = useState(null);
  const [substances, setSubstances] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const categories = ['All', 'Stimulants', 'Anabolic Agents', 'Beta-2 Agonists', 'Diuretics & Masking Agents', 'Glucocorticoids', 'Beta-blockers'];

  const fallbackSubstances = [
    {
      id: 'sub-1',
      name: 'Pseudoephedrine',
      category: 'Stimulants',
      wada_code: 'S6',
      description: 'Decongestant found in cold medicines. Prohibited in competition when concentration in urine exceeds 150 µg/mL.',
      in_comp: true,
      out_comp: false,
      brands: 'Sudafed, Actifed, Coldact',
      medical_uses: 'Nasal decongestant, sinus relief',
      health_risks: 'Hypertension, tachycardia, anxiety, sudden cardiac arrest',
      last_verified: '2026-01-01'
    },
    {
      id: 'sub-2',
      name: 'Clenbuterol',
      category: 'Anabolic Agents',
      wada_code: 'S1.2',
      description: 'Non-specified anabolic agent. Prohibited at ALL times (in and out of competition). Zero tolerance.',
      in_comp: true,
      out_comp: true,
      brands: 'Dilaterol, Spiropent, Ventipulmin',
      medical_uses: 'Bronchodilator in veterinary medicine',
      health_risks: 'Tremors, severe cardiac arrhythmia, cardiac hypertrophy',
      last_verified: '2026-01-01'
    },
    {
      id: 'sub-3',
      name: 'Furosemide',
      category: 'Diuretics & Masking Agents',
      wada_code: 'S5',
      description: 'Potent loop diuretic used for rapid weight cutting or masking prohibited substances.',
      in_comp: true,
      out_comp: true,
      brands: 'Lasix, Frusemide',
      medical_uses: 'Edema, severe hypertension',
      health_risks: 'Dehydration, electrolyte imbalance, acute kidney failure',
      last_verified: '2026-01-01'
    },
    {
      id: 'sub-4',
      name: 'Salbutamol',
      category: 'Beta-2 Agonists',
      wada_code: 'S3',
      description: 'Inhaled asthma medication. Permitted by inhalation under strict dose limits (max 1600 mcg per 24h).',
      in_comp: true,
      out_comp: true,
      brands: 'Ventolin, Asthalin, Aerolin',
      medical_uses: 'Asthma bronchospasm relief',
      health_risks: 'Tachycardia, muscle tremor, hypokalemia',
      last_verified: '2026-01-01'
    },
    {
      id: 'sub-5',
      name: 'Prednisolone',
      category: 'Glucocorticoids',
      wada_code: 'S9',
      description: 'Systemic corticosteroid. Prohibited IN-COMPETITION when administered by oral or injectable routes.',
      in_comp: true,
      out_comp: false,
      brands: 'Omnacortil, Deltacortril',
      medical_uses: 'Inflammatory conditions, severe allergy',
      health_risks: 'Adrenal suppression, osteoporosis, immunosuppression',
      last_verified: '2026-01-01'
    },
    {
      id: 'sub-6',
      name: 'Propranolol',
      category: 'Beta-blockers',
      wada_code: 'P1',
      description: 'Prohibited IN-COMPETITION in precision sports like Archery, Shooting, Golf, and Skiing.',
      in_comp: true,
      out_comp: false,
      brands: 'Inderal, Ciplar',
      medical_uses: 'Hypertension, arrhythmia, angina',
      health_risks: 'Bradycardia, bronchospasm, severe hypotension',
      last_verified: '2026-01-01'
    }
  ];

  const [fetchError, setFetchError] = useState('');
  const [isOfflineMode, setIsOfflineMode] = useState(!navigator.onLine);

  const loadSubstances = () => {
    setIsLoading(true);
    setFetchError('');
    setIsOfflineMode(!navigator.onLine);

    if (!navigator.onLine) {
      setSubstances(fallbackSubstances);
      setIsLoading(false);
      return;
    }

    const categoryParam = selectedCategory !== 'All' ? selectedCategory : undefined;
    const searchParam = searchQuery.trim() ? searchQuery.trim() : undefined;

    apiService.substances.getAll({ category: categoryParam, search: searchParam })
      .then(res => {
        if (res && res.success && Array.isArray(res.substances)) {
          const normalized = res.substances.map(s => ({
            id: s.id,
            name: s.name,
            category: s.category,
            wada_code: s.wada_code || 'WADA-2026',
            description: s.description,
            in_comp: s.is_prohibited_in_competition ?? s.in_comp ?? true,
            out_comp: s.is_prohibited_out_of_competition ?? s.out_comp ?? false,
            brands: s.common_brand_names || s.brands || 'None registered',
            medical_uses: s.medical_uses || 'N/A',
            health_risks: s.health_risks || 'Adverse cardiovascular and physiological risks',
            last_verified: s.last_verified || '2026-01-01'
          }));
          setSubstances(normalized);
        } else {
          setFetchError(res?.message || 'Failed to retrieve substances from backend.');
        }
      })
      .catch(err => {
        console.warn('Could not fetch substances from server:', err.message);
        setFetchError(err.message || 'Failed to connect to backend substances service.');
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  useEffect(() => {
    loadSubstances();
  }, [selectedCategory, searchQuery]);

  const displayedSubstances = substances;

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-24 md:pb-8">
      
      {/* Header & Search Bar Card */}
      <div className="bg-white border-2 border-[#EADBC8] p-6 rounded-3xl space-y-4 shadow-sm">
        <div>
          <h2 className="text-2xl font-black text-[#29170F] font-outfit tracking-tight">
            {t('substances.title', 'Prohibited Substance Explorer')}
          </h2>
          <p className="text-sm font-semibold text-[#6B4636]">
            {t('substances.subtitle', 'Search WADA / NADA verified substance database & risk classifications')}
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="w-5 h-5 text-[#8D6B5A] absolute left-4 top-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('substances.searchPlaceholder', 'Search by substance name, brand (e.g. Sudafed, Lasix), or WADA code (S1, S5)...')}
            className="w-full bg-[#FAF7F2] border-2 border-[#EADBC8] focus:border-[#D66F1F] rounded-2xl pl-12 pr-10 py-3 text-sm font-semibold text-[#29170F] placeholder-[#8D6B5A] focus:outline-none transition-all shadow-inner"
          />
          {isLoading && (
            <RefreshCw className="w-4 h-4 text-[#D66F1F] animate-spin absolute right-4 top-4" />
          )}
        </div>

        {/* Category Filter Pills */}
        <div className="flex space-x-2 overflow-x-auto pt-1 pb-1 scrollbar-none">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-black tracking-wide whitespace-nowrap transition-all border-2 cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#D66F1F] text-white border-[#B85814] shadow-sm scale-[1.02]'
                  : 'bg-[#FAF7F2] text-[#6B4636] border-[#EADBC8] hover:border-[#D66F1F]/40 hover:bg-[#F4E7D2]'
              }`}
            >
              {cat === 'All' ? t('substances.filterAll', 'All') : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Error Alert */}
      {fetchError && (
        <div className="bg-rose-50 border-2 border-rose-200 rounded-2xl p-4 flex items-center justify-between text-xs text-rose-800 font-bold">
          <span>{fetchError}</span>
          <button
            onClick={loadSubstances}
            className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-black cursor-pointer transition-colors shadow-sm"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading Spinner */}
      {isLoading && (
        <div className="py-12 text-center space-y-2">
          <RefreshCw className="w-6 h-6 text-[#D66F1F] animate-spin mx-auto" />
          <p className="text-xs font-bold text-[#6B4636]">Querying WADA / NADA prohibited substances database...</p>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !fetchError && displayedSubstances.length === 0 && (
        <div className="bg-white border-2 border-[#EADBC8] rounded-3xl p-8 text-center space-y-2">
          <p className="text-base font-black text-[#29170F]">No prohibited substances found</p>
          <p className="text-xs font-semibold text-[#6B4636]">
            {searchQuery ? `No active entries match "${searchQuery}".` : 'No substances match the selected filters.'}
          </p>
        </div>
      )}

      {/* Substance Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {displayedSubstances.map(sub => (
          <div
            key={sub.id}
            onClick={() => setSelectedSubstance(sub)}
            className="bg-white border-2 border-[#EADBC8] hover:border-[#D66F1F] p-5 rounded-3xl cursor-pointer transition-all space-y-3 group shadow-sm hover:shadow-md hover:-translate-y-0.5"
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-[#D66F1F] bg-[#FAF0E6] px-2.5 py-0.5 rounded-full border border-[#D66F1F]/20">
                  {sub.wada_code} • {sub.category}
                </span>
                <h4 className="text-xl font-black text-[#29170F] font-outfit mt-1.5 group-hover:text-[#D66F1F] transition-colors">
                  {sub.name}
                </h4>
              </div>
            </div>

            <p className="text-xs font-medium text-[#6B4636] line-clamp-2 leading-relaxed">
              {sub.description}
            </p>

            <div className="flex items-center space-x-2 text-[11px] font-black pt-1">
              <span className={`px-2.5 py-1 rounded-lg border text-[10px] uppercase tracking-wider ${
                sub.in_comp 
                  ? 'bg-rose-50 text-rose-700 border-rose-200' 
                  : 'bg-stone-100 text-stone-600 border-stone-200'
              }`}>
                {t('substances.inComp', 'In-Comp')}: {sub.in_comp ? t('substances.prohibited', 'PROHIBITED') : 'PERMITTED'}
              </span>
              <span className={`px-2.5 py-1 rounded-lg border text-[10px] uppercase tracking-wider ${
                sub.out_comp 
                  ? 'bg-rose-50 text-rose-700 border-rose-200' 
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
              }`}>
                {t('substances.outComp', 'Out-Comp')}: {sub.out_comp ? t('substances.prohibited', 'PROHIBITED') : t('substances.allowed', 'ALLOWED')}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Detailed Substance Modal */}
      {selectedSubstance && (
        <div className="fixed inset-0 z-50 bg-[#29170F]/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FAF7F2] border-2 border-[#EADBC8] rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative animate-fade-in max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b-2 border-[#EADBC8] pb-4">
              <div>
                <span className="text-xs uppercase font-black tracking-wider text-[#D66F1F]">
                  WADA Code {selectedSubstance.wada_code}
                </span>
                <h3 className="text-2xl font-black text-[#29170F] font-outfit">{selectedSubstance.name}</h3>
              </div>
              <button
                onClick={() => setSelectedSubstance(null)}
                className="w-8 h-8 rounded-full bg-white border border-[#EADBC8] text-[#6B4636] hover:text-[#29170F] font-bold flex items-center justify-center text-sm cursor-pointer shadow-sm hover:scale-105 transition-transform"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="bg-white p-3.5 rounded-2xl border border-[#EADBC8]">
                <span className="font-bold text-[#8D6B5A] block uppercase tracking-wider text-[10px] mb-0.5">Category</span>
                <span className="text-[#29170F] font-extrabold text-sm">{selectedSubstance.category}</span>
              </div>

              <div className="bg-white p-3.5 rounded-2xl border border-[#EADBC8]">
                <span className="font-bold text-[#8D6B5A] block uppercase tracking-wider text-[10px] mb-0.5">Common Brand Names</span>
                <span className="text-[#D66F1F] font-bold">{selectedSubstance.brands}</span>
              </div>

              <div className="bg-white p-3.5 rounded-2xl border border-[#EADBC8]">
                <span className="font-bold text-[#8D6B5A] block uppercase tracking-wider text-[10px] mb-0.5">Medical Uses</span>
                <p className="text-[#6B4636] font-medium leading-relaxed">{selectedSubstance.medical_uses}</p>
              </div>

              <div className="bg-white p-3.5 rounded-2xl border border-[#EADBC8]">
                <span className="font-bold text-[#8D6B5A] block uppercase tracking-wider text-[10px] mb-0.5">Health Risks</span>
                <p className="text-rose-700 font-bold leading-relaxed">{selectedSubstance.health_risks}</p>
              </div>

              {/* Mandatory WADA Strict Liability Notice */}
              <div className="bg-[#FFF8EE] border-2 border-[#F0D5B0] p-4 rounded-2xl text-[11px] text-[#6B4636] leading-relaxed flex items-start space-x-3">
                <ShieldAlert className="w-5 h-5 text-[#D66F1F] shrink-0 mt-0.5" />
                <div>
                  <span className="font-black text-[#B85814] uppercase block mb-1 text-xs">Strict Liability & Verification Required</span>
                  Under WADA/NADA anti-doping regulations, athletes are strictly liable for any prohibited substance detected in their biological samples. Always verify medications with a sports physician or team doctor.
                </div>
              </div>
            </div>

            <button
              onClick={() => setSelectedSubstance(null)}
              className="w-full bg-[#D66F1F] hover:bg-[#B85814] text-white font-black py-3.5 rounded-2xl text-xs uppercase tracking-wider cursor-pointer shadow-md hover:shadow transition-all"
            >
              CLOSE DETAILS
            </button>

          </div>
        </div>
      )}

    </div>
  );
};
export default SubstanceExplorerView;
