import React, { useState, useContext } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { toast } from 'react-toastify'
import Navbar from '../Components/common/Navbar'
import Footer from '../Components/common/Footer'
import api from '../api/axios'
import { UserContext } from '../Context/UserContext'

const Login = () => {
  const [form, setFormData] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { user, loading: authLoading, fetchUser } = useContext(UserContext)
  const navigate = useNavigate()

  if (!authLoading && user?.role) {
    return <Navigate to={`/${user.role}`} replace />
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.email || !form.password) {
      setError('All fields are required')
      return
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(form.email)) {
      setError('Please enter a valid email address')
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setLoading(true)
    try {
      const res = await api.post(
        '/api/auth/login',
        { email: form.email, password: form.password },
        { withCredentials: true }
      )
      if (res.data?.token) {
        localStorage.setItem('sb_token', res.data.token)
      }
      await fetchUser()
      toast.success('Login successfully!')
      setFormData({ email: '', password: '' })

      const userRole = res.data.user.role
      if (userRole === 'teacher') navigate('/teacher', { replace: true })
      else if (userRole === 'student') navigate('/student', { replace: true })
      else if (userRole === 'admin') navigate('/admin', { replace: true })
    } catch (err) {
      const msg = err.response?.data?.message || 'Something went wrong'
      setError(msg)
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-paper min-h-screen m-2 pt-6 md:pt-8 md:m-2 flex flex-col">
      <Navbar />
      <main className="w-[92%] max-w-[420px] mx-auto mt-8 md:mt-12 flex-1" data-aos="fade-up">
        <h1 className="text-center font-display font-semibold text-xl md:text-2xl text-ink">
          StowRack Study
        </h1>

        <section className="bg-white border border-line rounded-3xl p-6 sm:p-8 mt-5 shadow-lg shadow-violet/5">
          <div>
            <h2 className="text-2xl font-display font-semibold text-ink">Welcome back</h2>
            <p className="pt-1.5 text-sm text-ink-soft">
              Log in to pick up right where you left off.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col pt-5 space-y-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-ink font-sans">Email</label>
              <input
                onChange={handleChange}
                name="email"
                value={form.email}
                className="input-field"
                type="email"
                placeholder="you@example.com"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center">
                <label className="text-sm font-semibold text-ink font-sans">Password</label>
                <Link className="text-xs font-semibold text-violet hover:underline" to="/forgot-password">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  onChange={handleChange}
                  name="password"
                  value={form.password}
                  className="input-field w-full pr-11"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-soft hover:text-ink transition-colors cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <p className="bg-coral/10 border border-coral/30 text-coral text-xs font-medium px-3.5 py-2.5 rounded-xl">
                {error}
              </p>
            )}

            <button
              disabled={loading}
              className="font-sans font-semibold bg-violet hover:bg-violet/90 px-4 py-3 rounded-full text-white flex items-center justify-center gap-2 transition-all hover:shadow-md hover:shadow-violet/20 disabled:opacity-60 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" /> Logging in...
                </>
              ) : (
                'Log In'
              )}
            </button>

            <div className="flex justify-center gap-1.5 text-sm pt-1 text-ink-soft">
              <p>Don&apos;t have an account?</p>
              <Link className="text-violet font-semibold hover:underline" to="/signup">
                Sign Up
              </Link>
            </div>
          </form>
        </section>
      </main>
      <Footer />
    </div>
  )
}

export default Login
