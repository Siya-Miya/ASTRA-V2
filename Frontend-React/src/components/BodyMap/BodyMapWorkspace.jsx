import { useEffect, useMemo, useState } from "react";
import { bodyRegions } from "../../data/bodyRegions";
import { metricDefinitions } from "../../data/missionData";
import BodyControls from "./BodyControls";
import BodyDiagram from "./BodyDiagram";
import BodyLegend from "./BodyLegend";
import RegionDetails from "./RegionDetails";

function BodyMapWorkspace({
  compact = false,
  onExpand,
  readings = [],
  alerts = [],
  initialSelectedRegion = "chest",
  onSelectedRegionChange,
}) {
  const [view, setView] = useState("front");
  const [selectedRegion, setSelectedRegion] = useState(initialSelectedRegion);

  useEffect(() => {
    if (initialSelectedRegion) {
      const region = bodyRegions.find((item) => item.id === initialSelectedRegion);
      if (region) {
        setSelectedRegion(region.id);
        setView(region.view);
      }
    }
  }, [initialSelectedRegion]);

  const selectedDetails = bodyRegions.find((region) => region.id === selectedRegion) || null;

  const regionStatuses = useMemo(() => {
    const statuses = {};
    const chestMetrics = bodyRegions.find((region) => region.id === "chest")?.metrics || [];
    const linkedAlerts = alerts.filter((alert) =>
      alert.status !== "resolved" &&
      chestMetrics.some((metric) => alert.alert_type?.startsWith(metric))
    );
    if (linkedAlerts.some((alert) => alert.severity === "critical")) {
      statuses.chest = "critical";
    } else if (linkedAlerts.some((alert) => alert.severity === "warning")) {
      statuses.chest = "warning";
    }
    return statuses;
  }, [alerts]);

  function handleRegionSelect(regionId) {
    setSelectedRegion(regionId);
    onSelectedRegionChange?.(regionId);
  }

  function handleViewChange(nextView) {
    setView(nextView);
    const firstRegion = bodyRegions.find((region) => region.view === nextView);
    if (firstRegion) handleRegionSelect(firstRegion.id);
  }

  function handleInspectAlert(alert) {
    const metric = metricDefinitions.find((item) => alert.alert_type?.startsWith(item.id));
    const region = metric && bodyRegions.find((item) => item.metrics.includes(metric.id));
    if (region) {
      setView(region.view);
      handleRegionSelect(region.id);
    }
  }

  const regionAlerts = alerts.filter((alert) =>
    alert.status !== "resolved" &&
    (selectedDetails?.metrics || []).some((metric) => alert.alert_type?.startsWith(metric))
  );

  return (
    <div className={`body-map-workspace ${compact ? "is-compact" : "is-full"}`}>
      <div className="body-map-toolbar">
        <BodyControls view={view} onViewChange={handleViewChange} />
        {compact && (
          <button className="body-map-expand" type="button" onClick={onExpand}>
            OPEN BODY MAP <span aria-hidden="true">↗</span>
          </button>
        )}
      </div>
      <div className="body-map-content">
        <div className="body-map-visual">
          <BodyDiagram
            view={view}
            mode={compact ? "compact" : "full"}
            selectedRegion={selectedRegion}
            regionStatuses={regionStatuses}
            onRegionSelect={handleRegionSelect}
          />
          <BodyLegend />
        </div>
        <RegionDetails
          region={selectedDetails}
          readings={readings}
          alerts={alerts}
          regionAlerts={regionAlerts}
          onInspectAlert={handleInspectAlert}
          compact={compact}
        />
      </div>
      <p className="body-map-disclaimer">
        Illustrative navigation only. Highlighting indicates an alert associated with a monitoring metric, not a sensor location, anatomical finding, or diagnosis.
      </p>
    </div>
  );
}

export default BodyMapWorkspace;
