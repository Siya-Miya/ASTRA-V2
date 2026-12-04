import { useLayoutEffect, useRef, useState } from "react";

function BackBody({ selectedRegion, regionStatuses, onRegionSelect, focused }) {
  const selectedPathRef = useRef(null);
  const [viewBox, setViewBox] = useState("0 0 400 700");

  useLayoutEffect(() => {
    if (!focused) {
      setViewBox("0 0 400 700");
      return;
    }

    const path = selectedPathRef.current;
    if (!path) return;

    const bounds = path.getBBox();
    const width = Math.max(155, bounds.width * 1.8);
    const height = Math.max(175, bounds.height * 1.8);
    const x = bounds.x + bounds.width / 2 - width / 2;
    const y = bounds.y + bounds.height / 2 - height / 2;

    setViewBox([x, y, width, height].join(" "));
  }, [focused, selectedRegion]);

  const getRegionClass = (regionId) => {
    const status = regionStatuses[regionId] || "normal";
    return "body-region status-" + status + (selectedRegion === regionId ? " selected" : "");
  };

  const renderRegion = (regionId, path) => (
    <path
      key={regionId}
      ref={selectedRegion === regionId ? selectedPathRef : null}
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
    <svg viewBox={viewBox} className="anatomical-svg" xmlns="http://www.w3.org/2000/svg" aria-label="Back anatomical body diagram" role="group">
      <defs>
        <linearGradient id="bodyBaseBack" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#18364d" />
          <stop offset="100%" stopColor="#0b1c2c" />
        </linearGradient>
      </defs>
      <path className="body-silhouette" fill="url(#bodyBaseBack)" d="M170 34 C170 10 230 10 230 34 L234 82 Q234 103 218 112 L222 139 Q250 137 270 154 Q292 169 300 207 L342 330 Q350 352 330 362 Q313 369 303 347 L270 270 L280 402 Q282 423 270 440 L264 568 Q264 590 248 594 L246 645 Q245 662 225 662 L205 662 L204 594 L196 594 L195 662 L175 662 Q155 662 154 645 L152 594 Q136 590 136 568 L130 440 Q118 423 120 402 L130 270 L97 347 Q87 369 70 362 Q50 352 58 330 L100 207 Q108 169 130 154 Q150 137 178 139 L182 112 Q166 103 166 82 Z" />
      {renderRegion("head", "M170 35 C170 12 230 12 230 35 L234 83 Q232 108 200 112 Q168 108 166 83 Z")}
      {renderRegion("neck", "M180 108 Q200 118 220 108 L224 150 Q200 163 176 150 Z")}
      {renderRegion("left-shoulder", "M143 151 Q119 139 101 164 L130 224 L164 184 Z")}
      {renderRegion("right-shoulder", "M257 151 Q281 139 299 164 L270 224 L236 184 Z")}
      {renderRegion("upper-back", "M143 151 Q200 165 257 151 L275 260 Q200 282 125 260 Z")}
      {renderRegion("lower-back", "M125 260 Q200 282 275 260 L267 370 Q200 386 133 370 Z")}
      {renderRegion("pelvis", "M133 370 Q200 386 267 370 L280 426 Q240 447 200 440 Q160 447 120 426 Z")}
      {renderRegion("left-upper-arm", "M143 151 Q119 158 105 190 L65 325 Q60 344 78 352 Q95 359 103 338 L155 222 Z")}
      {renderRegion("right-upper-arm", "M257 151 Q281 158 295 190 L335 325 Q340 344 322 352 Q305 359 297 338 L245 222 Z")}
      {renderRegion("left-forearm", "M65 325 L103 338 L91 430 Q88 449 69 445 Q51 440 54 421 Z")}
      {renderRegion("right-forearm", "M335 325 L297 338 L309 430 Q312 449 331 445 Q349 440 346 421 Z")}
      {renderRegion("left-hand", "M54 421 Q43 430 39 454 L43 482 Q47 495 58 487 L65 464 L68 495 Q72 507 82 497 L83 466 L89 489 Q100 498 103 480 L91 430 Z")}
      {renderRegion("right-hand", "M346 421 Q357 430 361 454 L357 482 Q353 495 342 487 L335 464 L332 495 Q328 507 318 497 L317 466 L311 489 Q300 498 297 480 L309 430 Z")}
      {renderRegion("left-thigh", "M120 426 Q160 447 200 440 L198 535 Q177 553 132 548 Z")}
      {renderRegion("right-thigh", "M200 440 Q240 447 280 426 L268 548 Q223 553 202 535 Z")}
      {renderRegion("left-lower-leg", "M132 548 Q165 558 198 535 L195 631 Q178 644 151 631 Z")}
      {renderRegion("right-lower-leg", "M202 535 Q235 558 268 548 L249 631 Q222 644 205 631 Z")}
      {renderRegion("left-foot", "M151 631 Q174 644 195 631 L195 661 L145 665 Q132 663 139 650 Z")}
      {renderRegion("right-foot", "M205 631 Q226 644 249 631 L261 650 Q268 663 255 665 L205 661 Z")}
    </svg>
  );
}

export default BackBody;
