import BodyMapWorkspace from "../components/BodyMap/BodyMapWorkspace";

function BodyMap() {
  return (
    <section className="body-map-page">
      <div className="overview-heading">
        <div>
          <span className="eyebrow">MISSION CONTROL / CREW HEALTH</span>
          <h1>Body Map</h1>
          <p>Select a body region to inspect its current monitoring status.</p>
        </div>
      </div>
      <section className="overview-panel body-map-page-panel">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">ANATOMICAL MONITORING</span>
            <h2>Crew anatomical overview</h2>
          </div>
          <span className="panel-status">DEMO VIEW</span>
        </div>
        <BodyMapWorkspace />
      </section>
    </section>
  );
}
export default BodyMap;
