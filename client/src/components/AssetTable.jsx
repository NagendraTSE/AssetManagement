import StatusBadge from './StatusBadge';

const formatLabel = (value) =>
  value ? value.replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()) : '—';

const AssetTable = ({ assets, loading, onEdit, onDelete }) => {
  if (loading) {
    return <div className="panel">Loading assets...</div>;
  }

  if (!assets.length) {
    return <div className="panel">No assets yet. Add your first asset to get started.</div>;
  }

  return (
    <div className="table-wrapper">
      <table className="asset-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Type</th>
            <th>Serial</th>
            <th>Owner</th>
            <th>Status</th>
            <th>Location</th>
            <th>Purchased</th>
            <th>Warranty</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {assets.map((asset) => (
            <tr key={asset.id}>
              <td>
                <strong>{asset.name}</strong>
                {asset.notes && <p className="muted">{asset.notes}</p>}
              </td>
              <td>{formatLabel(asset.type)}</td>
              <td>{asset.serialNumber || '—'}</td>
              <td>{asset.owner || '—'}</td>
              <td>
                <StatusBadge value={asset.status} />
              </td>
              <td>{asset.location || '—'}</td>
              <td>{asset.purchaseDate ? new Date(asset.purchaseDate).toLocaleDateString() : '—'}</td>
              <td>{asset.warrantyExpiry ? new Date(asset.warrantyExpiry).toLocaleDateString() : '—'}</td>
              <td>
                <div className="row-actions">
                  <button type="button" className="ghost-button" onClick={() => onEdit(asset)}>
                    Edit
                  </button>
                  <button type="button" className="danger-button" onClick={() => onDelete(asset)}>
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AssetTable;
