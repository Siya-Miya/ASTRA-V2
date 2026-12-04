import BodyMapWorkspace from "../components/BodyMap/BodyMapWorkspace";

function BodyMap({ readings = [], alerts = [], initialSelectedRegion = "chest" }) {
  return (
    <section className="body-map-page">
      <div className="overview-heading">
        <div>
          <span className="eyebrow">MISSION CONTROL / CREW HEALTH</span>
          <h1>Body Map</h1>
          <p>Select a region to inspect its associated monitoring metrics, recent readings, trends, and linked alerts.</p>
        </div>
      </div>
      <section className="overview-panel body-map-page-panel">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">ANATOMICAL MONITORING</span>
            <h2>Crew anatomical overview</h2>
          </div>
          <span className="panel-status">ILLUSTRATIVE VIEW</span>
        </div>
        <BodyMapWorkspace
          readings={readings}
          alerts={alerts}
          initialSelectedRegion={initialSelectedRegion}
        />
      </section>
    </section>
  );
}

export default BodyMap;
