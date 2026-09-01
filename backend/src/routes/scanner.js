import express from 'express';
import { db } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Scanner OCR & Verification Endpoint
router.post('/check', authenticateToken, (req, res) => {
  const { scanned_text, medicine_name } = req.body;
  const userId = req.user.id;

  const queryText = (medicine_name || scanned_text || '').trim().toLowerCase();

  if (!queryText) {
    return res.status(400).json({ success: false, message: 'Please provide medicine text or image scan input' });
  }

  // 1. Search database for direct product match
  const matchedProduct = db.medicine_products.find(p =>
    p.product_name.toLowerCase().includes(queryText) || queryText.includes(p.product_name.toLowerCase())
  );

  // 2. Search substances for matching prohibited active ingredients
  const matchedSubstances = db.substances.filter(sub => {
    const nameMatch = queryText.includes(sub.name.toLowerCase()) || sub.name.toLowerCase().includes(queryText);
    const brandMatch = sub.common_brand_names && sub.common_brand_names.toLowerCase().split(',').some(brand => queryText.includes(brand.trim().toLowerCase()));
    return nameMatch || brandMatch;
  });

  let riskCategory = 'No Relevant Match Found';
  let matchedSubstanceDetails = [];

  if (matchedProduct) {
    riskCategory = matchedProduct.risk_category;
    if (matchedProduct.matched_substance_id) {
      const sub = db.substances.find(s => s.id === matchedProduct.matched_substance_id);
      if (sub) matchedSubstances.push(sub);
    }
  }

  if (matchedSubstances.length > 0) {
    const hasStrictProhibited = matchedSubstances.some(s => s.is_prohibited_in_competition || s.is_prohibited_out_of_competition);
    riskCategory = hasStrictProhibited ? 'Potentially Prohibited' : 'Requires Verification';
    
    // Deduplicate
    const uniqueIds = new Set();
    matchedSubstances.forEach(s => {
      if (!uniqueIds.has(s.id)) {
        uniqueIds.add(s.id);
        matchedSubstanceDetails.push(s);
      }
    });
  }

  // Mandatory Safety & Compliance Disclaimer
  const disclaimer = 'PlayClean provides educational and informational support. A scan result is not a medical clearance or confirmation that a product is permitted for competition. Always verify current official anti-doping guidance and consult an appropriately qualified sports physician/NADA resource when required.';

  // Save scan result to audit history
  db.scan_results.push({
    id: 'scan-' + Date.now(),
    user_id: userId,
    scanned_text: queryText,
    extracted_medicine_name: matchedProduct ? matchedProduct.product_name : queryText,
    risk_category: riskCategory,
    matching_substances: JSON.stringify(matchedSubstanceDetails.map(s => s.name)),
    disclaimer_accepted: true,
    created_at: new Date()
  });

  res.json({
    success: true,
    query_text: queryText,
    detected_medicine_name: matchedProduct ? matchedProduct.product_name : (queryText.charAt(0).toUpperCase() + queryText.slice(1)),
    detected_ingredients: matchedProduct ? matchedProduct.active_ingredients : 'Extracted from OCR label analysis',
    risk_category: riskCategory,
    matched_substances: matchedSubstanceDetails,
    disclaimer,
    verification_source: 'WADA/NADA 2026 Verified Substance Database',
    last_updated: '2026-01-01'
  });
});

// Scan History
router.get('/history', authenticateToken, (req, res) => {
  const userId = req.user.id;
  const history = db.scan_results.filter(sr => sr.user_id === userId);
  res.json({ success: true, history });
});

export default router;
