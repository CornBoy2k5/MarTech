function formatTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return date.toLocaleString();
}

export default function Notifications({ notifications, onMarkRead }) {
  return (
    <div className="p-6 text-slate-100 space-y-4">
      <div className="bg-slate-900/90 rounded-xl p-4 border border-slate-800">
        <h2 className="text-xl font-semibold">Notifications</h2>
        <p className="text-sm text-slate-400 mt-1">Thong bao realtime va lich su thong bao.</p>
      </div>

      <div className="space-y-3">
        {notifications.length === 0 && (
          <div className="bg-slate-900/90 rounded-xl p-4 border border-slate-800 text-slate-400">
            Chua co thong bao nao.
          </div>
        )}

        {notifications.map((item) => (
          <div
            key={item._id}
            className={`rounded-xl border p-4 ${
              item.isRead
                ? "bg-slate-900/70 border-slate-800"
                : "bg-amber-900/20 border-amber-700"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-medium">{item.content}</p>
                <p className="text-xs text-slate-400 mt-1">
                  Type: {item.type} | {formatTime(item.createdAt)}
                </p>
              </div>

              {!item.isRead && (
                <button
                  onClick={() => onMarkRead(item._id)}
                  className="px-3 py-1 rounded bg-amber-600 hover:bg-amber-500 text-sm"
                >
                  Danh dau da doc
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
