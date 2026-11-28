import { useState } from 'react'
import { Users, MessageCircle, AlignLeft, ShieldCheck, Heart, MapPin, Lock, Menu } from 'lucide-react'

type Tab = 'users' | 'feed' | 'chat'

export default function App() {
  const [tab, setTab] = useState<Tab>('users')
  const [consent, setConsent] = useState(false)
  const [post, setPost] = useState('')

  const nav = [
    { id: 'users' as Tab, label: 'Users', icon: Users },
    { id: 'feed' as Tab, label: 'Feed', icon: AlignLeft },
    { id: 'chat' as Tab, label: 'Chat', icon: MessageCircle },
  ]

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark">W</span><span>WORLD <b>OF BOYS</b></span></a>
      <nav className="desktop-nav">
        {nav.map(item => <button key={item.id} className={tab === item.id ? 'nav-link active' : 'nav-link'} onClick={() => setTab(item.id)}><item.icon size={17}/>{item.label}</button>)}
      </nav>
      <button className="login-button" onClick={() => alert('Authentication will be connected in a later step.')}>Log in</button>
    </header>

    <main>
      <section className="hero">
        <div className="eyebrow"><span className="pulse"/> A COMMUNITY FOR ADULTS 18+</div>
        <h1>Meet. Connect.<br/><span>Be yourself.</span></h1>
        <p className="hero-copy">Discover new connections, share your thoughts and build meaningful relationships in a community built around respect.</p>
        <div className="hero-actions">
          <button className="primary-button" onClick={() => setTab('users')}>Explore members <Heart size={17}/></button>
          <button className="secondary-button" onClick={() => alert('Registration will be connected in a later step.')}>Create account</button>
        </div>
        <div className="trust-row"><span><ShieldCheck size={16}/> Privacy-minded</span><span><Lock size={15}/> Consent-first</span><span><MapPin size={15}/> Location controls</span></div>
        <div className="orb orb-one"/><div className="orb orb-two"/>
      </section>

      <section className="workspace">
        <div className="section-heading"><div><div className="eyebrow">YOUR COMMUNITY</div><h2>{tab === 'users' ? 'Discover people' : tab === 'feed' ? 'Community feed' : 'Your conversations'}</h2></div><span className="demo-tag">PREVIEW</span></div>
        <div className="tabs">
          {nav.map(item => <button key={item.id} className={tab === item.id ? 'tab active' : 'tab'} onClick={() => setTab(item.id)}><item.icon size={18}/>{item.label}</button>)}
        </div>
        {tab === 'users' && <div className="empty-state"><div className="empty-icon"><Users size={27}/></div><h3>Your next connection starts here.</h3><p>Member discovery will appear after secure sign-up, profile setup and location permissions are connected.</p><span className="notice">No fake profiles are displayed in this preview.</span></div>}
        {tab === 'feed' && <div className="feed-box"><label htmlFor="post">Share a text update</label><textarea id="post" maxLength={500} value={post} onChange={e => setPost(e.target.value)} placeholder="What's on your mind? (500 characters max)"/><div className="composer-footer"><span>{post.length}/500 · Text only</span><button className="primary-button small" disabled={!post.trim()} onClick={() => alert('Posting will be enabled after account and database setup.')}>Continue</button></div><p className="muted">The feed accepts text only. Image, video, audio and file uploads are not available here.</p></div>}
        {tab === 'chat' && <div className="empty-state"><div className="empty-icon"><MessageCircle size={27}/></div><h3>Conversations, with privacy in mind.</h3><p>Private messaging and mutual location-sharing distance will be enabled after authentication and consent controls are configured.</p><span className="notice">Distance is hidden unless both people opt in.</span></div>}
      </section>

      <section className="safety-card"><div className="safety-icon"><ShieldCheck size={24}/></div><div><h3>Respect is the foundation.</h3><p>18+ community · Clear consent · Scam awareness · Block and report tools. Exact GPS coordinates are never shown to other members.</p></div></section>
      <section className="consent-card"><h3>Before joining</h3><p>This preview is not collecting accounts or location data. When registration is added, members will review the age requirement, privacy notice, community rules and consent choices before using the service.</p><label className="check-row"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)}/> I have read this preview notice.</label></section>
    </main>

    <footer><span>© {new Date().getFullYear()} World of Boys</span><span>Built around respect, privacy and choice.</span></footer>
    <div className="mobile-nav">{nav.map(item => <button key={item.id} className={tab === item.id ? 'mobile-item active' : 'mobile-item'} onClick={() => setTab(item.id)}><item.icon size={19}/>{item.label}</button>)}</div>
  </div>
}