import { useState } from "react";
import api from "../api";

function AITaskGenerator({ onTasksSaved }) {
  const [requirement, setRequirement] = useState("");
  const [proyectoNombre, setProyectoNombre] = useState("Proyecto General");
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // 1.Using FastAPI for AI-powered decomposition
  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!requirement.trim()) return;

    setLoading(true);
    setError("");
    setSuggestions([]);

    try {
      const res = await api.post("/ai/breakdown", { requirement });
      setSuggestions(res.data.tasks || []);
    } catch (err) {
      setError(err.response?.data?.detail || "AI analysis request failed; please check the backend or the API key.");
    } finally {
      setLoading(false);
    }
  };

  // 2. Save AI-generated subtasks to MySQL with a single click
  const handleSaveAll = async () => {
    if (suggestions.length === 0) return;
    setSaving(true);
    try {
      await api.post("/tareas/batch", {
        proyecto_nombre: proyectoNombre,
        tasks: suggestions,
      });
      setSuggestions([]);
      setRequirement("");
      // Notify the parent component (Dashboard) to re-fetch the latest task list.
      if (onTasksSaved) onTasksSaved();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to save task");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-100 rounded-xl p-6 mb-6 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-bold text-indigo-900">
          ✨AI-Powered Requirements Breakdown Assistant
        </h3>
        <span className="text-xs bg-indigo-100 text-indigo-700 px-2.5 py-1 rounded-full font-medium">
          Powered by FastAPI + LLM
        </span>
      </div>

      {/* Requirement Input Form */}
      <form onSubmit={handleGenerate} className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={proyectoNombre}
          onChange={(e) => setProyectoNombre(e.target.value)}
          placeholder="Name of the associated project"
          className="sm:w-48 bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
        />
        <input
          type="text"
          value={requirement}
          onChange={(e) => setRequirement(e.target.value)}
          placeholder="Enter a vague requirement, for example: implement a forgot passwoord and email-based reset feature for users...."
          className="flex-1 bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-medium px-5 py-2 rounded-lg text-sm transition cursor-pointer"
        >
          {loading ? "AI Considering a spin-off..." : "Generate subtasks"}
        </button>
      </form>

      {error && <p className="text-red-600 text-sm mt-3">{error}</p>}

      {/* Preview AI Analysis Results */}
      {suggestions.length > 0 && (
        <div className="mt-5">
          <div className="flex justify-between items-center mb-3">
            <span className="text-sm font-semibold text-gray-700">
              AI It is suggested to break it down as follows: {suggestions.length} subtasks：
            </span>
            <button
              onClick={handleSaveAll}
              disabled={saving}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium px-4 py-2 rounded-lg transition cursor-pointer"
            >
              {saving ? "Writing to the database..." : "✅ Import all tasks to the board with one click"}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {suggestions.map((task, index) => (
              <div
                key={index}
                className="bg-white border border-gray-200 rounded-lg p-3.5 shadow-xs"
              >
                <div className="flex justify-between items-start gap-2 mb-1">
                  <h4 className="font-semibold text-gray-800 text-sm">
                    {task.nombre_tarea}
                  </h4>
                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded font-medium shrink-0">
                    {task.tipo}
                  </span>
                </div>
                <p className="text-xs text-gray-600 leading-relaxed">
                  {task.descripcion_tarea}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default AITaskGenerator;
