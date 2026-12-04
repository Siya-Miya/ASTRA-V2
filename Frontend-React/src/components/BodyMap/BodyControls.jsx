
function BodyControls({ view, onViewChange }) {
  return (
    <div className="body-controls">
      <div className="body-view-switch">
        <button
          className={view === "front" ? "active" : ""}
          onClick={() => onViewChange("front")}
          type="button"
        >
          FRONT
        </button>

        <button
          className={view === "back" ? "active" : ""}
          onClick={() => onViewChange("back")}
          type="button"
        >
          BACK
        </button>
      </div>

      <span className="body-view-label">
        {view === "front" ? "ANTERIOR VIEW" : "POSTERIOR VIEW"}
      </span>
    </div>
  );
}

export default BodyControls;
