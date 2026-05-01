import { useState } from 'react'

const TERMS = ['All', 'Fall 2025', 'Spring 2026', 'Fall 2026', 'Spring 2027']
const TYPES = ['Regular', 'Honors', 'AP / IB']
const CREDITS = [0.5, 1, 2, 3, 4, 5]

function GradeBadge({ letter }) {
  const map = {
    'A+': ['#10b981','rgba(16,185,129,0.15)'],
    'A':  ['#10b981','rgba(16,185,129,0.15)'],
    'A-': ['#34d399','rgba(52,211,153,0.15)'],
    'B+': ['#3b82f6','rgba(59,130,246,0.15)'],
    'B':  ['#3b82f6','rgba(59,130,246,0.15)'],
    'B-': ['#60a5fa','rgba(96,165,250,0.15)'],
    'C+': ['#f59e0b','rgba(245,158,11,0.15)'],
    'C':  ['#f59e0b','rgba(245,158,11,0.15)'],
    'C-': ['#fbbf24','rgba(251,191,36,0.15)'],
    'D+': ['#f97316','rgba(249,115,22,0.15)'],
    'D':  ['#f97316','rgba(249,115,22,0.15)'],
    'D-': ['#fb923c','rgba(251,146,60,0.15)'],
    'F':  ['#ef4444','rgba(239,68,68,0.15)'],
  }
  const [color, bg] = map[letter] || ['#94a3b8','rgba(148,163,184,0.15)']
  return (
    <span className="grade-badge" style={{ color, background: bg }}>
      {letter}
    </span>
  )
}

export default function GradeManager({ courses, setCourses, gradeToLetter, gradeToGPA, calculateGPA, colors }) {
  const [showForm, setShowForm] = useState(false)
  const [activeTerm, setActiveTerm] = useState('All')
  const [form, setForm] = useState({ name:'', grade:'', credits:3, term:'Spring 2026', type:'Regular' })

  const addCourse = () => {
    const pct = parseFloat(form.grade)
    if (!form.name.trim() || isNaN(pct) || pct < 0 || pct > 100) return
    const newCourse = {
      id: Date.now(),
      name: form.name.trim(),
      grade: pct,
      credits: Number(form.credits),
      term: form.term,
      type: form.type,
      color: colors[courses.length % colors.length],
    }
    setCourses(prev => [...prev, newCourse])
    setForm(f => ({ ...f, name:'', grade:'' }))
    setShowForm(false)
  }

  const updateGrade = (id, raw) => {
    const val = raw.replace(/[^0-9.]/g,'')
    setCourses(prev => prev.map(c => c.id === id ? { ...c, grade: val === '' ? '' : Math.min(100, Math.max(0, parseFloat(val)||0)) } : c))
  }

  const removeCourse = id => setCourses(prev => prev.filter(c => c.id !== id))

  const filtered = activeTerm === 'All' ? courses : courses.filter(c => c.term === activeTerm)
  const gpa = calculateGPA(filtered)
  const totalCredits = filtered.reduce((s,c) => s + c.credits, 0)
  const avgGrade = filtered.length ? filtered.reduce((s,c) => s + c.grade, 0) / filtered.length : 0

  return (
    <div className="grade-manager fade-in">
      <div className="page-header">
        <h1 className="page-title">My Courses</h1>
        <p className="page-subtitle">Track your grades and monitor your GPA in real time.</p>
      </div>

      {/* Stats */}
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-label">GPA</div>
          <div className="stat-val" style={{background:'linear-gradient(135deg,#7c3aed,#2563eb)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',backgroundClip:'text'}}>
            {gpa.toFixed(2)}
          </div>
          <div className="stat-sub">out of 4.0</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Courses</div>
          <div className="stat-val">{filtered.length}</div>
          <div className="stat-sub">enrolled</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Credits</div>
          <div className="stat-val">{totalCredits}</div>
          <div className="stat-sub">total hours</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Avg Grade</div>
          <div className="stat-val">{filtered.length ? avgGrade.toFixed(1) : '—'}</div>
          <div className="stat-sub">percent</div>
        </div>
      </div>

      {/* Topbar */}
      <div className="gm-topbar">
        <div className="term-filter">
          {TERMS.map(t => (
            <button key={t} className={`term-pill ${activeTerm === t ? 'active' : ''}`} onClick={() => setActiveTerm(t)}>{t}</button>
          ))}
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕  Cancel' : '＋  Add Course'}
        </button>
      </div>

      {/* Add form */}
      {showForm && (
        <div className="add-form fade-in">
          <h3>New Course</h3>
          <div className="form-grid">
            <div className="field">
              <label className="label">Course Name</label>
              <input
                className="input"
                placeholder="e.g. AP Calculus BC"
                value={form.name}
                onChange={e => setForm(f => ({...f, name: e.target.value}))}
                onKeyDown={e => e.key === 'Enter' && addCourse()}
              />
            </div>
            <div className="field">
              <label className="label">Grade (%)</label>
              <input
                className="input"
                type="number"
                min="0" max="100"
                placeholder="e.g. 94"
                value={form.grade}
                onChange={e => setForm(f => ({...f, grade: e.target.value}))}
                onKeyDown={e => e.key === 'Enter' && addCourse()}
              />
            </div>
            <div className="field">
              <label className="label">Credits</label>
              <select className="input" value={form.credits} onChange={e => setForm(f => ({...f, credits: e.target.value}))}>
                {CREDITS.map(c => <option key={c} value={c}>{c} cr</option>)}
              </select>
            </div>
            <div className="field">
              <label className="label">Term</label>
              <select className="input" value={form.term} onChange={e => setForm(f => ({...f, term: e.target.value}))}>
                {TERMS.filter(t => t !== 'All').map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div style={{marginBottom:16}}>
            <label className="label">Course Type</label>
            <div style={{display:'flex',gap:8}}>
              {TYPES.map(t => (
                <button key={t} onClick={() => setForm(f => ({...f, type:t}))}
                  className={`term-pill ${form.type === t ? 'active' : ''}`}>{t}</button>
              ))}
            </div>
          </div>
          <div className="form-actions">
            <button className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={addCourse}>Add Course</button>
          </div>
        </div>
      )}

      {/* Courses list */}
      {filtered.length === 0 ? (
        <div className="empty-state card" style={{padding:'60px 20px'}}>
          <div className="empty-icon">📖</div>
          <p>No courses yet</p>
          <span>Click "Add Course" to get started tracking your grades.</span>
        </div>
      ) : (
        <div className="courses-grid">
          {filtered.map(course => {
            const grade = typeof course.grade === 'number' ? course.grade : 0
            const letter = gradeToLetter(grade)
            const gpts = gradeToGPA(grade)
            return (
              <div key={course.id} className="course-card">
                <div className="course-color" style={{background: course.color}}/>
                <div className="course-info">
                  <div className="course-name">{course.name}</div>
                  <div className="course-meta">{course.credits} credits · {course.term} · {course.type}</div>
                </div>
                <div className="course-grade-input">
                  <input
                    className="grade-inp"
                    value={course.grade}
                    onChange={e => updateGrade(course.id, e.target.value)}
                    onBlur={e => {
                      const v = parseFloat(e.target.value)
                      if (isNaN(v)) setCourses(prev => prev.map(c => c.id === course.id ? {...c, grade:0} : c))
                    }}
                  />
                  <span style={{color:'rgba(255,255,255,0.3)',fontSize:13}}>%</span>
                </div>
                <GradeBadge letter={letter}/>
                <div className="gpa-pts">{gpts.toFixed(1)}</div>
                <div className="course-actions">
                  <button className="icon-btn del" onClick={() => removeCourse(course.id)} title="Remove">✕</button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
