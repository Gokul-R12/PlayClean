import express from 'express';
import { repository } from '../db/repository.js';

const router = express.Router();

// Get all substances or search
router.get('/', async (req, res) => {
  try {
    const { category, search } = req.query;
    const results = await repository.substances.getAll({ category, search });
    res.json({ success: true, substances: results });
  } catch (error) {
    console.error('Get substances error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get substance by ID
router.get('/:id', async (req, res) => {
  try {
    const substance = await repository.substances.findById(req.params.id);
    if (!substance) {
      return res.status(404).json({ success: false, message: 'Substance not found' });
    }
    res.json({ success: true, substance });
  } catch (error) {
    console.error('Get substance by id error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
