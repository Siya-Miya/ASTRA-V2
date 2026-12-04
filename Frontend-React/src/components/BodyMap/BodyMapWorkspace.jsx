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
  onFocusChange,
}) {
  const initialRegion =
    bodyRegions.find((item) => item.id === initialSelectedRegion) ||
    bodyRegions.find((item) => item.id === "chest") ||
    bodyRegions[0];

  const [view, setView] = useState(initialRegion?.view || "front");
  const [selectedRegion, setSelectedRegion] = useState(initialRegion?.id || "chest");
  const [focused, setFocused] = useState(false);
  const [faceZoomed, setFaceZoomed] = useState(false);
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
      setFaceZoomed(false);
      setFocused(true);
      onSelectedRegionChange?.("head-forehead");
      onFocusChange?.("head-forehead");
      return;
    }

    if (regionId.startsWith("head-")) setFaceZoomed(true);

    setSelectedRegion(regionId);
    setFocused(true);
    onSelectedRegionChange?.(regionId);
    onFocusChange?.(regionId);
  }

  function handleViewChange(nextView) {
    setView(nextView);
    setFocused(false);
    setFaceZoomed(false);
    onFocusChange?.(null);

    if (nextView === "front" || nextView === "back") {
      const firstRegion = bodyRegions.find((region) => region.view === nextView && region.id !== "head");
      if (firstRegion) {
        setSelectedRegion(firstRegion.id);
        onSelectedRegionChange?.(firstRegion.id);
      }
    }
  }

  function handleResetFocus() {
    setFocused(false);
    onFocusChange?.(null);
  }

  function handleHeadBack() {
    setView("front");
    setSelectedRegion("head");
    setFocused(false);
    setFaceZoomed(false);
    onSelectedRegionChange?.("head");
    onFocusChange?.(null);
  }

  return (
    <div className={"body-map-workspace " + (compact ? "is-compact" : "is-full") + (focused ? " is-focused" : "")}>
      <div className="body-map-toolbar">
        <BodyControls
          view={view}
          focused={focused}
          onViewChange={handleViewChange}
          onResetFocus={handleResetFocus}
        />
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
            mode={compact && !focused ? "compact" : "full"}
            focused={focused}
            faceZoomed={faceZoomed}
            selectedRegion={selectedRegion}
            regionStatuses={regionStatuses}
            onRegionSelect={handleRegionSelect}
            onHeadBack={handleHeadBack}
          />
          {view !== "head" && !focused && <BodyLegend />}
        </div>
        {!(compact && !focused) && (
          <RegionDetails
            region={selectedDetails}
            readings={readings}
            focused={focused}
          />
        )}
      </div>
      <p className="body-map-disclaimer">
        Illustrative surface map only. Region selection is for navigation and monitoring context, not diagnosis or anatomical sensor localisation.
      </p>
    </div>
  );
}

export default BodyMapWorkspace;
