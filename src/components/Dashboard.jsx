import { useEffect, useState } from "react";
import api from "../api";
import AITaskGenerator from "./AITaskGenerator";
import CareerCopilot from "./CareerCopilot";

const TIPOS = ["frontend", "backend", "diseñado", "fotografia", "database"];

const ESTADO_STYLES = {
  pendiente: "bg-amber-100 text-amber-800 border-amber-200",
  "en curso": "bg-blue-100 text-blue-800 border-blue-200",
  finalizado: "bg-emerald-100 text-emerald-800 border-emerald-200",
};

export default function Dashboard({ currentUser, onLogout }) {
  // Active Domain Switcher: "tasks" (Project Domain v1) | "career" (Career Copilot Domain v2)
  const [activeDomain, setActiveDomain] = useState("tasks");

  const [tareas, setTareas] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [filtroUsuario, setFiltroUsuario] = useState("");

  const [form, setForm] = useState({
    tarea: "",
    proyecto: "workingbetter",
    descripcion: "",
    tipo: "frontend",
    estado: "pendiente",
    id_usuario: currentUser.id_usuario || 1,
  });

  // Fetch tasks and users from backend API
  const cargarDatos = async (userId = "") => {
    try {
      const url = userId ? `/tareas?id_usuario=${userId}` : "/tareas";
      const [resTareas, resUsuarios] = await Promise.all([
        api.get(url),
        api.get("/usuarios"),
      ]);
      setTareas(resTareas.data.data);
      setUsuarios(resUsuarios.data.data);
    } catch (err) {
      console.error("Error loading board data:", err);
    }
  };

  useEffect(() => {
    cargarDatos(filtroUsuario);
  }, [filtroUsuario]);

  // Create a new task manually
  const handleAddTarea = async (e) => {
    e.preventDefault();
    try {
      await api.post("/tareas", {
        ...form,
        id_usuario: Number(form.id_usuario),
      });
      setForm({ ...form, tarea: "", descripcion: "" });
      cargarDatos(filtroUsuario);
    } catch (err) {
      alert(err.response?.data?.detail || "Error al crear tarea");
    }
  };

  // Update task status
  const handleCambiarEstado = async (idTarea, nuevoEstado) => {
    try {
      await api.put(`/tareas/${idTarea}`, { estado: nuevoEstado });
      cargarDatos(filtroUsuario);
    } catch (err) {
      alert("Error al actualizar estado");
    }
  };

  // Delete a task
  const handleDelete = async (idTarea) => {
    if (!window.confirm("¿Eliminar esta tarea?")) return;
    try {
      await api.delete(`/tareas/${idTarea}`);
      cargarDatos(filtroUsuario);
    } catch (err) {
      alert("Error al eliminar tarea");
    }
  };

  // Clear JWT token and log out
  const handleLogout = () => {
    localStorage.removeItem("wb_token");
    onLogout();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Top Navigation Bar with Multi-Domain Switcher */}
      <header className="bg-white border-b border-slate-200 px-6 py-3.5 flex flex-col md:flex-row gap-3 justify-between items-center shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">
            W
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            WorkingBetter{" "}
            <span className="text-xs font-medium bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full ml-1">
              v3.0 DDD + AI
            </span>
          </h1>
        </div>

        {/* Domain Switcher Pills */}
        <nav className="flex bg-slate-100 p-1 rounded-xl border border-slate-200/80">
          <button
            onClick={() => setActiveDomain("tasks")}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              activeDomain === "tasks"
                ? "bg-white text-blue-600 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            📋 Tablero de Proyectos
          </button>
          <button
            onClick={() => setActiveDomain("career")}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              activeDomain === "career"
                ? "bg-white text-indigo-600 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            🚀 AI Career & Entrevistas
          </button>
        </nav>

        {/* User Info & Logout */}
        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-600">
            Hola,{" "}
            <strong className="text-slate-900">{currentUser.alias}</strong>
          </span>
          <button
            onClick={handleLogout}
            className="text-sm px-3 py-1.5 rounded-md border border-slate-300 hover:bg-slate-100 transition cursor-pointer"
          >
            Cerrar sesión
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6">
        {activeDomain === "career" ? (
          /* ================= DOMAIN 2: AI CAREER COPILOT ================= */
          <CareerCopilot />
        ) : (
          /* ================= DOMAIN 1: PROJECT KANBAN BOARD ================= */
          <>
            <AITaskGenerator onTasksSaved={() => cargarDatos(filtroUsuario)} />

            {/* Action Bar: Add Task + Member Filter */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs mb-6 flex flex-col lg:flex-row gap-4 justify-between items-center">
              <form
                onSubmit={handleAddTarea}
                className="flex flex-wrap gap-2.5 flex-1 w-full"
              >
                <input
                  placeholder="Título de la tarea"
                  value={form.tarea}
                  onChange={(e) => setForm({ ...form, tarea: e.target.value })}
                  required
                  className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  placeholder="Proyecto"
                  value={form.proyecto}
                  onChange={(e) =>
                    setForm({ ...form, proyecto: e.target.value })
                  }
                  required
                  className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm w-36 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  placeholder="Descripción breve"
                  value={form.descripcion}
                  onChange={(e) =>
                    setForm({ ...form, descripcion: e.target.value })
                  }
                  required
                  className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm flex-1 min-w-[180px] focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <select
                  value={form.tipo}
                  onChange={(e) => setForm({ ...form, tipo: e.target.value })}
                  className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm bg-white"
                >
                  {TIPOS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <select
                  value={form.id_usuario}
                  onChange={(e) =>
                    setForm({ ...form, id_usuario: e.target.value })
                  }
                  className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm bg-white"
                >
                  {usuarios.map((u) => (
                    <option key={u.id_usuario} value={u.id_usuario}>
                      {u.nombre_completo}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm px-4 py-1.5 rounded-lg transition cursor-pointer"
                >
                  + Añadir Tarea
                </button>
              </form>

              <div className="flex items-center gap-2 w-full lg:w-auto justify-end border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-100">
                <span className="text-xs font-medium text-slate-500">
                  Filtrar:
                </span>
                <select
                  value={filtroUsuario}
                  onChange={(e) => setFiltroUsuario(e.target.value)}
                  className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm bg-slate-50"
                >
                  <option value="">Todos los miembros</option>
                  {usuarios.map((u) => (
                    <option key={u.id_usuario} value={u.id_usuario}>
                      {u.nombre_completo}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* 5-Column Kanban Board Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {TIPOS.map((tipo) => {
                const tareasColumna = tareas.filter(
                  (t) => t.tipo.toLowerCase() === tipo
                );
                return (
                  <div
                    key={tipo}
                    className="bg-slate-100/80 border border-slate-200/80 rounded-xl p-3 flex flex-col min-h-[480px]"
                  >
                                        <div className="flex justify-between items-center mb-3 px-1">
                      <h3 className="uppercase text-xs font-bold tracking-wider text-slate-600">
                        {tipo}
                      </h3>
                      <span className="bg-slate-200 text-slate-700 text-xs font-semibold px-2 py-0.5 rounded-full">
                        {tareasColumna.length}
                      </span>
                    </div>

                    <div className="space-y-3 flex-1">
                      {tareasColumna.map((t) => (
                        <div
                          key={t.id_tarea}
                          className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-2xs hover:shadow-md transition"
                        >
                          <div className="flex justify-between items-start gap-2 mb-1.5">
                            <h4 className="font-semibold text-sm text-slate-900 leading-snug">
                              {t.nombre_tarea}
                            </h4>
                            <button
                              onClick={() => handleDelete(t.id_tarea)}
                              className="text-slate-400 hover:text-red-500 text-xs cursor-pointer"
                              title="Eliminar"
                            >
                              ✕
                            </button>
                          </div>

                          <p className="text-xs text-slate-600 mb-3 line-clamp-3">
                            {t.descripcion_tarea}
                          </p>

                          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                            <span className="text-[11px] text-slate-500 truncate max-w-[90px]">
                              👤 {t.assigned_to}
                            </span>
                            <select
                              value={t.estado.toLowerCase()}
                              onChange={(e) =>
                                handleCambiarEstado(t.id_tarea, e.target.value)
                              }
                              className={`text-[11px] font-medium px-2 py-0.5 rounded border cursor-pointer ${
                                ESTADO_STYLES[t.estado.toLowerCase()] ||
                                "bg-slate-100 text-slate-700"
                              }`}
                            >
                              <option value="pendiente">Pendiente</option>
                              <option value="en curso">En curso</option>
                              <option value="finalizado">Finalizado</option>
                            </select>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
