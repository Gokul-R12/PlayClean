import express from 'express';
import { db } from '../db.js';

const router = express.Router();

// Get all substances or search
router.get('/', (req, res) => {
  const { category, search } = req.query;
  let results = db.substances;

  if (category) {
    results = results.filter(s => s.category.toLowerCase().includes(category.toLowerCase()));
  }

  if (search) {
    const q = search.toLowerCase();
    results = results.filter(s =>
      s.name.toLowerCase().includes(q) ||
      s.category.toLowerCase().includes(q) ||
      (s.common_brand_names && s.common_brand_names.toLowerCase().includes(q))
    );
  }

  res.json({ success: true, substances: results });
});

// Get substance by ID
router.get('/:id', (req, res) => {
  const substance = db.substances.find(s => s.id === req.params.id);
  if (!substance) return res.status(404).json({ success: false, message: 'Substance not found' });
  res.json({ success: true, substance });
});

export default router;
