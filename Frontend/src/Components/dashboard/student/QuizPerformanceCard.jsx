import { useEffect, useState } from "react";
import { Trophy, CheckCircle2, TrendingUp } from "lucide-react";
import api from "../../../api/axios";

const QuizPerformanceCard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuizStats = async () => {
      try {
        const res = await api.get("/api/quiz/stats", { withCredentials: true });
        setStats(res.data?.stats || null);
      } catch (err) {
        console.error("Failed to fetch quiz stats:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuizStats();
  }, []);

  const total = stats?.totalQuizzes || 0;
  const completed = stats?.completedQuizzes || 0;
  const completionPct = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <section className="bg-white border border-line rounded-2xl p-5 mt-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-violet/10 text-violet flex items-center justify-center">
            <Trophy size={16} />
          </div>
          <h2 className="font-semibold font-display text-ink text-base">
            Quiz Performance
          </h2>
        </div>
        {!loading && total > 0 && (
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-violet/10 text-violet">
            {completionPct}% completed
          </span>
        )}
      </div>

      {loading ? (
        <div className="animate-pulse space-y-3">
          <div className="h-2.5 w-full bg-gray-200 rounded-full" />
          <div className="grid grid-cols-3 gap-2 pt-2">
            <div className="h-14 bg-gray-100 rounded-xl" />
            <div className="h-14 bg-gray-100 rounded-xl" />
            <div className="h-14 bg-gray-100 rounded-xl" />
          </div>
        </div>
      ) : total === 0 ? (
        <p className="text-sm text-ink-soft py-2">
          Take your first AI quiz to unlock your performance stats!
        </p>
      ) : (
        <>
          <div className="mb-4">
            <div className="flex justify-between text-xs text-ink-soft mb-1.5">
              <span>Completion Rate</span>
              <span className="font-medium text-ink">
                {completed} / {total} quizzes
              </span>
            </div>
            <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-violet rounded-full transition-all duration-500"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="bg-paper/60 rounded-xl p-3 text-center">
              <div className="flex items-center justify-center gap-1 text-mint mb-0.5">
                <CheckCircle2 size={14} />
                <span className="text-xs font-medium">Completed</span>
              </div>
              <p className="font-display font-semibold text-lg text-ink">
                {completed}
              </p>
            </div>
            <div className="bg-paper/60 rounded-xl p-3 text-center">
              <div className="flex items-center justify-center gap-1 text-violet mb-0.5">
                <TrendingUp size={14} />
                <span className="text-xs font-medium">Avg Score</span>
              </div>
              <p className="font-display font-semibold text-lg text-ink">
                {stats?.averageScore ?? 0}
              </p>
            </div>
            <div className="bg-paper/60 rounded-xl p-3 text-center">
              <div className="flex items-center justify-center gap-1 text-coral mb-0.5">
                <Trophy size={14} />
                <span className="text-xs font-medium">Best</span>
              </div>
              <p className="font-display font-semibold text-lg text-ink">
                {stats?.highestScore ?? 0}
              </p>
            </div>
          </div>
        </>
      )}
    </section>
  );
};

export default QuizPerformanceCard;
