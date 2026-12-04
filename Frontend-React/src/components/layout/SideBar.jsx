
const navigationItems = [
  { id: "overview", label: "Overview", icon: "◫" },
  { id: "body-map", label: "Body Map", icon: "♙" },
  { id: "vitals", label: "Vitals", icon: "♡" },
  { id: "health-history", label: "Health History", icon: "◷" },
  { id: "report-problem", label: "Report a Problem", icon: "⚑" },
  { id: "astra-assist", label: "ASTRA Assist", icon: "✧" }
];

function SideBar({ activePage, onNavigate }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-heading">
        <span>MISSION CONTROL</span>
      </div>

      <nav className="sidebar-navigation">
        {navigationItems.map((item) => (
          <button
            key={item.id}
            className={`nav-item ${
              activePage === item.id ? "active" : ""
            }`}
            onClick={() => onNavigate(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <span>ASTRA SYSTEMS</span>
        <span>OFFLINE-FIRST PLATFORM</span>
      </div>
    </aside>
  );
}

export default SideBar;
