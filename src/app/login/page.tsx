'use client'

import React, { useState, useActionState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { login, signup } from './actions'

function LoginForm() {
  const searchParams = useSearchParams()
  const urlError = searchParams.get('error')
  const urlSuccess = searchParams.get('success')

  const [isSignUp, setIsSignUp] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  // Use action states for form handling
  const [loginState, loginAction, isLoginPending] = useActionState(
    async (prevState: any, formData: FormData) => {
      setErrorMsg(null)
      setSuccessMsg(null)
      const res = await login(prevState, formData)
      if (res?.error) {
        setErrorMsg(res.error)
      }
      return res
    },
    null
  )

  const [signupState, signupAction, isSignupPending] = useActionState(
    async (prevState: any, formData: FormData) => {
      setErrorMsg(null)
      setSuccessMsg(null)
      const res = await signup(prevState, formData)
      if (res?.error) {
        setErrorMsg(res.error)
      } else if (res?.success) {
        setSuccessMsg(res.success)
      }
      return res
    },
    null
  )

  const isPending = isLoginPending || isSignupPending
  const displayError = errorMsg || urlError
  const displaySuccess = successMsg || urlSuccess

  const handleToggleMode = () => {
    setIsSignUp(!isSignUp)
    setErrorMsg(null)
    setSuccessMsg(null)
  }

  return (
    <div className="glass-panel" style={{ width: '100%', maxWidth: '440px', margin: '80px auto' }}>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="3" y="3" width="18" height="18" rx="6" stroke="url(#logoGrad)" strokeWidth="2.5" />
          <path d="M9 12L11 14L15 10" stroke="url(#logoGrad)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <defs>
            <linearGradient id="logoGrad" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
              <stop stopColor="#6366f1" />
              <stop offset="1" stopColor="#a855f7" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <h1 className="auth-title">AetherTasks</h1>
      <p className="auth-subtitle">
        {isSignUp ? 'Create your secure developer workspace' : 'Log in to your private workspace'}
      </p>

      {displayError && <div className="auth-message error">{displayError}</div>}
      {displaySuccess && <div className="auth-message success">{displaySuccess}</div>}

      <form 
        action={isSignUp ? signupAction : loginAction} 
        onSubmit={(e) => {
          if (isPending) {
            e.preventDefault()
          }
        }}
      >
        <div className="auth-form-group">
          <label className="auth-label" htmlFor="email">Email Address</label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="name@domain.com"
            required
            className="auth-input"
            disabled={isPending}
          />
        </div>

        <div className="auth-form-group">
          <label className="auth-label" htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            placeholder="••••••••"
            required
            minLength={6}
            className="auth-input"
            disabled={isPending}
          />
        </div>

        <button 
          type="submit" 
          className="auth-button" 
          disabled={isPending}
          style={{ marginTop: '10px' }}
        >
          {isPending ? (
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="spin-animate" style={{ animation: 'spin 1s linear infinite' }}>
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="32" opacity="0.3" />
                <path d="M12 2C6.47715 2 2 6.47715 2 12" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              </svg>
              {isSignUp ? 'Creating Workspace...' : 'Authenticating...'}
            </span>
          ) : (
            isSignUp ? 'Create Workspace' : 'Enter Workspace'
          )}
        </button>
      </form>

      <div className="auth-footer">
        {isSignUp ? 'Already have a workspace?' : "Need a private workspace?"}{' '}
        <button 
          type="button" 
          onClick={handleToggleMode} 
          className="auth-link"
          disabled={isPending}
        >
          {isSignUp ? 'Log In' : 'Sign Up'}
        </button>
      </div>

      <style jsx global>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="glass-panel" style={{ width: '100%', maxWidth: '440px', margin: '80px auto', textAlign: 'center', color: 'var(--foreground-muted)' }}>
        Loading security session...
      </div>
    }>
      <LoginForm />
    </Suspense>
  )
}
