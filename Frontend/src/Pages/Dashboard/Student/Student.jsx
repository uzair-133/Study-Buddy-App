import Welcome from "../../../Components/dashboard/student/Welcome";
import StatsCard from "../../../Components/dashboard/student/StatsCard";
import { useState, useEffect } from "react";
import { BookOpen, Users, FileText, Award } from "lucide-react";
import MainBento from "../../../Components/dashboard/student/MainBento";
import api from "../../../api/axios";
const Student = () => {
  const [stats, setStats] = useState({
    subjects: 0,
    joinedClasses: 0,
    filesUploaded: 0,
    quizzesTaken: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [subjectRes, joinedRes, materialRes, quizRes] = await Promise.allSettled([
          api.get("/api/subject/getSubject", { withCredentials: true }),
          api.get("/api/class/getJoinedClass", { withCredentials: true }),
          api.get("/api/material/materials", { withCredentials: true }),
          api.get("/api/quiz/history", { withCredentials: true }),
        ]);

        setStats({
          subjects:
            subjectRes.status === "fulfilled"
              ? (subjectRes.value.data.totalSubject ?? (subjectRes.value.data.subject?.length || 0))
              : 0,
          joinedClasses:
            joinedRes.status === "fulfilled"
              ? (joinedRes.value.data.data?.length || joinedRes.value.data.count || 0)
              : 0,
          filesUploaded:
            materialRes.status === "fulfilled"
              ? (materialRes.value.data.totalMaterial ?? (materialRes.value.data.materials?.length || materialRes.value.data?.length || 0))
              : 0,
          quizzesTaken:
            quizRes.status === "fulfilled"
              ? (quizRes.value.data.totalQuiz ?? (quizRes.value.data.quizzes?.length || quizRes.value.data.count || 0))
              : 0,
        });
      } catch (err) {
        console.log("Stats fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <>
      <main className="p-4 sm:p-6 md:p-8 lg:p-10">
        <Welcome />
        <div className="grid grid-cols-1 gap-2 xs:grid xs:grid-cols-2 xs:gap-2 sm:grid sm:grid-cols-2 sm:gap-2 md:grid md:grid-cols-3 md:gap-3 lg:grid lg:grid-cols-4 lg:gap-4 pt-8">
          <StatsCard number={stats.subjects} label="My Subject" icon={BookOpen} iconClass="bg-violet/10 text-violet" loading={loading} />
          <StatsCard number={stats.joinedClasses} label="Joined Classes" icon={Users} iconClass="bg-sky-100 text-sky-600" loading={loading} />
          <StatsCard number={stats.filesUploaded} label="File Uploaded" icon={FileText} iconClass="bg-amber-100 text-amber-600" loading={loading} />
          <StatsCard number={stats.quizzesTaken} label="Quiz Taken" icon={Award} iconClass="bg-emerald-100 text-emerald-600" loading={loading} />
        </div>
        <MainBento />
      </main>
    </>
  );
};

export default Student;
