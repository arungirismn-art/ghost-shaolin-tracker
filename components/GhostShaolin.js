'use client';

import { useState, useEffect, useRef } from 'react';

// ─── Constants ────────────────────────────────────────────────────────────────

const DAYS   = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const TOPICS = ['XSS', 'SQLi', 'Auth Bypass', 'IDOR', 'SSRF', 'RCE', 'Practice'];
const SKILLS = ['Beginner', 'Intermediate', 'Advanced'];

const DEFAULT_TASKS = [
  { id: 'wake',  label: 'Wake up at 6:15 AM',               meta: '06:15',       done: false },
  { id: 'deep',  label: 'Deep work completed (before 4 PM)', meta: '09:30–16:00', done: false },
  { id: 'gym',   label: 'Gym session completed',             meta: 'Training',    done: false },
  { id: 'cal',   label: 'Calisthenics completed',            meta: 'Bodyweight',  done: false },
  { id: 'bug',   label: 'Bug bounty session',                meta: '19:00–21:00', done: false },
  { id: 'rev',   label: 'Daily review written',              meta: '21:00+',      done: false },
  { id: 'sleep', label: 'Sleep on time (10:45 PM)',          meta: '22:45',       done: false },
];

const DEFAULT_BLOCKS = [
  { id: 'morning', label: 'Morning Deep Learning', time: '07:00–08:00', seconds: 3600,  elapsed: 0, running: false },
  { id: 'work',    label: 'Work Blocks',            time: '09:30–16:00', seconds: 23400, elapsed: 0, running: false },
  { id: 'bounty',  label: 'Evening Bug Bounty',     time: '19:00–21:00', seconds: 7200,  elapsed: 0, running: false },
];

const DEFAULT_EXERCISES = [
  { id: 'pushups', name: 'Push-ups', sets: '', reps: '', pb: 0 },
  { id: 'pullups', name: 'Pull-ups', sets: '', reps: '', pb: 0 },
  { id: 'dips',    name: 'Dips',     sets: '', reps: '', pb: 0 },
  { id: 'core',    name: 'Core',     sets: '', reps: '', pb: 0 },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function todayKey() {
  return new Date().toISOString().split('T')[0];
}

function loadLS(key, fallback) {
  if (typeof window === 'undefined') return fallback;
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
}

function saveLS(key, value) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

function fmtTime(totalSeconds) {
  const h  = Math.floor(totalSeconds / 3600);
  const m  = Math.floor((totalSeconds % 3600) / 60);
  const s  = totalSeconds % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

function todayFull() {
  const d   = new Date();
  const dow = d.getDay() === 0 ? 6 : d.getDay() - 1;
  return `${DAYS[dow]} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

// ─── AmbientCanvas ────────────────────────────────────────────────────────────

function AmbientCanvas() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let raf;
    let t = 0;

    function resize() {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const W = canvas.width;
      const H = canvas.height;

      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(0, H * 0.6 + Math.sin(t * 0.3 + i) * 30);
        for (let x = 0; x <= W; x += 8) {
          const y =
            H * (0.55 + i * 0.1) +
            Math.sin((x / W) * Math.PI * 4 + t * 0.4 + i * 1.2) * (20 + i * 8) +
            Math.sin((x / W) * Math.PI * 2 - t * 0.2 + i) * 15;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(W, H);
        ctx.lineTo(0, H);
        ctx.closePath();
        ctx.fillStyle = `rgba(74,140,92,${0.012 - i * 0.003})`;
        ctx.fill();
      }
      t += 0.012;
      raf = requestAnimationFrame(draw);
    }
    draw();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={ref} />;
}

// ─── CheckIcon ────────────────────────────────────────────────────────────────

function CheckIcon() {
  return (
    <svg className="check-icon" width="11" height="9" viewBox="0 0 11 9" fill="none">
      <path
        d="M1 4.5L4 7.5L10 1"
        stroke="#0d0f0e"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

function Dashboard({ tasks, toggleTask, streaks, doneCount, allDone, completionPct, setFocusMode }) {
  const circumference = 2 * Math.PI * 42;
  const dash = (completionPct / 100) * circumference;

  return (
    <div className="page-enter">
      <div className="card-grid">

        {/* Checklist */}
        <div className="card full">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <div className="section-title" style={{ margin: 0 }}>Today&apos;s Discipline</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-dim)' }}>
                {doneCount}/{tasks.length}
              </span>
              <button className="btn sm" onClick={() => setFocusMode(true)}>⊙ Focus Mode</button>
            </div>
          </div>

          <div className="progress-wrap" style={{ marginBottom: 20 }}>
            <div className="progress-fill" style={{ width: `${completionPct}%` }} />
          </div>

          <div className="checklist">
            {tasks.map((t) => (
              <div
                key={t.id}
                className={`check-item${t.done ? ' done' : ''}`}
                onClick={() => toggleTask(t.id)}
              >
                <div className="check-box">
                  <CheckIcon />
                </div>
                <div className="check-label">{t.label}</div>
                <div className="check-meta">{t.meta}</div>
              </div>
            ))}
          </div>

          {allDone && (
            <div className="all-done">
              <div className="all-done-title">Discipline Maintained</div>
              <div className="all-done-sub">Stillness is the root of all movement.</div>
            </div>
          )}

          {!allDone && doneCount >= 4 && (
            <div style={{
              marginTop: 16, padding: '12px 16px',
              background: 'var(--surface2)', border: '1px solid var(--border)',
              borderRadius: 'var(--r-sm)', fontFamily: 'var(--font-mono)',
              fontSize: 11, color: 'var(--text-dim)',
            }}>
              {tasks.length - doneCount} task{tasks.length - doneCount !== 1 ? 's' : ''} remaining — stay the course.
            </div>
          )}
        </div>

        {/* Streaks */}
        <div className="card">
          <div className="section-title">Streaks</div>
          <div className="streak-grid">
            {[
              { key: 'sleep',  icon: '🌙', label: 'Sleep'  },
              { key: 'gym',    icon: '🏋', label: 'Gym'    },
              { key: 'bounty', icon: '🎯', label: 'Bounty' },
            ].map((s) => (
              <div key={s.key} className={`streak-card${streaks[s.key] >= 3 ? ' lit' : ''}`}>
                <div className="streak-icon">{s.icon}</div>
                <div className="streak-number">{streaks[s.key]}</div>
                <div className="streak-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Score ring */}
        <div className="card">
          <div className="section-title">Today&apos;s Score</div>
          <div className="score-ring-wrap">
            <svg width="100" height="100" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" fill="none" stroke="var(--surface3)" strokeWidth="8" />
              <circle
                cx="50" cy="50" r="42"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${dash} ${circumference}`}
                transform="rotate(-90 50 50)"
                style={{ transition: 'stroke-dasharray 0.6s cubic-bezier(0.4,0,0.2,1)' }}
              />
            </svg>
            <div className="score-text">{completionPct}%</div>
            <div className="score-sub">daily completion</div>
          </div>
        </div>

      </div>
    </div>
  );
}

// ─── TimeBlocks ───────────────────────────────────────────────────────────────

function TimeBlocks({ blocks, setBlocks }) {
  function toggle(id) {
    setBlocks((prev) =>
      prev.map((b) =>
        b.id === id ? { ...b, running: !b.running } : { ...b, running: false }
      )
    );
  }

  function reset(id) {
    setBlocks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, elapsed: 0, running: false } : b))
    );
  }

  const totalElapsed = blocks.reduce((a, b) => a + b.elapsed, 0);

  return (
    <div className="page-enter">
      <div className="card">
        <div className="section-title">Time Block Tracker</div>

        {blocks.map((b) => {
          const pct = Math.min(100, Math.round((b.elapsed / b.seconds) * 100));
          return (
            <div key={b.id} className={`block-item${b.running ? ' active' : ''}`}>
              <div className="block-header">
                <div>
                  <div className="block-name">{b.label}</div>
                  <div className="block-time">{b.time}</div>
                </div>
                <div className="block-pct">{pct}%</div>
              </div>

              <div className="progress-wrap">
                <div className="progress-fill" style={{ width: `${pct}%` }} />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 22, color: 'var(--text)', letterSpacing: '0.05em' }}>
                  {fmtTime(b.elapsed)}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    className={`btn sm ${b.running ? 'danger' : 'primary'}`}
                    onClick={() => toggle(b.id)}
                  >
                    {b.running ? '⏸ Pause' : '▶ Start'}
                  </button>
                  <button className="btn sm" onClick={() => reset(b.id)}>↺ Reset</button>
                </div>
              </div>
            </div>
          );
        })}

        <div className="divider" />
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>
          Total focused today:{' '}
          <span style={{ color: 'var(--accent)' }}>{fmtTime(totalElapsed)}</span>
        </div>
      </div>
    </div>
  );
}

// ─── Calisthenics ─────────────────────────────────────────────────────────────

function Calisthenics({ exercises, setExercises }) {
  function updateEx(id, field, value) {
    setExercises((prev) =>
      prev.map((e) => {
        if (e.id !== id) return e;
        const updated = { ...e, [field]: value };
        if (field === 'reps') {
          const num = parseInt(value, 10) || 0;
          if (num > (e.pb || 0)) updated.pb = num;
        }
        return updated;
      })
    );
  }

  const weekBars = exercises.map((e) => parseInt(e.reps, 10) || 0);
  const maxVal   = Math.max(...weekBars, 1);

  return (
    <div className="page-enter">
      <div className="card">
        <div className="section-title">Calisthenics Tracker</div>

        <div className="exercise-grid">
          {exercises.map((e) => (
            <div key={e.id} className="exercise-card">
              <div className="exercise-name">{e.name}</div>
              <div className="rep-input-row">
                <input
                  className="rep-input"
                  type="number"
                  placeholder="0"
                  value={e.sets}
                  min="0"
                  onChange={(ev) => updateEx(e.id, 'sets', ev.target.value)}
                />
                <div className="rep-label">sets</div>
                <div style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 12 }}>×</div>
                <input
                  className="rep-input"
                  type="number"
                  placeholder="0"
                  value={e.reps}
                  min="0"
                  onChange={(ev) => updateEx(e.id, 'reps', ev.target.value)}
                />
                <div className="rep-label">reps</div>
              </div>
              {e.pb > 0 && <div className="pb-badge">★ PB: {e.pb} reps</div>}
            </div>
          ))}
        </div>

        <div className="divider" />
        <div className="section-title" style={{ marginBottom: 4 }}>Today&apos;s Volume</div>

        <div className="bar-chart">
          {exercises.map((e, i) => (
            <div key={e.id} className="bar-wrap">
              <div
                className="bar"
                style={{ height: `${(weekBars[i] / maxVal) * 100}%` }}
              />
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
          {exercises.map((e) => (
            <div
              key={e.id}
              style={{
                flex: 1, textAlign: 'center', fontFamily: 'var(--font-mono)',
                fontSize: 9, color: 'var(--text-muted)', textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              {e.name.slice(0, 4)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── BugBounty ────────────────────────────────────────────────────────────────

function BugBounty({ bugLog, setBugLog }) {
  function set(key, value) {
    setBugLog((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <div className="page-enter">
      <div className="card">
        <div className="section-title">Bug Bounty Session</div>

        {/* Topic */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)', letterSpacing: '0.1em', marginBottom: 8, textTransform: 'uppercase' }}>
            Topic
          </div>
          <div className="topic-grid">
            {TOPICS.map((t) => (
              <div
                key={t}
                className={`topic-pill${bugLog.topic === t ? ' active' : ''}`}
                onClick={() => set('topic', bugLog.topic === t ? '' : t)}
              >
                {t}
              </div>
            ))}
          </div>
        </div>

        {/* Skill */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)', letterSpacing: '0.1em', marginBottom: 8, textTransform: 'uppercase' }}>
            Skill Level
          </div>
          <div className="skill-ladder">
            {SKILLS.map((s) => (
              <div
                key={s}
                className={`skill-step${bugLog.skill === s ? ' active' : ''}`}
                onClick={() => set('skill', s)}
              >
                {s}
              </div>
            ))}
          </div>
        </div>

        {/* Time */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)', letterSpacing: '0.1em', marginBottom: 8, textTransform: 'uppercase' }}>
            Time Spent (minutes)
          </div>
          <input
            type="number"
            value={bugLog.timeSpent || ''}
            placeholder="e.g. 90"
            style={{ width: 120 }}
            onChange={(e) => set('timeSpent', parseInt(e.target.value, 10) || 0)}
          />
        </div>

        {/* Notes */}
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)', letterSpacing: '0.1em', marginBottom: 8, textTransform: 'uppercase' }}>
            Session Notes
          </div>
          <textarea
            placeholder="What did you find? What technique did you practice? Key insights..."
            value={bugLog.notes}
            rows={5}
            onChange={(e) => set('notes', e.target.value)}
          />
        </div>

        {bugLog.topic && (
          <div style={{
            marginTop: 16, padding: '12px 16px',
            background: 'var(--accent-glow)', border: '1px solid var(--accent-dim)',
            borderRadius: 'var(--r-sm)', fontFamily: 'var(--font-mono)',
            fontSize: 11, color: 'var(--accent)',
          }}>
            ✓ Logged — {bugLog.topic} · {bugLog.skill} · {bugLog.timeSpent || 0}m
          </div>
        )}
      </div>
    </div>
  );
}

// ─── DailyReview ──────────────────────────────────────────────────────────────

function DailyReview({ review, setReview, tasks }) {
  function set(key, value) {
    setReview((prev) => ({ ...prev, [key]: value }));
  }

  const done   = tasks.filter((t) => t.done);
  const missed = tasks.filter((t) => !t.done);

  return (
    <div className="page-enter">
      <div className="card">
        <div className="section-title">Daily Review</div>

        {/* Auto-summary */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)', letterSpacing: '0.1em', marginBottom: 8, textTransform: 'uppercase' }}>
            Auto-summary
          </div>
          <div className="summary-row">
            {done.map((t)   => <span key={t.id} className="summary-badge ok">✓ {t.label.split(' ').slice(0, 3).join(' ')}</span>)}
            {missed.map((t) => <span key={t.id} className="summary-badge miss">✗ {t.label.split(' ').slice(0, 3).join(' ')}</span>)}
          </div>
        </div>

        {[
          { key: 'completed', label: 'What did I complete?',    ph: 'Tasks accomplished, wins today...'       },
          { key: 'missed',    label: 'What did I miss?',        ph: 'Tasks not done, where focus slipped...'  },
          { key: 'learning',  label: 'Key Learning',            ph: 'Most important insight from today...'    },
          { key: 'mistakes',  label: 'Mistakes & Corrections',  ph: 'What to adjust tomorrow...'              },
        ].map((f) => (
          <div key={f.key} style={{ marginBottom: 16 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)', letterSpacing: '0.1em', marginBottom: 8, textTransform: 'uppercase' }}>
              {f.label}
            </div>
            <textarea
              placeholder={f.ph}
              value={review[f.key]}
              rows={3}
              onChange={(e) => set(f.key, e.target.value)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Weekly ───────────────────────────────────────────────────────────────────

function Weekly({ weekData, streaks, tasks }) {
  const avgCompletion = Math.round(
    (weekData.reduce((a, b) => a + b, 0) / weekData.length) * 100
  );

  const today     = new Date();
  const dayLabels = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(today.getDate() - (6 - i));
    return DAYS[d.getDay() === 0 ? 6 : d.getDay() - 1];
  });

  const missed = tasks.filter((t) => !t.done);

  return (
    <div className="page-enter">
      <div className="card-grid">

        {/* Heatmap */}
        <div className="card full">
          <div className="section-title">Weekly Consistency</div>
          <div className="week-labels">
            {dayLabels.map((d, i) => (
              <div key={i} className="day-label">{d}</div>
            ))}
          </div>
          <div className="heatmap">
            {weekData.map((pct, i) => (
              <div
                key={i}
                className={`heatmap-day${pct >= 0.85 ? ' filled' : pct > 0.4 ? ' partial' : ''}`}
              >
                {Math.round(pct * 100)}%
              </div>
            ))}
          </div>
          <div style={{ marginTop: 16, fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-dim)' }}>
            7-day average: <span style={{ color: 'var(--accent)' }}>{avgCompletion}%</span>
          </div>
        </div>

        {/* Streak overview */}
        <div className="card">
          <div className="section-title">Streak Overview</div>
          {[
            { label: 'Sleep Consistency', val: streaks.sleep,  icon: '🌙' },
            { label: 'Gym Consistency',   val: streaks.gym,    icon: '🏋' },
            { label: 'Bug Bounty',        val: streaks.bounty, icon: '🎯' },
          ].map((s) => (
            <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <span style={{ fontSize: 16 }}>{s.icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  {s.label}
                </div>
                <div className="progress-wrap" style={{ margin: 0 }}>
                  <div className="progress-fill" style={{ width: `${Math.min(100, (s.val / 30) * 100)}%` }} />
                </div>
              </div>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 18, color: 'var(--accent)', minWidth: 24, textAlign: 'right' }}>
                {s.val}
              </span>
            </div>
          ))}
        </div>

        {/* Weak areas */}
        <div className="card">
          <div className="section-title">Weak Areas</div>
          {missed.length === 0 ? (
            <div style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', color: 'var(--accent)', fontSize: 14 }}>
              All tasks complete today.
            </div>
          ) : (
            missed.map((t) => (
              <div
                key={t.id}
                style={{
                  display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10,
                  padding: '10px 12px', background: 'var(--surface2)',
                  borderRadius: 'var(--r-sm)', border: '1px solid var(--border)',
                }}
              >
                <span style={{ color: 'var(--danger)', fontSize: 12 }}>✕</span>
                <span style={{ fontSize: 14, color: 'var(--text-dim)' }}>{t.label}</span>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
}

// ─── Root App ─────────────────────────────────────────────────────────────────

export default function GhostShaolin() {
  const [tab,       setTab]       = useState('dashboard');
  const [focusMode, setFocusMode] = useState(false);
  const [focusTask, setFocusTask] = useState(null);

  // All state is initialised lazily so SSR never touches localStorage
  const [tasks,     setTasks]     = useState(() => loadLS(`gst-tasks-${todayKey()}`,  DEFAULT_TASKS));
  const [blocks,    setBlocks]    = useState(() => loadLS(`gst-blocks-${todayKey()}`, DEFAULT_BLOCKS));
  const [exercises, setExercises] = useState(() => loadLS('gst-exercises',            DEFAULT_EXERCISES));
  const [streaks,   setStreaks]   = useState(() => loadLS('gst-streaks',              { sleep: 3, gym: 5, bounty: 2 }));
  const [bugLog,    setBugLog]    = useState(() => loadLS(`gst-bug-${todayKey()}`,    { topic: '', skill: 'Beginner', notes: '', timeSpent: 0 }));
  const [review,    setReview]    = useState(() => loadLS(`gst-review-${todayKey()}`, { completed: '', missed: '', learning: '', mistakes: '' }));

  const [weekData] = useState(() => {
    const out = [];
    for (let i = 6; i >= 0; i--) {
      const d  = new Date();
      d.setDate(d.getDate() - i);
      const k  = d.toISOString().split('T')[0];
      const t  = loadLS(`gst-tasks-${k}`, null);
      out.push(t ? t.filter((x) => x.done).length / t.length : i > 0 ? Math.random() * 0.6 + 0.3 : 0);
    }
    return out;
  });

  // Persist on change
  useEffect(() => saveLS(`gst-tasks-${todayKey()}`,  tasks),     [tasks]);
  useEffect(() => saveLS(`gst-blocks-${todayKey()}`, blocks),    [blocks]);
  useEffect(() => saveLS('gst-exercises',            exercises), [exercises]);
  useEffect(() => saveLS('gst-streaks',              streaks),   [streaks]);
  useEffect(() => saveLS(`gst-bug-${todayKey()}`,    bugLog),    [bugLog]);
  useEffect(() => saveLS(`gst-review-${todayKey()}`, review),    [review]);

  // Timer tick – only runs when at least one block is running
  useEffect(() => {
    const id = setInterval(() => {
      setBlocks((prev) =>
        prev.map((b) => {
          if (!b.running) return b;
          if (b.elapsed >= b.seconds) return { ...b, running: false };
          return { ...b, elapsed: b.elapsed + 1 };
        })
      );
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    function handler(e) {
      const tag = document.activeElement?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;

      if (e.key === 'Escape') { setFocusMode(false); return; }

      if (e.key === 'f') { setFocusMode((v) => !v); return; }

      const tabList = ['dashboard', 'timeblock', 'calisthenics', 'bounty', 'review', 'weekly'];
      const idx = parseInt(e.key, 10) - 1;
      if (idx >= 0 && idx < tabList.length) setTab(tabList[idx]);
    }
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Derived
  const doneCount     = tasks.filter((t) => t.done).length;
  const allDone       = doneCount === tasks.length;
  const completionPct = Math.round((doneCount / tasks.length) * 100);

  function toggleTask(id) {
    const wasChecked = tasks.find((t) => t.id === id)?.done;
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
    if (!wasChecked) {
      if (id === 'sleep') setStreaks((s) => ({ ...s, sleep:  s.sleep  + 1 }));
      if (id === 'gym')   setStreaks((s) => ({ ...s, gym:    s.gym    + 1 }));
      if (id === 'bug')   setStreaks((s) => ({ ...s, bounty: s.bounty + 1 }));
    }
  }

  const TABS = [
    { id: 'dashboard',    label: 'Dashboard'    },
    { id: 'timeblock',    label: 'Time Blocks'  },
    { id: 'calisthenics', label: 'Calisthenics' },
    { id: 'bounty',       label: 'Bug Bounty'   },
    { id: 'review',       label: 'Review'       },
    { id: 'weekly',       label: 'Weekly'       },
  ];

  // ── Focus Mode ──────────────────────────────────────────────────────────────
  if (focusMode) {
    const pending = tasks.filter((t) => !t.done);
    const current = focusTask || (pending[0]?.label ?? 'All tasks complete');

    return (
      <div className="focus-overlay" onClick={() => setFocusMode(false)}>
        <div id="ambient" style={{ position: 'fixed', inset: 0, pointerEvents: 'none' }}>
          <AmbientCanvas />
        </div>
        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
          <div className="focus-hint" style={{ marginBottom: 16 }}>
            FOCUS MODE · ESC or tap to exit
          </div>
          <div className="focus-task">{current}</div>
          <div style={{ marginTop: 24, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 11 }}>
            {pending.length > 0
              ? `${pending.length} task${pending.length !== 1 ? 's' : ''} remaining`
              : 'All discipline maintained'}
          </div>
          {pending.length > 1 && (
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 20, flexWrap: 'wrap' }}>
              {pending.map((t) => (
                <div
                  key={t.id}
                  className="topic-pill"
                  onClick={(e) => { e.stopPropagation(); setFocusTask(t.label); }}
                >
                  {t.label.split(' ').slice(0, 3).join(' ')}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── Main UI ─────────────────────────────────────────────────────────────────
  return (
    <>
      <div id="ambient">
        <AmbientCanvas />
      </div>

      <div className="app-shell">
        <header className="site-header">
          <div className="logo">
            Ghost<span> · </span>Shaolin<span> · </span>Tracker
          </div>
          <div className="date-badge">{todayFull()}</div>
        </header>

        <nav className="nav">
          {TABS.map((t) => (
            <button
              key={t.id}
              className={tab === t.id ? 'active' : ''}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {tab === 'dashboard'    && <Dashboard    tasks={tasks} toggleTask={toggleTask} streaks={streaks} doneCount={doneCount} allDone={allDone} completionPct={completionPct} setFocusMode={setFocusMode} />}
        {tab === 'timeblock'    && <TimeBlocks   blocks={blocks}    setBlocks={setBlocks} />}
        {tab === 'calisthenics' && <Calisthenics exercises={exercises} setExercises={setExercises} />}
        {tab === 'bounty'       && <BugBounty    bugLog={bugLog}    setBugLog={setBugLog} />}
        {tab === 'review'       && <DailyReview  review={review}    setReview={setReview} tasks={tasks} />}
        {tab === 'weekly'       && <Weekly        weekData={weekData} streaks={streaks} tasks={tasks} />}
      </div>

      <div className="keyboard-hint">
        <kbd className="kbd">F</kbd> focus · <kbd className="kbd">1–6</kbd> tabs · <kbd className="kbd">ESC</kbd> exit
      </div>
    </>
  );
}
