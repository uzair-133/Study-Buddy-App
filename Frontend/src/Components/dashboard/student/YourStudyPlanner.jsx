import { Link, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Calendar, Plus, CheckCircle2 } from 'lucide-react'
import api from '../../../api/axios'

const YourStudyPlanner = () => {
  const [tasks, setTask] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const location = useLocation()
  const basePath = location.pathname.startsWith('/teacher') ? '/teacher' : '/student'

  useEffect(() => {
    const getTask = async () => {
      try {
        const res = await api.get('/api/task/get')
        setTask(res.data.task || [])
        setError('')
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch tasks')
      } finally {
        setLoading(false)
      }
    }
    getTask()
  }, [])

  return (
    <section className="bg-white rounded-2xl p-5 border border-line">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-violet/10 text-violet flex items-center justify-center">
            <Calendar size={16} />
          </div>
          <h1 className="font-semibold font-display text-base text-ink">Study Planner</h1>
        </div>
        <Link
          to={`${basePath}/study-planner`}
          className="text-violet text-xs font-semibold font-sans hover:underline"
        >
          View all
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3 animate-pulse py-2">
          <div className="h-12 bg-paper/70 rounded-xl" />
          <div className="h-12 bg-paper/70 rounded-xl" />
        </div>
      ) : error ? (
        <p className="text-xs text-coral py-2">{error}</p>
      ) : tasks.length === 0 ? (
        <p className="text-xs text-ink-soft py-3 text-center">
          No upcoming study tasks yet. Plan your next session!
        </p>
      ) : (
        <div className="divide-y divide-line/60">
          {tasks.slice(0, 4).map((e, index) => (
            <div key={e._id || index} className="flex items-start gap-3 py-2.5 first:pt-1 last:pb-1">
              <div className="rounded-xl bg-paper text-violet px-2.5 py-1.5 font-semibold font-display text-xs shrink-0 text-center min-w-[52px]">
                {new Date(e.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className={`text-sm font-sans font-semibold truncate ${e.isCompleted ? 'line-through text-ink-soft' : 'text-ink'}`}>
                    {e.title}
                  </p>
                  {e.isCompleted && <CheckCircle2 size={13} className="text-mint shrink-0" />}
                </div>
                {e.note && <p className="text-ink-soft text-xs font-sans truncate mt-0.5">{e.note}</p>}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-4">
        <Link
          to={`${basePath}/study-planner`}
          className="w-full py-2.5 px-4 rounded-xl border border-dashed border-violet/40 hover:border-violet hover:bg-paper/60 text-xs font-semibold font-sans text-violet flex items-center justify-center gap-1.5 transition-colors"
        >
          <Plus size={15} /> Add Study Task
        </Link>
      </div>
    </section>
  )
}

export default YourStudyPlanner
