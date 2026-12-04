import { metricDefinitions, latestReadingsByMetric, metricAlertStatus, formatRecordedAt } from "../../data/missionData";

function RegionDetails({ region, readings = [], alerts = [], compact }) {
  if (!region) return null;

  const latest = latestReadingsByMetric(readings);
  const activeAlerts = alerts.filter((alert) => alert.status !== "resolved");

  return (
    <aside className={`region-details ${compact ? "is-compact" : ""}`}>
      <span className="eyebrow">SELECTED BODY REGION</span>
      <h3>{region.name}</h3>
      <p className="region-context-note">
        Illustrative selection only. The current system does not localise sensor readings to this body region.
      </p>

      <div className="region-telemetry-heading">
        <span className="eyebrow">CREW TELEMETRY CONTEXT</span>
        <span>{activeAlerts.length} ACTIVE ALERTS</span>
      </div>
      <div className="region-telemetry-list">
        {metricDefinitions.map((metric) => {
          const reading = latest[metric.id];
          const status = metricAlertStatus(metric.id, alerts);
          return (
            <div className="region-telemetry-row" key={metric.id}>
              <span>{metric.label}</span>
              <strong className={`status-${status}`}>
                {reading ? `${reading.value} ${reading.unit}` : "—"}
              </strong>
              <small>{reading ? formatRecordedAt(reading.recorded_at) : "No reading"}</small>
            </div>
          );
        })}
      </div>
      <span className="region-detail-note">
        {compact ? "Open the full Body Map to inspect the illustrative diagram." : "Telemetry is shown for crew context and is not a diagnosis or anatomical assessment."}
      </span>
    </aside>
  );
}

export default RegionDetails;
