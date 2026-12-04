import { useState } from "react";
import { bodyRegions } from "../../data/bodyRegions";
import BodyControls from "./BodyControls";
import BodyDiagram from "./BodyDiagram";
import BodyLegend from "./BodyLegend";
import RegionDetails from "./RegionDetails";

function BodyMapWorkspace({ compact = false, onExpand, readings = [], alerts = [] }) {
  const [view, setView] = useState("front");
  const [selectedRegion, setSelectedRegion] = useState("chest");
  const [regionStatuses] = useState({});

  const selectedDetails =
    bodyRegions.find((region) => region.id === selectedRegion) || null;

  function handleViewChange(nextView) {
    setView(nextView);
    const firstRegion = bodyRegions.find((region) => region.view === nextView);
    if (firstRegion) setSelectedRegion(firstRegion.id);
  }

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
            onRegionSelect={setSelectedRegion}
          />
          <BodyLegend />
        </div>
        <RegionDetails
          region={selectedDetails}
          readings={readings}
          alerts={alerts}
          compact={compact}
        />
      </div>
      <p className="body-map-disclaimer">
        Illustrative anatomical navigation only. Crew telemetry is shown as context and is not mapped to body regions or used to make a diagnosis.
      </p>
    </div>
  );
}

export default BodyMapWorkspace;
