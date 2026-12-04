function BodyLegend() {
  return (
    <div className="body-legend">
      <span className="legend-heading">MAP KEY</span>
      <div className="legend-items">
        <div className="legend-item">
          <span className="legend-indicator selected-key" />
          <span>Selected region</span>
        </div>
        <div className="legend-item">
          <span className="legend-indicator" />
          <span>Selectable region</span>
        </div>
      </div>
    </div>
  );
}

export default BodyLegend;
