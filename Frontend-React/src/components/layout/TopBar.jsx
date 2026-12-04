
function TopBar() {
  return (
    <header className="topbar">
      <div className="topbar-brand">
        <h2>ASTRA</h2>
        <span>CREW HEALTH MONITORING</span>
      </div>

      <div className="topbar-mission">
        <span>MISSION STATUS</span>
        <strong>ACTIVE MISSION</strong>
      </div>

      <div className="topbar-crew">
        <span className="status-indicator"></span>
        <span>CREW SYSTEMS ONLINE</span>
      </div>
    </header>
  );
}

export default TopBar;
