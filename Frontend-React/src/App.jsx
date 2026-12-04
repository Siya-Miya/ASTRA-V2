import { useState } from "react";

import TopBar from "./components/layout/TopBar";
import SideBar from "./components/layout/SideBar";
import Workspace from "./components/layout/Workspace";

import Overview from "./pages/Overview";
import BodyMap from "./pages/BodyMap";

function App() {
  const [activePage, setActivePage] = useState("overview");

  function renderPage() {
    switch (activePage) {
      case "overview":
        return <Overview onOpenBodyMap={() => setActivePage("body-map")} />;

      case "body-map":
        return <BodyMap />;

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
      <TopBar />

      <div className="app-body">
        <SideBar activePage={activePage} onNavigate={setActivePage} />

        <Workspace>{renderPage()}</Workspace>
      </div>
    </div>
  );
}

export default App;
