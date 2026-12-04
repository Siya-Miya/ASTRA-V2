import { useMemo, useState } from "react";
import { bodyRegions } from "../../data/bodyRegions";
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
  const initialRegion =
    bodyRegions.find((item) => item.id === initialSelectedRegion) ||
    bodyRegions.find((item) => item.id === "chest") ||
    bodyRegions[0];

  const [view, setView] = useState(initialRegion?.view || "front");
  const [selectedRegion, setSelectedRegion] = useState(initialRegion?.id || "chest");
  const selectedDetails = bodyRegions.find((region) => region.id === selectedRegion) || null;

  const regionStatuses = useMemo(() => {
    const statuses = {};
    const chestMetrics = bodyRegions.find((region) => region.id === "chest")?.metrics || [];
    const linkedAlerts = alerts.filter((alert) =>
      alert.status !== "resolved" &&
      chestMetrics.some((metric) => alert.alert_type?.startsWith(metric))
    );
    if (linkedAlerts.some((alert) => alert.severity === "critical")) statuses.chest = "critical";
    else if (linkedAlerts.some((alert) => alert.severity === "warning")) statuses.chest = "warning";
    return statuses;
  }, [alerts]);

  function handleRegionSelect(regionId) {
    if (regionId === "head") {
      setView("head");
      setSelectedRegion("head-forehead");
      onSelectedRegionChange?.("head-forehead");
      return;
    }
    setSelectedRegion(regionId);
    onSelectedRegionChange?.(regionId);
  }

  function handleViewChange(nextView) {
    setView(nextView);
    if (nextView === "front" || nextView === "back") {
      const firstRegion = bodyRegions.find((region) => region.view === nextView && region.id !== "head");
      if (firstRegion) {
        setSelectedRegion(firstRegion.id);
        onSelectedRegionChange?.(firstRegion.id);
      }
    }
  }

  function handleHeadBack() {
    setView("front");
    setSelectedRegion("head");
    onSelectedRegionChange?.("head");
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
            onHeadBack={handleHeadBack}
          />
          {view !== "head" && <BodyLegend />}
        </div>
        <RegionDetails
          region={selectedDetails}
          readings={readings}
          regionAlerts={regionAlerts}
          compact={compact}
        />
      </div>
      <p className="body-map-disclaimer">
        Illustrative surface map only. Region selection is for navigation and monitoring context, not diagnosis or anatomical sensor localisation.
      </p>
    </div>
  );
}

export default BodyMapWorkspace;
