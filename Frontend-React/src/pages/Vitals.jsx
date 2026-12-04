import { metricDefinitions, latestReadingsByMetric, metricAlertStatus, formatRecordedAt } from "../data/missionData";

function Vitals({ readings, alerts }) {
  const latest = latestReadingsByMetric(readings);

  return (
    <section className="monitor-page">
      <div className="overview-heading">
        <div>
          <span className="eyebrow">MISSION CONTROL / PHYSIOLOGICAL DATA</span>
          <h1>Vital Signs</h1>
          <p>Latest recorded telemetry for the selected crew member.</p>
        </div>
      </div>

      <div className="monitor-grid">
        {metricDefinitions.map((metric) => {
          const reading = latest[metric.id];
          const status = metricAlertStatus(metric.id, alerts);
          return (
            <article className="monitor-card" key={metric.id}>
              <span className="eyebrow">{metric.label.toUpperCase()}</span>
              <strong className="monitor-value">
                {reading ? reading.value : "—"}
                <small>{reading?.unit || metric.shortUnit}</small>
              </strong>
              <span className={`data-status status-${status}`}>
                {status === "normal" ? "NO ACTIVE ALERT" : `${status.toUpperCase()} ALERT`}
              </span>
              <p>{reading ? `Recorded ${formatRecordedAt(reading.recorded_at)}` : "No readings recorded yet."}</p>
              <small className="source-label">{reading ? `SOURCE: ${reading.source || "UNKNOWN"}` : "AWAITING TELEMETRY"}</small>
            </article>
          );
        })}
      </div>
      <p className="data-disclaimer">Readings are displayed as recorded by the system. Status labels reflect linked active alerts, not a clinical assessment.</p>
    </section>
  );
}

export default Vitals;
