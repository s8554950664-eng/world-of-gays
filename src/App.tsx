import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
 Users, MessageCircle, AlignLeft, ShieldCheck,
Heart, MapPin, Lock, LogOut, X, User, Camera, Eye, EyeOff,
Eye, EyeOff
} from 'lucide-react'
import { supabase } from './supabase'
import type { Session } from '@supabase/supabase-js'

type Tab = 'users' | 'profile' | 'feed' | 'chat'
type AuthMode = 'signup' | 'login'
type Member = {
  id: string
  display_name: string | null
  username: string | null
  bio: string | null
  city: string | null
  country: string | null
  avatar_url: string | null
}
export default function App() {
  const [tab, setTab] = useState<Tab>('users')
  const [session, setSession] = useState<Session | null>(null)
  const [authMode, setAuthMode] = useState<AuthMode>('signup')
  const [showAuth, setShowAuth] = useState(false)

  const [displayName, setDisplayName] = useState('')
  const [username, setUsername] = useState('')
  const [dob, setDob] = useState('')
  const [gender, setGender] = useState('')
  const [interestedIn, setInterestedIn] = useState('')
  const [bio, setBio] = useState('')
  const [city, setCity] = useState('')
  const [country, setCountry] = useState('India')
  const [isDiscoverable, setIsDiscoverable] = useState(false)
const [photoFile, setPhotoFile] = useState<File | null>(null)
const [photoPreview, setPhotoPreview] = useState('')
const [photoPath, setPhotoPath] = useState('')
const [photoLoading, setPhotoLoading] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isAdult, setIsAdult] = useState(false)
const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [profileLoading, setProfileLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [profileMessage, setProfileMessage] = useState('')
  const [post, setPost] = useState('')
const [members, setMembers] = useState<Member[]>([])
const [membersLoading, setMembersLoading] = useState(false)
const [membersMessage, setMembersMessage] = useState('')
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

  useEffect(() => {
    if (session) {
      loadProfile()
    }
  }, [session])

  async function loadProfile() {
    if (!session) return

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .maybeSingle()

    if (error) {
      setProfileMessage(error.message)
      return
    }

    if (data) {
      setDisplayName(data.display_name || '')
      setUsername(data.username || '')
      setDob(data.date_of_birth || '')
      setGender(data.gender || '')
      setInterestedIn(data.interested_in || '')
      setBio(data.bio || '')
      setCity(data.city || '')
      setCountry(data.country || 'India')
      setIsDiscoverable(data.is_discoverable ?? false)
      setPhotoPath(data.avatar_url || '')

if (data.avatar_url) {
  const { data: photoData } = await supabase.storage
    .from('profile-photos')
    .createSignedUrl(data.avatar_url, 3600)

  if (photoData?.signedUrl) {
    setPhotoPreview(photoData.signedUrl)
  }
}
    }
  }
async function loadMembers() {
  if (!session) return

  setMembersLoading(true)
  setMembersMessage('')

  try {
    const { data, error } = await supabase.rpc('discover_members')

    if (error) throw error

    setMembers(data || [])

    if (!data || data.length === 0) {
      setMembersMessage('No members found yet. Be the first to invite someone!')
    }
  } catch (error) {
    setMembersMessage(
      error instanceof Error ? error.message : 'Unable to load members.'
    )
  } finally {
    setMembersLoading(false)
  }
}
  useEffect(() => {
  if (session && tab === 'users') {
    loadMembers()
  }
}, [session, tab])
 const nav = [
    { id: 'users' as Tab, label: 'Members', icon: Users },
    { id: 'profile' as Tab, label: 'My Profile', icon: User },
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
          throw new Error('You must confirm that you are 18 or older.')
        }

        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { display_name: displayName },
          },
        })

        if (error) throw error

        setMessage('Registration successful! Please verify your email before logging in.')
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })

        if (error) throw error

        setShowAuth(false)
        setMessage('')
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  async function saveProfile(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (!session) return

    setProfileLoading(true)
    setProfileMessage('')

    const birthDate = new Date(`${dob}T00:00:00`)
    const today = new Date()
    const adultDate = new Date(
      today.getFullYear() - 18,
      today.getMonth(),
      today.getDate()
    )

    if (!dob || birthDate > adultDate) {
      setProfileMessage('You must be at least 18 years old.')
      setProfileLoading(false)
      return
    }

    const { error } = await supabase
      .from('profiles')
      .update({
        display_name: displayName,
        username: username.toLowerCase().trim() || null,
        date_of_birth: dob,
        gender,
        interested_in: interestedIn,
        bio,
        city,
        country,
        is_discoverable: isDiscoverable,
        updated_at: new Date().toISOString(),
      })
      .eq('id', session.user.id)

    if (error) {
      setProfileMessage(error.message)
    } else {
      setProfileMessage('Your profile has been saved successfully!')
    }

    setProfileLoading(false)
  }
function handlePhotoSelect(e: React.ChangeEvent<HTMLInputElement>) {
  const file = e.target.files?.[0]

  if (!file) return

  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    alert('Please select a JPG, PNG or WebP image.')
    return
  }

  if (file.size > 5 * 1024 * 1024) {
    alert('Photo must be smaller than 5 MB.')
    return
  }

  setPhotoFile(file)
  setPhotoPreview(URL.createObjectURL(file))
}
  async function uploadProfilePhoto() {
  if (!session || !photoFile) return

  setPhotoLoading(true)
  setProfileMessage('')

  try {
    const extension = photoFile.name.split('.').pop()?.toLowerCase() || 'jpg'
    const filePath = `${session.user.id}/${Date.now()}.${extension}`

    const { error: uploadError } = await supabase.storage
      .from('profile-photos')
      .upload(filePath, photoFile, {
        upsert: false,
        contentType: photoFile.type,
      })

    if (uploadError) throw uploadError

    const { error: updateError } = await supabase
      .from('profiles')
      .update({
        avatar_url: filePath,
        updated_at: new Date().toISOString(),
      })
      .eq('id', session.user.id)

    if (updateError) throw updateError

    setPhotoPath(filePath)
    setPhotoFile(null)
    setProfileMessage('Profile photo uploaded successfully!')
  } catch (error) {
    setProfileMessage(
      error instanceof Error ? error.message : 'Photo upload failed.'
    )
  } finally {
    setPhotoLoading(false)
  }
}
  async function handleLogout() {
    await supabase.auth.signOut()
    setDisplayName('')
    setUsername('')
    setDob('')
    setGender('')
    setInterestedIn('')
    setBio('')
    setCity('')
    setCountry('India')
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
            <button key={item.id}
              className={tab === item.id ? 'nav-link active' : 'nav-link'}
              onClick={() => setTab(item.id)}>
              <item.icon size={17} />{item.label}
            </button>
          ))}
        </nav>

        {session ? (
          <button className="login-button" onClick={handleLogout}>
            <LogOut size={16} /> Log out
          </button>
        ) : (
          <button className="login-button"
            onClick={() => { setAuthMode('login'); setShowAuth(true); setMessage('') }}>
            Log in
          </button>
        )}
      </header>

      <main>

        <section className="hero">
          <div className="eyebrow">
            <span className="pulse" /> A COMMUNITY FOR ADULTS 18+
          </div>

          <h1>Meet. Connect.<br /><span>Be yourself.</span></h1>

          <p className="hero-copy">
            Discover new connections, share your thoughts and build
            meaningful relationships in a community built around respect.
          </p>

          <div className="hero-actions">
            <button className="primary-button" onClick={() => setTab('users')}>
              Explore members <Heart size={17} />
            </button>

            {!session && (
              <button className="secondary-button"
                onClick={() => { setAuthMode('signup'); setShowAuth(true); setMessage('') }}>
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
              <h2>
                {tab === 'users' ? 'Member profile' :
                 tab === 'feed' ? 'Community feed' : 'Your conversations'}
              </h2>
            </div>
            <span className="demo-tag">MEMBERS AREA</span>
          </div>

          <div className="tabs">
            {nav.map(item => (
              <button key={item.id}
                className={tab === item.id ? 'tab active' : 'tab'}
                onClick={() => setTab(item.id)}>
                <item.icon size={18} />{item.label}
              </button>
            ))}
          </div>

          {tab === 'profile' && (
            session ? (
              <form className="profile-form" onSubmit={saveProfile}>
                <div className="profile-title">
                  <User size={24} />
                  <div>
                    <h3>Complete your profile</h3>
                    <p>Your profile information belongs to your account.</p>
                  </div>
                </div>
<div className="photo-section">
  <div className="photo-preview">
    {photoPreview ? (
      <img src={photoPreview} alt="Profile preview" />
    ) : (
      <Camera size={32} />
    )}
  </div>

  <label className="photo-upload">
    Choose Profile Photo
    <input
      type="file"
      accept="image/jpeg,image/png,image/webp"
      onChange={handlePhotoSelect}
    />
  </label>

  <button
    type="button"
    className="profile-save"
    onClick={uploadProfilePhoto}
    disabled={!photoFile || photoLoading}
  >
    {photoLoading ? 'Uploading...' : 'Upload Photo'}
  </button>
</div>
                <label>Display name</label>
                <input value={displayName}
                  onChange={e => setDisplayName(e.target.value)}
                  placeholder="Your display name" required />

                <label>Username</label>
                <input value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="Choose a username" />

                <label>Date of birth</label>
                <input type="date" value={dob}
                  onChange={e => setDob(e.target.value)}
                  required />

                <label>Gender</label>
                <select value={gender}
                  onChange={e => setGender(e.target.value)} required>
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Non-binary">Non-binary</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>

                <label>Interested in</label>
                <select value={interestedIn}
                  onChange={e => setInterestedIn(e.target.value)}>
                  <option value="">Select preference</option>
                  <option value="Men">Men</option>
                  <option value="Women">Women</option>
                  <option value="Everyone">Everyone</option>
                  <option value="Not specified">Prefer not to say</option>
                </select>

                <label>About me</label>
                <textarea value={bio}
                  onChange={e => setBio(e.target.value)}
                  placeholder="Tell other members a little about yourself..."
                  maxLength={500} />

                <div className="profile-count">{bio.length}/500</div>

                <label>City</label>
                <input value={city}
                  onChange={e => setCity(e.target.value)}
                  placeholder="Your city" />

                <label>Country</label>
                <input value={country}
                  onChange={e => setCountry(e.target.value)}
                  placeholder="Your country" required />
<label className="visibility-toggle">
  <input
    type="checkbox"
    checked={isDiscoverable}
    onChange={e => setIsDiscoverable(e.target.checked)}
  />
  Show my profile in Member Discovery
</label>

<p className="visibility-help">
  Other members can discover your profile only when this is enabled.
</p>
                <button className="primary-button profile-save"
                  type="submit" disabled={profileLoading}>
                  {profileLoading ? 'Saving...' : 'Save profile'}
                </button>

                {profileMessage && (
                  <p className="profile-message">{profileMessage}</p>
                )}

                <p className="muted">
                  Your profile is currently private. Public member discovery
                  will be developed separately with privacy controls.
                </p>
              </form>
            ) : (
              <div className="empty-state">
                <div className="empty-icon"><Users size={27} /></div>
                <h3>Your next connection starts here.</h3>
                <p>Create an account or log in to create your member profile.</p>
                <button className="primary-button"
                  onClick={() => { setAuthMode('signup'); setShowAuth(true) }}>
                  Join World of Boys
                </button>
              </div>
            )
          )}
{tab === 'users' && (
  <div className="members-section">

    {!session ? (
      <div className="empty-state">
        <Users size={32} />
        <h3>Discover new connections</h3>
        <p>Log in to explore member profiles.</p>
      </div>
    ) : membersLoading ? (
      <div className="empty-state">
        <p>Loading members...</p>
      </div>
    ) : members.length > 0 ? (
      <div className="members-grid">
        {members.map(member => (
          <div className="member-card" key={member.id}>
            <div className="member-avatar">
              <User size={32} />
            </div>

            <h3>{member.display_name || 'Member'}</h3>

            {member.username && (
              <p>@{member.username}</p>
            )}

            {member.bio && (
              <p>{member.bio}</p>
            )}

            {(member.city || member.country) && (
              <p>
                <MapPin size={14} />
                {[member.city, member.country]
                  .filter(Boolean)
                  .join(', ')}
              </p>
            )}
          </div>
        ))}
      </div>
    ) : (
      <div className="empty-state">
        <Users size={32} />
        <h3>No members found yet</h3>
        <p>{membersMessage || 'Be the first to invite someone!'}</p>
      </div>
    )}

  </div>
)}
          {tab === 'feed' && (
            <div className="feed-box">
              <label htmlFor="post">Share a text update</label>
              <textarea id="post" maxLength={500}
                value={post} onChange={e => setPost(e.target.value)}
                placeholder="What's on your mind?" />
              <div className="composer-footer">
                <span>{post.length}/500</span>
                <button className="primary-button small"
                  disabled={!post.trim() || !session}>
                  Continue
                </button>
              </div>
              <p className="muted">Community posting will be added later.</p>
            </div>
          )}

          {tab === 'chat' && (
            <div className="empty-state">
              <div className="empty-icon"><MessageCircle size={27} /></div>
              <h3>Your conversations</h3>
              <p>Private messaging will be added in a future step.</p>
            </div>
          )}

        </section>

        <section className="safety-card">
          <div className="safety-icon"><ShieldCheck size={24} /></div>
          <div>
            <h3>Respect is the foundation.</h3>
            <p>
              18+ community · Clear consent · Scam awareness ·
              Block and report tools. Exact GPS coordinates are never
              shown to other members.
            </p>
          </div>
        </section>

      </main>

      <footer>
        <span>© {new Date().getFullYear()} World of Boys</span>
        <span>Built around respect, privacy and choice.</span>
      </footer>

      <div className="mobile-nav">
        {nav.map(item => (
          <button key={item.id}
            className={tab === item.id ? 'mobile-item active' : 'mobile-item'}
            onClick={() => setTab(item.id)}>
            <item.icon size={19} />{item.label}
          </button>
        ))}
      </div>

      {showAuth && (
        <div className="auth-overlay">
          <div className="auth-card">
            <button className="auth-close"
              onClick={() => setShowAuth(false)} aria-label="Close">
              <X size={20} />
            </button>

            <h2>{authMode === 'signup' ? 'Create your account' : 'Welcome back'}</h2>
            <p>{authMode === 'signup' ? 'Join our community.' : 'Log in to your account.'}</p>

            <form onSubmit={handleAuth}>
              {authMode === 'signup' && (
                <input type="text" placeholder="Display name"
                  value={displayName}
                  onChange={e => setDisplayName(e.target.value)} required />
              )}

              <input type="email" placeholder="Email address"
                value={email} onChange={e => setEmail(e.target.value)} required />

             <div className="password-field">
 <div className="password-field">
  <input
    type={showPassword ? 'text' : 'password'}
    placeholder="Password (minimum 6 characters)"
    value={password}
    onChange={e => setPassword(e.target.value)}
    minLength={6}
    required
  />

  <button
    type="button"
    className="password-toggle"
    onClick={() => setShowPassword(!showPassword)}
    aria-label={showPassword ? 'Hide password' : 'Show password'}
  >
    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
  </button>
</div>
  <button
    type="button"
    className="password-toggle"
    onClick={() => setShowPassword(!showPassword)}
    aria-label={showPassword ? 'Hide password' : 'Show password'}
  >
    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
  </button>
</div>

              {authMode === 'signup' && (
                <label className="auth-age">
                  <input type="checkbox" checked={isAdult}
                    onChange={e => setIsAdult(e.target.checked)} />
                  I confirm that I am 18 years or older.
                </label>
              )}

              <button className="primary-button auth-submit"
                type="submit" disabled={loading}>
                {loading ? 'Please wait...' :
                  authMode === 'signup' ? 'Create account' : 'Log in'}
              </button>
            </form>

            {message && <p className="auth-message">{message}</p>}

            <p className="auth-switch">
              {authMode === 'signup' ? 'Already have an account?' : "Don't have an account?"}
              <button onClick={() => {
                setAuthMode(authMode === 'signup' ? 'login' : 'signup')
                setMessage('')
              }}>
                {authMode === 'signup' ? 'Log in' : 'Sign up'}
              </button>
            </p>
          </div>
        </div>
      )}

    </div>
  )
}
