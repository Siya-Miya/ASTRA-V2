import { useMemo } from "react";
import { useState } from "react";
import { metricDefinitions, formatRecordedAt } from "../data/missionData";

function HealthHistory({ readings }) {
  const [metricFilter, setMetricFilter] = useState("all");
  const filteredReadings = useMemo(() => {
    return [...readings]
      .filter((reading) => metricFilter === "all" || reading.metric === metricFilter)
      .sort((a, b) => new Date(b.recorded_at) - new Date(a.recorded_at));
  }, [readings, metricFilter]);

  const chartReadings = [...filteredReadings].slice(0, 20).reverse();
  const chartValues = chartReadings.map((reading) => Number(reading.value)).filter(Number.isFinite);
  const chartMin = chartValues.length ? Math.min(...chartValues) : 0;
  const chartMax = chartValues.length ? Math.max(...chartValues) : 0;
  const chartRange = chartMax - chartMin || 1;
  const chartPoints = chartReadings.map((reading, index) => {
    const x = chartReadings.length < 2 ? 300 : 24 + (index / (chartReadings.length - 1)) * 552;
    const y = 150 - ((Number(reading.value) - chartMin) / chartRange) * 120;
    return `${x},${y}`;
  }).join(" ");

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

        {metricFilter !== "all" && chartReadings.length > 1 && (
          <div className="trend-panel">
            <div className="trend-heading">
              <div>
                <span className="eyebrow">READING TREND</span>
                <h3>{metricDefinitions.find((metric) => metric.id === metricFilter)?.label}</h3>
              </div>
              <span>{chartMin} – {chartMax} {chartReadings[0]?.unit}</span>
            </div>
            <svg className="trend-chart" viewBox="0 0 600 180" role="img" aria-label={`Trend chart for ${metricFilter.replaceAll("_", " ")}`}>
              <line x1="24" y1="30" x2="576" y2="30" />
              <line x1="24" y1="90" x2="576" y2="90" />
              <line x1="24" y1="150" x2="576" y2="150" />
              <polyline points={chartPoints} />
              {chartReadings.map((reading, index) => {
                const x = chartReadings.length < 2 ? 300 : 24 + (index / (chartReadings.length - 1)) * 552;
                const y = 150 - ((Number(reading.value) - chartMin) / chartRange) * 120;
                return <circle key={reading.id} cx={x} cy={y} r="3.5" />;
              })}
            </svg>
            <p>Showing the latest {chartReadings.length} stored readings, oldest to newest. This chart displays recorded values and does not indicate clinical thresholds.</p>
          </div>
        )}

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
