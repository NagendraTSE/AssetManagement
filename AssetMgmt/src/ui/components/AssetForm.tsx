import { useMemo, useState } from 'react';
import { AssetTypeSchema, AssetStatusSchema, type Asset, type AssetUpsertInput, AssetUpsertInputSchema } from '../../domain/asset';

type Props = {
  initial?: Asset;
  onSubmit: (input: AssetUpsertInput) => Promise<void>;
  onCancel: () => void;
};

export function AssetForm({ initial, onSubmit, onCancel }: Props) {
  const [draft, setDraft] = useState<AssetUpsertInput>(() => ({
    tag: initial?.tag ?? '',
    name: initial?.name ?? '',
    type: initial?.type ?? 'laptop',
    status: initial?.status ?? 'in_stock',
    serial: initial?.serial ?? '',
    location: initial?.location ?? '',
    assignedTo: initial?.assignedTo ?? '',
    purchaseDate: initial?.purchaseDate ?? '',
    warrantyEndDate: initial?.warrantyEndDate ?? '',
    notes: initial?.notes ?? '',
  }));

  const parsed = useMemo(() => AssetUpsertInputSchema.safeParse(draft), [draft]);
  const errors = parsed.success ? {} : Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0] ?? 'form'), i.message]));

  async function submit() {
    const result = AssetUpsertInputSchema.safeParse(draft);
    if (!result.success) return;
    await onSubmit(result.data);
  }

  return (
    <div className="form">
      <div className="form-grid">
        <div className="form-row">
          <label htmlFor="tag">Asset tag</label>
          <input id="tag" className="input" value={draft.tag} onChange={(e) => setDraft((d) => ({ ...d, tag: e.target.value }))} placeholder="e.g. IT-042" />
          {errors.tag ? <small style={{ color: 'var(--danger)' }}>{errors.tag}</small> : <small>Unique identifier printed on the asset.</small>}
        </div>

        <div className="form-row">
          <label htmlFor="name">Name</label>
          <input id="name" className="input" value={draft.name} onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))} placeholder="e.g. ThinkPad X1 Carbon" />
          {errors.name ? <small style={{ color: 'var(--danger)' }}>{errors.name}</small> : <small>Short, human-friendly label.</small>}
        </div>

        <div className="form-row">
          <label htmlFor="type">Type</label>
          <select id="type" className="input" value={draft.type} onChange={(e) => setDraft((d) => ({ ...d, type: e.target.value as AssetUpsertInput['type'] }))}>
            {AssetTypeSchema.options.map((t) => (
              <option value={t} key={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="form-row">
          <label htmlFor="status">Status</label>
          <select id="status" className="input" value={draft.status} onChange={(e) => setDraft((d) => ({ ...d, status: e.target.value as AssetUpsertInput['status'] }))}>
            {AssetStatusSchema.options.map((s) => (
              <option value={s} key={s}>
                {s.replace('_', ' ')}
              </option>
            ))}
          </select>
        </div>

        <div className="form-row">
          <label htmlFor="assignedTo">Assigned to</label>
          <input id="assignedTo" className="input" value={draft.assignedTo} onChange={(e) => setDraft((d) => ({ ...d, assignedTo: e.target.value }))} placeholder="e.g. Sam Lee" />
        </div>

        <div className="form-row">
          <label htmlFor="location">Location</label>
          <input id="location" className="input" value={draft.location} onChange={(e) => setDraft((d) => ({ ...d, location: e.target.value }))} placeholder="e.g. SF • Closet" />
        </div>

        <div className="form-row">
          <label htmlFor="serial">Serial</label>
          <input id="serial" className="input" value={draft.serial} onChange={(e) => setDraft((d) => ({ ...d, serial: e.target.value }))} />
        </div>

        <div className="form-row">
          <label htmlFor="purchaseDate">Purchase date</label>
          <input id="purchaseDate" type="date" className="input" value={draft.purchaseDate} onChange={(e) => setDraft((d) => ({ ...d, purchaseDate: e.target.value }))} />
          {errors.purchaseDate ? <small style={{ color: 'var(--danger)' }}>{errors.purchaseDate}</small> : null}
        </div>

        <div className="form-row">
          <label htmlFor="warrantyEndDate">Warranty end</label>
          <input id="warrantyEndDate" type="date" className="input" value={draft.warrantyEndDate} onChange={(e) => setDraft((d) => ({ ...d, warrantyEndDate: e.target.value }))} />
          {errors.warrantyEndDate ? <small style={{ color: 'var(--danger)' }}>{errors.warrantyEndDate}</small> : null}
        </div>
      </div>

      <div className="form-row">
        <label htmlFor="notes">Notes</label>
        <textarea id="notes" className="input" style={{ minHeight: 90, resize: 'vertical' }} value={draft.notes} onChange={(e) => setDraft((d) => ({ ...d, notes: e.target.value }))} />
      </div>

      <div className="hstack" style={{ justifyContent: 'flex-end' }}>
        <button className="btn" type="button" onClick={onCancel}>
          Cancel
        </button>
        <button className="btn primary" type="button" onClick={() => void submit()} disabled={!parsed.success}>
          Save
        </button>
      </div>
    </div>
  );
}
