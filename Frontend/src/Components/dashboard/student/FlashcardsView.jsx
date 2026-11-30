import React, { useState } from "react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Shuffle,
  RotateCcw,
  CheckCircle2,
  Layers,
} from "lucide-react";

const FlashcardsView = ({ deck, onBack }) => {
  const [cards, setCards] = useState(deck?.flashcards || []);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [knownMap, setKnownMap] = useState({});

  const current = cards[index];
  const knownCount = Object.values(knownMap).filter(Boolean).length;
  const progressPct = cards.length > 0 ? Math.round((knownCount / cards.length) * 100) : 0;

  const goTo = (nextIdx) => {
    setFlipped(false);
    setIndex(nextIdx);
  };

  const handleShuffle = () => {
    const shuffled = [...cards].sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setIndex(0);
    setFlipped(false);
    setKnownMap({});
  };

  const markCard = (known) => {
    setKnownMap((prev) => ({ ...prev, [index]: known }));
    if (index < cards.length - 1) {
      goTo(index + 1);
    }
  };

  if (!current) {
    return (
      <div className="bg-white border border-line rounded-2xl p-8 text-center">
        <p className="text-sm text-ink-soft">No flashcards found.</p>
        <button onClick={onBack} className="mt-4 text-xs font-semibold text-violet underline cursor-pointer">
          Back to Setup
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5 font-sans">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-line rounded-2xl px-4 py-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet hover:underline cursor-pointer"
        >
          <ArrowLeft size={15} /> Back to Setup
        </button>

        <div className="flex items-center gap-2 text-xs font-semibold text-ink">
          <Layers size={15} className="text-violet" />
          <span>{deck.chapterName || deck.subjectName || "Flashcards"}</span>
        </div>

        <button
          onClick={handleShuffle}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-paper text-ink text-xs font-semibold hover:bg-violet/10 hover:text-violet transition-colors cursor-pointer"
        >
          <Shuffle size={13} /> Shuffle
        </button>
      </div>

      {/* Mastery Progress */}
      <div className="bg-white border border-line rounded-2xl px-4 py-3">
        <div className="flex justify-between text-xs text-ink-soft mb-1.5">
          <span>
            Card {index + 1} of {cards.length}
          </span>
          <span className="font-semibold text-mint">
            {knownCount}/{cards.length} mastered ({progressPct}%)
          </span>
        </div>
        <div className="w-full h-2 bg-paper rounded-full overflow-hidden">
          <div
            className="h-full bg-mint rounded-full transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* 3D Flip Card */}
      <div
        onClick={() => setFlipped((prev) => !prev)}
        className="cursor-pointer [perspective:1000px] h-72 sm:h-80 select-none"
      >
        <div
          className={`relative w-full h-full transition-transform duration-500 [transform-style:preserve-3d] ${
            flipped ? "[transform:rotateY(180deg)]" : ""
          }`}
        >
          {/* Front */}
          <div className="absolute inset-0 [backface-visibility:hidden] bg-white border border-line rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-sm hover:border-violet/40 transition-colors">
            <span className="inline-block w-fit px-3 py-1 rounded-full bg-violet/10 text-violet text-[11px] font-bold uppercase tracking-wider">
              Question / Concept
            </span>
            <p className="font-display font-semibold text-lg sm:text-2xl text-ink text-center leading-snug px-2">
              {current.front}
            </p>
            <p className="text-center text-xs text-ink-soft">
              Click card to flip &amp; see answer
            </p>
          </div>

          {/* Back */}
          <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)] bg-ink text-white rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-md">
            <span className="inline-block w-fit px-3 py-1 rounded-full bg-mint/20 text-mint text-[11px] font-bold uppercase tracking-wider">
              Answer
            </span>
            <p className="font-sans text-sm sm:text-lg text-paper text-center leading-relaxed px-2">
              {current.back}
            </p>
            <p className="text-center text-xs text-white/60">
              Click card to flip back
            </p>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => goTo(Math.max(0, index - 1))}
            disabled={index === 0}
            className="p-2.5 rounded-xl bg-white border border-line text-ink hover:border-violet disabled:opacity-40 cursor-pointer"
            aria-label="Previous card"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={() => goTo(Math.min(cards.length - 1, index + 1))}
            disabled={index === cards.length - 1}
            className="p-2.5 rounded-xl bg-white border border-line text-ink hover:border-violet disabled:opacity-40 cursor-pointer"
            aria-label="Next card"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => markCard(false)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-coral/10 text-coral text-xs font-semibold hover:bg-coral hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw size={14} /> Review Again
          </button>
          <button
            onClick={() => markCard(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-mint text-white text-xs font-semibold hover:bg-mint/90 transition-colors cursor-pointer"
          >
            <CheckCircle2 size={14} /> Got It
          </button>
        </div>
      </div>
    </div>
  );
};

export default FlashcardsView;
