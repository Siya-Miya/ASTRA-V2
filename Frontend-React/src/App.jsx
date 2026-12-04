
import { useState } from "react";

import TopBar from "./components/layout/TopBar";
import SideBar from "./components/layout/SideBar";
import Workspace from "./components/layout/Workspace";

import Overview from "./pages/Overview";

function App() {
  const [activePage, setActivePage] = useState("overview");

  function renderPage() {
    switch (activePage) {
      case "overview":
        return <Overview />;

      default:
        return (
          <section>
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
        <SideBar
          activePage={activePage}
          onNavigate={setActivePage}
        />

        <Workspace>
          {renderPage()}
        </Workspace>
      </div>
    </div>
  );
}

export default App;
