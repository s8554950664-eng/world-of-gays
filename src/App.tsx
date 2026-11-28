import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Users, MessageCircle, AlignLeft, ShieldCheck, Heart, MapPin, Lock, LogOut, X } from 'lucide-react'
import { supabase } from './supabase'
import type { Session } from '@supabase/supabase-js'

type Tab = 'users' | 'feed' | 'chat'
type AuthMode = 'signup' | 'login'

export default function App() {
  const [tab, setTab] = useState<Tab>('users')
  const [session, setSession] = useState<Session | null>(null)
  const [authMode, setAuthMode] = useState<AuthMode>('signup')
  const [showAuth, setShowAuth] = useState(false)
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isAdult, setIsAdult] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [post, setPost] = useState('')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
    })

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        setSession(newSession)
      }
    )

    return () => listener.subscription.unsubscribe()
  }, [])

  const nav = [
    { id: 'users' as Tab, label: 'Users', icon: Users },
    { id: 'feed' as Tab, label: 'Feed', icon: AlignLeft },
    { id: 'chat' as Tab, label: 'Chat', icon: MessageCircle },
  ]

  async function handleAuth(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      if (authMode === 'signup') {
        if (!isAdult) {
          setMessage('You must confirm that you are 18 or older.')
          setLoading(false)
          return
        }

        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              display_name: displayName,
            },
          },
        })

        if (error) throw error

        setMessage('Registration successful! Please check your email to verify your account before logging in.')
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })

        if (error) throw error

        setMessage('Login successful!')
        setShowAuth(false)
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    setMessage('You have logged out.')
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#">
          <span className="brand-mark">W</span>
          <span>WORLD <b>OF BOYS</b></span>
        </a>

        <nav className="desktop-nav">
          {nav.map(item => (
            <button key={item.id} className={tab === item.id ? 'nav-link active' : 'nav-link'} onClick={() => setTab(item.id)}>
              <item.icon size={17} />{item.label}
            </button>
          ))}
        </nav>

        {session ? (
          <button className="login-button" onClick={handleLogout}>
            <LogOut size={16} /> Log out
          </button>
        ) : (
          <button className="login-button" onClick={() => { setAuthMode('login'); setShowAuth(true); setMessage('') }}>
            Log in
          </button>
        )}
      </header>

      <main>
        <section className="hero">
          <div className="eyebrow"><span className="pulse" /> A COMMUNITY FOR ADULTS 18+</div>
          <h1>Meet. Connect.<br /><span>Be yourself.</span></h1>
          <p className="hero-copy">Discover new connections, share your thoughts and build meaningful relationships in a community built around respect.</p>

          <div className="hero-actions">
            <button className="primary-button" onClick={() => setTab('users')}>
              Explore members <Heart size={17} />
            </button>
            {!session && (
              <button className="secondary-button" onClick={() => { setAuthMode('signup'); setShowAuth(true); setMessage('') }}>
                Create account
              </button>
            )}
          </div>

          <div className="trust-row">
            <span><ShieldCheck size={16} /> Privacy-minded</span>
            <span><Lock size={15} /> Consent-first</span>
            <span><MapPin size={15} /> Location controls</span>
          </div>
        </section>

        <section className="workspace">
          <div className="section-heading">
            <div>
              <div className="eyebrow">YOUR COMMUNITY</div>
              <h2>{tab === 'users' ? 'Discover people' : tab === 'feed' ? 'Community feed' : 'Your conversations'}</h2>
            </div>
            <span className="demo-tag">PREVIEW</span>
          </div>

          <div className="tabs">
            {nav.map(item => (
              <button key={item.id} className={tab === item.id ? 'tab active' : 'tab'} onClick={() => setTab(item.id)}>
                <item.icon size={18} />{item.label}
              </button>
            ))}
          </div>

          {tab === 'users' && (
            <div className="empty-state">
              <div className="empty-icon"><Users size={27} /></div>
              <h3>{session ? 'Welcome to World of Boys!' : 'Your next connection starts here.'}</h3>
              <p>{session ? 'Your account is connected. Member discovery will be added in the next development step.' : 'Create an account to join our community. Member discovery will be added soon.'}</p>
              <span className="notice">{session ? `Logged in as ${session.user.email}` : 'No fake profiles are displayed.'}</span>
            </div>
          )}

          {tab === 'feed' && (
            <div className="feed-box">
              <label htmlFor="post">Share a text update</label>
              <textarea id="post" maxLength={500} value={post} onChange={e => setPost(e.target.value)} placeholder="What's on your mind? (500 characters max)" />
              <div className="composer-footer">
                <span>{post.length}/500 · Text only</span>
                <button className="primary-button small" disabled={!post.trim() || !session} onClick={() => alert('Posting will be enabled in a later step.')}>Continue</button>
              </div>
              <p className="muted">{session ? 'Posting functionality will be added soon.' : 'Please log in to use community features.'}</p>
            </div>
          )}

          {tab === 'chat' && (
            <div className="empty-state">
              <div className="empty-icon"><MessageCircle size={27} /></div>
              <h3>Conversations, with privacy in mind.</h3>
              <p>Private messaging will be added after account registration and profile setup.</p>
              <span className="notice">Distance is hidden unless both people opt in.</span>
            </div>
          )}
        </section>

        <section className="safety-card">
          <div className="safety-icon"><ShieldCheck size={24} /></div>
          <div>
            <h3>Respect is the foundation.</h3>
            <p>18+ community · Clear consent · Scam awareness · Block and report tools. Exact GPS coordinates are never shown to other members.</p>
          </div>
        </section>
      </main>

      <footer>
        <span>© {new Date().getFullYear()} World of Boys</span>
        <span>Built around respect, privacy and choice.</span>
      </footer>

      <div className="mobile-nav">
        {nav.map(item => (
          <button key={item.id} className={tab === item.id ? 'mobile-item active' : 'mobile-item'} onClick={() => setTab(item.id)}>
            <item.icon size={19} />{item.label}
          </button>
        ))}
      </div>

      {showAuth && (
        <div className="auth-overlay">
          <div className="auth-card">
            <button className="auth-close" onClick={() => setShowAuth(false)} aria-label="Close">
              <X size={20} />
            </button>

            <h2>{authMode === 'signup' ? 'Create your account' : 'Welcome back'}</h2>
            <p>{authMode === 'signup' ? 'Join the World of Boys community.' : 'Log in to your account.'}</p>

            <form onSubmit={handleAuth}>
              {authMode === 'signup' && (
                <input
                  type="text"
                  placeholder="Display name"
                  value={displayName}
                  onChange={e => setDisplayName(e.target.value)}
                  required
                />
              )}

              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />

              <input
                type="password"
                placeholder="Password (minimum 6 characters)"
                value={password}
                onChange={e => setPassword(e.target.value)}
                minLength={6}
                required
              />

              {authMode === 'signup' && (
                <label className="auth-age">
                  <input type="checkbox" checked={isAdult} onChange={e => setIsAdult(e.target.checked)} />
                  I confirm that I am 18 years or older.
                </label>
              )}

              <button className="primary-button auth-submit" type="submit" disabled={loading}>
                {loading ? 'Please wait...' : authMode === 'signup' ? 'Create account' : 'Log in'}
              </button>
            </form>

            {message && <p className="auth-message">{message}</p>}

            <p className="auth-switch">
              {authMode === 'signup' ? 'Already have an account?' : "Don't have an account?"}
              <button onClick={() => { setAuthMode(authMode === 'signup' ? 'login' : 'signup'); setMessage('') }}>
                {authMode === 'signup' ? 'Log in' : 'Sign up'}
              </button>
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
