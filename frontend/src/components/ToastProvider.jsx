import { createContext, useContext, useMemo, useState } from "react";

const ToastContext = createContext(null);

function createId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const pushToast = (message, type = "info") => {
    const id = createId();
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  };

  const value = useMemo(() => ({ pushToast }), []);

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div className="fixed top-4 right-4 z-[1000] flex flex-col gap-2 w-[320px] max-w-[90vw]">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`rounded-lg border p-3 text-sm shadow-lg ${
              toast.type === "error"
                ? "bg-rose-900/90 border-rose-700 text-rose-100"
                : toast.type === "success"
                  ? "bg-emerald-900/90 border-emerald-700 text-emerald-100"
                  : "bg-slate-900/90 border-slate-700 text-slate-100"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <p>{toast.message}</p>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-xs opacity-80 hover:opacity-100"
              >
                x
              </button>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return context;
}
