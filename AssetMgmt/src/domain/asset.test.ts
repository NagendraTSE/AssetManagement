import { describe, expect, it } from 'vitest';
import { AssetUpsertInputSchema } from './asset';

describe('AssetUpsertInputSchema', () => {
  it('requires tag and name', () => {
    const r = AssetUpsertInputSchema.safeParse({
      tag: '',
      name: '',
      type: 'laptop',
      status: 'in_stock',
      serial: '',
      location: '',
      assignedTo: '',
      purchaseDate: '',
      warrantyEndDate: '',
      notes: '',
    });
    expect(r.success).toBe(false);
    if (!r.success) {
      const messages = r.error.issues.map((i) => i.message);
      expect(messages).toContain('Asset tag is required');
      expect(messages).toContain('Asset name is required');
    }
  });

  it('rejects invalid dates', () => {
    const r = AssetUpsertInputSchema.safeParse({
      tag: 'IT-1',
      name: 'Test',
      type: 'laptop',
      status: 'in_stock',
      serial: '',
      location: '',
      assignedTo: '',
      purchaseDate: 'not-a-date',
      warrantyEndDate: 'also-bad',
      notes: '',
    });
    expect(r.success).toBe(false);
  });
});
