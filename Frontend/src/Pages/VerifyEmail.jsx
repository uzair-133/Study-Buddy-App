import React, { useEffect, useState, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react'
import Navbar from '../Components/common/Navbar'
import api from '../api/axios'

const VerifyEmail = () => {
    const { token } = useParams()
    const [status, setStatus] = useState('verifying')
    const [message, setMessage] = useState('')
    const hasRun = useRef(false)

    useEffect(() => {
        if (!token || hasRun.current) return
        hasRun.current = true

        const verify = async () => {
            try {
                const res = await api.get(`/api/auth/verify-email/${token}`)
                setMessage(res.data?.message || 'Email verified successfully! You can now log in.')
                setStatus('success')
            } catch (err) {
                console.error(err)
                setMessage(
                    err.response?.data?.message ||
                    'Verification link is invalid or already used. If you already clicked it, try logging in.'
                )
                setStatus('failed')
            }
        }
        verify()
    }, [token])

    return (
        <div className='bg-paper min-h-screen m-2 pt-6 md:pt-8 md:m-2'>
            <Navbar />
            <div className="min-h-[75vh] flex items-center justify-center px-4">
                <div className="w-full max-w-md bg-white border border-line rounded-3xl p-8 text-center shadow-lg shadow-violet/5">
                    {status === 'verifying' && (
                        <>
                            <Loader2 className="mx-auto text-violet animate-spin mb-4" size={38} />
                            <h1 className="font-display text-2xl font-semibold text-ink mb-2">
                                Verifying your email...
                            </h1>
                            <p className="font-sans text-sm text-ink-soft">
                                Please wait a moment while we activate your account.
                            </p>
                        </>
                    )}

                    {status === 'success' && (
                        <>
                            <CheckCircle2 className="mx-auto text-mint mb-4" size={42} />
                            <h1 className="font-display text-2xl font-semibold text-ink mb-2">
                                Email Verified!
                            </h1>
                            <p className="font-sans text-sm text-ink-soft mb-6">{message}</p>
                            <Link
                                to="/login"
                                className="inline-block bg-violet text-white font-sans font-semibold text-sm px-6 py-3 rounded-full hover:bg-violet/90 transition-all"
                            >
                                Go to Log In
                            </Link>
                        </>
                    )}

                    {status === 'failed' && (
                        <>
                            <XCircle className="mx-auto text-coral mb-4" size={42} />
                            <h1 className="font-display text-2xl font-semibold text-ink mb-2">
                                Link Invalid or Already Used
                            </h1>
                            <p className="font-sans text-sm text-ink-soft mb-6">{message}</p>
                            <Link
                                to="/login"
                                className="inline-block bg-violet text-white font-sans font-semibold text-sm px-6 py-3 rounded-full hover:bg-violet/90 transition-all"
                            >
                                Try Logging In
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}

export default VerifyEmail
