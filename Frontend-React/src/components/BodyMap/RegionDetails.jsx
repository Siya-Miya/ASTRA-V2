function RegionDetails({ region, status, compact }) {
  if (!region) return null;
  return (
    <aside className={`region-details ${compact ? "is-compact" : ""}`}>
      <span className="eyebrow">SELECTED BODY REGION</span>
      <h3>{region.name}</h3>
      <div className={`region-status status-${status}`}>
        <span className="region-status-dot" />
        {status.toUpperCase()}
      </div>
      <p>
        {status === "normal"
          ? "No flagged readings are currently associated with this region."
          : "This region has a flagged status and may require review."}
      </p>
      <span className="region-detail-note">
        {compact ? "Select a region to inspect it." : "Select another highlighted region on the diagram to inspect it."}
      </span>
    </aside>
  );
}
export default RegionDetails;
