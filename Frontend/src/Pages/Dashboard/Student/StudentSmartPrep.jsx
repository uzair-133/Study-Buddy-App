import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Zap,
  Play,
  Pause,
  RotateCcw,
  Timer,
  BookOpen,
  Sparkles,
  Layers,
  Target,
  Loader2,
  CheckCircle2,
  Lightbulb,
  X,
} from "lucide-react";
import { toast } from "react-toastify";
import api from "../../../api/axios";
import MaterialFile from "../../../Components/dashboard/shared/MaterialFile";

const TIMER_MODES = [
  { id: "focus", label: "Focus", minutes: 25 },
  { id: "short", label: "Short Break", minutes: 5 },
  { id: "long", label: "Long Break", minutes: 15 },
];

const CATEGORY_TABS = [
  { id: "all", label: "All Files" },
  { id: "lecture", label: "Lectures & Notes" },
  { id: "handwritten", label: "Handwritten" },
  { id: "slide", label: "Slides" },
  { id: "important_question", label: "Important Qs" },
];

const StudentSmartPrep = () => {
  const navigate = useNavigate();

  // Focus Timer state
  const [timerMode, setTimerMode] = useState("focus");
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [sessionsDone, setSessionsDone] = useState(0);

  // Subject & Multi-Chapter Pack state
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [chapters, setChapters] = useState([]);
  const [selectedChapterIds, setSelectedChapterIds] = useState([]);
  const [loadingChapters, setLoadingChapters] = useState(false);

  // Gathered Materials & AI Summary state
  const [materials, setMaterials] = useState([]);
  const [loadingMaterials, setLoadingMaterials] = useState(false);
  const [activeCategory, setActiveCategory] = useState("all");
  const [summary, setSummary] = useState(null);
  const [summarizingId, setSummarizingId] = useState(null);

  // Timer tick
  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          if (timerMode === "focus") {
            setSessionsDone((s) => s + 1);
            toast.success("Focus session complete! Take a short break.");
          } else {
            toast.info("Break is over! Ready for the next focus session.");
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning, timerMode]);

  const switchTimerMode = (modeObj) => {
    setIsRunning(false);
    setTimerMode(modeObj.id);
    setSecondsLeft(modeObj.minutes * 60);
  };

  const resetTimer = () => {
    setIsRunning(false);
    const current = TIMER_MODES.find((m) => m.id === timerMode) || TIMER_MODES[0];
    setSecondsLeft(current.minutes * 60);
  };

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  };

  // Load subjects on mount
  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const res = await api.get("/api/subject/getSubject", { withCredentials: true });
        const list = res.data?.subject || [];
        setSubjects(Array.isArray(list) ? list : []);
      } catch (err) {
        console.error("Failed to fetch subjects:", err);
      }
    };
    fetchSubjects();
  }, []);

  // Load chapters when subject changes
  useEffect(() => {
    if (!selectedSubject) {
      setChapters([]);
      setSelectedChapterIds([]);
      setMaterials([]);
      return;
    }
    const fetchChapters = async () => {
      setLoadingChapters(true);
      try {
        const res = await api.get(`/api/chapter/getchapter/${selectedSubject}`, {
          withCredentials: true,
        });
        const list = res.data?.chapter || [];
        setChapters(list);
        setSelectedChapterIds(list.map((c) => c._id));
      } catch (err) {
        console.error("Failed to fetch chapters:", err);
      } finally {
        setLoadingChapters(false);
      }
    };
    fetchChapters();
  }, [selectedSubject]);

  // Gather materials for all selected chapters
  useEffect(() => {
    if (selectedChapterIds.length === 0) {
      setMaterials([]);
      return;
    }
    const gatherMaterials = async () => {
      setLoadingMaterials(true);
      try {
        const responses = await Promise.allSettled(
          selectedChapterIds.map((chId) =>
            api.get("/api/material/materials", {
              params: { chapterId: chId, limit: 50 },
              withCredentials: true,
            })
          )
        );
        const merged = [];
        responses.forEach((r) => {
          if (r.status === "fulfilled") {
            const list = r.value.data?.materials || [];
            merged.push(...list);
          }
        });
        setMaterials(merged);
      } catch (err) {
        console.error("Failed to gather exam materials:", err);
      } finally {
        setLoadingMaterials(false);
      }
    };
    gatherMaterials();
  }, [selectedChapterIds]);

  const toggleChapter = (id) => {
    setSelectedChapterIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSummarizeFile = async (material) => {
    setSummarizingId(material._id);
    try {
      const res = await api.post(
        `/api/material/summarize-file/${material._id}`,
        {},
        { withCredentials: true }
      );
      if (res.data?.success && res.data?.summary) {
        setSummary(res.data.summary);
        toast.success(res.data.cached ? "Loaded cached AI summary!" : "AI summary generated!");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to summarize file");
    } finally {
      setSummarizingId(null);
    }
  };

  const filteredMaterials =
    activeCategory === "all"
      ? materials
      : materials.filter((m) => m.category === activeCategory);

  return (
    <section className="p-6 md:p-10 max-w-7xl mx-auto font-sans space-y-6">
      {/* Header + Focus Timer Row */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-5 items-stretch">
        <div className="bg-white border border-line rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet/10 text-violet text-xs font-semibold mb-3">
              <Zap size={13} /> Smart Exam Prep
            </span>
            <h1 className="font-display font-semibold text-2xl sm:text-3xl text-ink">
              Gather everything for your exam in one view
            </h1>
            <p className="text-sm text-ink-soft mt-2 leading-relaxed">
              Select your subject and chapters below to pull all notes, slides, and important questions together — summarize with AI or launch a quick quiz.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 mt-5">
            <button
              onClick={() =>
                navigate("/student/quiz-generator", {
                  state: {
                    preselectedSubject: selectedSubject,
                    preselectedChapter: selectedChapterIds[0] || "",
                    preselectedMode: "mcq",
                  },
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet text-white text-xs font-semibold hover:bg-violet/90 transition-colors cursor-pointer"
            >
              <Target size={14} /> Practice MCQs
            </button>
            <button
              onClick={() =>
                navigate("/student/quiz-generator", {
                  state: {
                    preselectedSubject: selectedSubject,
                    preselectedChapter: selectedChapterIds[0] || "",
                    preselectedMode: "flashcards",
                  },
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-paper border border-line text-ink text-xs font-semibold hover:border-violet hover:text-violet transition-colors cursor-pointer"
            >
              <Layers size={14} /> Study Flashcards
            </button>
          </div>
        </div>

        {/* Built-in Study Focus Timer */}
        <div className="bg-ink text-white rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-paper/80">
              <Timer size={15} className="text-coral" /> Study Focus Timer
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-xs font-semibold text-mint">
              Sessions: {sessionsDone}
            </span>
          </div>

          <div className="text-center my-4">
            <div className="font-display font-semibold text-4xl sm:text-5xl tracking-tight">
              {formatTime(secondsLeft)}
            </div>
            <div className="flex justify-center gap-1.5 mt-3">
              {TIMER_MODES.map((m) => (
                <button
                  key={m.id}
                  onClick={() => switchTimerMode(m)}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                    timerMode === m.id
                      ? "bg-violet text-white"
                      : "bg-white/10 text-white/75 hover:bg-white/20"
                  }`}
                >
                  {m.label} ({m.minutes}m)
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-center gap-2">
            <button
              onClick={() => setIsRunning((prev) => !prev)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-coral hover:bg-coral/90 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              {isRunning ? <Pause size={15} /> : <Play size={15} />}
              {isRunning ? "Pause" : "Start Focus"}
            </button>
            <button
              onClick={resetTimer}
              className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              aria-label="Reset timer"
            >
              <RotateCcw size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Subject & Chapter Pack Selector */}
      <div className="bg-white border border-line rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BookOpen size={18} className="text-violet" />
            <h2 className="font-display font-semibold text-lg text-ink">
              1. Pick Subject &amp; Exam Chapters
            </h2>
          </div>

          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="bg-paper border border-line rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-violet/40 sm:w-72"
          >
            <option value="">-- Select Subject --</option>
            {subjects.map((sub) => (
              <option key={sub._id} value={sub._id}>
                {sub.title}
              </option>
            ))}
          </select>
        </div>

        {selectedSubject && (
          <div>
            {loadingChapters ? (
              <p className="text-xs text-ink-soft">Loading chapters...</p>
            ) : chapters.length === 0 ? (
              <p className="text-xs text-ink-soft">No chapters found in this subject yet.</p>
            ) : (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-ink-soft">
                  <span>
                    Selected {selectedChapterIds.length} of {chapters.length} chapters
                  </span>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setSelectedChapterIds(chapters.map((c) => c._id))}
                      className="text-violet font-semibold hover:underline cursor-pointer"
                    >
                      Select All
                    </button>
                    <button
                      onClick={() => setSelectedChapterIds([])}
                      className="text-ink-soft hover:text-ink font-semibold hover:underline cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {chapters.map((ch) => {
                    const active = selectedChapterIds.includes(ch._id);
                    return (
                      <button
                        key={ch._id}
                        onClick={() => toggleChapter(ch._id)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                          active
                            ? "bg-violet text-white border-violet"
                            : "bg-paper/60 text-ink-soft border-line hover:border-violet/40"
                        }`}
                      >
                        {ch.title}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* AI File Summary Card */}
      {summary && (
        <div className="bg-white border border-violet/30 rounded-2xl p-5 md:p-6 shadow-sm">
          <div className="flex items-center justify-between mb-3 pb-3 border-b border-line">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-violet/10 text-violet flex items-center justify-center">
                <Sparkles size={16} />
              </span>
              <div>
                <h2 className="font-display font-semibold text-base text-ink">AI File Summary</h2>
                <p className="text-xs text-ink-soft">
                  {summary.fileName ? `Summary of: ${summary.fileName}` : "Generated from your study file"}
                </p>
              </div>
            </div>
            <button
              onClick={() => setSummary(null)}
              className="p-1.5 rounded-lg text-ink-soft hover:bg-paper hover:text-ink transition-colors cursor-pointer"
              aria-label="Close summary"
            >
              <X size={16} />
            </button>
          </div>

          <p className="text-sm text-ink leading-relaxed mb-4">{summary.overview}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {summary.keyTakeaways?.length > 0 && (
              <div className="bg-paper/60 rounded-xl p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-violet mb-2 flex items-center gap-1.5">
                  <CheckCircle2 size={14} /> Key Takeaways
                </h3>
                <ul className="space-y-1.5 text-xs sm:text-sm text-ink-soft">
                  {summary.keyTakeaways.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-violet font-bold">•</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {summary.importantConcepts?.length > 0 && (
              <div className="bg-paper/60 rounded-xl p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-coral mb-2 flex items-center gap-1.5">
                  <Lightbulb size={14} /> Important Concepts
                </h3>
                <ul className="space-y-1.5 text-xs sm:text-sm text-ink-soft">
                  {summary.importantConcepts.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-coral font-bold">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Gathered Materials Grid */}
      {selectedSubject && (
        <div className="bg-white border border-line rounded-2xl p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-3 border-b border-line">
            <h2 className="font-display font-semibold text-lg text-ink">
              2. Exam Study Materials ({filteredMaterials.length})
            </h2>

            <div className="flex flex-wrap gap-1.5">
              {CATEGORY_TABS.map((tab) => {
                const count =
                  tab.id === "all"
                    ? materials.length
                    : materials.filter((m) => m.category === tab.id).length;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveCategory(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      activeCategory === tab.id
                        ? "bg-violet text-white"
                        : "bg-paper/60 text-ink-soft hover:text-ink"
                    }`}
                  >
                    {tab.label} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {loadingMaterials ? (
            <div className="flex items-center justify-center py-12 gap-2 text-ink-soft">
              <Loader2 size={20} className="animate-spin text-violet" />
              <span className="text-sm font-semibold">Gathering exam materials...</span>
            </div>
          ) : filteredMaterials.length === 0 ? (
            <div className="border border-dashed border-line rounded-xl p-8 text-center text-xs sm:text-sm text-ink-soft">
              No materials found for the selected chapters/category.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredMaterials.map((mat) => (
                <MaterialFile
                  key={mat._id}
                  material={mat}
                  onSummarize={handleSummarizeFile}
                  isSummarizing={summarizingId === mat._id}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default StudentSmartPrep;
