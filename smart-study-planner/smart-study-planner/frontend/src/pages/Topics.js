import React, { useState, useEffect } from 'react';
import { topicsAPI, subjectsAPI } from '../utils/api';
import toast from 'react-hot-toast';

const PRIORITIES = ['all', 'high', 'medium', 'low'];

export default function Topics() {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [updating, setUpdating] = useState(null);

  useEffect(() => { fetchTopics(); }, []);

  const fetchTopics = async () => {
    try {
      const res = await topicsAPI.getAll();
      setTopics(res.data.data);
    } catch (err) {
      toast.error('Failed to load topics');
    } finally {
      setLoading(false);
    }
  };

  const handlePriorityChange = async (topic, priority) => {
    setUpdating(topic.id);
    try {
      await subjectsAPI.updateTopic(topic.subjectId, topic.unitId, topic.id, { priority, completed: topic.completed });
      setTopics(prev => prev.map(t => t.id === topic.id ? { ...t, priority } : t));
      toast.success('Priority updated!');
    } catch (err) {
      toast.error('Update failed');
    } finally {
      setUpdating(null);
    }
  };

  const handleToggleComplete = async (topic) => {
    setUpdating(topic.id);
    try {
      await subjectsAPI.updateTopic(topic.subjectId, topic.unitId, topic.id, { completed: !topic.completed, priority: topic.priority });
      setTopics(prev => prev.map(t => t.id === topic.id ? { ...t, completed: !t.completed } : t));
    } catch (err) {
      toast.error('Update failed');
    } finally {
      setUpdating(null);
    }
  };

  const filtered = topics.filter(t => {
    const matchFilter = filter === 'all' || t.priority === filter;
    const matchSearch = !search || t.name.toLowerCase().includes(search.toLowerCase()) || t.subjectName.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const counts = {
    all: topics.length,
    high: topics.filter(t => t.priority === 'high').length,
    medium: topics.filter(t => t.priority === 'medium').length,
    low: topics.filter(t => t.priority === 'low').length,
  };

  if (loading) return <div className="loading-container"><div className="spinner spinner-lg" /></div>;

  return (
    <div className="animate-fade">
      <div className="flex justify-between items-center mb-6" style={{ flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 className="text-xl font-bold">Topic Priority</h2>
          <p className="text-muted text-sm">Mark important topics to focus your study time</p>
        </div>
      </div>

      {/* Priority filter tabs */}
      <div className="flex gap-2 mb-4" style={{ flexWrap: 'wrap' }}>
        {PRIORITIES.map(p => (
          <button
            key={p}
            className={`btn ${filter === p ? 'btn-primary' : 'btn-secondary'} btn-sm`}
            onClick={() => setFilter(p)}
          >
            {p === 'high' ? '🔴' : p === 'medium' ? '🟡' : p === 'low' ? '🟢' : '📋'}{' '}
            {p.charAt(0).toUpperCase() + p.slice(1)} ({counts[p]})
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="search-bar mb-4" style={{ maxWidth: 360 }}>
        <span className="icon">🔍</span>
        <input placeholder="Search topics..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Stats */}
      <div className="grid-4 mb-6">
        {[
          { label: 'High Priority', count: counts.high, color: 'var(--danger)', icon: '🔴' },
          { label: 'Medium Priority', count: counts.medium, color: 'var(--warning)', icon: '🟡' },
          { label: 'Low Priority', count: counts.low, color: 'var(--success)', icon: '🟢' },
          { label: 'Completed', count: topics.filter(t => t.completed).length, color: 'var(--primary)', icon: '✅' },
        ].map(stat => (
          <div key={stat.label} className="stat-card">
            <div className="stat-icon" style={{ background: `${stat.color}22`, fontSize: '1.2rem' }}>{stat.icon}</div>
            <div className="stat-info">
              <div className="stat-value" style={{ color: stat.color }}>{stat.count}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <h3 className="empty-title">No topics found</h3>
          <p className="empty-desc">Add subjects and units to manage your topics here.</p>
        </div>
      ) : (
        <div className="card" style={{ padding: 0 }}>
          <div style={{ padding: '1rem', borderBottom: '1px solid var(--border)' }}>
            <span className="text-sm text-muted">{filtered.length} topics</span>
          </div>
          {filtered.map(topic => (
            <div key={topic.id} style={{
              display: 'flex', alignItems: 'center', gap: '1rem',
              padding: '0.875rem 1rem',
              borderBottom: '1px solid var(--border)',
              opacity: topic.completed ? 0.6 : 1,
              transition: 'background 0.2s'
            }}>
              <button
                className={`topic-check ${topic.completed ? 'checked' : ''}`}
                onClick={() => handleToggleComplete(topic)}
                disabled={updating === topic.id}
                style={{ flexShrink: 0 }}
              >
                {topic.completed && '✓'}
              </button>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="font-semibold text-sm" style={{ textDecoration: topic.completed ? 'line-through' : 'none' }}>
                  {topic.name}
                </div>
                <div className="text-xs text-muted mt-1">
                  <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: topic.subjectColor, marginRight: 4 }} />
                  {topic.subjectName} · {topic.unit}
                </div>
              </div>

              <div className="text-xs text-muted">{topic.estimatedHours}h</div>

              <div className="flex gap-1">
                {['high', 'medium', 'low'].map(p => (
                  <button
                    key={p}
                    className={`btn btn-sm ${topic.priority === p ? `badge badge-${p}` : 'btn-ghost'}`}
                    style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem' }}
                    onClick={() => handlePriorityChange(topic, p)}
                    disabled={updating === topic.id}
                  >
                    {p === 'high' ? '🔴' : p === 'medium' ? '🟡' : '🟢'}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
