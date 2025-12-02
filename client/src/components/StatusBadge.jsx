const STATUS_LABELS = {
  in_use: 'In Use',
  in_stock: 'In Stock',
  retired: 'Retired',
  repair: 'In Repair',
  disposed: 'Disposed',
};

const StatusBadge = ({ value }) => {
  if (!value) return null;
  const normalized = value.toLowerCase();
  const label = STATUS_LABELS[normalized] || normalized;
  return <span className={`status-badge status-${normalized}`}>{label}</span>;
};

export default StatusBadge;
