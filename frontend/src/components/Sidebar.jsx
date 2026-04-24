export default function Sidebar({
  currentUser,
  page,
  setPage,
  campaigns,
  selectedCampaignId,
  setSelectedCampaignId,
  onLogout,
}) {
  const menu = [
    { id: "dashboard", label: "Dashboard" },
    { id: "chat", label: "Chat" },
    { id: "notifications", label: "Notifications" },
    { id: "profile", label: "Profile" },
  ];

  return (
    <div className="w-72 h-screen bg-slate-950 text-slate-100 p-5 fixed border-r border-slate-800 overflow-y-auto">
      <h1 className="text-xl font-bold mb-1 text-cyan-400">Influencer Platform</h1>
      <p className="text-xs text-slate-400 mb-5">{currentUser?.name} ({currentUser?.role})</p>

      <div className="flex flex-col gap-4">
        {menu.map((item) => (
          <button
            key={item.id}
            onClick={() => setPage(item.id)}
            className={`text-left px-4 py-2 rounded border ${
              page === item.id
                ? "bg-cyan-600 border-cyan-500"
                : "bg-slate-900 border-slate-800 hover:bg-slate-800"
            }`}
          >
            {item.label}
          </button>
        ))}

        <div className="mt-4 p-3 rounded border border-slate-800 bg-slate-900/70">
          <p className="text-sm text-slate-300 mb-2">Campaign hien tai</p>
          <select
            value={selectedCampaignId || ""}
            onChange={(e) => setSelectedCampaignId(e.target.value)}
            className="w-full rounded bg-slate-800 border border-slate-700 p-2 text-sm"
          >
            <option value="">-- Chon campaign --</option>
            {campaigns.map((campaign) => (
              <option key={campaign._id} value={campaign._id}>
                {campaign.name} ({campaign.status})
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={onLogout}
          className="text-left px-4 py-2 rounded bg-rose-700 hover:bg-rose-600 mt-2"
        >
          Logout
        </button>
      </div>
    </div>
  );
}