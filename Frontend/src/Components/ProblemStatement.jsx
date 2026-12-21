import React from 'react'

const ProblemStatement = () => {
  return (
    <main className="w-[90%] mx-auto pt-10 md:flex gap-12 sm:max-w-150 md:max-w-195 lg:max-w-280 sm:pt-12 md:pt-16">
      <section className="flex-1" data-aos="fade-up">
        <h1 className="font-hand text-coral text-2xl md:text-3xl">
          &ldquo;Where did I even save that chapter 2 handout?&rdquo;
        </h1>
        <p className="font-sans text-ink-soft pt-4 md:pt-6 leading-relaxed">
          Notes are scattered across notebooks, phone photos and random folders — and the night before a quiz is the worst time to go looking.
        </p>
      </section>

      <section className="flex-1 mt-6 md:mt-0" data-aos="fade-up" data-aos-delay="120">
        <h1 className="font-hand text-mint text-2xl md:text-3xl">
          Everything, sorted, ready.
        </h1>
        <p className="font-sans text-ink-soft pt-4 md:pt-6 leading-relaxed">
          Upload once under the right subject and chapter. When a quiz or exam comes up, tell StowRack Study which chapters — it gathers the notes, slides and important questions for you.
        </p>
      </section>
    </main>
  )
}

export default ProblemStatement
