import { useState, useEffect } from "react";
import api from "../api";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Sparkles,
  FileText,
  MessageSquare,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Send,
} from "lucide-react";

export default function CareerCopilot() {
  // Sub-navigation state within Career Domain: "analyze" | "interview" | "history"
  const [subTab, setSubTab] = useState("analyze");

  // Resume analysis form state
  const [jobTitle, setJobTitle] = useState("");
  const [jdText, setJdText] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisRecord, setAnalysisRecord] = useState(null);

  // Mock interview state
  const [answers, setAnswers] = useState(["", "", "", "", ""]);
  const [evaluating, setEvaluating] = useState(false);
  const [interviewRecord, setInterviewRecord] = useState(null);

  // Historical records for Recharts visualization
  const [history, setHistory] = useState({ analyses: [], interviews: [] });
  const [error, setError] = useState("");

  // Load historical data on mount
  const fetchHistory = async () => {
    try {
      const res = await api.get("/v2/career/history");
      setHistory(res.data);
      // Pre-load latest analysis if none is active
      if (!analysisRecord && res.data.analyses?.length > 0) {
        setAnalysisRecord(res.data.analyses[0]);
      }
      // Pre-load latest interview evaluation if none is active
      if (!interviewRecord && res.data.interviews?.length > 0) {
        const latest = res.data.interviews[res.data.interviews.length - 1];
        setInterviewRecord(latest);
      }
    } catch (err) {
      console.error("Failed to fetch career history:", err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  // 1. Submit Resume & JD to FastAPI v2/career/analyze
  const handleAnalyze = async (e) => {
    e.preventDefault();
    setError("");
    setAnalyzing(true);
    try {
      const res = await api.post("/v2/career/analyze", {
        job_title: jobTitle,
        jd_text: jdText,
        resume_text: resumeText,
      });
      setAnalysisRecord(res.data);
      setAnswers(["", "", "", "", ""]);
      setInterviewRecord(null);
      fetchHistory();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Error al analizar el CV con IA"
      );
    } finally {
      setAnalyzing(false);
    }
  };

  // 2. Submit 5 Mock Interview answers to FastAPI v2/career/interview/evaluate
  const handleEvaluateInterview = async (e) => {
    e.preventDefault();
    if (!analysisRecord) return;
    setError("");
    setEvaluating(true);

    const questions = analysisRecord.result.tailored_questions;
    const payload = questions.map((q, idx) => ({
      question: q,
      user_answer: answers[idx] || "Sin respuesta.",
    }));

    try {
      const res = await api.post("/v2/career/interview/evaluate", {
        analysis_id: analysisRecord.id,
        answers: payload,
      });
      setInterviewRecord(res.data);
      fetchHistory();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Error al evaluar la entrevista"
      );
    } finally {
      setEvaluating(false);
    }
  };

  // Transform radar_dimensions dictionary into array format required by Recharts
  const radarData = interviewRecord?.result?.radar_dimensions
    ? Object.entries(interviewRecord.result.radar_dimensions).map(
        ([subject, score]) => ({
          subject,
          score,
          fullMark: 100,
        })
      )
    : [];

  // Transform historical interviews into timeline data for Recharts LineChart
  const trendData = history.interviews.map((item, idx) => ({
    name: `Sesión #${idx + 1}`,
    fecha: new Date(item.created_at).toLocaleDateString(),
    puntuacion: item.overall_score,
  }));

  return (
    <div className="space-y-6">
      {/* Sub-navigation bar for Career Domain */}
      <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-xs flex flex-wrap gap-2 justify-between items-center">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSubTab("analyze")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
              subTab === "analyze"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>1. Optimización de CV & JD</span>
          </button>

          <button
            onClick={() => setSubTab("interview")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
              subTab === "interview"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>2. Entrevista Técnica IA (5 Preguntas)</span>
          </button>

          <button
            onClick={() => setSubTab("history")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
              subTab === "history"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>3. Radar de Habilidades & Progreso</span>
          </button>
        </div>

        {analysisRecord && (
          <span className="text-xs text-slate-500 px-3">
            Puesto activo:{" "}
            <strong className="text-indigo-700">{analysisRecord.job_title}</strong>
          </span>
        )}
      </div>

      {/* Error alert banner */}
      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* ================= TAB 1: TWO-COLUMN RESUME & JD ANALYZER ================= */}
      {subTab === "analyze" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Input Form */}
          <div className="lg:col-span-5 bg-white p-6 rounded-xl border border-slate-200 shadow-xs h-fit">
            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-600" />
              <span>Datos de la Oferta y CV</span>
            </h2>

            <form onSubmit={handleAnalyze} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Título del Puesto Objetivo
                </label>
                <input
                  type="text"
                  required
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="Ej. Junior Python / Full-Stack Developer"
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Descripción del Puesto (JD)
                </label>
                <textarea
                  rows={5}
                  required
                  value={jdText}
                  onChange={(e) => setJdText(e.target.value)}
                  placeholder="Pega aquí los requisitos y responsabilidades de la oferta..."
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Texto de tu CV Actual
                </label>
                <textarea
                  rows={7}
                  required
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  placeholder="Pega aquí tu experiencia, proyectos y stack tecnológico..."
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <button
                type="submit"
                disabled={analyzing}
                className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-semibold rounded-lg text-sm transition cursor-pointer flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {analyzing
                    ? "Analizando compatibilidad con IA..."
                    : "Diagnosticar CV y Generar Preguntas"}
                </span>
              </button>
            </form>
          </div>

                    {/* Right Column: Structured Diagnostic Report */}
          <div className="lg:col-span-7 space-y-6">
            {!analysisRecord ? (
              <div className="bg-white p-12 rounded-xl border border-dashed border-slate-300 text-center text-slate-500">
                <FileText className="w-10 h-10 mx-auto text-slate-300 mb-3" />
                <p className="text-sm">
                  Completa el formulario de la izquierda para obtener tu
                  puntuación ATS, palabras clave faltantes y mejoras con método
                  STAR.
                </p>
              </div>
            ) : (
              <>
                {/* Score & Keywords Card */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
                    <div>
                      <span className="text-xs font-semibold uppercase text-indigo-600 tracking-wider">
                        Informe de Compatibilidad ATS
                      </span>
                      <h3 className="text-xl font-bold text-slate-900 mt-0.5">
                        {analysisRecord.job_title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-3 bg-indigo-50 px-4 py-2.5 rounded-xl border border-indigo-100">
                      <span className="text-xs font-medium text-indigo-800">
                        Match Score
                      </span>
                      <span className="text-2xl font-extrabold text-indigo-600">
                        {analysisRecord.result.match_score}%
                      </span>
                    </div>
                  </div>

                  {/* Missing Keywords */}
                  <div className="mt-4">
                    <h4 className="text-xs font-bold uppercase text-slate-500 mb-2">
                      Palabras Clave Faltantes en tu CV
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {analysisRecord.result.missing_keywords.map((kw, idx) => (
                        <span
                          key={idx}
                          className="text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1 rounded-full"
                        >
                          + {kw}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Strengths */}
                  <div className="mt-4">
                    <h4 className="text-xs font-bold uppercase text-slate-500 mb-2">
                      Puntos Fuertes Detectados
                    </h4>
                    <ul className="space-y-1.5">
                      {analysisRecord.result.strengths.map((st, idx) => (
                        <li
                          key={idx}
                          className="text-sm text-slate-700 flex items-start gap-2"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{st}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Before vs After STAR Rewrite Comparison Cards */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="text-base font-bold text-slate-900">
                      Comparativa de Mejoras (Antes vs. Después)
                    </h4>
                    <button
                      onClick={() => setSubTab("interview")}
                      className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg font-medium flex items-center gap-1 cursor-pointer"
                    >
                      <span>Ir a Entrevista Simulada</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {analysisRecord.result.rewrite_suggestions.map(
                    (item, idx) => (
                      <div
                        key={idx}
                        className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-3"
                      >
                        <span className="text-xs font-bold uppercase text-indigo-600">
                          Sección: {item.section}
                        </span>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div className="p-3 rounded-lg bg-red-50/70 border border-red-100">
                            <span className="text-[11px] font-bold uppercase text-red-600 block mb-1">
                              Original
                            </span>
                            <p className="text-xs text-slate-700 leading-relaxed">
                              {item.original_text}
                            </p>
                          </div>

                          <div className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-200">
                            <span className="text-[11px] font-bold uppercase text-emerald-700 block mb-1">
                              Optimizado (Método STAR)
                            </span>
                            <p className="text-xs text-slate-800 font-medium leading-relaxed">
                              {item.improved_text}
                            </p>
                          </div>
                        </div>

                        <p className="text-xs text-slate-500 italic">
                          💡 {item.reason}
                        </p>
                      </div>
                    )
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ================= TAB 2: AI MOCK INTERVIEW SIMULATOR ================= */}
      {subTab === "interview" && (
        <div className="max-w-4xl mx-auto space-y-6">
          {!analysisRecord ? (
            <div className="bg-white p-10 rounded-xl border border-slate-200 text-center text-slate-500">
              Primero realiza un diagnóstico de CV en la pestaña 1 para generar
              tus 5 preguntas técnicas personalizadas.
            </div>
          ) : (
            <>
              <form
                onSubmit={handleEvaluateInterview}
                className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-5"
              >
                <div className="border-b border-slate-100 pb-4">
                  <h2 className="text-lg font-bold text-slate-900">
                    Simulador de Entrevista Técnica:{" "}
                    {analysisRecord.job_title}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Responde a las siguientes 5 preguntas generadas según tu CV
                    y la oferta. La IA evaluará tus respuestas y actualizará tu
                    radar de competencias.
                  </p>
                </div>

                {analysisRecord.result.tailored_questions.map((q, idx) => (
                  <div key={idx} className="space-y-2">
                    <label className="block text-sm font-semibold text-slate-800">
                      {idx + 1}. {q}
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={answers[idx] || ""}
                      onChange={(e) => {
                        const updated = [...answers];
                        updated[idx] = e.target.value;
                        setAnswers(updated);
                      }}
                      placeholder="Escribe tu respuesta técnica aquí..."
                      className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                ))}

                <button
                  type="submit"
                  disabled={evaluating}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-semibold rounded-lg text-sm transition cursor-pointer flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {evaluating
                      ? "El entrevistador IA está corrigiendo tus respuestas..."
                      : "Enviar Respuestas y Obtener Evaluación"}
                  </span>
                </button>
              </form>

              {/* Evaluation Feedback Cards */}
              {interviewRecord && (
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                    <h3 className="text-lg font-bold text-slate-900">
                      Resultados de la Evaluación
                    </h3>
                    <span className="bg-emerald-100 text-emerald-800 font-extrabold px-4 py-1.5 rounded-full text-sm">
                      Puntuación Global: {interviewRecord.overall_score} / 100
                    </span>
                  </div>

                                   {interviewRecord.result.evaluations.map((ev, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2"
                    >
                      <div className="flex justify-between items-start gap-2">
                        <h4 className="text-sm font-bold text-slate-900">
                          Q{idx + 1}: {ev.question}
                        </h4>
                        <span className="text-xs font-bold bg-indigo-100 text-indigo-800 px-2.5 py-0.5 rounded shrink-0">
                          {ev.score}/100
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">
                        <strong>Tu respuesta:</strong> {ev.user_answer}
                      </p>
                      <p className="text-xs text-amber-800 bg-amber-50 p-2.5 rounded-lg border border-amber-100">
                        <strong>Feedback del Entrevistador:</strong>{" "}
                        {ev.feedback}
                      </p>
                      <p className="text-xs text-emerald-800 bg-emerald-50 p-2.5 rounded-lg border border-emerald-100">
                        <strong>Respuesta Ideal de Referencia:</strong>{" "}
                        {ev.reference_answer}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ================= TAB 3: RECHARTS RADAR & SCORE TREND ================= */}
      {subTab === "history" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Radar Chart: 5-Dimension Competency Profile */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Radar de Competencias Técnicas
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Evaluación multidimensional basada en tu última entrevista
              simulada
            </p>

            {radarData.length === 0 ? (
              <div className="h-72 flex items-center justify-center text-sm text-slate-400">
                Completa una entrevista simulada para visualizar tu radar.
              </div>
            ) : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart
                    cx="50%"
                    cy="50%"
                    outerRadius="75%"
                    data={radarData}
                  >
                    <PolarGrid />
                    <PolarAngleAxis
                      dataKey="subject"
                      tick={{ fontSize: 11 }}
                    />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} />
                    <Radar
                      name="Nivel"
                      dataKey="score"
                      stroke="#4f46e5"
                      fill="#6366f1"
                      fillOpacity={0.45}
                    />
                    <Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Line Chart: Score Progress Over Time */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Evolución de Puntuación en Entrevistas
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Historial de rendimiento acumulado en la base de datos
            </p>

            {trendData.length === 0 ? (
              <div className="h-72 flex items-center justify-center text-sm text-slate-400">
                Aún no hay sesiones registradas en el historial.
              </div>
            ) : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="puntuacion"
                      stroke="#10b981"
                      strokeWidth={3}
                      dot={{ r: 5, fill: "#10b981" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
