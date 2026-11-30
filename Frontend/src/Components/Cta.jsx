import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

const Cta = () => {
  return (
    <main
      data-aos="fade-up"
      className="relative overflow-hidden w-[90%] mx-auto sm:max-w-150 md:max-w-195 lg:max-w-280 rounded-3xl bg-violet mt-14 md:mt-18 shadow-lg shadow-violet/15"
    >
      <div className="absolute -top-16 -right-12 w-56 h-56 rounded-full bg-coral opacity-25" />
      <div className="absolute -bottom-16 -left-12 w-44 h-44 rounded-full bg-white/10" />
      <section className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center justify-between p-8 sm:p-12 md:p-14">
        <div>
          <h1 className="text-2xl text-white font-semibold font-sans md:text-3xl">
            Stop hunting for your notes.
          </h1>
          <p className="text-white/80 font-sans mt-2 text-sm sm:text-base">
            Set up your first subject in under a minute — no credit card, no clutter.
          </p>
        </div>
        <div className="shrink-0">
          <Link
            to="/signup"
            className="inline-flex items-center gap-2 font-semibold font-sans bg-white hover:bg-paper text-violet px-6 py-3.5 rounded-full text-sm shadow-sm hover:-translate-y-0.5 transition-all"
          >
            Sign Up Free <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </main>
  )
}

export default Cta
