function BodyControls({ view, onViewChange }) {
  return (
    <div className="body-controls">
      <div className="body-view-switch">
        <button className={view === "front" ? "active" : ""} onClick={() => onViewChange("front")} type="button">FRONT</button>
        <button className={view === "back" ? "active" : ""} onClick={() => onViewChange("back")} type="button">BACK</button>
      </div>
      <span className="body-view-label">
        {view === "head" ? "HEAD DETAIL / ANTERIOR" : view === "front" ? "ANTERIOR VIEW" : "POSTERIOR VIEW"}
      </span>
      {view === "head" && (
        <button className="body-map-expand" type="button" onClick={() => onViewChange("front")}>← FULL BODY</button>
      )}
    </div>
  );
}

export default BodyControls;