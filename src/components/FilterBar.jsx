const FILTERS = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "completed", label: "Completed" },
];

export default function FilterBar({ current, onChange, counts }) {
  return (
    <div className="filter-bar">
      {FILTERS.map((f) => (
        <button
          key={f.key}
          className={`filter-btn ${current === f.key ? "active" : ""}`}
          onClick={() => onChange(f.key)}
        >
          {f.label}
          {typeof counts[f.key] === "number" && (
            <span className="filter-count">{counts[f.key]}</span>
          )}
        </button>
      ))}
    </div>
  );
}
