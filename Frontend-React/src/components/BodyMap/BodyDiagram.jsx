import FrontBody from "./diagrams/FrontBody";
import BackBody from "./diagrams/BackBody";
import HeadDetail from "./diagrams/HeadDetail";

function BodyDiagram({ view, mode, selectedRegion, regionStatuses, onRegionSelect, onBackFromHead }) {
  const diagramProps = { selectedRegion, regionStatuses, onRegionSelect };

  return (
    <div className={`body-diagram body-diagram-${mode} ${view === "head" ? "is-head-detail" : ""}`}>
      {view === "head" ? (
        <HeadDetail
          selectedRegion={selectedRegion}
          onRegionSelect={onRegionSelect}
          onBack={onBackFromHead}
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