{"@supabase/supabase-js": "^2.49.1",
  
  "name": "campusmate-ai",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite --host 0.0.0.0",
    "build": "vite build",
    "preview": "vite preview --host 0.0.0.0"
  },
  "dependencies": {
    "lucide-react": "^0.468.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.4",
    "vite": "^6.0.5"
  }
}
import React, { useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  'https://ggryqpanyxydeanrznkx.supabase.co',
  'sb_publishable_NXZXBk8BosSqfT8TAEFrZg_-tKYHUht'
)

export default function AuthGate({ children }) {
  const [session, setSession] = useState(undefined)
  const [isSignUp, setIsSignUp] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  async function handleAuth(e) {
    e.preventDefault()
    setLoading(true)
    setMsg('')
    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        if (!data.session) {
          setMsg('Account ban gaya! Apna email check karke verify karein, phir login karein.')
          setIsSignUp(false)
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      }
    } catch (err) {
      setMsg(err.message || 'Login failed')
    }
    setLoading(false)
  }

  if (session === undefined) {
    return <p style={{ textAlign: 'center', marginTop: 40, fontFamily: 'sans-serif' }}>Loading CampusMate...</p>
  }

  if (!session) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f4f6fb', padding: 16, fontFamily: 'system-ui, sans-serif' }}>
        <form onSubmit={handleAuth} style={{ width: '100%', maxWidth: 360, background: '#fff', padding: 24, borderRadius: 14, boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}>
          <h2 style={{ margin: '0 0 6px' }}>CampusMate AI</h2>
          <p style={{ margin: '0 0 16px', color: '#666', fontSize: 14 }}>
            {isSignUp ? 'Naya student account banayein' : 'Apne account mein login karein'}
          </p>
          {msg && (
            <p style={{ background: '#fef2f2', color: '#b91c1c', padding: 10, borderRadius: 8, fontSize: 13 }}>
              {msg}
            </p>
          )}
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ width: '100%', boxSizing: 'border-box', padding: 11, marginBottom: 10, borderRadius: 8, border: '1px solid #ccc', fontSize: 14 }}
          />
          <input
            type="password"
            placeholder="Password (min 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
            style={{ width: '100%', boxSizing: 'border-box', padding: 11, marginBottom: 14, borderRadius: 8, border: '1px solid #ccc', fontSize: 14 }}
          />
          <button
            type="submit"
            disabled={loading}
            style={{ width: '100%', padding: 12, borderRadius: 8, border: 'none', background: '#111', color: '#fff', fontWeight: 600, fontSize: 15, cursor: 'pointer' }}
          >
            {loading ? 'Please wait...' : isSignUp ? 'Sign Up' : 'Login'}
          </button>
          <p style={{ textAlign: 'center', fontSize: 13, marginTop: 14, color: '#444' }}>
            {isSignUp ? 'Pehle se account hai? ' : 'Account nahi hai? '}
            <span
              onClick={() => { setIsSignUp(!isSignUp); setMsg('') }}
              style={{ color: '#2563eb', fontWeight: 600, cursor: 'pointer' }}
            >
              {isSignUp ? 'Login karein' : 'Sign Up karein'}
            </span>
          </p>
        </form>
      </div>
    )
  }

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 14px', background: '#111', color: '#fff', fontSize: 13, fontFamily: 'system-ui, sans-serif' }}>
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '70%' }}>
          {session.user.email}
        </span>
        <button
          onClick={() => supabase.auth.signOut()}
          style={{ background: '#333', color: '#fff', border: 'none', borderRadius: 6, padding: '5px 10px', cursor: 'pointer' }}
        >
          Logout
        </button>
      </div>
      {children}
    </>
  )
}
import React, { useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  'https://ggryqpanyxydeanrznkx.supabase.co',
  'sb_publishable_NXZXBk8BosSqfT8TAEFrZg_-tKYHUht'
)

export default function AuthGate({ children }) {
  const [session, setSession] = useState(undefined)
  const [isSignUp, setIsSignUp] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  async function handleAuth(e) {
    e.preventDefault()
    setLoading(true)
    setMsg('')
    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        if (!data.session) {
          setMsg('Account ban gaya! Apna email check karke verify karein, phir login karein.')
          setIsSignUp(false)
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      }
    } catch (err) {
      setMsg(err.message || 'Login failed')
    }
    setLoading(false)
  }

  if (session === undefined) {
    return <p style={{ textAlign: 'center', marginTop: 40, fontFamily: 'sans-serif' }}>Loading CampusMate...</p>
  }

  if (!session) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f4f6fb', padding: 16, fontFamily: 'system-ui, sans-serif' }}>
        <form onSubmit={handleAuth} style={{ width: '100%', maxWidth: 360, background: '#fff', padding: 24, borderRadius: 14, boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}>
          <h2 style={{ margin: '0 0 6px' }}>CampusMate AI</h2>
          <p style={{ margin: '0 0 16px', color: '#666', fontSize: 14 }}>
            {isSignUp ? 'Naya student account banayein' : 'Apne account mein login karein'}
          </p>
          {msg && (
            <p style={{ background: '#fef2f2', color: '#b91c1c', padding: 10, borderRadius: 8, fontSize: 13 }}>
              {msg}
            </p>
          )}
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ width: '100%', boxSizing: 'border-box', padding: 11, marginBottom: 10, borderRadius: 8, border: '1px solid #ccc', fontSize: 14 }}
          />
          <input
            type="password"
            placeholder="Password (min 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
            style={{ width: '100%', boxSizing: 'border-box', padding: 11, marginBottom: 14, borderRadius: 8, border: '1px solid #ccc', fontSize: 14 }}
          />
          <button
            type="submit"
            disabled={loading}
            style={{ width: '100%', padding: 12, borderRadius: 8, border: 'none', background: '#111', color: '#fff', fontWeight: 600, fontSize: 15, cursor: 'pointer' }}
          >
            {loading ? 'Please wait...' : isSignUp ? 'Sign Up' : 'Login'}
          </button>
          <p style={{ textAlign: 'center', fontSize: 13, marginTop: 14, color: '#444' }}>
            {isSignUp ? 'Pehle se account hai? ' : 'Account nahi hai? '}
            <span
              onClick={() => { setIsSignUp(!isSignUp); setMsg('') }}
              style={{ color: '#2563eb', fontWeight: 600, cursor: 'pointer' }}
            >
              {isSignUp ? 'Login karein' : 'Sign Up karein'}
            </span>
          </p>
        </form>
      </div>
    )
  }

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 14px', background: '#111', color: '#fff', fontSize: 13, fontFamily: 'system-ui, sans-serif' }}>
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '70%' }}>
          {session.user.email}
        </span>
        <button
          onClick={() => supabase.auth.signOut()}
          style={{ background: '#333', color: '#fff', border: 'none', borderRadius: 6, padding: '5px 10px', cursor: 'pointer' }}
        >
          Logout
        </button>
      </div>
      {children}
    </>
  )
}
import React, { useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  'https://ggryqpanyxydeanrznkx.supabase.co',
  'sb_publishable_NXZXBk8BosSqfT8TAEFrZg_-tKYHUht'
)

export default function AuthGate({ children }) {
  const [session, setSession] = useState(undefined)
  const [isSignUp, setIsSignUp] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  async function handleAuth(e) {
    e.preventDefault()
    setLoading(true)
    setMsg('')
    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        if (!data.session) {
          setMsg('Account ban gaya! Apna email check karke verify karein, phir login karein.')
          setIsSignUp(false)
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      }
    } catch (err) {
      setMsg(err.message || 'Login failed')
    }
    setLoading(false)
  }

  if (session === undefined) {
    return <p style={{ textAlign: 'center', marginTop: 40, fontFamily: 'sans-serif' }}>Loading CampusMate...</p>
  }

  if (!session) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f4f6fb', padding: 16, fontFamily: 'system-ui, sans-serif' }}>
        <form onSubmit={handleAuth} style={{ width: '100%', maxWidth: 360, background: '#fff', padding: 24, borderRadius: 14, boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}>
          <h2 style={{ margin: '0 0 6px' }}>CampusMate AI</h2>
          <p style={{ margin: '0 0 16px', color: '#666', fontSize: 14 }}>
            {isSignUp ? 'Naya student account banayein' : 'Apne account mein login karein'}
          </p>
          {msg && (
            <p style={{ background: '#fef2f2', color: '#b91c1c', padding: 10, borderRadius: 8, fontSize: 13 }}>
              {msg}
            </p>
          )}
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ width: '100%', boxSizing: 'border-box', padding: 11, marginBottom: 10, borderRadius: 8, border: '1px solid #ccc', fontSize: 14 }}
          />
          <input
            type="password"
            placeholder="Password (min 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
            style={{ width: '100%', boxSizing: 'border-box', padding: 11, marginBottom: 14, borderRadius: 8, border: '1px solid #ccc', fontSize: 14 }}
          />
          <button
            type="submit"
            disabled={loading}
            style={{ width: '100%', padding: 12, borderRadius: 8, border: 'none', background: '#111', color: '#fff', fontWeight: 600, fontSize: 15, cursor: 'pointer' }}
          >
            {loading ? 'Please wait...' : isSignUp ? 'Sign Up' : 'Login'}
          </button>
          <p style={{ textAlign: 'center', fontSize: 13, marginTop: 14, color: '#444' }}>
            {isSignUp ? 'Pehle se account hai? ' : 'Account nahi hai? '}
            <span
              onClick={() => { setIsSignUp(!isSignUp); setMsg('') }}
              style={{ color: '#2563eb', fontWeight: 600, cursor: 'pointer' }}
            >
              {isSignUp ? 'Login karein' : 'Sign Up karein'}
            </span>
          </p>
        </form>
      </div>
    )
  }

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 14px', background: '#111', color: '#fff', fontSize: 13, fontFamily: 'system-ui, sans-serif' }}>
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '70%' }}>
          {session.user.email}
        </span>
        <button
          onClick={() => supabase.auth.signOut()}
          style={{ background: '#333', color: '#fff', border: 'none', borderRadius: 6, padding: '5px 10px', cursor: 'pointer' }}
        >
          Logout
        </button>
      </div>
      {children}
    </>
  )
}

