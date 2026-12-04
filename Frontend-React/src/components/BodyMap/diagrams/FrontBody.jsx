
function FrontBody({ selectedRegion, regionStatuses, onRegionSelect }) {
  const getRegionClass = (regionId) => {
    const status = regionStatuses[regionId] || "normal";
    const selected = selectedRegion === regionId;

    return `body-region status-${status} ${
      selected ? "selected" : ""
    }`;
  };

  const renderRegion = (regionId, path) => (
    <path
      key={regionId}
      id={regionId}
      d={path}
      className={getRegionClass(regionId)}
      onClick={() => onRegionSelect(regionId)}
      role="button"
      tabIndex="0"
      aria-label={regionId.replaceAll("-", " ")}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onRegionSelect(regionId);
        }
      }}
    />
  );

  return (
    <svg
      viewBox="0 0 400 700"
      className="anatomical-svg"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Front anatomical body diagram"
      role="group"
    >
      {/* Head */}
      {renderRegion(
        "head",
        "M170 35 C170 12 230 12 230 35 L234 83 C234 111 166 111 166 83 Z"
      )}

      {/* Neck */}
      {renderRegion(
        "neck",
        "M180 105 L220 105 L225 145 L175 145 Z"
      )}

      {/* Torso */}
      {renderRegion(
        "chest",
        "M145 145 C165 130 235 130 255 145 L275 260 L125 260 Z"
      )}

      {renderRegion(
        "abdomen",
        "M125 260 L275 260 L265 365 L135 365 Z"
      )}

      {renderRegion(
        "pelvis",
        "M135 365 L265 365 L280 425 L120 425 Z"
      )}

      {/* Arms */}
      {renderRegion(
        "left-upper-arm",
        "M145 145 L105 160 L65 285 L100 300 L155 210 Z"
      )}

      {renderRegion(
        "right-upper-arm",
        "M255 145 L295 160 L335 285 L300 300 L245 210 Z"
      )}

      {renderRegion(
        "left-forearm",
        "M65 285 L100 300 L90 410 L50 400 Z"
      )}

      {renderRegion(
        "right-forearm",
        "M335 285 L300 300 L310 410 L350 400 Z"
      )}

      {/* Legs */}
      {renderRegion(
        "left-thigh",
        "M120 425 L200 425 L195 555 L125 555 Z"
      )}

      {renderRegion(
        "right-thigh",
        "M200 425 L280 425 L275 555 L205 555 Z"
      )}

    </svg>
  );
}

export default FrontBody;
