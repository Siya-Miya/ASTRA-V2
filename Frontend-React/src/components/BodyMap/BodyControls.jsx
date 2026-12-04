function BodyControls({ view, focused, onViewChange, onResetFocus }) {
  return (
    <div className="body-controls">
      <div className="body-view-switch">
        <button className={view === "front" ? "active" : ""} onClick={() => onViewChange("front")} type="button">FRONT</button>
        <button className={view === "back" ? "active" : ""} onClick={() => onViewChange("back")} type="button">BACK</button>
      </div>
      <span className="body-view-label">
        {view === "head" ? "HEAD DETAIL / ANTERIOR" : view === "front" ? (focused ? "ANTERIOR / REGION FOCUS" : "ANTERIOR VIEW") : (focused ? "POSTERIOR / REGION FOCUS" : "POSTERIOR VIEW")}
      </span>
      {focused && view !== "head" && (
        <button className="body-map-expand" type="button" onClick={onResetFocus}>← FULL BODY</button>
      )}
    </div>
  );
}

export default BodyControls;
