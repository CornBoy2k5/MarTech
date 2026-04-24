import { useState } from "react";
import { login, register } from "../services/api";

export default function Login({ onLogin, onToast }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [role, setRole] = useState("creator");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setLoading(true);
      setError("");

      let payload;
      if (mode === "register") {
        payload = await register({
          name,
          role,
          email,
          password,
        });
        onToast("Tao tai khoan thanh cong", "success");
      } else {
        payload = await login({ email, password });
        onToast("Dang nhap thanh cong", "success");
      }

      onLogin(payload.user, payload.accessToken || payload.token);
    } catch (submitError) {
      setError(submitError.message);
      onToast(submitError.message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center"
      style={{
        backgroundImage:
          "url('https://images.unsplash.com/photo-1508780709619-79562169bc64')",
      }}
    >
      {/* overlay */}
      <div className="bg-slate-950/75 w-full min-h-screen flex items-center justify-center">

        {/* form */}
        <form
          onSubmit={handleSubmit}
          className="bg-slate-900/95 backdrop-blur-md p-8 rounded-2xl shadow-xl w-[420px] border border-slate-700"
        >

          {/* title */}
          <h2 className="text-2xl font-bold text-center mb-6 text-white">
            {mode === "login" ? "Dang nhap" : "Dang ky"}
          </h2>

          <div className="flex mb-4 rounded overflow-hidden border border-slate-700">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`flex-1 py-2 text-sm ${mode === "login" ? "bg-cyan-600" : "bg-slate-800"}`}
            >
              Dang nhap
            </button>
            <button
              type="button"
              onClick={() => setMode("register")}
              className={`flex-1 py-2 text-sm ${mode === "register" ? "bg-cyan-600" : "bg-slate-800"}`}
            >
              Dang ky
            </button>
          </div>

          {mode === "register" && (
            <>
              <label className="text-sm text-slate-300">Ten hien thi</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full mb-4 mt-1 p-2 rounded bg-slate-800 border border-slate-700"
                placeholder="Nguyen Van A"
                required
              />

              <label className="text-sm text-slate-300">Vai tro</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full mb-4 mt-1 p-2 rounded bg-slate-800 border border-slate-700"
              >
                <option value="brand">Brand</option>
                <option value="creator">Creator</option>
              </select>
            </>
          )}

          <label className="text-sm text-slate-300">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full mb-4 mt-1 p-2 rounded bg-slate-800 border border-slate-700"
            placeholder="you@example.com"
            required
          />

          <label className="text-sm text-slate-300">Mat khau</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full mb-4 mt-1 p-2 rounded bg-slate-800 border border-slate-700"
            placeholder="Nhap mat khau"
            required
          />

          {error && <p className="text-sm text-rose-400 mb-3">{error}</p>}

          {/* main button */}
          <button
            type="submit"
            className="w-full py-2 rounded bg-gradient-to-r from-cyan-500 to-blue-600 hover:scale-105 transition mb-4 disabled:opacity-60"
            disabled={loading}
          >
            {loading
              ? "Dang xu ly..."
              : mode === "login"
                ? "Dang nhap"
                : "Dang ky"}
          </button>

          <p className="text-xs text-slate-400 text-center">
            Tai khoan seed co the dang nhap nhanh voi mat khau 12345678.
          </p>

        </form>
      </div>
    </div>
  );
}