import {
  metricDefinitions,
  latestReadingsByMetric,
  formatRecordedAt,
} from "../../data/missionData";

function TrendChart({ metric, readings }) {
  const points = [...readings]
    .filter((reading) => reading.metric === metric.id)
    .sort((a, b) => new Date(a.recorded_at) - new Date(b.recorded_at))
    .slice(-8);

  if (points.length === 0) {
    return <p className="region-empty-history">No history recorded for this metric yet.</p>;
  }

  const values = points.map((point) => Number(point.value)).filter(Number.isFinite);
  if (values.length === 0) return <p className="region-empty-history">Trend unavailable for these records.</p>;

  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const coordinates = values.map((value, index) => {
    const x = points.length === 1 ? 50 : 8 + (index / (points.length - 1)) * 84;
    const y = 44 - ((value - min) / range) * 34;
    return `${x},${y}`;
  }).join(" ");

  return (
    <div className="region-trend">
      <div className="region-trend-heading">
        <span>{metric.label}</span>
        <strong>{points[points.length - 1].value} {points[points.length - 1].unit}</strong>
      </div>
      <svg viewBox="0 0 100 52" role="img" aria-label={`${metric.label} recent reading trend`}>
        <line x1="6" y1="45" x2="94" y2="45" />
        <polyline points={coordinates} />
        {coordinates.split(" ").map((point, index) => {
          const [cx, cy] = point.split(",");
          return <circle key={index} cx={cx} cy={cy} r="2.2" />;
        })}
      </svg>
      <small>{points.length} most recent records · latest {formatRecordedAt(points[points.length - 1].recorded_at)}</small>
    </div>
  );
}

function RegionDetails({ region, readings = [], alerts = [], regionAlerts = [], onInspectAlert, compact }) {
  if (!region) return null;

  const latest = latestReadingsByMetric(readings);
  const metrics = metricDefinitions.filter((metric) => region.metrics?.includes(metric.id));

  return (
    <aside className={`region-details ${compact ? "is-compact" : ""}`}>
      <span className="eyebrow">SELECTED BODY REGION</span>
      <h3>{region.name}</h3>
      {metrics.length > 0 ? (
        <>
          <p className="region-context-note">
            These monitoring metrics are associated with this region for navigation and review only. They are not anatomically localised sensor measurements.
          </p>
          <div className="region-telemetry-heading">
            <span className="eyebrow">ASSOCIATED TELEMETRY</span>
            <span>{regionAlerts.length} UNRESOLVED ALERTS</span>
          </div>
          <div className="region-telemetry-list">
            {metrics.map((metric) => {
              const reading = latest[metric.id];
              const metricAlert = regionAlerts.find((alert) => alert.alert_type?.startsWith(metric.id));
              return (
                <div className="region-telemetry-row" key={metric.id}>
                  <span>{metric.label}</span>
                  <strong className={metricAlert ? `status-${metricAlert.severity}` : ""}>
                    {reading ? `${reading.value} ${reading.unit}` : "—"}
                  </strong>
                  <small>{reading ? formatRecordedAt(reading.recorded_at) : "No reading recorded"}</small>
                </div>
              );
            })}
          </div>
          {!compact && (
            <div className="region-history">
              <span className="eyebrow">RECENT TELEMETRY HISTORY</span>
              {metrics.map((metric) => (
                <TrendChart key={metric.id} metric={metric} readings={readings} />
              ))}
            </div>
          )}
          {regionAlerts.length > 0 && (
            <div className="region-linked-alerts">
              <span className="eyebrow">LINKED ALERTS</span>
              {regionAlerts.map((alert) => (
                <article key={alert.id}>
                  <span className={`severity-tag severity-${alert.severity}`}>{alert.severity}</span>
                  <strong>{alert.alert_type.replaceAll("_", " ")}</strong>
                  <p>{alert.message}</p>
                  {!compact && onInspectAlert && (
                    <button type="button" className="text-action" onClick={() => onInspectAlert(alert)}>
                      INSPECT REGION
                    </button>
                  )}
                </article>
              ))}
            </div>
          )}
        </>
      ) : (
        <p className="region-context-note">
          No body-region telemetry association is configured here yet. This avoids implying that a sensor has measured this specific anatomical area.
        </p>
      )}
      <span className="region-detail-note">
        {compact ? "Open the full Body Map to inspect telemetry history and linked alerts." : "Telemetry is operational context only and is not a diagnosis or anatomical assessment."}
      </span>
    </aside>
  );
}

export default RegionDetails;
