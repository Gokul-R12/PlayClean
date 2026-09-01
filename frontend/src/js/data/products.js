export const mockProducts = [
  {
    id: 'prod-01',
    name: 'Pure Gold Whey Isolate 100%',
    category: 'Protein Powder',
    substance: 'Whey Protein Hydrolysate, BCAAs',
    status: 'SAFE',
    badge: 'Informed Sport Certified',
    riskLevel: 'Low Risk',
    explanation: 'Batch tested by Informed Sport (LGC Laboratories). No banned anabolic agents or stimulants detected on batch #GS-9921.',
    recommendation: 'Safe for use. Always double-check batch number against Informed-Sport.com.'
  },
  {
    id: 'prod-02',
    name: 'Nitro Extreme Pre-Workout Matrix',
    category: 'Pre-workout Powder',
    substance: 'Caffeine, Methylhexanamine (DMAA extract)',
    status: 'PROHIBITED',
    badge: 'HIGH RISK — BANNED STIMULANT',
    riskLevel: 'Extreme Risk',
    explanation: 'Contains DMAA (1,3-dimethylamylamine) listed under WADA Prohibited List S6 (Stimulants). Prohibited In-Competition.',
    recommendation: 'DO NOT CONSUME. Triggers instant Anti-Doping Rule Violation and up to 4-year ban.'
  },
  {
    id: 'prod-03',
    name: 'Herbal Cold & Sinus Relief Extra',
    category: 'Over-the-Counter Medication',
    substance: 'Pseudoephedrine HCl 60mg',
    status: 'CAUTION',
    badge: 'PROHIBITED IN-COMPETITION',
    riskLevel: 'Medium / Controlled Risk',
    explanation: 'Contains Pseudoephedrine. Prohibited In-Competition when urinary concentration exceeds 150 micrograms/mL.',
    recommendation: 'Discontinue usage at least 24 hours prior to competition start or consult team physician for non-prohibited alternative.'
  },
  {
    id: 'prod-04',
    name: 'HydraElectrolyte Precision Salts',
    category: 'Hydration Drink Mix',
    substance: 'Sodium Chloride, Potassium, Magnesium, Glucose',
    status: 'SAFE',
    badge: 'NSF Certified for Sport',
    riskLevel: 'Low Risk',
    explanation: 'Clean electrolyte formula certified for elite competition use.',
    recommendation: 'Approved for training and matchday hydration.'
  },
  {
    id: 'prod-05',
    name: 'Nighttime Joint & Muscle Restorer',
    category: 'Recovery Supplement',
    substance: 'Melatonin, Glucosamine, Mislabeled Peptide Extract',
    status: 'PROHIBITED',
    badge: 'UNRELEASED PEPTIDE HAZARD',
    riskLevel: 'High Risk',
    explanation: 'Third-party analysis revealed undeclared GHRP-2 growth hormone releasing peptides.',
    recommendation: 'DO NOT USE. Unlabelled peptides violate WADA S2 list.'
  }
];
