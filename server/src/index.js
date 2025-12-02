const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const assetsRouter = require('./routes/assets');
const { listAssets, createAsset } = require('./db/assetsRepository');

const PORT = process.env.PORT || 4000;
const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/assets', assetsRouter);

app.use((err, _req, res, _next) => {
  console.error('Unexpected error', err);
  res.status(500).json({ message: 'Unexpected server error' });
});

const clientDistPath = path.join(__dirname, '../../client/dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

const seedData = () => {
  const hasData = listAssets().length > 0;
  if (hasData) return;

  const seedAssets = [
    {
      name: 'Finance Laptop 01',
      type: 'laptop',
      serialNumber: 'LPT-2022-001',
      owner: 'Sally Chen',
      location: 'NYC HQ',
      status: 'in_use',
      purchaseDate: '2023-01-15',
      warrantyExpiry: '2026-01-15',
      notes: 'Dell Latitude 7440',
    },
    {
      name: 'Core Database Server',
      type: 'server',
      serialNumber: 'SRV-DB-001',
      owner: 'Infra Team',
      location: 'Primary DC',
      status: 'in_use',
      purchaseDate: '2021-09-01',
      warrantyExpiry: '2025-09-01',
      notes: 'Runs PostgreSQL cluster',
    },
    {
      name: 'Edge Firewall Cluster',
      type: 'firewall',
      serialNumber: 'FW-EDGE-CL1',
      owner: 'Network Ops',
      location: 'Primary DC',
      status: 'in_use',
      purchaseDate: '2022-06-20',
      warrantyExpiry: '2025-06-20',
      notes: 'Active/Passive pair',
    },
    {
      name: 'QA Storage Shelf',
      type: 'storage',
      serialNumber: 'STOR-QA-11',
      owner: 'QA Team',
      location: 'Lab',
      status: 'in_stock',
      purchaseDate: '2020-02-10',
      warrantyExpiry: '2024-02-10',
      notes: 'Spare drives included',
    },
  ];

  seedAssets.forEach(createAsset);
};

app.listen(PORT, () => {
  seedData();
  console.log(`Asset Management API listening on port ${PORT}`);
});
