import { useState, useEffect } from 'react'
import GradeManager from './components/GradeManager'
import StudyPlanner from './components/StudyPlanner'
import SchoologyConnect from './components/SchoologyConnect'

const COURSE_COLORS = ['#7c3aed','#2563eb','#0ea5e9','#10b981','#f59e0b','#ef4444','#ec4899','#8b5cf6','#06b6d4','#84cc16']

function gradeToLetter(pct) {
  if (pct >= 97) return 'A+'
  if (pct >= 93) return 'A'
  if (pct >= 90) return 'A-'
  if (pct >= 87) return 'B+'
  if (pct >= 83) return 'B'
  if (pct >= 80) return 'B-'
  if (pct >= 77) return 'C+'
  if (pct >= 73) return 'C'
  if (pct >= 70) return 'C-'
  if (pct >= 67) return 'D+'
  if (pct >= 63) return 'D'
  if (pct >= 60) return 'D-'
  return 'F'
}

function gradeToGPA(pct) {
  if (pct >= 90) return 3.7 + (pct >= 93 ? 0.3 : 0)
  if (pct >= 87) return 3.3
  if (pct >= 83) return 3.0
  if (pct >= 80) return 2.7
  if (pct >= 77) return 2.3
  if (pct >= 73) return 2.0
  if (pct >= 70) return 1.7
  if (pct >= 67) return 1.3
  if (pct >= 63) return 1.0
  if (pct >= 60) return 0.7
  return 0.0
}

function calculateGPA(courses) {
  if (!courses.length) return 0
  let pts = 0, creds = 0
  courses.forEach(c => { pts += gradeToGPA(c.grade) * c.credits; creds += c.credits })
  return creds ? pts / creds : 0
}

function GPAMeter({ gpa }) {
  const r = 15.9
  const circ = 2 * Math.PI * r
  const fill = (gpa / 4.0) * circ

  let color = '#ef4444'
  if (gpa >= 3.5) color = '#10b981'
  else if (gpa >= 3.0) color = '#3b82f6'
  else if (gpa >= 2.0) color = '#f59e0b'

  return (
    <div className="gpa-ring-wrap">
      <svg viewBox="0 0 36 36">
        <defs>
          <linearGradient id="gpaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7c3aed"/>
            <stop offset="100%" stopColor="#2563eb"/>
          </linearGradient>
        </defs>
        <circle cx="18" cy="18" r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="2.5"/>
        <circle
          cx="18" cy="18" r={r}
          fill="none"
          stroke="url(#gpaGrad)"
          strokeWidth="2.5"
          strokeDasharray={`${fill} ${circ}`}
          strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 0.6s cubic-bezier(0.4,0,0.2,1)' }}
        />
      </svg>
      <div className="gpa-ring-text">
        <span className="gpa-ring-num">{gpa.toFixed(2)}</span>
        <span className="gpa-ring-denom">/ 4.0</span>
      </div>
    </div>
  )
}

const TABS = [
  { id: 'grades', label: 'My Grades', icon: '📚' },
  { id: 'study', label: 'Study Planner', icon: '🎯' },
  { id: 'schoology', label: 'Schoology', icon: '🔗' },
]

export default function App() {
  const [tab, setTab] = useState('grades')
  const [courses, setCourses] = useState(() => {
    try { return JSON.parse(localStorage.getItem('gradeiq_courses') || '[]') } catch { return [] }
  })
  const [schoologyState, setSchoologyState] = useState(() => {
    try { return JSON.parse(localStorage.getItem('gradeiq_schoology') || 'null') } catch { return null }
  })

  useEffect(() => {
    localStorage.setItem('gradeiq_courses', JSON.stringify(courses))
  }, [courses])

  useEffect(() => {
    localStorage.setItem('gradeiq_schoology', JSON.stringify(schoologyState))
  }, [schoologyState])

  const gpa = calculateGPA(courses)
  const letter = courses.length ? gradeToLetter(courses.reduce((s,c) => s + c.grade, 0) / courses.length) : '—'

  const handleImport = (imported) => {
    const colored = imported.map((c, i) => ({ ...c, id: Date.now() + i, color: COURSE_COLORS[i % COURSE_COLORS.length] }))
    setCourses(prev => {
      const ids = new Set(prev.map(c => c.name))
      return [...prev, ...colored.filter(c => !ids.has(c.name))]
    })
    setTab('grades')
  }

  return (
    <div className="app">
      <div className="blob blob-1"/>
      <div className="blob blob-2"/>
      <div className="blob blob-3"/>

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="logo">
          <span className="logo-icon">◆</span>
          <span className="logo-text">GradeIQ</span>
        </div>

        <div className="gpa-card">
          <GPAMeter gpa={gpa}/>
          <span className="gpa-label">Cumulative GPA</span>
          {courses.length > 0 && (
            <span className="gpa-grade-badge">{letter} Average</span>
          )}
        </div>

        <span className="nav-section">Navigation</span>
        {TABS.map(t => (
          <button key={t.id} className={`nav-btn ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
            <span className="nav-icon">{t.icon}</span>
            {t.label}
            {t.id === 'grades' && courses.length > 0 && (
              <span className="nav-badge">{courses.length}</span>
            )}
          </button>
        ))}

        <div className="sidebar-footer">
          <div className="schoology-status">
            <div className={`status-dot ${schoologyState ? 'connected' : 'disconnected'}`}/>
            <span style={{fontSize:13}}>
              {schoologyState ? `${schoologyState.school}` : 'Schoology not connected'}
            </span>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="main">
        {tab === 'grades' && (
          <GradeManager
            courses={courses}
            setCourses={setCourses}
            gradeToLetter={gradeToLetter}
            gradeToGPA={gradeToGPA}
            calculateGPA={calculateGPA}
            colors={COURSE_COLORS}
          />
        )}
        {tab === 'study' && (
          <StudyPlanner courses={courses} gradeToLetter={gradeToLetter}/>
        )}
        {tab === 'schoology' && (
          <SchoologyConnect
            state={schoologyState}
            setState={setSchoologyState}
            onImport={handleImport}
          />
        )}
      </main>
    </div>
  )
}
