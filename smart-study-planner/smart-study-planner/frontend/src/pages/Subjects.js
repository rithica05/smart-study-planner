import React, { useState, useEffect, useRef } from 'react';
import { subjectsAPI, syllabusAPI } from '../utils/api';
import toast from 'react-hot-toast';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#14b8a6', '#f59e0b', '#ef4444', '#10b981', '#3b82f6'];
const ICONS = ['📚', '🔢', '🔬', '🌍', '💻', '⚗️', '📐', '🎨', '📖', '🧬'];

export default function Subjects() {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showUnitModal, setShowUnitModal] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [expandedSubject, setExpandedSubject] = useState(null);
  const [form, setForm] = useState({ name: '', code: '', color: COLORS[0], icon: ICONS[0], difficulty: 'medium', examDate: '' });
  const [unitForm, setUnitForm] = useState({ name: '', topics: '' });
  const [search, setSearch] = useState('');
  const fileRef = useRef();

  useEffect(() => { fetchSubjects(); }, []);

  const fetchSubjects = async () => {
    try {
      const res = await subjectsAPI.getAll();
      setSubjects(res.data.data);
    } catch (err) {
      toast.error('Failed to load subjects');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name) return toast.error('Subject name is required');
    try {
      if (selectedSubject) {
        const res = await subjectsAPI.update(selectedSubject._id, form);
        setSubjects(prev => prev.map(s => s._id === selectedSubject._id ? res.data.data : s));
        toast.success('Subject updated!');
      } else {
        const res = await subjectsAPI.create(form);
        setSubjects(prev => [res.data.data, ...prev]);
        toast.success('Subject added!');
      }
      setShowModal(false);
      setSelectedSubject(null);
      setForm({ name: '', code: '', color: COLORS[0], icon: ICONS[0], difficulty: 'medium', examDate: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this subject?')) return;
    try {
      await subjectsAPI.delete(id);
      setSubjects(prev => prev.filter(s => s._id !== id));
      toast.success('Subject deleted');
    } catch (err) {
      toast.error('Delete failed');
    }
  };

  const handleAddUnit = async (e) => {
    e.preventDefault();
    if (!unitForm.name) return toast.error('Unit name is required');
    try {
      const topics = unitForm.topics.split('\n')
        .map(t => t.trim())
        .filter(t => t.length > 0)
        .map(name => ({ name, priority: 'medium', estimatedHours: 1, completed: false }));

      const res = await subjectsAPI.addUnit(selectedSubject._id, { name: unitForm.name, topics });
      setSubjects(prev => prev.map(s => s._id === selectedSubject._id ? res.data.data : s));
      toast.success('Unit added!');
      setShowUnitModal(false);
      setUnitForm({ name: '', topics: '' });
    } catch (err) {
      toast.error('Failed to add unit');
    }
  };

  const handleTopicToggle = async (subject, unit, topic) => {
    try {
      const res = await subjectsAPI.updateTopic(subject._id, unit._id, topic._id, { completed: !topic.completed, priority: topic.priority });
      setSubjects(prev => prev.map(s => s._id === subject._id ? res.data.data : s));
    } catch (err) {
      toast.error('Failed to update topic');
    }
  };

  const handleSyllabusUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('syllabus', file);
    setUploadLoading(true);
    try {
      const res = await syllabusAPI.upload(fd);
      const extracted = res.data.data.subjects;

      for (const subData of extracted) {
        const sub = await subjectsAPI.create({ name: subData.name, color: subData.color || COLORS[0], icon: '📚', difficulty: 'medium' });
        for (const unit of subData.units) {
          await subjectsAPI.addUnit(sub.data.data._id, unit);
        }
      }

      await fetchSubjects();
      toast.success(`Imported ${extracted.length} subjects from syllabus!`);
    } catch (err) {
      toast.error('Upload failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setUploadLoading(false);
      e.target.value = '';
    }
  };

  const openEdit = (subject) => {
    setSelectedSubject(subject);
    setForm({ name: subject.name, code: subject.code || '', color: subject.color, icon: subject.icon || '📚', difficulty: subject.difficulty, examDate: subject.examDate ? subject.examDate.slice(0, 10) : '' });
    setShowModal(true);
  };

  const filtered = subjects.filter(s => s.name.toLowerCase().includes(search.toLowerCase()));

  if (loading) return <div className="loading-container"><div className="spinner spinner-lg" /></div>;

  return (
    <div className="animate-fade">
      {/* Header */}
      <div className="flex justify-between items-center mb-6" style={{ flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 className="text-xl font-bold">My Subjects</h2>
          <p className="text-muted text-sm">{subjects.length} subjects · {subjects.reduce((acc, s) => acc + s.units.reduce((a, u) => a + u.topics.length, 0), 0)} topics total</p>
        </div>
        <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
          <input type="file" accept=".pdf" ref={fileRef} onChange={handleSyllabusUpload} style={{ display: 'none' }} />
          <button className="btn btn-secondary" onClick={() => fileRef.current.click()} disabled={uploadLoading}>
            {uploadLoading ? <><span className="spinner" /> Parsing...</> : '📄 Upload Syllabus'}
          </button>
          <button className="btn btn-primary" onClick={() => { setSelectedSubject(null); setForm({ name: '', code: '', color: COLORS[0], icon: ICONS[0], difficulty: 'medium', examDate: '' }); setShowModal(true); }}>
            + Add Subject
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="search-bar mb-4" style={{ maxWidth: 360 }}>
        <span className="icon">🔍</span>
        <input placeholder="Search subjects..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📚</div>
          <h3 className="empty-title">No subjects yet</h3>
          <p className="empty-desc">Add your first subject manually or upload your syllabus PDF to get started.</p>
          <div className="flex gap-2 justify-center">
            <button className="btn btn-secondary" onClick={() => fileRef.current.click()}>📄 Upload Syllabus</button>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Manually</button>
          </div>
        </div>
      ) : (
        <div className="grid-auto">
          {filtered.map(subject => (
            <div key={subject._id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
              {/* Subject header */}
              <div style={{ background: subject.color, padding: '1.25rem', color: 'white' }}>
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <span style={{ fontSize: '1.5rem' }}>{subject.icon || '📚'}</span>
                    <div>
                      <div className="font-bold" style={{ fontSize: '1rem' }}>{subject.name}</div>
                      {subject.code && <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>{subject.code}</div>}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button className="btn btn-icon" style={{ background: 'rgba(255,255,255,0.2)', color: 'white', padding: '0.3rem' }} onClick={() => openEdit(subject)}>✏️</button>
                    <button className="btn btn-icon" style={{ background: 'rgba(255,255,255,0.2)', color: 'white', padding: '0.3rem' }} onClick={() => handleDelete(subject._id)}>🗑️</button>
                  </div>
                </div>
                {/* Progress bar */}
                <div className="mt-3">
                  <div className="flex justify-between text-xs mb-1" style={{ opacity: 0.9 }}>
                    <span>{subject.progress || 0}% complete</span>
                    <span className={`badge ${subject.difficulty === 'hard' ? 'badge-high' : subject.difficulty === 'medium' ? 'badge-medium' : 'badge-success'}`} style={{ background: 'rgba(255,255,255,0.2)', color: 'white' }}>{subject.difficulty}</span>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.3)', height: 6, borderRadius: 99 }}>
                    <div style={{ width: `${subject.progress || 0}%`, height: '100%', background: 'white', borderRadius: 99, transition: 'width 0.5s' }} />
                  </div>
                </div>
              </div>

              {/* Units */}
              <div style={{ padding: '1rem' }}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-semibold">{subject.units.length} units · {subject.units.reduce((a, u) => a + u.topics.length, 0)} topics</span>
                  <div className="flex gap-1">
                    <button className="btn btn-ghost btn-sm" onClick={() => setExpandedSubject(expandedSubject === subject._id ? null : subject._id)}>
                      {expandedSubject === subject._id ? '▲' : '▼'}
                    </button>
                    <button className="btn btn-primary btn-sm" onClick={() => { setSelectedSubject(subject); setShowUnitModal(true); }}>+ Unit</button>
                  </div>
                </div>

                {expandedSubject === subject._id && (
                  <div className="animate-fade">
                    {subject.units.map(unit => (
                      <div key={unit._id} className="mb-3">
                        <div className="text-sm font-semibold mb-2 text-muted">{unit.name}</div>
                        {unit.topics.map(topic => (
                          <div
                            key={topic._id}
                            className={`topic-item ${topic.completed ? 'completed' : ''}`}
                            onClick={() => handleTopicToggle(subject, unit, topic)}
                          >
                            <div className={`topic-check ${topic.completed ? 'checked' : ''}`}>
                              {topic.completed && '✓'}
                            </div>
                            <span className="text-sm" style={{ flex: 1, textDecoration: topic.completed ? 'line-through' : 'none' }}>
                              {topic.name}
                            </span>
                            <span className={`badge badge-${topic.priority}`}>{topic.priority}</span>
                          </div>
                        ))}
                      </div>
                    ))}
                    {subject.units.length === 0 && (
                      <p className="text-muted text-sm text-center py-2">No units yet. Add one!</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Subject Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal animate-slide">
            <div className="modal-header">
              <h3 className="modal-title">{selectedSubject ? 'Edit Subject' : 'Add New Subject'}</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Subject Name *</label>
                <input className="form-input" placeholder="e.g. Mathematics" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Subject Code</label>
                <input className="form-input" placeholder="e.g. MATH101" value={form.code} onChange={e => setForm(p => ({ ...p, code: e.target.value }))} />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Difficulty</label>
                  <select className="form-input form-select" value={form.difficulty} onChange={e => setForm(p => ({ ...p, difficulty: e.target.value }))}>
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Exam Date</label>
                  <input type="date" className="form-input" value={form.examDate} onChange={e => setForm(p => ({ ...p, examDate: e.target.value }))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Color</label>
                <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
                  {COLORS.map(c => (
                    <div key={c} onClick={() => setForm(p => ({ ...p, color: c }))} style={{ width: 28, height: 28, borderRadius: '50%', background: c, cursor: 'pointer', border: form.color === c ? '3px solid var(--text)' : '3px solid transparent', transition: 'all 0.2s' }} />
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Icon</label>
                <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
                  {ICONS.map(ic => (
                    <button key={ic} type="button" onClick={() => setForm(p => ({ ...p, icon: ic }))} style={{ padding: '0.4rem', border: form.icon === ic ? '2px solid var(--primary)' : '2px solid var(--border)', borderRadius: 8, background: 'var(--surface2)', cursor: 'pointer', fontSize: '1.1rem' }}>
                      {ic}
                    </button>
                  ))}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{selectedSubject ? 'Save Changes' : 'Add Subject'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Unit Modal */}
      {showUnitModal && selectedSubject && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowUnitModal(false)}>
          <div className="modal animate-slide">
            <div className="modal-header">
              <h3 className="modal-title">Add Unit to {selectedSubject.name}</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowUnitModal(false)}>✕</button>
            </div>
            <form onSubmit={handleAddUnit}>
              <div className="form-group">
                <label className="form-label">Unit Name *</label>
                <input className="form-input" placeholder="e.g. Unit 1: Calculus" value={unitForm.name} onChange={e => setUnitForm(p => ({ ...p, name: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Topics (one per line)</label>
                <textarea className="form-input" rows={6} placeholder="Limits and Continuity&#10;Differentiation&#10;Integration&#10;..." value={unitForm.topics} onChange={e => setUnitForm(p => ({ ...p, topics: e.target.value }))} />
                <p className="form-hint">Each line becomes a separate topic</p>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowUnitModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Add Unit</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
