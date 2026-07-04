import React, { useState, useEffect } from 'react';
import { examsAPI } from '../utils/api';
import toast from 'react-hot-toast';

const COLORS = ['#6366f1','#8b5cf6','#ec4899','#14b8a6','#f59e0b','#ef4444','#10b981'];

export default function ExamsPage() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ subjectName: '', examDate: '', venue: '', duration: 3, color: COLORS[0], notes: '' });

  useEffect(() => { fetchExams(); }, []);

  const fetchExams = async () => {
    try {
      const res = await examsAPI.getAll();
      setExams(res.data.data);
    } catch { toast.error('Failed to load exams'); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.subjectName || !form.examDate) return toast.error('Subject and date are required');
    try {
      if (editing) {
        const res = await examsAPI.update(editing._id, form);
        setExams(prev => prev.map(x => x._id === editing._id ? res.data.data : x));
        toast.success('Exam updated!');
      } else {
        const res = await examsAPI.create(form);
        setExams(prev => [...prev, res.data.data].sort((a,b) => new Date(a.examDate) - new Date(b.examDate)));
        toast.success('Exam added!');
      }
      setShowModal(false); setEditing(null);
      setForm({ subjectName: '', examDate: '', venue: '', duration: 3, color: COLORS[0], notes: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this exam?')) return;
    await examsAPI.delete(id);
    setExams(prev => prev.filter(x => x._id !== id));
    toast.success('Exam deleted');
  };

  const getDaysLeft = (date) => Math.ceil((new Date(date) - new Date()) / 86400000);

  const upcomingExams = exams.filter(e => getDaysLeft(e.examDate) > 0);
  const pastExams = exams.filter(e => getDaysLeft(e.examDate) <= 0);

  if (loading) return <div className="loading-container"><div className="spinner spinner-lg" /></div>;

  return (
    <div className="animate-fade">
      <div className="flex justify-between items-center mb-6" style={{ flexWrap:'wrap', gap:'1rem' }}>
        <div>
          <h2 className="text-xl font-bold">Exam Countdown</h2>
          <p className="text-muted text-sm">{upcomingExams.length} upcoming exams</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setShowModal(true); }}>+ Add Exam</button>
      </div>

      {/* Countdown cards */}
      {upcomingExams.length > 0 && (
        <div className="grid-3 mb-6">
          {upcomingExams.slice(0,3).map(exam => {
            const days = getDaysLeft(exam.examDate);
            return (
              <div key={exam._id} style={{ background: `linear-gradient(135deg, ${exam.color}, ${exam.color}bb)`, borderRadius:'var(--radius-lg)', padding:'1.25rem', color:'#fff', position:'relative' }}>
                <div style={{ fontSize:'0.75rem', opacity:.8, marginBottom:4 }}>{exam.subjectName}</div>
                <div style={{ fontSize:'2.5rem', fontWeight:800, lineHeight:1 }}>{days}</div>
                <div style={{ fontSize:'0.75rem', opacity:.8, textTransform:'uppercase', letterSpacing:'.1em' }}>days left</div>
                <div style={{ fontSize:'0.75rem', opacity:.7, marginTop:6 }}>{new Date(exam.examDate).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})}</div>
                {exam.venue && <div style={{ fontSize:'0.7rem', opacity:.7, marginTop:2 }}>📍 {exam.venue}</div>}
                <div style={{ position:'absolute', top:10, right:10, display:'flex', gap:4 }}>
                  <button onClick={() => { setEditing(exam); setForm({subjectName:exam.subjectName,examDate:exam.examDate?.slice(0,10),venue:exam.venue||'',duration:exam.duration,color:exam.color,notes:exam.notes||''}); setShowModal(true); }} style={{ background:'rgba(255,255,255,.2)', border:'none', color:'#fff', borderRadius:6, padding:'3px 7px', cursor:'pointer', fontSize:12 }}>✏️</button>
                  <button onClick={() => handleDelete(exam._id)} style={{ background:'rgba(255,255,255,.2)', border:'none', color:'#fff', borderRadius:6, padding:'3px 7px', cursor:'pointer', fontSize:12 }}>🗑️</button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* All exams list */}
      <div className="card">
        <h3 className="font-bold mb-4">All Exams</h3>
        {exams.length === 0 ? (
          <div className="empty-state" style={{ padding:'2rem 0' }}>
            <div className="empty-icon">📝</div>
            <h4 className="empty-title">No exams added</h4>
            <p className="empty-desc">Add your exam dates to see countdowns and plan your study schedule.</p>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>Add Exam</button>
          </div>
        ) : (
          upcomingExams.concat(pastExams).map(exam => {
            const days = getDaysLeft(exam.examDate);
            const isPast = days <= 0;
            return (
              <div key={exam._id} className="flex items-center gap-3 p-3 rounded mb-2" style={{ border:'1px solid var(--border)', opacity: isPast ? .6 : 1 }}>
                <div style={{ width:12, height:12, borderRadius:'50%', background:exam.color, flexShrink:0 }} />
                <div style={{ flex:1, minWidth:0 }}>
                  <div className="font-semibold text-sm truncate">{exam.subjectName}</div>
                  <div className="text-xs text-muted">{new Date(exam.examDate).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})} · {exam.duration}h{exam.venue ? ` · ${exam.venue}` : ''}</div>
                </div>
                <span className={`badge ${isPast ? 'badge-primary' : days <= 7 ? 'badge-high' : days <= 14 ? 'badge-medium' : 'badge-success'}`}>
                  {isPast ? 'Past' : `${days}d left`}
                </span>
                <button className="btn btn-ghost btn-icon btn-sm" onClick={() => handleDelete(exam._id)}>🗑️</button>
              </div>
            );
          })
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal animate-slide">
            <div className="modal-header">
              <h3 className="modal-title">{editing ? 'Edit Exam' : 'Add Exam'}</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Subject Name *</label>
                <input className="form-input" placeholder="e.g. Mathematics Finals" value={form.subjectName} onChange={e => setForm(p=>({...p,subjectName:e.target.value}))} />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Exam Date *</label>
                  <input type="date" className="form-input" value={form.examDate} onChange={e => setForm(p=>({...p,examDate:e.target.value}))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Duration (hours)</label>
                  <input type="number" className="form-input" min={1} max={6} value={form.duration} onChange={e => setForm(p=>({...p,duration:parseInt(e.target.value)}))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Venue</label>
                <input className="form-input" placeholder="e.g. Main Hall, Block B" value={form.venue} onChange={e => setForm(p=>({...p,venue:e.target.value}))} />
              </div>
              <div className="form-group">
                <label className="form-label">Color</label>
                <div className="flex gap-2">
                  {COLORS.map(c => <div key={c} onClick={() => setForm(p=>({...p,color:c}))} style={{ width:26,height:26,borderRadius:'50%',background:c,cursor:'pointer',border:form.color===c?'3px solid var(--text)':'3px solid transparent' }} />)}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editing ? 'Save' : 'Add Exam'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
