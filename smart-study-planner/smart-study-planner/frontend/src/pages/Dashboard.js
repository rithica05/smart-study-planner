import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { progressAPI, plansAPI, examsAPI, revisionAPI } from '../utils/api';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [progress, setProgress] = useState(null);
  const [todayPlan, setTodayPlan] = useState(null);
  const [exams, setExams] = useState([]);
  const [dueRevisions, setDueRevisions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [prog, plan, examRes, revRes] = await Promise.all([
          progressAPI.getOverview(),
          plansAPI.getToday(),
          examsAPI.getAll(),
          revisionAPI.getDue()
        ]);
        setProgress(prog.data.data);
        setTodayPlan(plan.data.data);
        setExams(examRes.data.data?.slice(0, 3) || []);
        setDueRevisions(revRes.data.data?.slice(0, 3) || []);
      } catch (err) {
        // Use mock data if API not connected
        setProgress({ totalTopics: 45, completedTopics: 18, remainingTopics: 27, overallProgress: 40, subjectProgress: [], weeklyData: [] });
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const nextExam = exams.find(e => new Date(e.examDate) > new Date());
  const daysUntilExam = nextExam
    ? Math.ceil((new Date(nextExam.examDate) - new Date()) / (1000 * 60 * 60 * 24))
    : null;

  if (loading) {
    return <div className="loading-container"><div className="spinner spinner-lg" /><p className="loading-text">Loading dashboard...</p></div>;
  }

  return (
    <div className="animate-fade">
      {/* Header greeting */}
      <div className="flex justify-between items-center mb-6" style={{ flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>
            {getGreeting()}, {user?.name?.split(' ')[0]}! 👋
          </h2>
          <p className="text-muted text-sm mt-1">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/planner')}>
          📅 Generate Study Plan
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid-4 mb-6">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(99,102,241,0.15)' }}>📚</div>
          <div className="stat-info">
            <div className="stat-value" style={{ color: 'var(--primary)' }}>{progress?.totalTopics || 0}</div>
            <div className="stat-label">Total Topics</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(16,185,129,0.15)' }}>✅</div>
          <div className="stat-info">
            <div className="stat-value" style={{ color: 'var(--success)' }}>{progress?.completedTopics || 0}</div>
            <div className="stat-label">Completed</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(245,158,11,0.15)' }}>⏳</div>
          <div className="stat-info">
            <div className="stat-value" style={{ color: 'var(--warning)' }}>{progress?.remainingTopics || 0}</div>
            <div className="stat-label">Remaining</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(239,68,68,0.15)' }}>🔁</div>
          <div className="stat-info">
            <div className="stat-value" style={{ color: 'var(--danger)' }}>{dueRevisions.length}</div>
            <div className="stat-label">Due Revisions</div>
          </div>
        </div>
      </div>

      <div className="grid-2 mb-6">
        {/* Overall progress */}
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold">Overall Progress</h3>
            <span className="badge badge-primary">{progress?.overallProgress || 0}%</span>
          </div>
          <div className="progress-bar" style={{ height: 12, marginBottom: '1rem' }}>
            <div className="progress-fill" style={{ width: `${progress?.overallProgress || 0}%`, background: 'linear-gradient(90deg, var(--primary), var(--secondary))' }} />
          </div>
          {progress?.subjectProgress?.slice(0, 4).map(sub => (
            <div key={sub.id} className="mb-3">
              <div className="flex justify-between text-sm mb-1">
                <span className="font-semibold">{sub.name}</span>
                <span className="text-muted">{sub.completed}/{sub.total}</span>
              </div>
              <div className="progress-bar" style={{ height: 6 }}>
                <div className="progress-fill" style={{ width: `${sub.progress}%`, background: sub.color }} />
              </div>
            </div>
          ))}
          {(!progress?.subjectProgress?.length) && (
            <div className="empty-state" style={{ padding: '1rem 0' }}>
              <p className="text-muted text-sm">Add subjects to track progress</p>
              <button className="btn btn-primary btn-sm mt-2" onClick={() => navigate('/subjects')}>Add Subjects</button>
            </div>
          )}
        </div>

        {/* Exam countdown */}
        <div>
          {nextExam ? (
            <div className="countdown-card mb-4">
              <div className="text-sm" style={{ opacity: 0.8, marginBottom: '0.5rem' }}>Next Exam</div>
              <div className="text-xl font-bold mb-1">{nextExam.subjectName}</div>
              <div className="flex items-end gap-3 mt-2">
                <div>
                  <div className="countdown-number">{daysUntilExam}</div>
                  <div className="countdown-unit">days left</div>
                </div>
                <div style={{ opacity: 0.8, fontSize: '0.875rem', paddingBottom: '0.5rem' }}>
                  {new Date(nextExam.examDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
                </div>
              </div>
            </div>
          ) : (
            <div className="card mb-4" style={{ background: 'linear-gradient(135deg, var(--primary), var(--secondary))', color: 'white', border: 'none' }}>
              <div style={{ opacity: 0.8, fontSize: '0.875rem', marginBottom: '0.5rem' }}>No upcoming exams</div>
              <button className="btn" style={{ background: 'rgba(255,255,255,0.2)', color: 'white' }} onClick={() => navigate('/exams')}>
                + Add Exam
              </button>
            </div>
          )}

          {/* Due revisions */}
          <div className="card">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-bold">Due Revisions</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => navigate('/revision')}>View all</button>
            </div>
            {dueRevisions.length === 0 ? (
              <p className="text-muted text-sm">No revisions due today 🎉</p>
            ) : dueRevisions.map(rev => (
              <div key={rev._id} className="flex items-center gap-3 mb-2 p-2 rounded" style={{ background: 'var(--surface2)' }}>
                <span>🔁</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="text-sm font-semibold truncate">{rev.topic}</div>
                  <div className="text-xs text-muted">{rev.subjectName}</div>
                </div>
                <span className="badge badge-high">Due</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Today's plan */}
      <div className="card">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold">Today's Study Plan</h3>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/planner')}>
            {todayPlan ? 'View full plan' : 'Generate plan'}
          </button>
        </div>
        {!todayPlan || todayPlan.sessions?.length === 0 ? (
          <div className="empty-state" style={{ padding: '2rem 0' }}>
            <div className="empty-icon">📅</div>
            <h4 className="empty-title">No study plan for today</h4>
            <p className="empty-desc">Generate a personalized study plan based on your subjects and exam dates.</p>
            <button className="btn btn-primary" onClick={() => navigate('/planner')}>Generate Plan</button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {todayPlan.sessions.slice(0, 5).map((session, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded" style={{ background: 'var(--surface2)', border: '1px solid var(--border)' }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: session.status === 'completed' ? 'var(--success)' : session.status === 'skipped' ? 'var(--danger)' : 'var(--primary)', flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="text-sm font-semibold truncate">{session.topic}</div>
                  <div className="text-xs text-muted">{session.subjectName} · {session.unit}</div>
                </div>
                <div className="text-xs text-muted">{session.duration} min</div>
                <span className={`badge ${session.status === 'completed' ? 'badge-success' : session.status === 'skipped' ? 'badge-high' : 'badge-primary'}`}>
                  {session.status}
                </span>
              </div>
            ))}
            {todayPlan.sessions.length > 5 && (
              <p className="text-muted text-sm text-center mt-2">+{todayPlan.sessions.length - 5} more sessions</p>
            )}
          </div>
        )}
      </div>

      {/* Quick actions */}
      <div className="grid-4 mt-6">
        {[
          { icon: '📚', label: 'Add Subject', path: '/subjects', color: '#6366f1' },
          { icon: '🤖', label: 'Ask AI', path: '/ai', color: '#8b5cf6' },
          { icon: '📊', label: 'View Progress', path: '/progress', color: '#14b8a6' },
          { icon: '📝', label: 'Add Exam', path: '/exams', color: '#f59e0b' },
        ].map(action => (
          <button
            key={action.path}
            className="card text-center pointer"
            style={{ border: 'none', cursor: 'pointer', transition: 'all 0.2s' }}
            onClick={() => navigate(action.path)}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{action.icon}</div>
            <div className="text-sm font-semibold" style={{ color: action.color }}>{action.label}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
