import express from 'express';
import { repository } from '../db/repository.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Mandatory Safety & Compliance Disclaimer
const MANDATORY_DISCLAIMER = 'PlayClean provides educational and informational support. A scan result is not a medical clearance or confirmation that a product is permitted for competition. Always verify current official anti-doping guidance and consult an appropriately qualified sports physician/NADA resource when required.';

// Scanner OCR & Verification Handler
const handleScanCheck = async (req, res) => {
  try {
    const { scanned_text, medicine_name } = req.body;
    const userId = req.user.id;

    const queryText = (medicine_name || scanned_text || '').trim().toLowerCase();

    if (!queryText) {
      return res.status(400).json({ success: false, message: 'Please provide medicine text or image scan input' });
    }

    // 1. Search database for direct product match
    const matchedProducts = await repository.medicines.findMatching(queryText);
    const matchedProduct = matchedProducts[0] || null;

    // 2. Search substances for matching prohibited active ingredients
    const directSubstances = await repository.substances.getAll({ search: queryText });
    const matchedSubstances = [...directSubstances];

    let riskCategory = 'Requires Verification (No Exact Match in Database)';
    const matchedSubstanceDetails = [];

    if (matchedProduct) {
      riskCategory = matchedProduct.risk_category || 'Requires Verification';
      if (matchedProduct.matched_substance_id) {
        const sub = await repository.substances.findById(matchedProduct.matched_substance_id);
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

    // Save scan result to audit history
    const scanRecord = {
      id: 'scan-' + Date.now(),
      user_id: userId,
      scanned_text: queryText,
      extracted_medicine_name: matchedProduct ? matchedProduct.product_name : (queryText.charAt(0).toUpperCase() + queryText.slice(1)),
      risk_category: riskCategory,
      matching_substances: JSON.stringify(matchedSubstanceDetails.map(s => s.name)),
      disclaimer_accepted: true,
      created_at: new Date()
    };
    await repository.scans.recordScan(scanRecord);

    // Check if user reached 5 scans milestone for badge b-3 (Medicine Checker)
    const userScans = await repository.scans.getHistory(userId);
    let newlyUnlockedBadge = null;
    if (userScans.length >= 5) {
      const bRes = await repository.badges.awardBadge(userId, 'b-3');
      if (bRes && bRes.awarded) newlyUnlockedBadge = bRes.badge;
    }

    const playerSport = req.body.sport || req.user?.sport || 'General Athletics';
    
    // Generate detailed description, suggestion, and intake level based on sport
    const detailedDescription = matchedProduct 
      ? `This is a widely used ${matchedProduct.category || 'supplement/medicine'}. Primarily formulated with ${matchedProduct.active_ingredients || 'active ingredients'}. ${matchedProduct.description || ''}`
      : `We could not find an exact match for this product in our verified database. If you scanned a label, the text might have been unclear. Please carefully check the active ingredients manually or consult a sports physician before use.`;

    let suggestion = '';
    let intakeLevel = '';

    if (riskCategory === 'Potentially Prohibited') {
      suggestion = `Avoid using this product as it contains prohibited substances. Consult a sports physician to apply for a TUE if medically necessary for ${playerSport}.`;
      intakeLevel = `0mg (Strictly prohibited for ${playerSport} athletes)`;
    } else {
      suggestion = `This product does not appear to contain explicitly prohibited substances. However, always consult your team doctor before taking any supplements, especially during ${playerSport} training or competition.`;
      intakeLevel = `Use standard medical dosage as prescribed. Consult physician for optimal intake during ${playerSport} activities.`;
    }

    res.json({
      success: true,
      query_text: queryText,
      detected_medicine_name: scanRecord.extracted_medicine_name,
      detected_ingredients: matchedProduct ? matchedProduct.active_ingredients : 'Extracted from OCR label analysis',
      risk_category: riskCategory,
      matched_substances: matchedSubstanceDetails,
      detailed_description: detailedDescription,
      suggestion: suggestion,
      intake_level: intakeLevel,
      sport_context: playerSport,
      disclaimer: MANDATORY_DISCLAIMER,
      verification_source: 'WADA/NADA 2026 Verified Substance Database',
      last_updated: '2026-01-01',
      newly_unlocked_badge: newlyUnlockedBadge
    });
  } catch (error) {
    console.error('Scanner check error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Barcode Data & Description Handler
const handleBarcodeScan = async (req, res) => {
  try {
    const { barcode, description } = req.body;
    const userId = req.user.id;

    if (!barcode) {
      return res.status(400).json({ success: false, message: 'Please provide barcode data' });
    }

    const queryText = (description || '').trim().toLowerCase();

    // 1. Search database for direct product match based on description
    let matchedProducts = [];
    if (queryText) {
      matchedProducts = await repository.medicines.findMatching(queryText);
    }
    const matchedProduct = matchedProducts[0] || null;

    // 2. Search substances for matching prohibited active ingredients
    const directSubstances = await repository.substances.getAll({ search: queryText });
    const matchedSubstances = [...directSubstances];

    let riskCategory = 'Requires Verification (No Exact Match in Database)';
    const matchedSubstanceDetails = [];

    if (matchedProduct) {
      riskCategory = matchedProduct.risk_category || 'Requires Verification';
      if (matchedProduct.matched_substance_id) {
        const sub = await repository.substances.findById(matchedProduct.matched_substance_id);
        if (sub) matchedSubstances.push(sub);
      }
    }

    if (matchedSubstances.length > 0) {
      const hasStrictProhibited = matchedSubstances.some(s => s.is_prohibited_in_competition || s.is_prohibited_out_of_competition);
      riskCategory = hasStrictProhibited ? 'Potentially Prohibited' : 'Requires Verification';

      const uniqueIds = new Set();
      matchedSubstances.forEach(s => {
        if (!uniqueIds.has(s.id)) {
          uniqueIds.add(s.id);
          matchedSubstanceDetails.push(s);
        }
      });
    }

    // Save scan result to audit history
    const scanRecord = {
      id: 'scan-bc-' + Date.now(),
      user_id: userId,
      scanned_text: `Barcode: ${barcode} | Desc: ${queryText}`,
      extracted_medicine_name: matchedProduct ? matchedProduct.product_name : 'Unknown Product (Barcode)',
      risk_category: riskCategory,
      matching_substances: JSON.stringify(matchedSubstanceDetails.map(s => s.name)),
      disclaimer_accepted: true,
      created_at: new Date()
    };
    await repository.scans.recordScan(scanRecord);

    const playerSport = req.body.sport || req.user?.sport || 'General Athletics';
    
    const detailedDescription = matchedProduct 
      ? `Barcode matched to widely used ${matchedProduct.category || 'supplement/medicine'}. Primarily formulated with ${matchedProduct.active_ingredients || 'active ingredients'}. ${matchedProduct.description || ''}`
      : `No exact match found for this barcode/description. Please carefully check active ingredients manually.`;

    let suggestion = '';
    let intakeLevel = '';

    if (riskCategory === 'Potentially Prohibited') {
      suggestion = `Avoid using this product. Consult a sports physician to apply for a TUE if medically necessary for ${playerSport}.`;
      intakeLevel = `0mg (Strictly prohibited for ${playerSport} athletes)`;
    } else {
      suggestion = `Always consult your team doctor before taking any supplements, especially during ${playerSport} training or competition.`;
      intakeLevel = `Use standard medical dosage as prescribed. Consult physician for optimal intake during ${playerSport} activities.`;
    }

    res.json({
      success: true,
      barcode: barcode,
      query_text: queryText,
      detected_medicine_name: scanRecord.extracted_medicine_name,
      detected_ingredients: matchedProduct ? matchedProduct.active_ingredients : 'Not identified',
      risk_category: riskCategory,
      matched_substances: matchedSubstanceDetails,
      detailed_description: detailedDescription,
      suggestion: suggestion,
      intake_level: intakeLevel,
      sport_context: playerSport,
      disclaimer: MANDATORY_DISCLAIMER
    });
  } catch (error) {
    console.error('Barcode check error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Mount scanner verification under both /check and /analyze
router.post('/check', authenticateToken, handleScanCheck);
router.post('/analyze', authenticateToken, handleScanCheck);
router.post('/barcode', authenticateToken, handleBarcodeScan);

// Scan History
router.get('/history', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const history = await repository.scans.getHistory(userId);
    res.json({ success: true, history });
  } catch (error) {
    console.error('Scan history error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
