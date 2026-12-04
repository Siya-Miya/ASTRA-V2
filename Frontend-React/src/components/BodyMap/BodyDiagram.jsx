import FrontBody from "./diagrams/FrontBody";
import BackBody from "./diagrams/BackBody";
import HeadDetail from "./diagrams/HeadDetail";

function BodyDiagram({
  view,
  mode,
  selectedRegion,
  regionStatuses,
  onRegionSelect,
  onHeadBack,
}) {
  const diagramProps = { selectedRegion, regionStatuses, onRegionSelect };

  return (
    <div className={`body-diagram body-diagram-${mode} ${view === "head" ? "body-diagram-head" : ""}`}>
      {view === "head" ? (
        <HeadDetail
          selectedRegion={selectedRegion}
          onRegionSelect={onRegionSelect}
          onBack={onHeadBack}
        />
      ) : view === "front" ? (
        <FrontBody {...diagramProps} />
      ) : (
        <BackBody {...diagramProps} />
      )}
    </div>
  );
}

export default BodyDiagram;
