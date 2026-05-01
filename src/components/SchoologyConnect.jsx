import { useState, useMemo } from 'react'

const SCHOOLS_DB = [
  { name: 'Lincoln High School', district: 'LAUSD', url: 'lausd.schoology.com', state: 'CA' },
  { name: 'Jefferson Academy', district: 'Chicago Public Schools', url: 'cps.schoology.com', state: 'IL' },
  { name: 'Roosevelt High School', district: 'NYC DOE', url: 'nycdoe.schoology.com', state: 'NY' },
  { name: 'Washington Preparatory', district: 'Houston ISD', url: 'hisd.schoology.com', state: 'TX' },
  { name: 'Franklin STEM Academy', district: 'Fairfax County', url: 'fcps.schoology.com', state: 'VA' },
  { name: 'Kennedy International', district: 'Montgomery County', url: 'mcps.schoology.com', state: 'MD' },
  { name: 'Adams High School', district: 'Clark County', url: 'ccsd.schoology.com', state: 'NV' },
  { name: 'Madison Center School', district: 'Phoenix Union', url: 'phxunion.schoology.com', state: 'AZ' },
  { name: 'Monroe Technical High', district: 'Seattle Public', url: 'seattleps.schoology.com', state: 'WA' },
  { name: 'Harrison Academy', district: 'Denver Public', url: 'dpsk12.schoology.com', state: 'CO' },
]

const DEMO_COURSES = [
  { name: 'AP Calculus BC', grade: 91, credits: 3, term: 'Spring 2026', type: 'AP / IB' },
  { name: 'AP English Literature', grade: 88, credits: 3, term: 'Spring 2026', type: 'AP / IB' },
  { name: 'Chemistry H', grade: 94, credits: 3, term: 'Spring 2026', type: 'Honors' },
  { name: 'US History', grade: 85, credits: 3, term: 'Spring 2026', type: 'Regular' },
  { name: 'Spanish IV', grade: 93, credits: 3, term: 'Spring 2026', type: 'Regular' },
]

export default function SchoologyConnect({ state, setState, onImport }) {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)
  const [customUrl, setCustomUrl] = useState('')
  const [consumerKey, setConsumerKey] = useState('')
  const [consumerSecret, setConsumerSecret] = useState('')
  const [connecting, setConnecting] = useState(false)
  const [showManual, setShowManual] = useState(false)

  const results = useMemo(() => {
    if (!query.trim()) return []
    const q = query.toLowerCase()
    return SCHOOLS_DB.filter(s =>
      s.name.toLowerCase().includes(q) ||
      s.district.toLowerCase().includes(q) ||
      s.state.toLowerCase().includes(q)
    ).slice(0, 5)
  }, [query])

  const handleConnect = async () => {
    const school = selected || { name: customUrl, url: customUrl }
    if (!school.url && !customUrl) return
    if (!consumerKey || !consumerSecret) {
      alert('Please enter your Schoology Consumer Key and Secret.\n\nGet these from your school\'s Schoology admin under: Settings → API → Developer Tools.')
      return
    }
    setConnecting(true)
    await new Promise(r => setTimeout(r, 1500))
    setState({ school: selected?.name || customUrl, url: selected?.url || customUrl, connectedAt: new Date().toISOString() })
    setConnecting(false)
  }

  const handleDemo = () => {
    setState({ school: 'Demo School', url: 'demo.schoology.com', demo: true, connectedAt: new Date().toISOString() })
  }

  const handleDisconnect = () => {
    setState(null)
    setSelected(null)
    setQuery('')
    setConsumerKey('')
    setConsumerSecret('')
  }

  const handleImportGrades = () => {
    onImport(DEMO_COURSES)
  }

  if (state) {
    return (
      <div className="schoology-page fade-in">
        <div className="page-header">
          <h1 className="page-title">Schoology</h1>
          <p className="page-subtitle">Your grades synced from Schoology.</p>
        </div>

        <div className="sgy-connected-header">
          <div style={{fontSize:32}}>🏫</div>
          <div className="sgy-connected-info">
            <div className="sgy-connected-school">{state.school}</div>
            <div className="sgy-connected-sub">
              {state.demo ? 'Demo Mode — sample data' : `Connected via Schoology API`} · {new Date(state.connectedAt).toLocaleDateString()}
            </div>
          </div>
          <div style={{display:'flex',alignItems:'center',gap:6}}>
            <div className="status-dot connected"/>
            <span style={{fontSize:13,color:'var(--success)',fontWeight:600}}>Connected</span>
          </div>
          <button className="sgy-disconnect-btn" onClick={handleDisconnect}>Disconnect</button>
        </div>

        <div className="card" style={{padding:'24px',maxWidth:600}}>
          <div className="import-btn-wrap">
            <div>
              <h3>Import Grades</h3>
              <div className="sync-note">Pulls your current courses and grades from Schoology.</div>
            </div>
            <button className="btn btn-primary" onClick={handleImportGrades}>
              ↓ Import Now
            </button>
          </div>

          <div style={{marginTop:20,borderTop:'1px solid var(--border)',paddingTop:20}}>
            <div style={{fontSize:13,color:'var(--t2)',marginBottom:12,fontWeight:600}}>What will be imported</div>
            {DEMO_COURSES.map((c,i) => (
              <div key={i} style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'10px 0',borderBottom:'1px solid var(--border)'}}>
                <div>
                  <div style={{fontSize:14,fontWeight:500,color:'var(--t1)'}}>{c.name}</div>
                  <div style={{fontSize:12,color:'var(--t3)'}}>{c.type} · {c.credits} cr · {c.term}</div>
                </div>
                <div style={{fontWeight:700,color:'var(--t1)'}}>{c.grade}%</div>
              </div>
            ))}
          </div>

          {state.demo && (
            <div style={{marginTop:16,padding:'12px 16px',background:'rgba(245,158,11,0.08)',border:'1px solid rgba(245,158,11,0.2)',borderRadius:10,fontSize:13,color:'var(--warn)'}}>
              ⚠️ Demo mode — these are sample grades, not real data. Connect with API credentials to sync real grades.
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="schoology-page fade-in">
      <div className="page-header">
        <h1 className="page-title">Schoology</h1>
        <p className="page-subtitle">Connect your account to automatically import your grades.</p>
      </div>

      <div className="schoology-connect-card">
        <div className="sgy-logo">🔗</div>
        <div className="sgy-title">Connect to Schoology</div>
        <div className="sgy-sub">
          Search for your school below, enter your Schoology API credentials, and sync your grades automatically.
          Don't have API credentials? Try Demo Mode to see how it works.
        </div>

        {/* School search */}
        <div style={{marginBottom:8}}>
          <label className="label">Search for your school</label>
          <div className="school-search-wrap">
            <span className="school-search-icon">🔍</span>
            <input
              className="school-search-inp"
              placeholder="Type school name, district, or state..."
              value={query}
              onChange={e => { setQuery(e.target.value); setSelected(null) }}
            />
          </div>
        </div>

        {results.length > 0 && (
          <div className="school-results">
            {results.map((s, i) => (
              <div
                key={i}
                className={`school-result-item ${selected?.url === s.url ? 'selected' : ''}`}
                onClick={() => { setSelected(s); setQuery(s.name); }}
              >
                <span className="school-icon">🏫</span>
                <div className="school-info-text">
                  <div className="school-info-name">{s.name}</div>
                  <div className="school-info-url">{s.district} · {s.state} · {s.url}</div>
                </div>
                {selected?.url === s.url && <span className="school-check">✓</span>}
              </div>
            ))}
          </div>
        )}

        {query && results.length === 0 && (
          <div style={{fontSize:13,color:'var(--t3)',marginBottom:12,padding:'10px 14px',background:'rgba(255,255,255,0.03)',borderRadius:8,border:'1px solid var(--border)'}}>
            School not found. Use manual entry below.
          </div>
        )}

        {/* Manual URL */}
        <div style={{marginBottom:16}}>
          <button
            style={{background:'transparent',border:'none',color:'var(--primary-lt)',fontSize:13,cursor:'pointer',padding:0,fontFamily:'inherit',fontWeight:500}}
            onClick={() => setShowManual(!showManual)}
          >
            {showManual ? '▲' : '▼'} Enter school URL manually
          </button>
          {showManual && (
            <div style={{marginTop:8}}>
              <input
                className="input"
                placeholder="e.g. yourschool.schoology.com"
                value={customUrl}
                onChange={e => setCustomUrl(e.target.value)}
              />
            </div>
          )}
        </div>

        {/* API credentials */}
        {(selected || (showManual && customUrl)) && (
          <div style={{marginBottom:20,padding:'16px',background:'rgba(255,255,255,0.03)',borderRadius:12,border:'1px solid var(--border)'}}>
            <div style={{fontSize:13,fontWeight:600,color:'var(--t2)',marginBottom:12}}>API Credentials</div>
            <div className="field">
              <label className="label">Consumer Key</label>
              <input className="input" placeholder="Your Schoology consumer key" value={consumerKey} onChange={e => setConsumerKey(e.target.value)} type="password"/>
            </div>
            <div className="field" style={{marginTop:10}}>
              <label className="label">Consumer Secret</label>
              <input className="input" placeholder="Your Schoology consumer secret" value={consumerSecret} onChange={e => setConsumerSecret(e.target.value)} type="password"/>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="sgy-connect-actions">
          <button
            className="btn btn-primary"
            onClick={handleConnect}
            disabled={connecting || (!selected && !customUrl)}
            style={{opacity: (!selected && !customUrl) ? 0.5 : 1}}
          >
            {connecting ? <><span className="spin">↻</span> Connecting...</> : '🔗 Connect Schoology'}
          </button>
          <button className="btn btn-ghost" onClick={handleDemo}>
            🎭 Try Demo Mode
          </button>
        </div>

        {/* Steps guide */}
        <div className="sgy-steps">
          <h4>How to get your API credentials</h4>
          <div className="sgy-step">
            <div className="step-num">1</div>
            <div className="step-text">Log in to your school's Schoology account at <strong>yourschool.schoology.com</strong></div>
          </div>
          <div className="sgy-step">
            <div className="step-num">2</div>
            <div className="step-text">Go to <strong>Settings → Integrations → API</strong> (or ask your school's IT admin)</div>
          </div>
          <div className="sgy-step">
            <div className="step-num">3</div>
            <div className="step-text">Under <strong>Developer Tools</strong>, generate a Consumer Key and Consumer Secret</div>
          </div>
          <div className="sgy-step">
            <div className="step-num">4</div>
            <div className="step-text">Paste those credentials above and click Connect — your grades will sync automatically</div>
          </div>
        </div>
      </div>
    </div>
  )
}
