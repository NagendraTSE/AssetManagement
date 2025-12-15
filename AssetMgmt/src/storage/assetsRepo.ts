import { AssetSchema, type Asset, type AssetUpsertInput, newId, normalizeTag } from '../domain/asset';
import { getDb, type AuditEvent } from './db';

function auditId(): string {
  return `${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

async function writeAudit(event: Omit<AuditEvent, 'id'>): Promise<void> {
  const db = await getDb();
  await db.put('audit', { id: auditId(), ...event });
}

export async function listAssets(): Promise<Asset[]> {
  const db = await getDb();
  const rows = await db.getAll('assets');
  return rows
    .map((a) => AssetSchema.parse(a))
    .sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function getAsset(id: string): Promise<Asset | undefined> {
  const db = await getDb();
  const row = await db.get('assets', id);
  return row ? AssetSchema.parse(row) : undefined;
}

export async function upsertAsset(input: AssetUpsertInput & { id?: string }): Promise<Asset> {
  const now = Date.now();
  const db = await getDb();

  const parsed = input;
  const existing = parsed.id ? await db.get('assets', parsed.id) : undefined;

  const asset: Asset = AssetSchema.parse({
    id: existing?.id ?? parsed.id ?? newId(),
    tag: normalizeTag(parsed.tag),
    name: parsed.name,
    type: parsed.type,
    status: parsed.status,
    serial: parsed.serial ?? '',
    location: parsed.location ?? '',
    assignedTo: parsed.assignedTo ?? '',
    purchaseDate: parsed.purchaseDate ?? '',
    warrantyEndDate: parsed.warrantyEndDate ?? '',
    notes: parsed.notes ?? '',
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  });

  // Enforce unique tag at app level too (index is unique, but the error is nicer here).
  const tx = db.transaction('assets', 'readwrite');
  const byTag = tx.store.index('by_tag');
  const clash = await byTag.getKey(asset.tag);
  if (clash && clash !== asset.id) {
    throw new Error(`Asset tag already exists: ${asset.tag}`);
  }
  await tx.store.put(asset);
  await tx.done;

  await writeAudit({ type: existing ? 'asset_updated' : 'asset_created', at: now, payload: { id: asset.id } });

  return asset;
}

export async function deleteAsset(id: string): Promise<void> {
  const db = await getDb();
  await db.delete('assets', id);
  await writeAudit({ type: 'asset_deleted', at: Date.now(), payload: { id } });
}

export async function clearAll(): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(['assets', 'audit'], 'readwrite');
  await tx.objectStore('assets').clear();
  await tx.objectStore('audit').clear();
  await tx.done;
  await writeAudit({ type: 'cleared', at: Date.now() });
}

export async function seedDemoData(): Promise<void> {
  const now = Date.now();
  const demo: Array<Omit<Asset, 'id'>> = [
    {
      tag: 'IT-001',
      name: 'MacBook Pro 14” (M3)',
      type: 'laptop',
      status: 'in_use',
      serial: 'C02XXX12345',
      location: 'NYC • HQ',
      assignedTo: 'Ava Johnson',
      purchaseDate: '2025-01-10',
      warrantyEndDate: '2028-01-10',
      notes: 'Engineering laptop',
      createdAt: now,
      updatedAt: now,
    },
    {
      tag: 'IT-014',
      name: 'Dell U2723QE',
      type: 'monitor',
      status: 'in_stock',
      serial: 'DELL-27123',
      location: 'NYC • Storage',
      assignedTo: '',
      purchaseDate: '2024-08-04',
      warrantyEndDate: '2027-08-04',
      notes: '4K monitor',
      createdAt: now,
      updatedAt: now,
    },
    {
      tag: 'IT-021',
      name: 'iPhone 15',
      type: 'phone',
      status: 'repair',
      serial: 'IP15-XYZ',
      location: 'Vendor',
      assignedTo: 'Support Pool',
      purchaseDate: '2024-11-20',
      warrantyEndDate: '2026-11-20',
      notes: 'Screen replacement in progress',
      createdAt: now,
      updatedAt: now,
    },
  ];

  const db = await getDb();
  const tx = db.transaction(['assets', 'audit'], 'readwrite');
  for (const a of demo) {
    const asset = AssetSchema.parse({ ...a, id: newId() });
    await tx.objectStore('assets').put(asset);
  }
  await tx.objectStore('audit').put({ id: `${now}_seed`, type: 'seeded', at: now, payload: { count: demo.length } });
  await tx.done;
}
