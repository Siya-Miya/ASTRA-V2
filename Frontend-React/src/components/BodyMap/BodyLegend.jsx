
function BodyLegend() {
  const statuses = [
    { id: "normal", label: "Normal" },
    { id: "warning", label: "Warning" },
    { id: "critical", label: "Critical" }
  ];

  return (
    <div className="body-legend">
      <span className="legend-heading">HEALTH STATUS</span>

      <div className="legend-items">
        {statuses.map((status) => (
          <div className="legend-item" key={status.id}>
            <span className={`legend-indicator status-${status.id}`} />
            <span>{status.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default BodyLegend;
