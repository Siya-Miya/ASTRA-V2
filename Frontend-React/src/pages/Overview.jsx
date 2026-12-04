
function Overview() {
  return (
    <section className="overview-page">

      <div className="overview-heading">
        <div>
          <span className="eyebrow">MISSION CONTROL / CREW HEALTH</span>
          <h1>Mission Overview</h1>
          <p>Real-time crew health and physiological monitoring.</p>
        </div>

        <div className="mission-day">
          <span>MISSION ELAPSED</span>
          <strong>DAY 042</strong>
        </div>
      </div>

      <div className="alert-banner">
        <div className="alert-banner-indicator"></div>
        <div>
          <strong>HEALTH MONITORING ACTIVE</strong>
          <p>Monitoring crew physiological and environmental conditions.</p>
        </div>
        <span className="alert-count">SYSTEM ONLINE</span>
      </div>

      <div className="overview-grid">

        <section className="overview-panel body-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">ANATOMICAL MONITORING</span>
              <h2>Crew Body Overview</h2>
            </div>
            <span className="panel-status">LIVE</span>
          </div>

          <div className="body-model-placeholder">
            <span>ANATOMICAL MODEL</span>
            <p>Custom ASTRA body model will appear here.</p>
          </div>
        </section>

        <section className="overview-panel vitals-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">PHYSIOLOGICAL DATA</span>
              <h2>Vital Signs</h2>
            </div>
            <span className="panel-status">LIVE</span>
          </div>

          <div className="vital-list">
            <div className="vital-card">
              <span>HEART RATE</span>
              <strong>-- <small>BPM</small></strong>
              <p>Awaiting data</p>
            </div>

            <div className="vital-card">
              <span>BLOOD OXYGEN</span>
              <strong>-- <small>%</small></strong>
              <p>Awaiting data</p>
            </div>

            <div className="vital-card">
              <span>RESPIRATORY RATE</span>
              <strong>-- <small>BR/MIN</small></strong>
              <p>Awaiting data</p>
            </div>

            <div className="vital-card">
              <span>SKIN TEMPERATURE</span>
              <strong>-- <small>°C</small></strong>
              <p>Awaiting data</p>
            </div>
          </div>
        </section>

        <section className="overview-panel alerts-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">MONITORING EVENTS</span>
              <h2>Recent Alerts</h2>
            </div>
          </div>

          <div className="empty-state">
            <span>NO ALERTS DISPLAYED</span>
            <p>Alert records will appear here when available.</p>
          </div>
        </section>

      </div>
    </section>
  );
}

export default Overview;
