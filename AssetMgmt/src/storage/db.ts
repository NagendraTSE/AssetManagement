import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Asset } from '../domain/asset';

export type AuditEventType = 'asset_created' | 'asset_updated' | 'asset_deleted' | 'seeded' | 'cleared';

export type AuditEvent = {
  id: string;
  type: AuditEventType;
  at: number;
  payload?: unknown;
};

interface AssetMgmtDB extends DBSchema {
  assets: {
    key: string;
    value: Asset;
    indexes: { by_tag: string; by_status: string; by_type: string };
  };
  audit: {
    key: string;
    value: AuditEvent;
    indexes: { by_at: number; by_type: AuditEventType };
  };
}

let dbPromise: Promise<IDBPDatabase<AssetMgmtDB>> | null = null;

export function getDb(): Promise<IDBPDatabase<AssetMgmtDB>> {
  if (!dbPromise) {
    dbPromise = openDB<AssetMgmtDB>('assetmgmt', 1, {
      upgrade(db) {
        const assets = db.createObjectStore('assets', { keyPath: 'id' });
        assets.createIndex('by_tag', 'tag', { unique: true });
        assets.createIndex('by_status', 'status');
        assets.createIndex('by_type', 'type');

        const audit = db.createObjectStore('audit', { keyPath: 'id' });
        audit.createIndex('by_at', 'at');
        audit.createIndex('by_type', 'type');
      },
    });
  }
  return dbPromise;
}
