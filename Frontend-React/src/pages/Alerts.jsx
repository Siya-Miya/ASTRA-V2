import { useState } from "react";
import { metricDefinitions, formatRecordedAt } from "../data/missionData";
import { bodyRegions } from "../data/bodyRegions";

function Alerts({ alerts, onAcknowledge, onInspectRegion }) {
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState("");

  async function handleAcknowledge(alertId) {
    setBusyId(alertId);
    setActionError("");
    try {
      await onAcknowledge(alertId);
    } catch (error) {
      setActionError(error.message || "Could not acknowledge this alert.");
    } finally {
      setBusyId(null);
    }
  }

  const sortedAlerts = [...alerts].sort((a, b) => new Date(b.triggered_at) - new Date(a.triggered_at));

  function getLinkedRegion(alert) {
    const metric = metricDefinitions.find((item) => alert.alert_type?.startsWith(item.id));
    return metric ? bodyRegions.find((region) => region.metrics.includes(metric.id)) : null;
  }

  return (
    <section className="monitor-page">
      <div className="overview-heading">
        <div>
          <span className="eyebrow">MISSION CONTROL / MONITORING EVENTS</span>
          <h1>Alert Centre</h1>
          <p>Review system-generated alerts and acknowledge open events.</p>
        </div>
      </div>

      {actionError && <p className="inline-error" role="alert">{actionError}</p>}
      {sortedAlerts.length === 0 ? (
        <section className="overview-panel">
          <div className="empty-state">
            <span>NO ALERT RECORDS</span>
            <p>Alerts created by the monitoring service will appear here.</p>
          </div>
        </section>
      ) : (
        <div className="alert-list">
          {sortedAlerts.map((alert) => {
            const linkedRegion = getLinkedRegion(alert);
            return (
              <article className="alert-card" key={alert.id}>
                <div className="alert-card-top">
                  <span className={`severity-tag severity-${alert.severity}`}>{alert.severity}</span>
                  <span className={`alert-state state-${alert.status}`}>{alert.status}</span>
                </div>
                <h2>{alert.alert_type.replaceAll("_", " ")}</h2>
                <p>{alert.message}</p>
                <div className="alert-meta">
                  <span>{alert.astronaut || `Crew ID ${alert.crew_id}`}</span>
                  <span>{formatRecordedAt(alert.triggered_at)}</span>
                </div>
                {linkedRegion && (
                  <button className="text-action alert-region-link" type="button" onClick={() => onInspectRegion?.(linkedRegion.id)}>
                    INSPECT ASSOCIATED REGION: {linkedRegion.name.toUpperCase()} ↗
                  </button>
                )}
                {alert.status === "open" && (
                  <button className="action-button" type="button" disabled={busyId === alert.id} onClick={() => handleAcknowledge(alert.id)}>
                    {busyId === alert.id ? "ACKNOWLEDGING..." : "ACKNOWLEDGE ALERT"}
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}
      <p className="data-disclaimer">Region links are navigation aids based on configured metric associations, not sensor localisation or anatomical findings. Acknowledging an alert records that it has been seen; it does not resolve the event or replace flight-surgeon review.</p>
    </section>
  );
}

export default Alerts;
