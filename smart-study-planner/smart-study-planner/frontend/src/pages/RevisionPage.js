// RevisionPage.js
import React, { useState, useEffect } from 'react';
import { revisionAPI, topicsAPI } from '../utils/api';
import toast from 'react-hot-toast';

export default function RevisionPage() {
  const [revisions, setRevisions] = useState([]);
  const [dueRevisions, setDueRevisions] = useState([]);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ topic: '', subjectName: '' });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [revRes, dueRes, topicRes] = await Promise.all([revisionAPI.getAll(), revisionAPI.getDue(), topicsAPI.getAll()]);
        setRevisions(revRes.data.data);
        setDueRevisions(dueRes.data.data);
        setTopics(topicRes.data.data);
      } catch (err) {
        toast.error('Failed to load revisions');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleComplete = async (id) => {
    try {
      const res = await revisionAPI.complete(id);
      setRevisions(prev => prev.map(r => r._id === id ? res.data.data : r));
      setDueRevisions(prev => prev.filter(r => r._id !== id));
      toast.success('Revision marked complete! 🎉');
    } catch (err) {
      toast.error('Failed to update revision');
    }
  };

  const handleAddRevision = async (e) => {
    e.preventDefault();
    if (!form.topic) return toast.error('Topic is required');
    try {
      const res = await revisionAPI.create(form);
      setRevisions(prev => [res.data.data, ...prev]);
      toast.success('Revision scheduled!');
      setShowModal(false);
      setForm({ topic: '', subjectName: '' });
    } catch (err) {
      toast.error('Failed to add revision');
    }
  };

  const getMasteryEmoji = (level) => ['😴', '🙂', '😊', '😁', '🤩', '🏆'][level] || '😴';

  if (loading) return <div className="loading-container"><div className="spinner spinner-lg" /></div>;

  return (
    <div className="animate-fade">
      <div className="flex justify-between items-center mb-6" style={{ flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 className="text-xl font-bold">Revision System</h2>
          <p className="text-muted text-sm">Spaced repetition reminders to maximize retention</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Schedule Revision</button>
      </div>

      {/* Due now */}
      {dueRevisions.length > 0 && (
        <div className="card mb-6" style={{ border: '2px solid var(--warning)', background: 'rgba(245,158,11,0.05)' }}>
          <h3 className="font-bold mb-3" style={{ color: 'var(--warning)' }}>⚠️ Due for Revision ({dueRevisions.length})</h3>
          {dueRevisions.map(rev => (
            <div key={rev._id} className="flex items-center gap-3 p-3 rounded mb-2" style={{ background: 'var(--surface2)', border: '1px solid var(--border)' }}>
              <span style={{ fontSize: '1.5rem' }}>{getMasteryEmoji(rev.masteryLevel)}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="font-semibold text-sm truncate">{rev.topic}</div>
                <div className="text-xs text-muted">{rev.subjectName}</div>
              </div>
              <div className="flex items-center gap-2">
                <span style={{ fontSize: '0.7rem', color: 'var(--warning)' }}>Mastery: {rev.masteryLevel}/5</span>
                <button className="btn btn-success btn-sm" onClick={() => handleComplete(rev._id)}>✓ Revised</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Revision intervals info */}
      <div className="card mb-6" style={{ background: 'var(--surface2)' }}>
        <h3 className="font-bold mb-3">📅 Spaced Repetition Schedule</h3>
        <div className="flex gap-4" style={{ flexWrap: 'wrap' }}>
          {[
            { day: 'Day 1', desc: 'First revision', icon: '1️⃣' },
            { day: 'Day 3', desc: 'Second revision', icon: '3️⃣' },
            { day: 'Day 7', desc: 'Third revision', icon: '7️⃣' },
            { day: 'Day 14', desc: 'Fourth revision', icon: '2️⃣' },
            { day: 'Day 30', desc: 'Final revision', icon: '🏆' },
          ].map(item => (
            <div key={item.day} className="flex items-center gap-2 text-sm">
              <span>{item.icon}</span>
              <div>
                <div className="font-semibold">{item.day}</div>
                <div className="text-muted text-xs">{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* All revisions */}
      <div className="card">
        <h3 className="font-bold mb-4">📋 All Revisions</h3>
        {revisions.length === 0 ? (
          <div className="empty-state" style={{ padding: '2rem 0' }}>
            <div className="empty-icon">🔁</div>
            <h4 className="empty-title">No revisions scheduled</h4>
            <p className="empty-desc">Mark topics as studied to automatically schedule spaced revisions.</p>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>Schedule Revision</button>
          </div>
        ) : (
          revisions.map(rev => {
            const nextDate = rev.nextRevisionDate ? new Date(rev.nextRevisionDate) : null;
            const isPastDue = nextDate && nextDate < new Date();
            return (
              <div key={rev._id} className="flex items-center gap-3 p-3 rounded mb-2" style={{ background: 'var(--surface2)', border: '1px solid var(--border)' }}>
                <span style={{ fontSize: '1.5rem' }}>{getMasteryEmoji(rev.masteryLevel)}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="font-semibold text-sm truncate">{rev.topic}</div>
                  <div className="text-xs text-muted">{rev.subjectName}</div>
                </div>
                <div className="text-right">
                  {nextDate ? (
                    <div className={`text-xs ${isPastDue ? 'text-danger' : 'text-muted'}`}>
                      {isPastDue ? '⚠️ Overdue: ' : '📅 Next: '}
                      {nextDate.toLocaleDateString()}
                    </div>
                  ) : (
                    <div className="text-xs text-muted">✅ All revisions done</div>
                  )}
                  <div className="text-xs text-muted mt-1">Mastery: {rev.masteryLevel}/5</div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add revision modal */}
      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal animate-slide">
            <div className="modal-header">
              <h3 className="modal-title">Schedule Revision</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleAddRevision}>
              <div className="form-group">
                <label className="form-label">Topic *</label>
                <input className="form-input" placeholder="e.g. Newton's Laws" value={form.topic} onChange={e => setForm(p => ({ ...p, topic: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Subject</label>
                <input className="form-input" placeholder="e.g. Physics" value={form.subjectName} onChange={e => setForm(p => ({ ...p, subjectName: e.target.value }))} />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Schedule</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
