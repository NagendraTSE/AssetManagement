import { useState } from 'react';

const emptyForm = {
  name: '',
  type: 'laptop',
  serialNumber: '',
  owner: '',
  location: '',
  status: 'in_stock',
  purchaseDate: '',
  warrantyExpiry: '',
  notes: '',
};

const AssetForm = ({ initialData, types = [], statuses = [], onSubmit, onClose, submitting }) => {
  const [form, setForm] = useState(() => ({
    ...emptyForm,
    type: types[0] || emptyForm.type,
    status: statuses[0] || emptyForm.status,
    ...(initialData || {}),
  }));

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(form);
  };

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <div className="modal-header">
          <h2>{initialData ? 'Update asset' : 'Add new asset'}</h2>
          <button type="button" className="ghost-button" onClick={onClose}>
            Close
          </button>
        </div>
        <form className="asset-form" onSubmit={handleSubmit}>
          <label>
            <span>Name</span>
            <input value={form.name} required onChange={(event) => handleChange('name', event.target.value)} />
          </label>
          <label>
            <span>Type</span>
            <select value={form.type} onChange={(event) => handleChange('type', event.target.value)}>
              {types.map((type) => (
                <option value={type} key={type}>
                  {type.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Status</span>
            <select value={form.status} onChange={(event) => handleChange('status', event.target.value)}>
              {statuses.map((status) => (
                <option value={status} key={status}>
                  {status.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Serial number</span>
            <input value={form.serialNumber} onChange={(event) => handleChange('serialNumber', event.target.value)} />
          </label>
          <label>
            <span>Owner</span>
            <input value={form.owner} onChange={(event) => handleChange('owner', event.target.value)} />
          </label>
          <label>
            <span>Location</span>
            <input value={form.location} onChange={(event) => handleChange('location', event.target.value)} />
          </label>
          <label>
            <span>Purchase date</span>
            <input type="date" value={form.purchaseDate || ''} onChange={(event) => handleChange('purchaseDate', event.target.value)} />
          </label>
          <label>
            <span>Warranty expiry</span>
            <input type="date" value={form.warrantyExpiry || ''} onChange={(event) => handleChange('warrantyExpiry', event.target.value)} />
          </label>
          <label className="full-width">
            <span>Notes</span>
            <textarea value={form.notes} rows={3} onChange={(event) => handleChange('notes', event.target.value)} />
          </label>
          <div className="modal-actions">
            <button type="button" className="ghost-button" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="primary-button" disabled={submitting}>
              {submitting ? 'Saving...' : initialData ? 'Save changes' : 'Create asset'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AssetForm;
