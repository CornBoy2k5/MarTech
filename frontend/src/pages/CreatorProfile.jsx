export default function CreatorProfile({ currentUser, campaigns, progressItems }) {
  const joinedCampaigns = currentUser?.role === "creator"
    ? progressItems.length
    : campaigns.filter((item) => String(item.brandId?._id) === String(currentUser?._id)).length;

  return (
    <div className="p-6 text-slate-100 space-y-4">
      <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5">
        <h2 className="text-2xl font-semibold">Profile</h2>
        <p className="text-sm text-slate-400 mt-1">Thong tin tai khoan dang dang nhap</p>
      </div>

      <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5">
        <div className="flex flex-col md:flex-row gap-4 md:items-center">
          <img
            src={currentUser?.avatarUrl || "https://i.pravatar.cc/120"}
            alt="avatar"
            className="w-24 h-24 rounded-full border border-slate-700 object-cover"
          />
          <div>
            <p className="text-xl font-semibold">{currentUser?.name}</p>
            <p className="text-slate-300 text-sm mt-1">{currentUser?.email}</p>
            <p className="text-slate-400 text-sm mt-1">Role: {currentUser?.role}</p>
            <p className="text-slate-400 text-sm mt-2 max-w-2xl">{currentUser?.bio || "No bio"}</p>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-3">
        <div className="rounded-lg bg-slate-900 border border-slate-800 p-4">
          <p className="text-sm text-slate-400">Campaign lien quan</p>
          <p className="text-2xl font-semibold">{joinedCampaigns}</p>
        </div>
        <div className="rounded-lg bg-slate-900 border border-slate-800 p-4">
          <p className="text-sm text-slate-400">Campaign dang chay</p>
          <p className="text-2xl font-semibold">
            {campaigns.filter((item) => item.status === "running").length}
          </p>
        </div>
        <div className="rounded-lg bg-slate-900 border border-slate-800 p-4">
          <p className="text-sm text-slate-400">Tien do hoan thanh</p>
          <p className="text-2xl font-semibold">
            {progressItems.filter((item) => item.progressStatus === "completed").length}
          </p>
        </div>
      </div>
    </div>
  );
}
