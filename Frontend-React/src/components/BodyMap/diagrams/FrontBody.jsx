function FrontBody({ selectedRegion, regionStatuses, onRegionSelect }) {
  const renderRegion = (regionId, path) => (
    <path
      key={regionId}
      d={path}
      className={`body-region status-${regionStatuses[regionId] || "normal"} ${selectedRegion === regionId ? "selected" : ""}`}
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
    <svg viewBox="0 0 400 820" className="anatomical-svg" xmlns="http://www.w3.org/2000/svg" role="group" aria-label="Front anatomical body diagram">
      <defs>
        <linearGradient id="frontBodyFill" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#17364d" stopOpacity=".78" />
          <stop offset="1" stopColor="#0b1d30" stopOpacity=".92" />
        </linearGradient>
      </defs>
      <path className="body-silhouette" fill="url(#frontBodyFill)" d="M160 42 Q200 15 240 42 Q263 62 258 112 Q254 145 230 160 L232 188 Q270 178 295 202 Q318 226 328 292 L350 390 Q354 416 335 423 Q317 428 307 405 L280 315 L270 270 L268 385 Q286 435 278 485 L270 595 L263 735 Q260 765 239 765 Q218 765 216 739 L207 605 L200 520 L193 605 L184 739 Q182 765 161 765 Q140 765 137 735 L130 595 L122 485 Q114 435 132 385 L132 270 L120 315 L93 405 Q83 428 65 423 Q46 416 50 390 L72 292 Q82 226 105 202 Q130 178 168 188 L170 160 Q146 145 142 112 Q137 62 160 42 Z" />
      <path className="body-detail-line" d="M170 160 Q200 176 230 160 M168 188 Q200 215 232 188 M132 270 Q200 292 268 270 M132 385 Q200 405 268 385 M122 485 Q200 510 278 485 M200 215 L200 385 M150 240 Q175 225 195 242 M205 242 Q225 225 250 240 M150 320 Q200 340 250 320 M160 390 Q200 410 240 390" />
      {renderRegion("head", "M160 42 Q200 15 240 42 Q263 62 258 112 Q254 145 230 160 Q200 177 170 160 Q146 145 142 112 Q137 62 160 42 Z")}
      {renderRegion("neck", "M170 145 Q200 165 230 145 L232 190 Q200 208 168 190 Z")}
      {renderRegion("left-shoulder", "M168 188 Q140 175 112 200 L132 270 L170 245 Z")}
      {renderRegion("right-shoulder", "M232 188 Q260 175 288 200 L268 270 L230 245 Z")}
      {renderRegion("chest", "M132 220 Q200 245 268 220 L268 320 Q200 345 132 320 Z")}
      {renderRegion("abdomen", "M132 320 Q200 345 268 320 L268 405 Q200 425 132 405 Z")}
      {renderRegion("pelvis", "M132 405 Q200 425 268 405 L278 485 Q200 510 122 485 Z")}
      {renderRegion("left-upper-arm", "M112 200 Q92 210 82 275 L72 330 L112 345 L132 270 Z")}
      {renderRegion("right-upper-arm", "M288 200 Q308 210 318 275 L328 330 L288 345 L268 270 Z")}
      {renderRegion("left-forearm", "M72 330 L112 345 L91 405 Q83 428 65 423 Q46 416 50 390 Z")}
      {renderRegion("right-forearm", "M328 330 L288 345 L309 405 Q317 428 335 423 Q354 416 350 390 Z")}
      {renderRegion("left-hand", "M50 390 Q45 420 57 445 Q67 457 78 443 L91 405 L65 423 Z")}
      {renderRegion("right-hand", "M350 390 Q355 420 343 445 Q333 457 322 443 L309 405 L335 423 Z")}
      {renderRegion("left-thigh", "M122 485 Q160 500 200 500 L193 610 L130 610 Z")}
      {renderRegion("right-thigh", "M200 500 Q240 500 278 485 L270 610 L207 610 Z")}
      {renderRegion("left-lower-leg", "M130 610 L193 610 L184 735 Q182 765 161 765 Q140 765 137 735 Z")}
      {renderRegion("right-lower-leg", "M207 610 L270 610 L263 735 Q260 765 239 765 Q218 765 216 739 Z")}
      {renderRegion("left-foot", "M137 735 Q160 752 184 735 L190 780 Q175 795 135 790 Q120 785 137 735 Z")}
      {renderRegion("right-foot", "M216 739 Q240 752 263 735 L265 790 Q225 795 210 780 Z")}
    </svg>
  );
}

export default FrontBody;
