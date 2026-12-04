import { metricDefinitions, formatRecordedAt } from "../../data/missionData";

function RegionDetails({ region, readings = [], focused = false }) {
  if (!region) return null;

  if (!focused) {
    return (
      <aside className="region-details">
        <span className="eyebrow">ANATOMICAL INSPECTION</span>
        <h3>Select a region</h3>
        <p>Choose an area on the body map to zoom in and review health history linked to that region.</p>
        <span className="region-detail-note">Only recorded data with an explicit region association will be shown.</span>
      </aside>
    );
  }

  const metrics = metricDefinitions.filter((metric) => (region.metrics || []).includes(metric.id));
  const metricLookup = {};
  metricDefinitions.forEach((metric) => {
    metricLookup[metric.id] = metric;
  });

  const history = [...readings]
    .filter((reading) => (region.metrics || []).includes(reading.metric))
    .sort((a, b) => new Date(b.recorded_at) - new Date(a.recorded_at));

  return (
    <aside className="region-details is-focused">
      <div className="region-history-heading">
        <div>
          <span className="eyebrow">ANATOMICAL FOCUS / HEALTH HISTORY</span>
          <h3>{region.name}</h3>
        </div>
        <span className="region-history-count">{history.length} RECORDS</span>
      </div>

      <p className="region-context-note">
        Showing recorded history associated with this region. Current mission-wide vital signs and monitoring events are hidden while this focused view is active.
      </p>

      {metrics.length === 0 ? (
        <div className="region-history-empty">
          <span>NO LINKED HEALTH HISTORY</span>
          <p>No physiological metric is currently associated with this anatomical region. ASTRA will not display unrelated readings as if they were measured here.</p>
        </div>
      ) : history.length === 0 ? (
        <div className="region-history-empty">
          <span>NO RECORDED HISTORY</span>
          <p>{metrics.map((metric) => metric.label).join(", ")} {metrics.length === 1 ? "is" : "are"} associated with this region, but no readings have been stored yet.</p>
        </div>
      ) : (
        <>
          <div className="region-history-list">
            {history.slice(0, 20).map((reading) => {
              const metric = metricLookup[reading.metric];
              return (
                <article className="region-history-item" key={reading.id}>
                  <div className="region-history-item-top">
                    <span className="region-history-metric">{metric?.label || reading.metric.replaceAll("_", " ")}</span>
                    <strong>{reading.value} {reading.unit}</strong>
                  </div>
                  <div className="region-history-item-meta">
                    <span>Source: {reading.source || "Unknown"}</span>
                    <time>{formatRecordedAt(reading.recorded_at)}</time>
                  </div>
                </article>
              );
            })}
          </div>
          {history.length > 20 && <p className="region-history-footnote">Showing the latest 20 of {history.length} linked records. Older entries remain available in Health History.</p>}
        </>
      )}

      <span className="region-detail-note">Historical records only. These associations are for navigation and review, not proof of anatomical sensor localisation or a clinical assessment.</span>
    </aside>
  );
}

export default RegionDetails;
