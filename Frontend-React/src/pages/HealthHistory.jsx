import { useMemo, useState } from "react";
import { metricDefinitions, formatRecordedAt } from "../data/missionData";

function HealthHistory({ readings }) {
  const [metricFilter, setMetricFilter] = useState("all");
  const filteredReadings = useMemo(() => {
    return [...readings]
      .filter((reading) => metricFilter === "all" || reading.metric === metricFilter)
      .sort((a, b) => new Date(b.recorded_at) - new Date(a.recorded_at));
  }, [readings, metricFilter]);

  return (
    <section className="monitor-page">
      <div className="overview-heading">
        <div>
          <span className="eyebrow">MISSION CONTROL / TELEMETRY ARCHIVE</span>
          <h1>Health History</h1>
          <p>Review recorded readings and their source timestamps.</p>
        </div>
      </div>

      <section className="overview-panel history-panel">
        <div className="history-toolbar">
          <div>
            <span className="eyebrow">RECORDED SENSOR DATA</span>
            <h2>{filteredReadings.length} readings</h2>
          </div>
          <select value={metricFilter} onChange={(event) => setMetricFilter(event.target.value)} aria-label="Filter readings by metric">
            <option value="all">All metrics</option>
            {metricDefinitions.map((metric) => <option key={metric.id} value={metric.id}>{metric.label}</option>)}
          </select>
        </div>

        {filteredReadings.length === 0 ? (
          <div className="empty-state">
            <span>NO HISTORY AVAILABLE</span>
            <p>Recorded telemetry will appear here when readings are saved.</p>
          </div>
        ) : (
          <div className="history-table-wrap">
            <table className="history-table">
              <thead><tr><th>METRIC</th><th>VALUE</th><th>SOURCE</th><th>RECORDED</th></tr></thead>
              <tbody>
                {filteredReadings.slice(0, 100).map((reading) => (
                  <tr key={reading.id}>
                    <td>{metricDefinitions.find((metric) => metric.id === reading.metric)?.label || reading.metric.replaceAll("_", " ")}</td>
                    <td>{reading.value} {reading.unit}</td>
                    <td>{reading.source || "Unknown"}</td>
                    <td>{formatRecordedAt(reading.recorded_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <p className="data-disclaimer">History shows stored sensor records. Missing data is not interpreted as a normal reading.</p>
    </section>
  );
}

export default HealthHistory;
