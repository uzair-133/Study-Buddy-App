import { useState, useEffect } from "react";
import {
  Sparkles,
  Target,
  MessageSquare,
  History,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../../../api/axios";

const YourQuiz = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const basePath = location.pathname.startsWith('/teacher') ? '/teacher' : '/student';

  // State
  const [subjects, setSubjects] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedChapter, setSelectedChapter] = useState("");
  const [selectedMaterial, setSelectedMaterial] = useState("");
  const [difficulty, setDifficulty] = useState("medium"); // 'easy' | 'medium' | 'difficult'
  const [mode, setMode] = useState(""); // '' | 'mcq' | 'question' | 'flashcards'
  const [questionCount, setQuestionCount] = useState(10);
  const [recentQuizzes, setRecentQuizzes] = useState([]);

  const [loading, setLoading] = useState(false);
  const [loadingChapters, setLoadingChapters] = useState(false);

  // 1. Fetch Subjects & Recent Quizzes on Mount
  useEffect(() => {
    fetchSubjects();
    fetchRecentQuizzes();
  }, []);

  // 2. Fetch Chapters when Subject changes
  useEffect(() => {
    if (selectedSubject) {
      fetchChapters(selectedSubject);
    } else {
      setChapters([]);
      setSelectedChapter("");
      setMaterials([]);
      setSelectedMaterial("");
    }
  }, [selectedSubject]);

  // 2b. Fetch Materials when Chapter changes
  useEffect(() => {
    if (!selectedChapter) {
      setMaterials([]);
      setSelectedMaterial("");
      return;
    }
    api
      .get("/api/material/materials", { params: { chapterId: selectedChapter, limit: 50 } })
      .then((res) => setMaterials(res.data?.materials || []))
      .catch((err) => console.error("Failed to fetch materials in YourQuiz:", err));
    setSelectedMaterial("");
  }, [selectedChapter]);

  const fetchSubjects = async () => {
    try {
      const res = await api.get("/api/subject/getSubject");
      const list = res.data?.subject || res.data?.subjects || res.data || [];
      setSubjects(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Failed to fetch subjects in YourQuiz:", err);
    }
  };

  const fetchChapters = async (subId) => {
    try {
      setLoadingChapters(true);
      const res = await api.get(`/api/chapter/getchapter/${subId}`);
      const list = res.data?.chapter || res.data?.chapters || res.data || [];
      setChapters(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Failed to fetch chapters in YourQuiz:", err);
    } finally {
      setLoadingChapters(false);
    }
  };

  const fetchRecentQuizzes = async () => {
    try {
      const res = await api.get("/api/quiz/history");
      setRecentQuizzes(res.data?.quizzes?.slice(0, 3) || []);
    } catch (err) {
      console.error("Failed to fetch quiz history in YourQuiz:", err);
    }
  };

  const handleGenerateQuiz = async () => {
    const activeMode = mode || "mcq";
    setLoading(true);
    try {
      if (activeMode === "flashcards") {
        const res = await api.post("/api/quiz/flashcards", {
          subjectId: selectedSubject || undefined,
          chapterId: selectedChapter || undefined,
          materialId: selectedMaterial || undefined,
          difficulty,
          questionCount: Number(questionCount) || 10,
        });
        if (res.data?.success && res.data?.flashcards?.length > 0) {
          toast.success(res.data.cached ? "Loaded cached flashcards!" : "Flashcards generated!");
          navigate(`${basePath}/quiz-generator`, {
            state: { initialFlashcards: res.data },
          });
        }
        return;
      }

      const res = await api.post("/api/quiz/generate", {
        subjectId: selectedSubject || undefined,
        chapterId: selectedChapter || undefined,
        materialId: selectedMaterial || undefined,
        difficulty,
        mode: activeMode,
        questionCount: Number(questionCount) || 10,
      });

      if (res.data?.success && res.data?.quiz) {
        toast.success("Quiz generated!");
        navigate(`${basePath}/quiz-generator`, {
          state: { initialQuiz: res.data.quiz },
        });
      }
    } catch (err) {
      console.error("Error generating quiz from dashboard widget:", err);
      toast.error(err.response?.data?.message || "Failed to generate");
      navigate(`${basePath}/quiz-generator`, {
        state: {
          preselectedSubject: selectedSubject,
          preselectedChapter: selectedChapter,
          preselectedDifficulty: difficulty,
          preselectedMode: mode,
          preselectedCount: questionCount,
          error:
            err.response?.data?.message ||
            err.message ||
            "Failed to generate quiz from dashboard. Please try again.",
        },
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="bg-white border border-line p-5 sm:p-6 rounded-2xl font-sans text-ink">
      <div className=" xs:flex xs:items-center xs:justify-between mb-2">
        <h1 className="font-semibold font-display text-lg text-ink flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-violet" />
          AI Quiz Generator
        </h1>
        <button
          onClick={() =>
            navigate(`${basePath}/quiz-generator`, {
              state: {
                preselectedSubject: selectedSubject,
                preselectedChapter: selectedChapter,
                preselectedDifficulty: difficulty,
                preselectedMode: mode,
                preselectedCount: questionCount,
              },
            })
          }
          className="text-violet text-xs font-semibold font-display px-2 pt-4 xs:px-0 py-0 pb-3 hover:underline flex items-center gap-1 cursor-pointer"
        >
          Open Generator <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <p className="text-ink-soft text-xs sm:text-sm mb-4">
        Pick a subject and chapter — StowRack Study will generate an instant quiz to
        test your knowledge.
      </p>

      {/* Selectors Row */}
      <div className="flex flex-wrap gap-2.5 mb-4">
        {/* Subject Select */}
        <select
          value={selectedSubject}
          onChange={(e) => setSelectedSubject(e.target.value)}
          className="bg-paper border font-sans border-line rounded-xl py-2 md:px-3.5 md:py-2 text-xs font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-violet/40"
        >
          <option value="">Select Subject</option>
          {subjects.map((sub) => (
            <option key={sub._id} value={sub._id}>
              {sub.title}
            </option>
          ))}
        </select>

        {/* Chapter Select */}
        <select
          value={selectedChapter}
          onChange={(e) => setSelectedChapter(e.target.value)}
          disabled={!selectedSubject || loadingChapters}
          className="bg-paper border border-line rounded-xl px-3.5 py-2 text-xs font-semibold font-sans text-ink focus:outline-none focus:ring-2 focus:ring-violet/40 disabled:opacity-50"
        >
          <option value="">
            {loadingChapters ? "Loading..." : "Select Chapter"}
          </option>
          {chapters.map((ch) => (
            <option key={ch._id} value={ch._id}>
              {ch.title}
            </option>
          ))}
        </select>

        {selectedChapter && materials.length > 0 && (
          <select
            value={selectedMaterial}
            onChange={(e) => setSelectedMaterial(e.target.value)}
            className="bg-paper border border-line rounded-xl px-3.5 py-2 text-xs font-semibold font-sans text-ink focus:outline-none focus:ring-2 focus:ring-violet/40 max-w-[200px]"
          >
            <option value="">All / Latest File</option>
            {materials.map((m) => (
              <option key={m._id} value={m._id}>
                {m.fileName}
              </option>
            ))}
          </select>
        )}

        {/* Difficulty Selector */}
        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          className="bg-paper border border-line rounded-xl px-3.5 py-2 text-xs font-semibold font-sans text-ink focus:outline-none focus:ring-2 focus:ring-violet/40"
        >
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="difficult">Difficult</option>
        </select>

        {/* Mode Selector */}
        <select
          value={mode}
          onChange={(e) => setMode(e.target.value)}
          className="bg-paper border border-line rounded-xl px-3.5 py-2 text-xs font-semibold font-sans text-ink focus:outline-none focus:ring-2 focus:ring-violet/40"
        >
          <option value="">Mode</option>
          <option value="mcq">MCQs Mode</option>
          <option value="question">Questions Only</option>
          <option value="flashcards">Flashcards</option>
        </select>

        {/* Question Count Select */}
        <select
          value={questionCount}
          onChange={(e) => setQuestionCount(e.target.value)}
          className="bg-paper border border-line rounded-xl px-3.5 py-2 text-xs font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-violet/40"
        >
          <option value={5}>5 Qs</option>
          <option value={10}>10 Qs</option>
          <option value={15}>15 Qs</option>
        </select>
      </div>

      {/* Generate Button */}
      <button
        onClick={handleGenerateQuiz}
        disabled={loading}
        className="bg-violet hover:bg-violet/90 text-white font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 transition-all disabled:opacity-60 cursor-pointer shadow-sm"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Generating...</span>
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            <span>{mode === "flashcards" ? "Generate Flashcards" : "Generate Quiz Now"}</span>
          </>
        )}
      </button>

      {/* Recent Quizzes List */}
      <div className="mt-5 pt-4 border-t border-line">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-ink-soft flex items-center gap-1.5">
            <History className="w-3.5 h-3.5 text-violet" />
            Recent Quizzes
          </span>
        </div>

        {recentQuizzes.length === 0 ? (
          <p className="text-xs text-ink-soft italic">No quizzes taken yet.</p>
        ) : (
          <div className="flex flex-col gap-1.5">
            {recentQuizzes.map((quiz) => (
              <div
                key={quiz._id}
                onClick={() =>
                  navigate(`${basePath}/quiz-generator`, {
                    state: { openQuizId: quiz._id },
                  })
                }
                className="flex justify-between items-center bg-paper/55 hover:bg-paper rounded-xl px-3.5 py-2.5 text-xs font-semibold text-ink transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-2.5 truncate">
                  <span className="px-2 py-0.5 bg-white text-violet text-[10px] font-bold rounded-md uppercase shadow-2xs shrink-0">
                    {quiz.mode === "mcq" ? "MCQ" : "Questions"}
                  </span>
                  <span className="truncate group-hover:text-violet transition-colors">
                    {quiz.chapterName || quiz.subjectName || "Custom Quiz"}
                  </span>
                </div>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-white text-ink-soft capitalize flex-shrink-0">
                  {quiz.mode === "mcq" && quiz.status === "completed"
                    ? `${quiz.score}/${quiz.totalQuestions}`
                    : quiz.difficulty}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default YourQuiz;
