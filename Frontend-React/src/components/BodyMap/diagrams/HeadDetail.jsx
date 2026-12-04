import { useLayoutEffect, useRef, useState } from "react";

function HeadDetail({ selectedRegion, zoomed, onRegionSelect, onBack }) {
  const selectedPathRef = useRef(null);
  const [viewBox, setViewBox] = useState("0 0 400 470");
  const areas = [
    { id: "head-forehead", label: "Forehead", path: "M105 90 Q200 35 295 90 L280 155 Q200 130 120 155 Z" },
    { id: "head-left-eye", label: "Left eye", path: "M112 165 Q145 140 177 165 Q145 190 112 165 Z" },
    { id: "head-right-eye", label: "Right eye", path: "M223 165 Q255 140 288 165 Q255 190 223 165 Z" },
    { id: "head-nose", label: "Nose", path: "M185 165 L165 245 Q200 265 235 245 L215 165 Z" },
    { id: "head-mouth", label: "Mouth", path: "M155 285 Q200 265 245 285 Q200 315 155 285 Z" },
    { id: "head-jaw", label: "Jaw", path: "M120 300 Q200 350 280 300 L260 390 Q200 435 140 390 Z" },
    { id: "head-left-ear", label: "Left ear", path: "M90 175 Q55 165 65 235 Q75 270 105 250 Z" },
    { id: "head-right-ear", label: "Right ear", path: "M310 175 Q345 165 335 235 Q325 270 295 250 Z" },
  ];

  useLayoutEffect(() => {
    if (!zoomed) {
      setViewBox("0 0 400 470");
      return;
    }

    const path = selectedPathRef.current;
    if (!path) return;

    const bounds = path.getBBox();
    const width = Math.max(155, bounds.width * 1.8);
    const height = Math.max(155, bounds.height * 1.8);
    const x = bounds.x + bounds.width / 2 - width / 2;
    const y = bounds.y + bounds.height / 2 - height / 2;

    setViewBox([x, y, width, height].join(" "));
  }, [zoomed, selectedRegion]);

  const selectedArea = areas.find((area) => area.id === selectedRegion);

  return (
    <div className="head-detail-view">
      <div className="head-detail-heading">
        <div>
          <span className="eyebrow">ANATOMICAL DETAIL / REGION FOCUS</span>
          <h3>{selectedArea ? selectedArea.label : "Head overview"}</h3>
          <p>{zoomed ? "Focused facial region. Select another region or return to the full body." : "Select a facial region to inspect it more closely."}</p>
        </div>
        <button className="head-detail-back" type="button" onClick={onBack}>← FULL BODY</button>
      </div>
      <svg viewBox={viewBox} className="anatomical-svg head-detail-svg" role="group" aria-label="Selectable front view of head and face">
        <path className="head-silhouette" d="M200 28 C115 28 88 105 95 205 C100 315 145 405 200 420 C255 405 300 315 305 205 C312 105 285 28 200 28 Z" />
        <path className="head-feature-line" d="M105 175 Q75 165 80 225 Q88 270 112 250 M295 175 Q325 165 320 225 Q312 270 288 250 M130 135 Q200 105 270 135 M120 340 Q200 385 280 340" />
        <path className="head-feature-line" d="M120 165 Q145 145 178 165 M222 165 Q255 145 280 165 M200 175 L185 245 Q200 260 215 245 M160 290 Q200 275 240 290" />
        {areas.map((area) => (
          <path
            key={area.id}
            ref={selectedRegion === area.id ? selectedPathRef : null}
            d={area.path}
            className={"head-region " + (selectedRegion === area.id ? "selected" : "")}
            role="button"
            tabIndex="0"
            aria-label={area.label}
            onClick={() => onRegionSelect(area.id)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onRegionSelect(area.id);
              }
            }}
          />
        ))}
      </svg>
      <div className="head-detail-key">
        {areas.map((area) => (
          <button
            key={area.id}
            type="button"
            className={selectedRegion === area.id ? "active" : ""}
            onClick={() => onRegionSelect(area.id)}
          >
            {area.label}
          </button>
        ))}
      </div>
      <p className="head-detail-disclaimer">Illustrative surface map only. Facial regions are navigation labels, not clinical findings or sensor locations.</p>
    </div>
  );
}

export default HeadDetail;
