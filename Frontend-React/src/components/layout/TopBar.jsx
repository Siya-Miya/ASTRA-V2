function TopBar({ apiStatus }) {
  const statusLabel = {
    online: "API CONNECTED",
    connecting: "CONNECTING TO API",
    offline: "API OFFLINE",
  }[apiStatus] || "API STATUS UNKNOWN";

  return (
    <header className="topbar">
      <div className="topbar-brand">
        <h2>ASTRA</h2>
        <span>CREW HEALTH MONITORING</span>
      </div>

      <div className="topbar-mission">
        <span>MISSION STATUS</span>
        <strong>MONITORING CONSOLE</strong>
      </div>

      <div className="topbar-crew">
        <span className={`status-indicator api-${apiStatus}`}></span>
        <span>{statusLabel}</span>
      </div>
    </header>
  );
}

export default TopBar;
