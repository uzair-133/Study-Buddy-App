import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import api from "../../../api/axios";
import YourSubject from "./YourSubject";
import YourStudyPlanner from "./YourStudyPlanner";
import YourExamPrep from "./YourExamPrep";
import YourQuiz from "./YourQuiz";
import QuizPerformanceCard from "./QuizPerformanceCard";

const MainBento = () => {
  const location = useLocation();
  const basePath = location.pathname.startsWith('/teacher') ? '/teacher' : '/student';
  const [subjects, setSubject] = useState([]);
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
   const getSubject = async () => {
    try {
      setLoading(true)
      const res = await api.get('/api/subject/getSubject?dashboard=true', { withCredentials: true })
      setSubject(res.data.subject || []);
      setError('')
    }
    catch (err) {
      setError(err.response?.data?.message || "something went wrong");
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    getSubject();
  }, [])

  return (
    <main className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-5 pt-6">
      <div className="flex flex-col gap-5">
        <div className="flex justify-between">
          <h1 className="font-semibold font-display">Your Subjects</h1>
          <Link
            to={`${basePath}/subjects`}
            className="text-violet text-sm font-sans font-semibold"
          >
            View all
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[1, 2].map((n) => (
              <div key={n} className="bg-white border border-line rounded-2xl p-4 animate-pulse space-y-3">
                <div className="h-5 w-32 bg-paper rounded-md" />
                <div className="h-3.5 w-24 bg-paper/70 rounded-md" />
                <div className="h-5 w-20 bg-paper rounded-full" />
              </div>
            ))}
          </div>
        ) : error ? (
          <p className="text-sm text-coral">{error}</p>
        ) : subjects.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {subjects.map((e, index) => {
              return <YourSubject key={e._id || index} {...e} />;
            })}
          </div>
        ) : (
          <div className="bg-white border border-line rounded-2xl p-6 text-center text-sm text-ink-soft">
            No subjects added yet. Create your first subject or join a class!
          </div>
        )}

        <YourQuiz />
      </div>
      <div className="">
        <YourStudyPlanner />
        <YourExamPrep />
        {basePath === '/student' && <QuizPerformanceCard />}
      </div>
    </main>
  );
};

export default MainBento;
