import React, { useState, useEffect } from 'react';
import { plansAPI, subjectsAPI } from '../utils/api';
import toast from 'react-hot-toast';

export default function Planner() {
  const [subjects, setSubjects] = useState([]);
  const [plans, setPlans] = useState([]);
  const [todayPlan, setTodayPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [showGenerator, setShowGenerator] = useState(false);
  const [genForm, setGenForm] = useState({ examDate: '', hoursPerDay: 4, subjects: [] });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [subRes, todayRes] = await Promise.all([subjectsAPI.getAll(), plansAPI.getToday()]);
        setSubjects(subRes.data.data);
        setTodayPlan(todayRes.data.data);
        const startDate = new Date();
        const endDate = new Date(); endDate.setDate(endDate.getDate() + 7);
        const planRes = await plansAPI.getAll(startDate.toISOString(), endDate.toISOString());
        setPlans(planRes.data.data);
      } catch (err) {
        toast.error('Failed to load data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (subjects.length > 0) {
      setGenForm(prev => ({
        ...prev,
        subjects: subjects.map(s => ({ subjectId: s._id, name: s.name, difficulty: s.difficulty, color: s.color }))
      }));
    }
  }, [subjects]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!genForm.examDate) return toast.error('Please set an exam date');
    if (genForm.subjects.length === 0) return toast.error('Add subjects first');
    setGenerating(true);
    try {
      await plansAPI.generate(genForm);
      toast.success('Study plan generated! 🎉');
      setShowGenerator(false);
      const startDate = new Date();
      const endDate = new Date(); endDate.setDate(endDate.getDate() + 7);
      const [planRes, todayRes] = await Promise.all([
        plansAPI.getAll(startDate.toISOString(), endDate.toISOString()),
        plansAPI.getToday()
      ]);
      setPlans(planRes.data.data);
      setTodayPlan(todayRes.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Generation failed');
    } finally {
      setGenerating(false);
    }
  };

  const handleSessionUpdate = async (planId, sessionId, status) => {
    try {
      const res = await plansAPI.updateSession(planId, sessionId, { status });
      if (todayPlan?._id === planId) {
        setTodayPlan(res.data.data);
      }
      setPlans(prev => prev.map(p => p._id === planId ? res.data.data : p));
      toast.success(status === 'completed' ? '✅ Marked complete!' : 'Session updated');
    } catch (err) {
      toast.error('Update failed');
    }
  };

  const statusColors = { pending: 'var(--text-light)', completed: 'var(--success)', skipped: 'var(--danger)' };

  if (loading) return <div className="loading-container"><div className="spinner spinner-lg" /></div>;

  return (
    <div className="animate-fade">
      <div className="flex justify-between items-center mb-6" style={{ flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 className="text-xl font-bold">Study Planner</h2>
          <p className="text-muted text-sm">Your personalized daily study schedule</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowGenerator(true)}>
          ✨ Generate New Plan
        </button>
      </div>

      {/* Today's plan */}
      <div className="card mb-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold">📅 Today's Sessions</h3>
          {todayPlan && (
            <div className="flex gap-3 text-sm text-muted">
              <span>✅ {todayPlan.sessions?.filter(s => s.status === 'completed').length || 0} done</span>
              <span>⏳ {todayPlan.sessions?.filter(s => s.status === 'pending').length || 0} pending</span>
            </div>
          )}
        </div>

        {!todayPlan || todayPlan.sessions?.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📅</div>
            <h4 className="empty-title">No plan for today</h4>
            <p className="empty-desc">Generate a study plan to see your daily schedule here.</p>
            <button className="btn btn-primary" onClick={() => setShowGenerator(true)}>Generate Plan</button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {todayPlan.sessions.map((session, i) => (
              <div key={session._id || i} style={{
                display: 'flex', alignItems: 'center', gap: '1rem',
                padding: '1rem', borderRadius: 'var(--radius-sm)',
                border: '1.5px solid var(--border)',
                background: session.status === 'completed' ? 'rgba(16,185,129,0.05)' : 'var(--surface)',
                transition: 'all 0.2s'
              }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem', minWidth: 60 }}>
                  <span style={{ fontSize: '1.5rem' }}>
                    {session.status === 'completed' ? '✅' : session.status === 'skipped' ? '⏭️' : '📖'}
                  </span>
                  <span className="text-xs text-muted">{session.duration}m</span>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="font-semibold truncate">{session.topic}</div>
                  <div className="text-sm text-muted">{session.subjectName} · {session.unit}</div>
                </div>
                <div className="flex gap-2">
                  {session.status !== 'completed' && (
                    <button className="btn btn-success btn-sm" onClick={() => handleSessionUpdate(todayPlan._id, session._id, 'completed')}>
                      ✓ Done
                    </button>
                  )}
                  {session.status === 'pending' && (
                    <button className="btn btn-secondary btn-sm" onClick={() => handleSessionUpdate(todayPlan._id, session._id, 'skipped')}>
                      Skip
                    </button>
                  )}
                  {session.status === 'completed' && (
                    <button className="btn btn-ghost btn-sm" onClick={() => handleSessionUpdate(todayPlan._id, session._id, 'pending')}>
                      Undo
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Upcoming week */}
      {plans.length > 0 && (
        <div>
          <h3 className="font-bold mb-4">📆 Upcoming 7 Days</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {plans.map(plan => {
              const date = new Date(plan.date);
              const isToday = date.toDateString() === new Date().toDateString();
              const completed = plan.sessions.filter(s => s.status === 'completed').length;
              const total = plan.sessions.length;
              const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

              return (
                <div key={plan._id} className="card card-sm" style={{ border: isToday ? '2px solid var(--primary)' : '1px solid var(--border)' }}>
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-2">
                      {isToday && <span className="badge badge-primary">Today</span>}
                      <span className="font-semibold">{date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</span>
                    </div>
                    <span className="text-muted text-sm">{completed}/{total} sessions</span>
                  </div>
                  <div className="progress-bar" style={{ height: 6 }}>
                    <div className="progress-fill" style={{ width: `${pct}%`, background: 'linear-gradient(90deg, var(--primary), var(--secondary))' }} />
                  </div>
                  <div className="flex gap-2 mt-2" style={{ flexWrap: 'wrap' }}>
                    {[...new Set(plan.sessions.map(s => s.subjectName))].map(name => (
                      <span key={name} className="badge badge-primary">{name}</span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Generator Modal */}
      {showGenerator && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowGenerator(false)}>
          <div className="modal modal-lg animate-slide">
            <div className="modal-header">
              <h3 className="modal-title">✨ Generate Study Plan</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowGenerator(false)}>✕</button>
            </div>
            <form onSubmit={handleGenerate}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Exam Date *</label>
                  <input type="date" className="form-input" value={genForm.examDate} onChange={e => setGenForm(p => ({ ...p, examDate: e.target.value }))} min={new Date().toISOString().split('T')[0]} />
                </div>
                <div className="form-group">
                  <label className="form-label">Study Hours Per Day</label>
                  <input type="number" className="form-input" min={1} max={12} value={genForm.hoursPerDay} onChange={e => setGenForm(p => ({ ...p, hoursPerDay: parseInt(e.target.value) }))} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Subjects & Difficulty</label>
                {subjects.length === 0 ? (
                  <p className="text-muted text-sm">No subjects found. Add subjects first.</p>
                ) : (
                  genForm.subjects.map((sub, i) => (
                    <div key={sub.subjectId} className="flex items-center gap-3 mb-2 p-3 rounded" style={{ background: 'var(--surface2)', border: '1px solid var(--border)' }}>
                      <div style={{ width: 12, height: 12, borderRadius: '50%', background: sub.color, flexShrink: 0 }} />
                      <span className="text-sm font-semibold" style={{ flex: 1 }}>{sub.name}</span>
                      <select
                        className="form-input form-select"
                        style={{ width: 'auto' }}
                        value={sub.difficulty}
                        onChange={e => setGenForm(p => ({ ...p, subjects: p.subjects.map((s, j) => j === i ? { ...s, difficulty: e.target.value } : s) }))}
                      >
                        <option value="easy">Easy</option>
                        <option value="medium">Medium</option>
                        <option value="hard">Hard</option>
                      </select>
                    </div>
                  ))
                )}
              </div>

              <div style={{ padding: '1rem', background: 'rgba(99,102,241,0.1)', borderRadius: 'var(--radius-sm)', marginBottom: '1rem' }}>
                <p className="text-sm" style={{ color: 'var(--primary)' }}>
                  💡 The planner will automatically distribute topics across all days, prioritizing harder subjects.
                </p>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowGenerator(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={generating}>
                  {generating ? <><span className="spinner" /> Generating...</> : '✨ Generate Plan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
