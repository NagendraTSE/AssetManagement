const path = require('path');
const Database = require('better-sqlite3');

const dbPath = path.join(__dirname, '../../data/assets.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS assets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    serialNumber TEXT,
    owner TEXT,
    location TEXT,
    status TEXT DEFAULT 'in_stock',
    purchaseDate TEXT,
    warrantyExpiry TEXT,
    notes TEXT,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
    updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
  );
`);

db.exec(`
  CREATE TRIGGER IF NOT EXISTS update_asset_timestamp
  AFTER UPDATE ON assets
  BEGIN
    UPDATE assets SET updatedAt = CURRENT_TIMESTAMP WHERE id = NEW.id;
  END;
`);

module.exports = db;
