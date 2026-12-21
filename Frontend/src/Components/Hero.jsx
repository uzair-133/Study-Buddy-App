import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react'

const Hero = () => {
  return (
    <main className="relative w-[90%] sm:max-w-150 md:max-w-195 lg:max-w-280 pt-12 md:pt-18 md:flex items-center gap-10 mx-auto">
      <div className="pointer-events-none absolute -top-10 -left-16 w-72 h-72 rounded-full bg-violet/8 blur-3xl" />
      <div className="pointer-events-none absolute top-10 -right-10 w-64 h-64 rounded-full bg-coral/10 blur-3xl" />

      <div id="left" className="relative z-10 w-full" data-aos="fade-up">
        <p className="inline-flex items-center gap-1.5 text-violet py-1 px-3 rounded-full bg-violet/10 border border-violet/15 w-fit text-xs sm:text-sm font-semibold">
          <Sparkles size={13} /> Built for exam season
        </p>
        <h1 className="pt-4 text-4xl font-semibold font-display leading-[1.16] sm:text-4xl md:text-5xl text-ink">
          Every note, slide and scribble{' '}
          <em className="font-display text-coral">in one place</em>.
        </h1>
        <p className="pt-4 text-ink-soft leading-relaxed text-sm sm:text-base">
          StowRack Study organizes your lectures, slides and handwritten notes by subject and chapter — then pulls it all together the moment you tell it what&apos;s on the exam.
        </p>

        <div className="pt-6 flex flex-wrap items-center gap-3">
          <Link
            to="/signup"
            className="inline-flex items-center gap-2 font-sans font-semibold bg-violet hover:bg-violet/90 px-5 py-3 rounded-full text-white text-sm shadow-sm hover:shadow-md hover:shadow-violet/25 hover:-translate-y-0.5 transition-all"
          >
            Get Started — It&apos;s Free <ArrowRight size={16} />
          </Link>
          <a
            href="#how"
            className="font-sans px-5 py-3 font-semibold rounded-full text-ink text-sm border border-line bg-white hover:border-violet hover:text-violet transition-all"
          >
            See how it works
          </a>
        </div>

        <div className="pt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-ink-soft">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 size={14} className="text-mint" /> AI Quiz from PDFs
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 size={14} className="text-mint" /> Smart Study Planner
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 size={14} className="text-mint" /> Teacher &amp; Student Classes
          </span>
        </div>
      </div>

      <div id="right" className="relative z-10 w-full mt-10 md:mt-0" data-aos="fade-left" data-aos-delay="120">
        <div
          id="whitebox"
          className="w-full mx-auto bg-white rounded-2xl border border-line shadow-xl shadow-violet/8 hover:shadow-2xl hover:shadow-violet/12 transition-shadow duration-300"
        >
          <div id="p1" className="flex justify-between items-start px-4 pt-3">
            <p className="font-sans text-xs sm:text-sm text-ink-soft font-medium">
              Chapter 3 · Photo upload
            </p>
            <div className="text-right">
              <p className="relative -top-5 rotate-3 bg-coral rounded-full text-white font-sans font-semibold py-1 px-3 text-[11px] sm:text-xs shadow-sm">
                Handwriting → Text
              </p>
              <p className="font-sans text-xs text-ink-soft -mt-3">Auto-converted</p>
            </div>
          </div>

          <div id="p2" className="flex flex-col md:flex-row items-center gap-3 p-4">
            <div className="w-full flex-1 min-h-42.5 rounded-xl border border-line bg-[repeating-linear-gradient(#fff,#fff_27px,#EDEAF7_28px)] p-4 flex items-center">
              <p className="font-hand text-violet text-lg sm:text-2xl leading-snug -rotate-1">
                Newton&apos;s 2nd Law:<br />
                F = m·a — force is<br />
                proportional to mass<br />
                and acceleration.
              </p>
            </div>

            <div className="text-violet text-xl sm:text-2xl shrink-0 rotate-90 md:rotate-0">
              →
            </div>

            <div className="w-full flex-1 min-h-42.5 rounded-xl bg-ink p-4 flex items-center overflow-hidden">
              <p className="font-sans text-paper text-xs sm:text-sm leading-relaxed animate-[sbFadeType_4.5s_ease-in-out_infinite]">
                Newton&apos;s Second Law:<br />
                F = m × a<br /><br />
                Force equals mass times<br />
                acceleration.
                <span className="inline-block w-1.5 h-3.25 bg-coral ml-1 align-middle animate-[sbBlink_0.9s_steps(1)_infinite]" />
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

export default Hero
