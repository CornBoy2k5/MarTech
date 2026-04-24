import { useMemo, useState } from "react";

function formatTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return date.toLocaleString();
}

export default function Chat({
  currentUser,
  selectedCampaign,
  participants,
  messages,
  onJoinCampaign,
  onSendMessage,
}) {
  const [receiverId, setReceiverId] = useState("");
  const [content, setContent] = useState("");

  const receiverOptions = useMemo(() => {
    return participants.filter((item) => String(item._id) !== String(currentUser?._id));
  }, [participants, currentUser]);

  const handleSend = async () => {
    if (!selectedCampaign || !receiverId || !content.trim()) {
      return;
    }

    await onSendMessage({
      campaignId: selectedCampaign._id,
      receiverId,
      content: content.trim(),
    });

    setContent("");
  };

  return (
    <div className="p-6 text-slate-100 space-y-4">
      <div className="bg-slate-900/90 rounded-xl p-4 border border-slate-800">
        <h2 className="text-xl font-semibold">Chat Realtime</h2>
        <p className="text-sm text-slate-400 mt-1">
          Chon campaign de vao room va nhan tin nhan realtime.
        </p>
      </div>

      {selectedCampaign ? (
        <div className="bg-slate-900/90 rounded-xl p-4 border border-slate-800 space-y-4">
          <div className="flex flex-wrap gap-3 items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">Campaign</p>
              <p className="font-semibold">{selectedCampaign.name}</p>
            </div>

            <button
              onClick={() => onJoinCampaign(selectedCampaign._id)}
              className="px-3 py-2 rounded bg-cyan-600 hover:bg-cyan-500"
            >
              Join campaign room
            </button>
          </div>

          <div className="grid md:grid-cols-[1fr,2fr] gap-4">
            <div className="space-y-2">
              <label className="text-sm text-slate-300">Nguoi nhan</label>
              <select
                value={receiverId}
                onChange={(e) => setReceiverId(e.target.value)}
                className="w-full rounded bg-slate-800 border border-slate-700 p-2"
              >
                <option value="">-- Chon nguoi nhan --</option>
                {receiverOptions.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.name} ({item.role})
                  </option>
                ))}
              </select>

              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={5}
                placeholder="Nhap noi dung tin nhan"
                className="w-full rounded bg-slate-800 border border-slate-700 p-2"
              />

              <button
                onClick={handleSend}
                className="w-full py-2 rounded bg-emerald-600 hover:bg-emerald-500"
              >
                Gui tin nhan
              </button>
            </div>

            <div className="rounded bg-slate-950 border border-slate-800 p-3 h-[420px] overflow-y-auto space-y-3">
              {messages.length === 0 && (
                <p className="text-sm text-slate-500">Chua co tin nhan trong campaign nay.</p>
              )}

              {messages.map((message) => {
                const isMine = String(message.senderId?._id || message.senderId) === String(currentUser._id);

                return (
                  <div
                    key={message._id}
                    className={`rounded-lg p-3 border ${
                      isMine
                        ? "bg-emerald-900/40 border-emerald-700"
                        : "bg-slate-900 border-slate-700"
                    }`}
                  >
                    <p className="text-xs text-slate-400 mb-1">
                      {message.senderId?.name || "Unknown"} {" -> "} {message.receiverId?.name || "Unknown"}
                    </p>
                    <p>{message.content}</p>
                    <p className="text-[11px] text-slate-500 mt-1">{formatTime(message.createdAt)}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-slate-900/90 rounded-xl p-4 border border-slate-800 text-slate-400">
          Vui long chon campaign o menu Dashboard de bat dau chat.
        </div>
      )}
    </div>
  );
}
