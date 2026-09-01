import React, { useState } from 'react';
import { Search, ShieldAlert, Info, Check, ExternalLink, Filter } from 'lucide-react';

export const SubstanceExplorerView = () => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubstance, setSelectedSubstance] = useState(null);

  const categories = ['All', 'Stimulants', 'Anabolic Agents', 'Beta-2 Agonists', 'Diuretics & Masking Agents', 'Glucocorticoids', 'Beta-blockers'];

  const substances = [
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

  const filteredSubstances = substances.filter(sub => {
    const matchesCategory = selectedCategory === 'All' || sub.category === selectedCategory;
    const q = searchQuery.toLowerCase();
    const matchesSearch = !q || sub.name.toLowerCase().includes(q) || sub.brands.toLowerCase().includes(q) || sub.wada_code.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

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
        </div>

        {/* Category Filter Pills */}
        <div className="flex space-x-2 overflow-x-auto pt-1 pb-1">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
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

      {/* Substance Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredSubstances.map(sub => (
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
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <span className="text-xs uppercase font-extrabold text-emerald-400">
                  WADA Code {selectedSubstance.wada_code}
                </span>
                <h3 className="text-2xl font-bold text-white font-outfit">{selectedSubstance.name}</h3>
              </div>
              <button
                onClick={() => setSelectedSubstance(null)}
                className="text-slate-400 hover:text-white font-bold p-1"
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
            </div>

            <button
              onClick={() => setSelectedSubstance(null)}
              className="w-full bg-emerald-500 text-slate-950 font-extrabold py-3 rounded-2xl text-xs uppercase tracking-wider"
            >
              CLOSE DETAILS
            </button>

          </div>
        </div>
      )}

    </div>
  );
};
