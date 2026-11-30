import { useState } from "react";
import api from "../api";
import { GoogleLogin } from "@react-oauth/google";

export default function Login({ onLoginSuccess }) {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await api.post("/login", { user, pass });
      if (res.data.status === "success") {
        localStorage.setItem("wb_token", res.data.token);
        onLoginSuccess(res.data.data);
      }
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          err.response?.data?.message ||
          "Error al iniciar sesión"
      );
    } finally {
      setLoading(false);
    }
  };

  // 处理 Google 登录回调（必须放在 return 外面）
  const handleGoogleSuccess = async (credentialResponse) => {
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/auth/google", {
        credential: credentialResponse.credential,
      });
      if (res.data.status === "success") {
        localStorage.setItem("wb_token", res.data.token);
        onLoginSuccess(res.data.data);
      }
    } catch (err) {
      setError(
        err.response?.data?.detail || "Error al iniciar sesión con Google"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        maxWidth: "380px",
        margin: "80px auto",
        padding: "24px",
        border: "1px solid #ddd",
        borderRadius: "8px",
      }}
    >
      <h2 style={{ textAlign: "center", marginBottom: "20px" }}>
        WorkingBetter (React)
      </h2>
      {error && (
        <div style={{ color: "red", marginBottom: "12px", fontSize: "14px" }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "12px" }}>
          <label>Usuario (Alias)</label>
          <input
            type="text"
            value={user}
            onChange={(e) => setUser(e.target.value)}
            required
            style={{
              width: "100%",
              padding: "8px",
              marginTop: "4px",
              boxSizing: "border-box",
            }}
          />
        </div>
        <div style={{ marginBottom: "16px" }}>
          <label>Contraseña</label>
          <input
            type="password"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            required
            style={{
              width: "100%",
              padding: "8px",
              marginTop: "4px",
              boxSizing: "border-box",
            }}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          style={{
            width: "100%",
            padding: "10px",
            background: "#2563eb",
            color: "#fff",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          {loading ? "Entrando..." : "Iniciar Sesión"}
        </button>
      </form>

      {/* 分隔线 + Google OAuth2 登录按钮 */}
      <div
        style={{
          margin: "20px 0",
          textAlign: "center",
          color: "#888",
          fontSize: "13px",
        }}
      >
        — o continúa con —
      </div>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <GoogleLogin
          onSuccess={handleGoogleSuccess}
          onError={() => setError("Fallo la autenticación con Google")}
          useOneTap
        />
      </div>
    </div>
  );
}
