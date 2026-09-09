import React, { useState, useEffect } from 'react';
import { Search, ShieldAlert, Info, Check, ExternalLink, Filter, RefreshCw } from 'lucide-react';
import apiService from '../services/api';

export const SubstanceExplorerView = () => {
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
      
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-white font-outfit">Prohibited Substance Explorer</h2>
          <p className="text-xs text-slate-400">Search WADA / NADA verified substance database & risk classifications</p>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="w-5 h-5 text-slate-500 absolute left-4 top-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by substance name, brand (e.g. Sudafed, Lasix), or WADA code (S1, S5)..."
            className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-12 pr-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500"
          />
          {isLoading && (
            <RefreshCw className="w-4 h-4 text-emerald-400 animate-spin absolute right-4 top-4" />
          )}
        </div>

        {/* Category Filter Pills */}
        <div className="flex space-x-2 overflow-x-auto pt-1 pb-1">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-extrabold shadow'
                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Error Alert */}
      {fetchError && (
        <div className="bg-rose-950/80 border border-rose-800 rounded-2xl p-4 flex items-center justify-between text-xs text-rose-300">
          <span>{fetchError}</span>
          <button
            onClick={loadSubstances}
            className="px-3 py-1 bg-rose-900 hover:bg-rose-800 text-white rounded-xl font-bold cursor-pointer transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading Spinner */}
      {isLoading && (
        <div className="py-12 text-center space-y-2">
          <RefreshCw className="w-6 h-6 text-emerald-400 animate-spin mx-auto" />
          <p className="text-xs text-slate-400">Querying WADA / NADA prohibited substances database...</p>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !fetchError && displayedSubstances.length === 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center space-y-2">
          <p className="text-sm font-bold text-white">No prohibited substances found</p>
          <p className="text-xs text-slate-400">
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
            className="bg-slate-900 border border-slate-800 hover:border-emerald-500/50 p-5 rounded-3xl cursor-pointer transition-all space-y-3 group shadow-lg"
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-400 bg-emerald-950/80 px-2.5 py-0.5 rounded-full border border-emerald-800/60">
                  {sub.wada_code} • {sub.category}
                </span>
                <h4 className="text-xl font-bold text-white font-outfit mt-1.5 group-hover:text-emerald-400 transition-colors">
                  {sub.name}
                </h4>
              </div>
            </div>

            <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
              {sub.description}
            </p>

            <div className="flex items-center space-x-2 text-[11px] font-bold">
              <span className={`px-2 py-0.5 rounded-md ${sub.in_comp ? 'bg-rose-950 text-rose-400 border border-rose-800' : 'bg-slate-800 text-slate-400'}`}>
                In-Comp: {sub.in_comp ? 'PROHIBITED' : 'PERMITTED'}
              </span>
              <span className={`px-2 py-0.5 rounded-md ${sub.out_comp ? 'bg-rose-950 text-rose-400 border border-rose-800' : 'bg-emerald-950 text-emerald-400 border border-emerald-800'}`}>
                Out-Comp: {sub.out_comp ? 'PROHIBITED' : 'ALLOWED'}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Detailed Substance Modal */}
      {selectedSubstance && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative animate-fade-in">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <span className="text-xs uppercase font-extrabold text-emerald-400">
                  WADA Code {selectedSubstance.wada_code}
                </span>
                <h3 className="text-2xl font-bold text-white font-outfit">{selectedSubstance.name}</h3>
              </div>
              <button
                onClick={() => setSelectedSubstance(null)}
                className="text-slate-400 hover:text-white font-bold p-1 text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="font-bold text-slate-400 block uppercase tracking-wider mb-0.5">Category</span>
                <span className="text-white font-semibold">{selectedSubstance.category}</span>
              </div>

              <div>
                <span className="font-bold text-slate-400 block uppercase tracking-wider mb-0.5">Common Brand Names</span>
                <span className="text-emerald-400 font-semibold">{selectedSubstance.brands}</span>
              </div>

              <div>
                <span className="font-bold text-slate-400 block uppercase tracking-wider mb-0.5">Medical Uses</span>
                <p className="text-slate-300">{selectedSubstance.medical_uses}</p>
              </div>

              <div>
                <span className="font-bold text-slate-400 block uppercase tracking-wider mb-0.5">Health Risks</span>
                <p className="text-rose-300 leading-relaxed">{selectedSubstance.health_risks}</p>
              </div>

              {/* Mandatory WADA Strict Liability Notice */}
              <div className="bg-amber-950/40 border border-amber-800/60 p-3.5 rounded-2xl text-[11px] text-amber-200 leading-relaxed flex items-start space-x-2.5">
                <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-amber-300 uppercase block mb-0.5">Strict Liability & Verification Required</span>
                  Under WADA/NADA anti-doping regulations, athletes are strictly liable for any prohibited substance detected in their biological samples. Always verify medications with a sports physician or team doctor.
                </div>
              </div>
            </div>

            <button
              onClick={() => setSelectedSubstance(null)}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold py-3 rounded-2xl text-xs uppercase tracking-wider cursor-pointer"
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
