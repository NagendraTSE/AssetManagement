const db = require('./connection');

const ALLOWED_TYPES = ['laptop', 'server', 'storage', 'firewall', 'network', 'peripheral', 'software', 'other'];
const ALLOWED_STATUSES = ['in_use', 'in_stock', 'retired', 'repair', 'disposed'];

const normalizeEnum = (value, allowed) => {
  if (!value) return null;
  const normalized = value.toLowerCase();
  return allowed.includes(normalized) ? normalized : null;
};

const buildFilters = (filters = {}) => {
  const clauses = [];
  const params = {};

  const type = normalizeEnum(filters.type, ALLOWED_TYPES);
  if (type) {
    clauses.push('type = @type');
    params.type = type;
  }

  const status = normalizeEnum(filters.status, ALLOWED_STATUSES);
  if (status) {
    clauses.push('status = @status');
    params.status = status;
  }

  if (filters.search) {
    clauses.push('(name LIKE @search OR serialNumber LIKE @search OR owner LIKE @search OR location LIKE @search)');
    params.search = `%${filters.search}%`;
  }

  return { clauses, params };
};

const listAssets = (filters = {}) => {
  const { clauses, params } = buildFilters(filters);
  const query = `
    SELECT * FROM assets
    ${clauses.length ? `WHERE ${clauses.join(' AND ')}` : ''}
    ORDER BY createdAt DESC`;
  return db.prepare(query).all(params);
};

const getAsset = (id) => {
  return db.prepare('SELECT * FROM assets WHERE id = ?').get(id);
};

const createAsset = (data) => {
  const now = new Date().toISOString();
  const stmt = db.prepare(`
    INSERT INTO assets
      (name, type, serialNumber, owner, location, status, purchaseDate, warrantyExpiry, notes, createdAt, updatedAt)
    VALUES
      (@name, @type, @serialNumber, @owner, @location, @status, @purchaseDate, @warrantyExpiry, @notes, @createdAt, @updatedAt)
  `);

  const payload = {
    name: data.name,
    type: normalizeEnum(data.type, ALLOWED_TYPES) || 'other',
    serialNumber: data.serialNumber || null,
    owner: data.owner || null,
    location: data.location || null,
    status: normalizeEnum(data.status, ALLOWED_STATUSES) || 'in_stock',
    purchaseDate: data.purchaseDate || null,
    warrantyExpiry: data.warrantyExpiry || null,
    notes: data.notes || null,
    createdAt: now,
    updatedAt: now,
  };

  const info = stmt.run(payload);
  return getAsset(info.lastInsertRowid);
};

const updateAsset = (id, data) => {
  const existing = getAsset(id);
  if (!existing) return null;

  const stmt = db.prepare(`
    UPDATE assets SET
      name = @name,
      type = @type,
      serialNumber = @serialNumber,
      owner = @owner,
      location = @location,
      status = @status,
      purchaseDate = @purchaseDate,
      warrantyExpiry = @warrantyExpiry,
      notes = @notes,
      updatedAt = @updatedAt
    WHERE id = @id
  `);

  const payload = {
    id,
    name: data.name ?? existing.name,
    type: normalizeEnum(data.type, ALLOWED_TYPES) || existing.type,
    serialNumber: data.serialNumber ?? existing.serialNumber,
    owner: data.owner ?? existing.owner,
    location: data.location ?? existing.location,
    status: normalizeEnum(data.status, ALLOWED_STATUSES) || existing.status,
    purchaseDate: data.purchaseDate ?? existing.purchaseDate,
    warrantyExpiry: data.warrantyExpiry ?? existing.warrantyExpiry,
    notes: data.notes ?? existing.notes,
    updatedAt: new Date().toISOString(),
  };

  stmt.run(payload);
  return getAsset(id);
};

const deleteAsset = (id) => {
  const stmt = db.prepare('DELETE FROM assets WHERE id = ?');
  const info = stmt.run(id);
  return info.changes > 0;
};

const getSummary = () => {
  const total = db.prepare('SELECT COUNT(*) as count FROM assets').get().count;
  const byTypeStmt = db.prepare('SELECT type, COUNT(*) as count FROM assets GROUP BY type');
  const byStatusStmt = db.prepare('SELECT status, COUNT(*) as count FROM assets GROUP BY status');

  return {
    total,
    byType: byTypeStmt.all(),
    byStatus: byStatusStmt.all(),
  };
};

module.exports = {
  ALLOWED_TYPES,
  ALLOWED_STATUSES,
  listAssets,
  getAsset,
  createAsset,
  updateAsset,
  deleteAsset,
  getSummary,
};
