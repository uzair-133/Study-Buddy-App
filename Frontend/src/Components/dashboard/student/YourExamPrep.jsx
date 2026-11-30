import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Zap, ArrowRight } from 'lucide-react'

const YourExamPrep = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const basePath = location.pathname.startsWith('/teacher') ? '/teacher' : '/student'

  return (
    <main
      onClick={() => navigate(`${basePath}/smart-prep`)}
      className="relative overflow-hidden rounded-2xl bg-violet mt-6 cursor-pointer group hover:shadow-lg hover:shadow-violet/20 transition-all duration-200"
    >
      <div className="absolute -top-6 -right-6 w-28 h-28 rounded-full bg-coral/35 group-hover:scale-110 transition-transform duration-300" />
      <div className="absolute -bottom-8 -left-6 w-24 h-24 rounded-full bg-white/10" />

      <section className="p-5 relative z-10">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-white text-[11px] font-semibold mb-2">
          <Zap size={12} /> Smart Prep
        </div>
        <h1 className="text-lg text-white font-semibold font-display">Exam coming up?</h1>
        <p className="text-white/80 font-sans text-xs sm:text-sm mt-1 leading-relaxed">
          Gather every note, slide and question from your chapters in one view.
        </p>
        <div className="mt-4">
          <span className="inline-flex items-center gap-1.5 font-semibold font-sans bg-white text-violet px-4 py-2 rounded-full text-xs group-hover:bg-paper transition-colors">
            Start Smart Prep <ArrowRight size={14} />
          </span>
        </div>
      </section>
    </main>
  )
}

export default YourExamPrep
