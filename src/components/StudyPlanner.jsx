import { useState, useMemo } from 'react'

function getStudyEstimate(neededScore) {
  if (neededScore > 100) return null
  if (neededScore <= 0) return { hours: 0, label: 'Already achieved!', sessions: [] }
  if (neededScore <= 70) return {
    hours: '2–4',
    label: 'Light review',
    sessions: [
      { day: 'Session 1', task: 'Review notes and key concepts (1.5 hrs)' },
      { day: 'Session 2', task: 'Practice problems and self-quiz (1.5 hrs)' },
    ]
  }
  if (neededScore <= 80) return {
    hours: '4–8',
    label: 'Moderate prep',
    sessions: [
      { day: 'Session 1', task: 'Full chapter review and outline (2 hrs)' },
      { day: 'Session 2', task: 'Practice tests and weak areas (2 hrs)' },
      { day: 'Session 3', task: 'Active recall and flashcards (1.5 hrs)' },
    ]
  }
  if (neededScore <= 90) return {
    hours: '8–15',
    label: 'Intensive study',
    sessions: [
      { day: 'Session 1', task: 'Complete topic review from scratch (2 hrs)' },
      { day: 'Session 2', task: 'Work through all textbook exercises (2 hrs)' },
      { day: 'Session 3', task: 'Full-length practice exam (2 hrs)' },
      { day: 'Session 4', task: 'Review mistakes and edge cases (2 hrs)' },
      { day: 'Session 5', task: 'Final active recall + flashcards (2 hrs)' },
    ]
  }
  if (neededScore <= 97) return {
    hours: '15–25',
    label: 'Deep mastery needed',
    sessions: [
      { day: 'Session 1', task: 'Comprehensive notes & concept maps (2.5 hrs)' },
      { day: 'Session 2', task: 'All past exams and problem sets (2.5 hrs)' },
      { day: 'Session 3', task: 'Teach concepts aloud (Feynman method) (2 hrs)' },
      { day: 'Session 4', task: 'Timed full-length mock exam (2.5 hrs)' },
      { day: 'Session 5', task: 'Error analysis and weak topic drill (2 hrs)' },
      { day: 'Session 6', task: 'Light review and confidence reset (1.5 hrs)' },
    ]
  }
  return {
    hours: '25–40',
    label: 'Maximum effort required',
    sessions: [
      { day: 'Session 1', task: 'Master all core concepts from the ground up (3 hrs)' },
      { day: 'Session 2', task: 'Full problem-set sweep (3 hrs)' },
      { day: 'Session 3', task: 'Teach material, record yourself (2.5 hrs)' },
      { day: 'Session 4', task: 'Timed mock exam (2.5 hrs)' },
      { day: 'Session 5', task: 'Deep dive into every wrong answer (3 hrs)' },
      { day: 'Session 6', task: 'Second full mock exam (2.5 hrs)' },
      { day: 'Session 7', task: 'Final reinforcement & pattern review (2 hrs)' },
    ]
  }
}

function ScoreBar({ score, max = 100 }) {
  const pct = Math.min(100, Math.max(0, (score / max) * 100))
  let color = 'linear-gradient(90deg,#ef4444,#f97316)'
  if (score >= 93) color = 'linear-gradient(90deg,#10b981,#34d399)'
  else if (score >= 80) color = 'linear-gradient(90deg,#3b82f6,#60a5fa)'
  else if (score >= 70) color = 'linear-gradient(90deg,#f59e0b,#fbbf24)'

  return (
    <div className="score-bar-wrap">
      <div className="score-bar-track">
        <div className="score-bar-fill" style={{ width: `${pct}%`, background: color }}/>
      </div>
    </div>
  )
}

export default function StudyPlanner({ courses, gradeToLetter }) {
  const [currentGrade, setCurrentGrade] = useState(82)
  const [testWeight, setTestWeight] = useState(20)
  const [targetGrade, setTargetGrade] = useState(93)
  const [linkedCourse, setLinkedCourse] = useState('')

  const { neededScore, estimate, isPossible } = useMemo(() => {
    const w = testWeight / 100
    if (w <= 0) return { neededScore: null, estimate: null, isPossible: false }
    const needed = (targetGrade - currentGrade * (1 - w)) / w
    const rounded = Math.round(needed * 10) / 10
    const possible = rounded <= 100
    return {
      neededScore: rounded,
      estimate: possible ? getStudyEstimate(rounded) : null,
      isPossible: possible,
    }
  }, [currentGrade, testWeight, targetGrade])

  const linked = courses.find(c => c.id === Number(linkedCourse))

  const scoreColor = () => {
    if (!isPossible) return '#ef4444'
    if (neededScore >= 95) return '#ef4444'
    if (neededScore >= 85) return '#f59e0b'
    if (neededScore >= 70) return '#3b82f6'
    return '#10b981'
  }

  return (
    <div className="study-planner fade-in">
      <div className="page-header">
        <h1 className="page-title">Study Planner</h1>
        <p className="page-subtitle">Find out exactly what score you need and how much to study.</p>
      </div>

      {courses.length > 0 && (
        <div className="linked-course-tip">
          💡 Link a course to auto-fill your current grade:{' '}
          <select
            style={{background:'transparent',border:'none',color:'inherit',fontFamily:'inherit',fontSize:'inherit',cursor:'pointer',outline:'none'}}
            value={linkedCourse}
            onChange={e => {
              setLinkedCourse(e.target.value)
              const c = courses.find(c => c.id === Number(e.target.value))
              if (c) setCurrentGrade(Math.round(c.grade))
            }}
          >
            <option value="">Select a course...</option>
            {courses.map(c => <option key={c.id} value={c.id}>{c.name} ({c.grade}%)</option>)}
          </select>
        </div>
      )}

      <div className="study-grid">
        {/* Inputs */}
        <div className="planner-inputs">
          <h3>📋 Your Situation</h3>

          <div className="field">
            <label className="label">Current Class Grade</label>
            <div className="range-wrap">
              <input type="range" min="0" max="100" step="1" value={currentGrade} onChange={e => setCurrentGrade(Number(e.target.value))}/>
              <div className="range-val">{currentGrade}%</div>
            </div>
          </div>

          <div className="field">
            <label className="label">Upcoming Test Weight (% of final grade)</label>
            <div className="range-wrap">
              <input type="range" min="1" max="100" step="1" value={testWeight} onChange={e => setTestWeight(Number(e.target.value))}/>
              <div className="range-val">{testWeight}%</div>
            </div>
          </div>

          <div className="field">
            <label className="label">Target Final Grade (%)</label>
            <div className="range-wrap">
              <input type="range" min="60" max="100" step="1" value={targetGrade} onChange={e => setTargetGrade(Number(e.target.value))}/>
              <div className="range-val">{targetGrade}%</div>
            </div>
            <div style={{fontSize:12,color:'var(--t3)',marginTop:6}}>
              {targetGrade >= 93 ? '🏆 4.0 GPA (A)' : targetGrade >= 90 ? '3.7 GPA (A-)' : targetGrade >= 87 ? '3.3 GPA (B+)' : targetGrade >= 83 ? '3.0 GPA (B)' : targetGrade >= 80 ? '2.7 GPA (B-)' : '< 2.7 GPA'}
            </div>
          </div>

          <hr className="divider"/>

          <div style={{fontSize:13,color:'var(--t3)',lineHeight:1.6}}>
            <div style={{marginBottom:4}}><strong style={{color:'var(--t2)'}}>Formula:</strong></div>
            <div>needed = (target − current × (1 − weight)) ÷ weight</div>
            <div style={{marginTop:8,padding:'8px 12px',background:'rgba(255,255,255,0.03)',borderRadius:8,border:'1px solid var(--border)'}}>
              = ({targetGrade} − {currentGrade} × {((100 - testWeight)/100).toFixed(2)}) ÷ {(testWeight/100).toFixed(2)}
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="results-panel">
          {/* Score needed */}
          <div className="result-card">
            <h3>Score Needed</h3>
            {!isPossible ? (
              <>
                <div className="score-na">N/A</div>
                <div className="score-note" style={{marginTop:10,color:'var(--danger)'}}>
                  Not possible — even scoring 100% on this test won't reach {targetGrade}%.
                </div>
                <div className="score-note" style={{marginTop:8,color:'var(--t3)'}}>
                  Try lowering your target grade or weighting the test higher.
                </div>
              </>
            ) : neededScore <= 0 ? (
              <>
                <div className="score-display">
                  <span className="score-num" style={{color:'var(--success)'}}>✓</span>
                </div>
                <div className="score-note" style={{color:'var(--success)',marginTop:8}}>
                  You've already secured {targetGrade}%! Any score on the test keeps you there.
                </div>
              </>
            ) : (
              <>
                <div className="score-display">
                  <span className="score-num" style={{color: scoreColor()}}>{neededScore}</span>
                  <span className="score-pct">%</span>
                </div>
                <ScoreBar score={neededScore}/>
                <div className="score-note">
                  {neededScore >= 95 ? '🔴 Very challenging — you\'ll need to ace it.' :
                   neededScore >= 85 ? '🟡 Doable with solid preparation.' :
                   neededScore >= 70 ? '🟢 Achievable with regular studying.' :
                   '✅ You\'re well on track — light review should do it.'}
                </div>
              </>
            )}
          </div>

          {/* Study time */}
          {isPossible && neededScore > 0 && estimate && (
            <div className="result-card">
              <h3>Estimated Study Time</h3>
              <div className="study-hours-big">{estimate.hours}</div>
              <div className="study-range">hours · {estimate.label}</div>

              {estimate.sessions.length > 0 && (
                <>
                  <div style={{fontSize:12,color:'var(--t3)',marginTop:12,marginBottom:8,textTransform:'uppercase',letterSpacing:'0.5px',fontWeight:600}}>
                    Suggested schedule
                  </div>
                  <div className="study-sessions">
                    {estimate.sessions.map((s, i) => (
                      <div key={i} className="session-item">
                        <div className="session-num">{i+1}</div>
                        <div className="session-text">{s.task}</div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {isPossible && neededScore <= 0 && (
            <div className="result-card" style={{background:'rgba(16,185,129,0.06)',borderColor:'rgba(16,185,129,0.2)'}}>
              <h3>Study Time</h3>
              <div style={{fontSize:36,fontWeight:800,color:'var(--success)'}}>0 hrs</div>
              <div className="study-range">No extra study needed — you're already there! 🎉</div>
            </div>
          )}

          {!isPossible && (
            <div className="result-card" style={{background:'rgba(239,68,68,0.05)',borderColor:'rgba(239,68,68,0.15)'}}>
              <h3>Study Time</h3>
              <div className="score-na">N/A</div>
              <div className="study-range" style={{color:'var(--t3)'}}>No amount of studying can reach this target with the given test weight.</div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
