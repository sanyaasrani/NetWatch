

const menuItems = [
  { icon: "◫", label: "Overview" },
  { icon: "⌁", label: "Live Traffic" },
  { icon: "▦", label: "Analytics" },
  { icon: "▣", label: "Devices" },
  { icon: "⚠", label: "Security Alerts" },
];

function Sidebar({ activePage, setActivePage }) {
  return (
    <aside className="w-64 min-h-screen shrink-0 bg-slate-900 border-r border-slate-800 p-6">

      <h1 className="text-2xl font-bold text-teal-400 mb-2">
        NETWATCH
      </h1>

      <p className="text-xs text-slate-500 mb-10">
        NETWORK INTELLIGENCE
      </p>

      <p className="text-xs text-slate-500 mb-4">
        MAIN MENU
      </p>

      <nav className="space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.label}
            onClick={() => setActivePage(item.label)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition ${
              activePage === item.label
                ? "bg-teal-500/10 text-teal-400"
                : "text-slate-400 hover:bg-slate-800"
            }`}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="mt-16 border-t border-slate-800 pt-5">
        <p className="text-xs text-slate-500">
          SYSTEM STATUS
        </p>

        <p className="text-sm text-green-400 mt-3">
          ● Backend Connected
        </p>
      </div>

    </aside>
  );
}

export default Sidebar;
