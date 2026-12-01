import { useState, useEffect } from "react";
import api from "../api";
import { GoogleLogin } from "@react-oauth/google";

export default function Login({ onLoginSuccess }) {
  const [isRegister, setIsRegister] = useState(false);

  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");

  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [email, setEmail] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Listen for the `?code=` parameter returned by the GitHub OAuth callback
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    if (code) {
      window.history.replaceState({}, document.title, window.location.pathname);

      setLoading(true);
      api
        .post("/auth/github", { code })
        .then((res) => {
          if (res.data.status === "success") {
            localStorage.setItem("wb_token", res.data.token);
            onLoginSuccess(res.data.data);
          }
        })
        .catch((err) => {
          setError(
            err.response?.data?.detail || "Error al iniciar sesión con GitHub"
          );
        })
        .finally(() => setLoading(false));
    }
  }, []);

  // Handle account login or registration submissions
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = isRegister
        ? await api.post("/register", {
            nombre,
            apellido,
            email,
            alias: user,
            password: pass,
          })
        : await api.post("/login", { user, pass });

      if (res.data.status === "success") {
        localStorage.setItem("wb_token", res.data.token);
        onLoginSuccess(res.data.data);
      }
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          err.response?.data?.message ||
          (isRegister ? "Error al registrar usuario" : "Error al iniciar sesión")
      );
    } finally {
      setLoading(false);
    }
  };

  //  Google OAuth 2.0 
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

  // Redirect to the official GitHub authorization page (split and concatenated to prevent the long URL from being truncated)
  const handleGitHubRedirect = () => {
    const githubClientId = import.meta.env.VITE_GITHUB_CLIENT_ID;
    const redirectUri = window.location.origin;
    const ghHost = "https://github.com";
    const ghPath = "/login/oauth/authorize";
    window.location.href = `${ghHost}${ghPath}?client_id=${githubClientId}&redirect_uri=${redirectUri}&scope=user:email`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-50 to-indigo-100 flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-100 p-8">
        {/* Logo and title */}
        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-12 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center text-white text-2xl font-extrabold shadow-md mb-3">
            W
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Working Better
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isRegister
              ? "Crea tu cuenta para gestionar proyectos con IA"
              : "Formulario de Inicio de Sesión"}
          </p>
        </div>

        {/* error info */}
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm flex items-center gap-2">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* form area */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Nombre
                  </label>
                  <input
                    type="text"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    required
                    placeholder="Ej. Ana"
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Apellido
                  </label>
                  <input
                    type="text"
                    value={apellido}
                    onChange={(e) => setApellido(e.target.value)}
                    required
                    placeholder="Ej. García"
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Correo Electrónico
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="correo@ejemplo.com"
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Usuario
            </label>
            <input
              type="text"
              value={user}
              onChange={(e) => setUser(e.target.value)}
              required
              placeholder="Tu alias de usuario"
              className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Contraseña
            </label>
            <input
              type="password"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              required
              placeholder="••••••••"
              className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold rounded-lg text-sm shadow-sm transition cursor-pointer"
          >
            {loading
              ? "Procesando..."
              : isRegister
              ? "Crear Cuenta"
              : "Ingresar"}
          </button>
        </form>

        {/* Separator line */}
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200"></div>
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-3 text-slate-400 font-medium">
              o continúa con
            </span>
          </div>
        </div>

        {/* Google & GitHub Third-Party Login Buttons */}
        <div className="flex flex-col items-center gap-3">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => setError("Falló la autenticación con Google")}
            ux_mode="popup"
            shape="rectangular"
            size="large"
            width="320"
          />

          <button
            type="button"
            onClick={handleGitHubRedirect}
            disabled={loading}
            className="w-[320px] h-[40px] bg-slate-900 hover:bg-slate-800 text-white font-medium text-sm rounded-[4px] flex items-center justify-center gap-2.5 shadow-xs transition cursor-pointer"
          >
            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
            </svg>
            <span>Continuar con GitHub</span>
          </button>
        </div>

        {/* Login/Register toggle link at the bottom */}
        <div className="mt-6 text-center text-sm text-slate-600">
          {isRegister ? (
            <>
              ¿Ya tienes cuenta?{" "}
              <button
                type="button"
                onClick={() => {
                  setIsRegister(false);
                  setError("");
                }}
                className="text-blue-600 hover:text-blue-700 font-semibold hover:underline cursor-pointer"
              >
                Inicia sesión aquí
              </button>
            </>
          ) : (
            <>
              ¿No tienes cuenta?{" "}
              <button
                type="button"
                onClick={() => {
                  setIsRegister(true);
                  setError("");
                }}
                className="text-blue-600 hover:text-blue-700 font-semibold hover:underline cursor-pointer"
              >
                Regístrate aquí
              </button>
            </>
          )}
        </div>
      </div>

      {/* Footer Copyright Information */}
      <footer className="mt-8 text-center text-xs text-slate-500">
        © 2026 Working Better. Todos los derechos reservados.
      </footer>
    </div>
  );
}
