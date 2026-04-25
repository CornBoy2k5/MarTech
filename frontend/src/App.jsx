import { useEffect, useMemo, useRef, useState } from "react";
import Sidebar from "./components/Sidebar";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Chat from "./pages/Chat";
import Notifications from "./pages/Notifications";
import CreatorProfile from "./pages/CreatorProfile";
import {
  createCampaign,
  getAuthToken,
  getCampaignMessages,
  getCampaignProgress,
  getCampaigns,
  getNotifications,
  getUsers,
  logout as apiLogout,
  me,
  markNotificationAsRead,
  setAuthToken,
  sendMessage,
  updateCampaignStatus,
  upsertCreatorProgress,
} from "./services/api";
import { createSocketConnection } from "./services/socket";
import { useToast } from "./components/ToastProvider";

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [bootLoading, setBootLoading] = useState(true);
  const [pageLoading, setPageLoading] = useState(false);
  const [page, setPage] = useState("dashboard");
  const [campaigns, setCampaigns] = useState([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState("");
  const [participants, setParticipants] = useState([]);
  const [progressItems, setProgressItems] = useState([]);
  const [messages, setMessages] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState("");
  const socketRef = useRef(null);
  const { pushToast } = useToast();

  const selectedCampaign = useMemo(
    () => campaigns.find((item) => item._id === selectedCampaignId) || null,
    [campaigns, selectedCampaignId]
  );

  useEffect(() => {
    const bootstrap = async () => {
      const token = getAuthToken();
      if (!token) {
        setBootLoading(false);
        return;
      }

      try {
        const user = await me();
        setCurrentUser(user);
      } catch (_) {
        setAuthToken("");
      } finally {
        setBootLoading(false);
      }
    };

    bootstrap();
  }, []);

  useEffect(() => {
    if (!currentUser) {
      return undefined;
    }

    const socket = createSocketConnection(getAuthToken());
    socketRef.current = socket;

    socket.on("message:new", (message) => {
      if (String(message.campaignId) === String(selectedCampaignId)) {
        setMessages((prev) => {
          if (prev.some((item) => item._id === message._id)) {
            return prev;
          }
          return [message, ...prev];
        });
      }
    });

    socket.on("campaign:message", (message) => {
      if (String(message.campaignId) === String(selectedCampaignId)) {
        setMessages((prev) => {
          if (prev.some((item) => item._id === message._id)) {
            return prev;
          }
          return [message, ...prev];
        });
      }
    });

    socket.on("notification:new", (notification) => {
      setNotifications((prev) => [notification, ...prev]);
      pushToast("Ban co thong bao moi", "info");
    });

    socket.on("campaign:status_changed", (campaign) => {
      setCampaigns((prev) => prev.map((item) => (item._id === campaign._id ? campaign : item)));
    });

    socket.on("campaign:progress_updated", (progress) => {
      if (String(progress.campaignId?._id || progress.campaignId) !== String(selectedCampaignId)) {
        return;
      }

      setProgressItems((prev) => {
        const existingIndex = prev.findIndex(
          (item) => String(item.creatorId?._id || item.creatorId) === String(progress.creatorId?._id || progress.creatorId)
        );

        if (existingIndex === -1) {
          return [progress, ...prev];
        }

        const copy = [...prev];
        copy[existingIndex] = progress;
        return copy;
      });
    });

    socket.on("connect_error", (socketError) => {
      pushToast(socketError.message || "Ket noi realtime that bai", "error");
    });

    return () => {
      socketRef.current = null;
      socket.disconnect();
    };
  }, [currentUser, selectedCampaignId, pushToast]);

  useEffect(() => {
    if (socketRef.current && selectedCampaignId) {
      socketRef.current.emit("campaign:join", { campaignId: selectedCampaignId });
    }
  }, [selectedCampaignId]);

  useEffect(() => {
    if (!currentUser) {
      return;
    }

    const loadInitialData = async () => {
      try {
        setPageLoading(true);
        setError("");
        const [allCampaigns, allUsers, userNotifications] = await Promise.all([
          getCampaigns(),
          getUsers(),
          getNotifications(currentUser._id),
        ]);

        setCampaigns(allCampaigns);
        setParticipants(allUsers);
        setNotifications(userNotifications);

        if (allCampaigns.length > 0) {
          setSelectedCampaignId((prev) => prev || allCampaigns[0]._id);
        }
      } catch (loadError) {
        setError(loadError.message);
        pushToast(loadError.message, "error");
      } finally {
        setPageLoading(false);
      }
    };

    loadInitialData();
  }, [currentUser, pushToast]);

  useEffect(() => {
    if (!selectedCampaignId) {
      setProgressItems([]);
      setMessages([]);
      return;
    }

    const loadCampaignDetails = async () => {
      try {
        setPageLoading(true);
        const [campaignProgress, campaignMessages] = await Promise.all([
          getCampaignProgress(selectedCampaignId),
          getCampaignMessages(selectedCampaignId, 50),
        ]);

        setProgressItems(campaignProgress);
        setMessages(campaignMessages);
      } catch (loadError) {
        setError(loadError.message);
        pushToast(loadError.message, "error");
      } finally {
        setPageLoading(false);
      }
    };

    loadCampaignDetails();
  }, [selectedCampaignId, pushToast]);

  const handleUpdateCampaignStatus = async (campaignId, payload) => {
    try {
      const updated = await updateCampaignStatus(campaignId, payload);
      setCampaigns((prev) => prev.map((item) => (item._id === updated._id ? updated : item)));
      pushToast("Cap nhat trang thai thanh cong", "success");
    } catch (updateError) {
      setError(updateError.message);
      pushToast(updateError.message, "error");
    }
  };

  const handleCreateCampaign = async (payload) => {
    try {
      const created = await createCampaign(payload);
      setCampaigns((prev) => [created, ...prev]);
      setSelectedCampaignId(created._id);
      pushToast("Tao campaign thanh cong", "success");
      return created;
    } catch (createError) {
      setError(createError.message);
      pushToast(createError.message, "error");
      return null;
    }
  };

  const handleUpsertProgress = async (campaignId, creatorId, payload) => {
    try {
      const updated = await upsertCreatorProgress(campaignId, creatorId, payload);

      setProgressItems((prev) => {
        const existingIndex = prev.findIndex(
          (item) => String(item.creatorId?._id || item.creatorId) === String(updated.creatorId?._id || updated.creatorId)
        );
        if (existingIndex === -1) {
          return [updated, ...prev];
        }
        const copy = [...prev];
        copy[existingIndex] = updated;
        return copy;
      });
      pushToast("Cap nhat tien do thanh cong", "success");
    } catch (progressError) {
      setError(progressError.message);
      pushToast(progressError.message, "error");
    }
  };

  const handleSendMessage = async (payload) => {
    try {
      const { message, notification } = await sendMessage(payload);

      if (String(message.campaignId) === String(selectedCampaignId)) {
        setMessages((prev) => [message, ...prev]);
      }

      if (String(notification.userId) === String(currentUser._id)) {
        setNotifications((prev) => [notification, ...prev]);
      }
      pushToast("Gui tin nhan thanh cong", "success");
    } catch (messageError) {
      setError(messageError.message);
      pushToast(messageError.message, "error");
    }
  };

  const handleMarkRead = async (notificationId) => {
    try {
      const updated = await markNotificationAsRead(notificationId);
      setNotifications((prev) => prev.map((item) => (item._id === updated._id ? updated : item)));
    } catch (notificationError) {
      setError(notificationError.message);
      pushToast(notificationError.message, "error");
    }
  };

  const handleRefreshProgress = async (campaignId) => {
    try {
      const data = await getCampaignProgress(campaignId);
      setProgressItems(data);
      pushToast("Da refresh tien do", "info");
    } catch (refreshError) {
      setError(refreshError.message);
      pushToast(refreshError.message, "error");
    }
  };

  if (bootLoading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-200 flex items-center justify-center">
        Dang tai phien dang nhap...
      </div>
    );
  }

  if (!currentUser) {
    return (
      <Login
        onLogin={(user, token) => {
          setAuthToken(token);
          setCurrentUser(user);
        }}
        onToast={pushToast}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-950">
      <Sidebar
        currentUser={currentUser}
        page={page}
        setPage={setPage}
        campaigns={campaigns}
        selectedCampaignId={selectedCampaignId}
        setSelectedCampaignId={setSelectedCampaignId}
        onLogout={() => {
          apiLogout().catch(() => {});
          setAuthToken("");
          setCurrentUser(null);
          setPage("dashboard");
          setCampaigns([]);
          setSelectedCampaignId("");
          setParticipants([]);
          setProgressItems([]);
          setMessages([]);
          setNotifications([]);
          setError("");
        }}
      />

      <main className="ml-72 min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
        {error && (
          <div className="px-6 pt-4">
            <div className="rounded-lg bg-rose-900/30 border border-rose-700 text-rose-200 p-3 text-sm">
              {error}
            </div>
          </div>
        )}

        {pageLoading && (
          <div className="px-6 pt-4">
            <div className="rounded-lg bg-slate-800/70 border border-slate-700 text-slate-200 p-3 text-sm">
              Dang tai du lieu...
            </div>
          </div>
        )}

        {page === "dashboard" && (
          <Dashboard
            currentUser={currentUser}
            campaigns={campaigns}
            selectedCampaign={selectedCampaign}
            progressItems={progressItems}
            participants={participants}
            onSelectCampaign={setSelectedCampaignId}
            onCreateCampaign={handleCreateCampaign}
            onRefreshProgress={handleRefreshProgress}
            onUpdateCampaignStatus={handleUpdateCampaignStatus}
            onUpsertProgress={handleUpsertProgress}
          />
        )}

        {page === "chat" && (
          <Chat
            currentUser={currentUser}
            selectedCampaign={selectedCampaign}
            participants={participants}
            messages={messages}
            onJoinCampaign={(campaignId) => {
              if (socketRef.current) {
                socketRef.current.emit("campaign:join", { campaignId });
              }
            }}
            onSendMessage={handleSendMessage}
          />
        )}

        {page === "notifications" && (
          <Notifications notifications={notifications} onMarkRead={handleMarkRead} />
        )}

        {page === "profile" && (
          <CreatorProfile
            currentUser={currentUser}
            campaigns={campaigns}
            progressItems={progressItems}
          />
        )}
      </main>
    </div>
  );
}

export default App;
