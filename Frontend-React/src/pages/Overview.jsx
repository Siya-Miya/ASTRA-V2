import { useState } from "react";
import BodyMapWorkspace from "../components/BodyMap/BodyMapWorkspace";
import { bodyRegions } from "../data/bodyRegions";
import { metricDefinitions, latestReadingsByMetric, metricAlertStatus, formatRecordedAt } from "../data/missionData";

function Overview({
  crew,
  readings,
  alerts,
  apiStatus,
  apiError,
  onOpenBodyMap,
  onOpenAlerts,
  onOpenVitals,
  onGenerateDemo,
}) {
  const [generating, setGenerating] = useState(false);
  const [actionError, setActionError] = useState("");
  const [focusedRegion, setFocusedRegion] = useState(null);
  const latest = latestReadingsByMetric(readings);
  const activeAlerts = alerts.filter((alert) => alert.status !== "resolved");
  const connectionLabel = apiStatus === "online"
    ? "API CONNECTED"
    : apiStatus === "connecting" ? "CONNECTING" : "API OFFLINE";
  const focusedRegionName = bodyRegions.find((region) => region.id === focusedRegion)?.name || "Selected region";

  async function handleGenerateDemo() {
    setGenerating(true);
    setActionError("");
    try {
      await onGenerateDemo();
    } catch (error) {
      setActionError(error.message || "Could not save demo telemetry.");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <section className="overview-page">
      <div className="overview-heading">
        <div>
          <span className="eyebrow">{focusedRegion ? "MISSION CONTROL / ANATOMICAL FOCUS" : "MISSION CONTROL / CREW HEALTH"}</span>
          <h1>{focusedRegion ? "Anatomical Focus" : "Mission Overview"}</h1>
          <p>
            {focusedRegion
              ? "Focused review: " + focusedRegionName + ". Return to the full body to inspect another region."
              : (crew ? crew.name + " · " + crew.role + " · " + crew.crew_code : "Select a crew member to inspect monitoring data.")}
          </p>
        </div>
        {!focusedRegion && (
          <div className="mission-day">
            <span>DATA CONNECTION</span>
            <strong>{connectionLabel}</strong>
          </div>
        )}
      </div>

      {!focusedRegion && (
        <div className={"alert-banner " + (apiStatus === "offline" ? "connection-warning" : "")}>
          <div className="alert-banner-indicator"></div>
          <div>
            <strong>{apiStatus === "online" ? "MISSION DATA AVAILABLE" : apiStatus === "connecting" ? "CONNECTING TO MISSION API" : "MISSION API UNAVAILABLE"}</strong>
            <p>{apiStatus === "online" ? "Displaying records retrieved from the ASTRA database." : apiError || "Waiting for the Express backend on port 3000."}</p>
          </div>
          <span className="alert-count">{activeAlerts.length} ACTIVE ALERTS</span>
        </div>
      )}

      {actionError && <p className="inline-error" role="alert">{actionError}</p>}

      <div className={"overview-grid" + (focusedRegion ? " is-region-focused" : "")}>
        <section className={"overview-panel body-panel" + (focusedRegion ? " is-focused" : "")}>
          <div className="panel-heading">
            <div>
              <span className="eyebrow">{focusedRegion ? "REGION INSPECTION" : "ANATOMICAL MONITORING"}</span>
              <h2>{focusedRegion ? focusedRegionName + " detail" : "Crew Body Overview"}</h2>
            </div>
            <button className="text-action" type="button" onClick={onOpenBodyMap}>
              {focusedRegion ? "OPEN FULL BODY MAP ↗" : "OPEN BODY MAP ↗"}
            </button>
          </div>
          <BodyMapWorkspace
            compact={!focusedRegion}
            onExpand={onOpenBodyMap}
            readings={readings}
            alerts={alerts}
            onFocusChange={setFocusedRegion}
          />
        </section>

        {!focusedRegion && (
          <>
            <section className="overview-panel vitals-panel">
              <div className="panel-heading">
                <div>
                  <span className="eyebrow">PHYSIOLOGICAL DATA</span>
                  <h2>Latest Vital Signs</h2>
                </div>
                <span className="panel-status">{readings.length} RECORDS</span>
              </div>
              <div className="vital-list">
                {metricDefinitions.map((metric) => {
                  const reading = latest[metric.id];
                  const status = metricAlertStatus(metric.id, alerts);
                  return (
                    <div className="vital-card" key={metric.id}>
                      <span>{metric.label.toUpperCase()}</span>
                      <strong>{reading ? reading.value : "—"} <small>{reading?.unit || metric.shortUnit}</small></strong>
                      <p className={"vital-status status-" + status}>
                        {reading ? (status === "normal" ? "Recorded · no linked active alert" : status + " alert active") : "No reading recorded"}
                      </p>
                      {reading && <small className="vital-time">{formatRecordedAt(reading.recorded_at)}</small>}
                    </div>
                  );
                })}
              </div>
              <button className="text-action panel-link" type="button" onClick={onOpenVitals}>VIEW ALL VITALS ↗</button>
            </section>

            <section className="overview-panel alerts-panel">
              <div className="panel-heading">
                <div>
                  <span className="eyebrow">MONITORING EVENTS</span>
                  <h2>Recent Alerts</h2>
                </div>
                <button className="text-action" type="button" onClick={onOpenAlerts}>VIEW ALL ↗</button>
              </div>
              {activeAlerts.length === 0 ? (
                <div className="empty-state">
                  <span>NO ACTIVE ALERTS</span>
                  <p>No unresolved alert records are currently stored for this crew member.</p>
                </div>
              ) : (
                <div className="overview-alert-list">
                  {activeAlerts.slice(0, 3).map((alert) => (
                    <article className="overview-alert-item" key={alert.id}>
                      <span className={"severity-tag severity-" + alert.severity}>{alert.severity}</span>
                      <div>
                        <strong>{alert.alert_type.replaceAll("_", " ")}</strong>
                        <p>{alert.message}</p>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>

      {!focusedRegion && (
        <>
          <section className="overview-panel simulator-panel">
            <div>
              <span className="eyebrow">DEVELOPMENT / TEST DATA</span>
              <h2>Telemetry Simulator</h2>
              <p>Save one clearly labelled demo reading for each vital sign to check the dashboard and history views.</p>
            </div>
            <button className="action-button" type="button" onClick={handleGenerateDemo} disabled={generating || apiStatus !== "online"}>
              {generating ? "SAVING DEMO DATA..." : "GENERATE DEMO TELEMETRY"}
            </button>
          </section>
          <p className="data-disclaimer">Demo telemetry is not real astronaut data, validated medical information, or a live sensor feed. Missing readings are shown as unavailable, not normal.</p>
        </>
      )}
    </section>
  );
}

export default Overview;
