const express = require('express');
const {
  listAssets,
  getAsset,
  createAsset,
  updateAsset,
  deleteAsset,
  getSummary,
  ALLOWED_TYPES,
  ALLOWED_STATUSES,
} = require('../db/assetsRepository');
const { validateAssetPayload } = require('../utils/validators');

const router = express.Router();

router.get('/', (req, res) => {
  try {
    const assets = listAssets(req.query);
    res.json({ data: assets });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch assets', details: error.message });
  }
});

router.get('/summary', (_req, res) => {
  try {
    const summary = getSummary();
    res.json({ data: summary });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load summary', details: error.message });
  }
});

router.get('/meta', (_req, res) => {
  res.json({
    data: {
      types: ALLOWED_TYPES,
      statuses: ALLOWED_STATUSES,
    },
  });
});

router.get('/:id', (req, res) => {
  const asset = getAsset(Number(req.params.id));
  if (!asset) {
    return res.status(404).json({ message: 'Asset not found' });
  }
  res.json({ data: asset });
});

router.post('/', (req, res) => {
  const { valid, errors } = validateAssetPayload(req.body);
  if (!valid) {
    return res.status(400).json({ message: 'Validation failed', errors });
  }

  try {
    const asset = createAsset(req.body);
    res.status(201).json({ data: asset });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create asset', details: error.message });
  }
});

router.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = getAsset(id);
  if (!existing) {
    return res.status(404).json({ message: 'Asset not found' });
  }

  const mergedPayload = { ...existing, ...req.body };
  const { valid, errors } = validateAssetPayload(mergedPayload);
  if (!valid) {
    return res.status(400).json({ message: 'Validation failed', errors });
  }

  try {
    const updated = updateAsset(id, req.body);
    res.json({ data: updated });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update asset', details: error.message });
  }
});

router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  const removed = deleteAsset(id);
  if (!removed) {
    return res.status(404).json({ message: 'Asset not found' });
  }
  res.status(204).send();
});

module.exports = router;
