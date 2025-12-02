const FilterBar = ({ filters, onChange, types = [], statuses = [], onReset }) => {
  const handleChange = (field, value) => {
    onChange({ ...filters, [field]: value });
  };

  return (
    <div className="filter-bar">
      <input
        type="search"
        className="filter-input"
        placeholder="Search by name, serial, owner, location"
        value={filters.search}
        onChange={(event) => handleChange('search', event.target.value)}
      />
      <select
        className="filter-select"
        value={filters.type}
        onChange={(event) => handleChange('type', event.target.value)}
      >
        <option value="">All Types</option>
        {types.map((type) => (
          <option value={type} key={type}>
            {type.replace(/_/g, ' ')}
          </option>
        ))}
      </select>
      <select
        className="filter-select"
        value={filters.status}
        onChange={(event) => handleChange('status', event.target.value)}
      >
        <option value="">All Statuses</option>
        {statuses.map((status) => (
          <option value={status} key={status}>
            {status.replace(/_/g, ' ')}
          </option>
        ))}
      </select>
      <button type="button" className="ghost-button" onClick={onReset}>
        Reset
      </button>
    </div>
  );
};

export default FilterBar;
