
import FrontBody from "./diagrams/FrontBody";
import BackBody from "./diagrams/BackBody";

function BodyDiagram({
  view,
  mode,
  selectedRegion,
  regionStatuses,
  onRegionSelect
}) {
  const diagramProps = {
    selectedRegion,
    regionStatuses,
    onRegionSelect
  };

  return (
    <div className={`body-diagram body-diagram-${mode}`}>
      {view === "front" ? (
        <FrontBody {...diagramProps} />
      ) : (
        <BackBody {...diagramProps} />
      )}
    </div>
  );
}

export default BodyDiagram;
