import { useCallback, useEffect, useMemo, useState } from "react";

import TopBar from "./components/layout/TopBar";
import SideBar from "./components/layout/SideBar";
import Workspace from "./components/layout/Workspace";

import Overview from "./pages/Overview";
import BodyMap from "./pages/BodyMap";
import Vitals from "./pages/Vitals";
import HealthHistory from "./pages/HealthHistory";
import Alerts from "./pages/Alerts";
import AstraAssist from "./pages/AstraAssist";
import GlobalVoiceAssistant from "./components/voice/GlobalVoiceAssistant";

import {
  acknowledgeAlert,
  getAlerts,
  getCrew,
  getReadings,
  saveReading,
} from "./services/missionApi";

async function fetchMissionData(crewId) {
  return Promise.all([
    getCrew(),
    getReadings(crewId),
    getAlerts(),
  ]);
}

function App() {
  const [activePage, setActivePage] = useState("overview");
  const [selectedBodyRegion, setSelectedBodyRegion] = useState("chest");
  const [crew, setCrew] = useState([]);
  const [selectedCrewId, setSelectedCrewId] = useState(1);
  const [readings, setReadings] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [apiStatus, setApiStatus] = useState("connecting");
  const [apiError, setApiError] = useState("");

  const loadMissionData = useCallback(async () => {
    try {
      const [crewData, readingData, alertResult] = await fetchMissionData(selectedCrewId);

      setCrew(crewData);
      setReadings(readingData);
      setAlerts(alertResult.data || []);

      if (crewData.length > 0 && !crewData.some((member) => member.id === selectedCrewId)) {
        setSelectedCrewId(crewData[0].id);
      }

      setApiStatus("online");
      setApiError("");
    } catch (error) {
      setApiStatus("offline");
      setApiError(error.message || "Could not connect to the ASTRA API.");
    }
  }, [selectedCrewId]);

  useEffect(() => {
    let isCurrentRequest = true;

    async function syncMissionData() {
      try {
        const [crewData, readingData, alertResult] = await fetchMissionData(selectedCrewId);

        if (!isCurrentRequest) return;

        setCrew(crewData);
        setReadings(readingData);
        setAlerts(alertResult.data || []);

        if (crewData.length > 0 && !crewData.some((member) => member.id === selectedCrewId)) {
          setSelectedCrewId(crewData[0].id);
        }

        setApiStatus("online");
        setApiError("");
      } catch (error) {
        if (!isCurrentRequest) return;
        setApiStatus("offline");
        setApiError(error.message || "Could not connect to the ASTRA API.");
      }
    }

    syncMissionData();

    return () => {
      isCurrentRequest = false;
    };
  }, [selectedCrewId]);

  const selectedCrew = useMemo(
    () => crew.find((member) => member.id === selectedCrewId) || null,
    [crew, selectedCrewId]
  );

  const crewAlerts = useMemo(
    () => alerts.filter((alert) => alert.crew_id === selectedCrewId),
    [alerts, selectedCrewId]
  );

  async function handleGenerateDemoTelemetry() {
    const demoReadings = [
      { metric: "heart_rate", value: 74, unit: "bpm" },
      { metric: "oxygen_saturation", value: 98, unit: "%" },
      { metric: "respiratory_rate", value: 16, unit: "breaths/min" },
      { metric: "body_temperature", value: 36.8, unit: "°C" },
    ];

    for (const reading of demoReadings) {
      await saveReading({
        crew_id: selectedCrewId,
        ...reading,
        source: "demo-simulator",
      });
    }

    await loadMissionData();
  }

  async function handleAcknowledgeAlert(alertId) {
    await acknowledgeAlert(alertId);
    await loadMissionData();
  }

  function handleInspectRegion(regionId) {
    setSelectedBodyRegion(regionId);
    setActivePage("body-map");
  }

  function renderPage() {
    const sharedProps = {
      crew: selectedCrew,
      readings,
      alerts: crewAlerts,
      apiStatus,
      apiError,
      onRefresh: loadMissionData,
    };

    switch (activePage) {
      case "overview":
        return (
          <Overview
            {...sharedProps}
            onOpenBodyMap={() => setActivePage("body-map")}
            onOpenAlerts={() => setActivePage("alerts")}
            onOpenVitals={() => setActivePage("vitals")}
            onGenerateDemo={handleGenerateDemoTelemetry}
          />
        );
      case "body-map":
        return (
          <BodyMap
            {...sharedProps}
            initialSelectedRegion={selectedBodyRegion}
          />
        );
      case "vitals":
        return <Vitals {...sharedProps} />;
      case "health-history":
        return <HealthHistory {...sharedProps} />;
      case "astra-assist":
        return <AstraAssist />;
      case "alerts":
        return (
          <Alerts
            {...sharedProps}
            onAcknowledge={handleAcknowledgeAlert}
            onInspectRegion={handleInspectRegion}
          />
        );
      default:
        return (
          <section>
            <span className="eyebrow">MISSION CONTROL</span>
            <h1>Coming Soon</h1>
            <p>This ASTRA section is under development.</p>
          </section>
        );
    }
  }

  return (
    <div className="app">
      <TopBar apiStatus={apiStatus} />
      <div className="app-body">
        <SideBar activePage={activePage} onNavigate={setActivePage} />
        <Workspace>
          <div className="workspace-toolbar">
            <label htmlFor="crew-select">ACTIVE CREW MEMBER</label>
            <select
              id="crew-select"
              value={selectedCrewId}
              onChange={(event) => setSelectedCrewId(Number(event.target.value))}
              disabled={crew.length === 0}
            >
              {crew.length === 0 && <option value={selectedCrewId}>Crew unavailable</option>}
              {crew.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.crew_code} — {member.name}
                </option>
              ))}
            </select>
            <button className="refresh-button" type="button" onClick={loadMissionData}>
              REFRESH DATA
            </button>
          </div>
          {renderPage()}
        </Workspace>
      </div>
      <GlobalVoiceAssistant onNavigate={setActivePage} />
    </div>
  );
}

export default App;
