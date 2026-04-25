import { useEffect, useMemo, useState } from "react";

const progressOptions = [
  "content_in_progress",
  "submitted_for_review",
  "approved",
  "completed",
];

const campaignStatusOptions = ["pending", "running", "completed"];

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString();
}

export default function Dashboard({
  currentUser,
  campaigns,
  selectedCampaign,
  progressItems,
  participants = [],
  onSelectCampaign,
  onCreateCampaign,
  onRefreshProgress,
  onUpdateCampaignStatus,
  onUpsertProgress,
}) {
  const [campaignStatus, setCampaignStatus] = useState(selectedCampaign?.status || "pending");
  useEffect(() => {
    setCampaignStatus(selectedCampaign?.status || "pending");
  }, [selectedCampaign]);

  const [creatingCampaign, setCreatingCampaign] = useState(false);
  const [newCampaign, setNewCampaign] = useState({
    name: "",
    description: "",
    budget: "",
    startDate: "",
    endDate: "",
  });

  const [selectedCreatorId, setSelectedCreatorId] = useState("");
  const [selectedProgressStatus, setSelectedProgressStatus] = useState("content_in_progress");
  const [note, setNote] = useState("");

  const [creatorToAdd, setCreatorToAdd] = useState("");

  const creatorsAvailableToAdd = useMemo(() => {
    return participants.filter(
      (user) =>
        user.role === "creator" &&
        !progressItems.some((item) => String(item.creatorId?._id || item.creatorId) === String(user._id))
    );
  }, [participants, progressItems]);

  const stats = useMemo(() => {
    return {
      totalCampaigns: campaigns.length,
      runningCampaigns: campaigns.filter((item) => item.status === "running").length,
      totalCreatorsInCampaign: progressItems.length,
      completedProgress: progressItems.filter((item) => item.progressStatus === "completed").length,
    };
  }, [campaigns, progressItems]);

  const handleCampaignStatusUpdate = async () => {
    if (!selectedCampaign) return;
    await onUpdateCampaignStatus(selectedCampaign._id, {
      status: campaignStatus,
    });
  };

  const handleProgressUpdate = async () => {
    if (!selectedCampaign || !selectedCreatorId) return;

    await onUpsertProgress(selectedCampaign._id, selectedCreatorId, {
      progressStatus: selectedProgressStatus,
      note,
    });

    setNote("");
    await onRefreshProgress(selectedCampaign._id);
  };

  const handleAddCreator = async () => {
    if (!selectedCampaign || !creatorToAdd) return;

    await onUpsertProgress(selectedCampaign._id, creatorToAdd, {
      progressStatus: "content_in_progress",
      note: "Added to campaign",
    });

    setCreatorToAdd("");
    await onRefreshProgress(selectedCampaign._id);
  };

  const handleCreateCampaignSubmit = async (event) => {
    event.preventDefault();
    if (!newCampaign.name || !newCampaign.budget || !newCampaign.startDate || !newCampaign.endDate) {
      return;
    }

    setCreatingCampaign(true);
    const created = await onCreateCampaign({
      name: newCampaign.name,
      description: newCampaign.description,
      budget: Number(newCampaign.budget),
      startDate: newCampaign.startDate,
      endDate: newCampaign.endDate,
      status: "pending",
    });

    if (created) {
      setNewCampaign({
        name: "",
        description: "",
        budget: "",
        startDate: "",
        endDate: "",
      });
    }
    setCreatingCampaign(false);
  };

  return (
    <div className="p-6 text-slate-100 space-y-4">
      <div className="bg-slate-900/90 rounded-xl p-4 border border-slate-800">
        <h2 className="text-2xl font-semibold">Campaign Dashboard</h2>
      </div>

      {currentUser.role === "brand" && (
        <form
          onSubmit={handleCreateCampaignSubmit}
          className="rounded-xl bg-slate-900/90 border border-slate-800 p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Brand Actions: Tao campaign moi</h3>
          </div>

          <div className="grid md:grid-cols-2 gap-3">
            <input
              value={newCampaign.name}
              onChange={(e) => setNewCampaign((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="Ten campaign"
              className="rounded bg-slate-800 border border-slate-700 p-2"
              required
            />
            <input
              type="number"
              min="0"
              value={newCampaign.budget}
              onChange={(e) => setNewCampaign((prev) => ({ ...prev, budget: e.target.value }))}
              placeholder="Budget (VND)"
              className="rounded bg-slate-800 border border-slate-700 p-2"
              required
            />
            <input
              type="date"
              value={newCampaign.startDate}
              onChange={(e) => setNewCampaign((prev) => ({ ...prev, startDate: e.target.value }))}
              className="rounded bg-slate-800 border border-slate-700 p-2"
              required
            />
            <input
              type="date"
              value={newCampaign.endDate}
              onChange={(e) => setNewCampaign((prev) => ({ ...prev, endDate: e.target.value }))}
              className="rounded bg-slate-800 border border-slate-700 p-2"
              required
            />
          </div>

          <textarea
            rows={3}
            value={newCampaign.description}
            onChange={(e) => setNewCampaign((prev) => ({ ...prev, description: e.target.value }))}
            placeholder="Mo ta campaign"
            className="w-full rounded bg-slate-800 border border-slate-700 p-2"
          />

          <button
            type="submit"
            disabled={creatingCampaign}
            className="px-4 py-2 rounded bg-cyan-600 hover:bg-cyan-500 disabled:opacity-60"
          >
            {creatingCampaign ? "Dang tao..." : "Tao campaign"}
          </button>
        </form>
      )}

      <div className="grid md:grid-cols-4 gap-3">
        <div className="rounded-lg bg-slate-900 border border-slate-800 p-3">
          <p className="text-xs text-slate-400">Tong campaign</p>
          <p className="text-xl font-semibold">{stats.totalCampaigns}</p>
        </div>
        <div className="rounded-lg bg-slate-900 border border-slate-800 p-3">
          <p className="text-xs text-slate-400">Campaign dang chay</p>
          <p className="text-xl font-semibold">{stats.runningCampaigns}</p>
        </div>
        <div className="rounded-lg bg-slate-900 border border-slate-800 p-3">
          <p className="text-xs text-slate-400">Creator trong campaign</p>
          <p className="text-xl font-semibold">{stats.totalCreatorsInCampaign}</p>
        </div>
        <div className="rounded-lg bg-slate-900 border border-slate-800 p-3">
          <p className="text-xs text-slate-400">Tien do hoan thanh</p>
          <p className="text-xl font-semibold">{stats.completedProgress}</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1.4fr,1fr] gap-4">
        <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-4 space-y-4">
          <div className="flex flex-wrap gap-2 items-center justify-between">
            <h3 className="font-semibold">Danh sach campaign</h3>
            <button
              onClick={() => selectedCampaign && onRefreshProgress(selectedCampaign._id)}
              className="px-3 py-1 rounded bg-slate-700 hover:bg-slate-600 text-sm"
            >
              Refresh
            </button>
          </div>

          <div className="space-y-2">
            {campaigns.length === 0 && (
              <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-400">
                {currentUser.role === "brand"
                  ? "Ban chua co campaign nao. Hay tao campaign moi o Brand Actions ben tren."
                  : "Chua co campaign nao hien thi. Vui long doi brand tao campaign."
                }
              </div>
            )}

            {campaigns.map((campaign) => (
              <button
                key={campaign._id}
                onClick={() => onSelectCampaign(campaign._id)}
                className={`w-full text-left p-3 rounded-lg border ${
                  selectedCampaign?._id === campaign._id
                    ? "bg-cyan-900/30 border-cyan-700"
                    : "bg-slate-900 border-slate-800 hover:bg-slate-800"
                }`}
              >
                <p className="font-medium">{campaign.name}</p>
                <p className="text-xs text-slate-400">
                  {campaign.status} | {formatDate(campaign.startDate)} - {formatDate(campaign.endDate)}
                </p>
                <p className="text-xs text-slate-400">Budget: {campaign.budget?.toLocaleString()} VND</p>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-4 space-y-4">
          {!selectedCampaign ? (
            <p className="text-slate-400">Chon campaign de quan ly chi tiet.</p>
          ) : (
            <>
              <div>
                <h3 className="font-semibold">{selectedCampaign.name}</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Brand: {selectedCampaign.brandId?.name || "Unknown"}
                </p>
              </div>

              {currentUser.role === "brand" && (
                <div className="space-y-2 border border-slate-800 rounded-lg p-3 bg-slate-950/50">
                  <p className="text-sm text-slate-300">Cap nhat trang thai campaign</p>
                  <div className="flex gap-2">
                    <select
                      value={campaignStatus}
                      onChange={(e) => setCampaignStatus(e.target.value)}
                      className="flex-1 rounded bg-slate-800 border border-slate-700 p-2"
                    >
                      {campaignStatusOptions.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={handleCampaignStatusUpdate}
                      className="px-3 py-2 rounded bg-cyan-600 hover:bg-cyan-500"
                    >
                      Update
                    </button>
                  </div>
                </div>
              )}

              {currentUser.role === "brand" && creatorsAvailableToAdd.length > 0 && (
                <div className="space-y-2 border border-slate-800 rounded-lg p-3 bg-slate-950/50">
                  <p className="text-sm text-slate-300">Them Creator vao Campaign</p>
                  <div className="flex gap-2">
                    <select
                      value={creatorToAdd}
                      onChange={(e) => setCreatorToAdd(e.target.value)}
                      className="flex-1 rounded bg-slate-800 border border-slate-700 p-2"
                    >
                      <option value="">-- Chon creator --</option>
                      {creatorsAvailableToAdd.map((user) => (
                        <option key={user._id} value={user._id}>
                          {user.name} ({user.email})
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={handleAddCreator}
                      className="px-3 py-2 rounded bg-emerald-600 hover:bg-emerald-500"
                    >
                      Add
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-2 border border-slate-800 rounded-lg p-3 bg-slate-950/50">
                <p className="text-sm text-slate-300">Danh sach tien do creator</p>
                {progressItems.length === 0 && (
                  <p className="text-sm text-slate-500">Campaign nay chua co creator tham gia.</p>
                )}
                {progressItems.map((item) => (
                  <div key={item._id} className="rounded bg-slate-900 border border-slate-800 p-2 text-sm">
                    <p>{item.creatorId?.name || "Unknown creator"}</p>
                    <p className="text-slate-400">{item.progressStatus}</p>
                    {item.note && <p className="text-slate-500 text-xs mt-1">Note: {item.note}</p>}
                  </div>
                ))}
              </div>

              {currentUser.role === "brand" && progressItems.length > 0 && (
                <div className="space-y-2 border border-slate-800 rounded-lg p-3 bg-slate-950/50">
                  <p className="text-sm text-slate-300">Cap nhat tien do creator</p>
                  <select
                    value={selectedCreatorId}
                    onChange={(e) => setSelectedCreatorId(e.target.value)}
                    className="w-full rounded bg-slate-800 border border-slate-700 p-2"
                  >
                    <option value="">-- Chon creator --</option>
                    {progressItems.map((item) => (
                      <option key={item._id} value={item.creatorId?._id}>
                        {item.creatorId?.name}
                      </option>
                    ))}
                  </select>

                  <select
                    value={selectedProgressStatus}
                    onChange={(e) => setSelectedProgressStatus(e.target.value)}
                    className="w-full rounded bg-slate-800 border border-slate-700 p-2"
                  >
                    {progressOptions.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>

                  <textarea
                    rows={3}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Ghi chu"
                    className="w-full rounded bg-slate-800 border border-slate-700 p-2"
                  />

                  <button
                    onClick={handleProgressUpdate}
                    className="w-full py-2 rounded bg-emerald-600 hover:bg-emerald-500"
                  >
                    Luu tien do
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
