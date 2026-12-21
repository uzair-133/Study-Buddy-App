import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Menu, X, BookOpen } from 'lucide-react'

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="sticky top-4 z-40 w-[90%] sm:max-w-150 md:max-w-195 lg:max-w-280 mx-auto">
      <div className="rounded-2xl h-16 px-5 sm:px-7 bg-white/85 backdrop-blur-md flex items-center justify-between border border-line shadow-sm shadow-violet/5">
        <Link
          onClick={() => setMenuOpen(false)}
          className="flex items-center gap-2.5 text-xl sm:text-2xl font-display font-semibold text-ink"
          to="/"
        >
          <span className="w-8 h-8 rounded-xl bg-violet text-white flex items-center justify-center shadow-xs">
            <BookOpen size={17} />
          </span>
          StowRack Study
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm font-semibold font-sans">
          <Link to="/#features" className="text-ink-soft hover:text-violet transition-colors">
            Features
          </Link>
          <Link to="/#how" className="text-ink-soft hover:text-violet transition-colors">
            How it works
          </Link>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <Link
            to="/login"
            className="text-ink font-sans font-semibold text-sm px-4 py-2 rounded-full hover:text-violet hover:bg-paper transition-colors"
          >
            Log in
          </Link>
          <Link
            to="/signup"
            className="font-sans font-semibold text-sm bg-violet hover:bg-violet/90 px-5 py-2.5 rounded-full text-white shadow-xs hover:shadow-md hover:shadow-violet/20 transition-all"
          >
            Sign Up Free
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-xl text-ink hover:bg-paper transition-colors cursor-pointer"
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden mt-2 rounded-2xl p-5 bg-white border border-line shadow-xl shadow-violet/10 flex flex-col gap-3">
          <Link
            to="/#features"
            onClick={() => setMenuOpen(false)}
            className="text-sm font-semibold text-ink-soft hover:text-violet py-1"
          >
            Features
          </Link>
          <Link
            to="/#how"
            onClick={() => setMenuOpen(false)}
            className="text-sm font-semibold text-ink-soft hover:text-violet py-1"
          >
            How it works
          </Link>
          <hr className="border-line my-1" />
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              onClick={() => setMenuOpen(false)}
              className="flex-1 text-center text-sm font-semibold text-ink border border-line py-2.5 rounded-full hover:border-violet hover:text-violet transition-colors"
            >
              Log in
            </Link>
            <Link
              to="/signup"
              onClick={() => setMenuOpen(false)}
              className="flex-1 text-center text-sm font-semibold bg-violet text-white py-2.5 rounded-full hover:bg-violet/90 transition-colors"
            >
              Sign Up Free
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar
