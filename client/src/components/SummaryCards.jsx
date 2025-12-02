const formatLabel = (value) =>
  value
    ?.replace(/_/g, ' ')
    ?.replace(/\b\w/g, (char) => char.toUpperCase()) ?? '';

const SummaryCards = ({ summary }) => {
  if (!summary) return null;

  const topTypes = [...(summary.byType || [])].sort((a, b) => b.count - a.count).slice(0, 3);

  return (
    <section className="summary-grid">
      <article className="summary-card">
        <p className="summary-label">Total Assets</p>
        <p className="summary-value">{summary.total}</p>
      </article>
      <article className="summary-card">
        <p className="summary-label">By Status</p>
        <ul>
          {(summary.byStatus || []).map((item) => (
            <li key={item.status}>
              <span>{formatLabel(item.status)}</span>
              <strong>{item.count}</strong>
            </li>
          ))}
        </ul>
      </article>
      <article className="summary-card">
        <p className="summary-label">Top Types</p>
        <ul>
          {topTypes.map((item) => (
            <li key={item.type}>
              <span>{formatLabel(item.type)}</span>
              <strong>{item.count}</strong>
            </li>
          ))}
          {topTypes.length === 0 && <li>No data yet</li>}
        </ul>
      </article>
    </section>
  );
};

export default SummaryCards;
