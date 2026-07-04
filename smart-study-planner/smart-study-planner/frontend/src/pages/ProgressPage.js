import React, { useState, useEffect } from 'react';
import { progressAPI } from '../utils/api';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Title, Tooltip, Legend, Filler } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Title, Tooltip, Legend, Filler);

export default function ProgressPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    progressAPI.getOverview()
      .then(res => setData(res.data.data))
      .catch(() => {
        setData({
          totalTopics: 45, completedTopics: 18, remainingTopics: 27, overallProgress: 40,
          subjectProgress: [
            { id: '1', name: 'Mathematics', color: '#6366f1', total: 15, completed: 8, progress: 53 },
            { id: '2', name: 'Physics', color: '#8b5cf6', total: 12, completed: 5, progress: 42 },
            { id: '3', name: 'Chemistry', color: '#14b8a6', total: 10, completed: 3, progress: 30 },
            { id: '4', name: 'Biology', color: '#10b981', total: 8, completed: 2, progress: 25 },
          ],
          weeklyData: [
            { date: 'Mon', planned: 4, completed: 3.5 },
            { date: 'Tue', planned: 4, completed: 4 },
            { date: 'Wed', planned: 3, completed: 2 },
            { date: 'Thu', planned: 5, completed: 4.5 },
            { date: 'Fri', planned: 4, completed: 3 },
            { date: 'Sat', planned: 6, completed: 5 },
            { date: 'Sun', planned: 2, completed: 2 },
          ]
        });
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-container"><div className="spinner spinner-lg" /></div>;
  if (!data) return null;

  const chartOptions = {
    responsive: true,
    plugins: { legend: { display: false }, tooltip: { mode: 'index' } },
    scales: { y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' } }, x: { grid: { display: false } } }
  };

  const weeklyChartData = {
    labels: data.weeklyData.map(d => d.date),
    datasets: [
      { label: 'Planned (hrs)', data: data.weeklyData.map(d => d.planned), backgroundColor: 'rgba(99,102,241,0.2)', borderColor: 'var(--primary)', borderWidth: 2, fill: true, tension: 0.4 },
      { label: 'Completed (hrs)', data: data.weeklyData.map(d => d.completed), backgroundColor: 'rgba(16,185,129,0.2)', borderColor: 'var(--success)', borderWidth: 2, fill: true, tension: 0.4 },
    ]
  };

  const subjectBarData = {
    labels: data.subjectProgress.map(s => s.name),
    datasets: [
      { label: 'Completed', data: data.subjectProgress.map(s => s.completed), backgroundColor: data.subjectProgress.map(s => s.color + 'cc') },
      { label: 'Remaining', data: data.subjectProgress.map(s => s.total - s.completed), backgroundColor: 'rgba(148,163,184,0.3)' },
    ]
  };

  const doughnutData = {
    labels: ['Completed', 'Remaining'],
    datasets: [{
      data: [data.completedTopics, data.remainingTopics],
      backgroundColor: ['#10b981', '#e2e8f0'],
      borderWidth: 0,
    }]
  };

  return (
    <div className="animate-fade">
      <div className="mb-6">
        <h2 className="text-xl font-bold">Progress Tracker</h2>
        <p className="text-muted text-sm">Track your study progress across all subjects</p>
      </div>

      {/* Overview stats */}
      <div className="grid-4 mb-6">
        {[
          { label: 'Overall Progress', value: `${data.overallProgress}%`, icon: '📊', color: 'var(--primary)' },
          { label: 'Completed Topics', value: data.completedTopics, icon: '✅', color: 'var(--success)' },
          { label: 'Remaining Topics', value: data.remainingTopics, icon: '⏳', color: 'var(--warning)' },
          { label: 'Total Topics', value: data.totalTopics, icon: '📚', color: 'var(--secondary)' },
        ].map(stat => (
          <div key={stat.label} className="stat-card">
            <div className="stat-icon" style={{ background: `${stat.color}22`, fontSize: '1.3rem' }}>{stat.icon}</div>
            <div className="stat-info">
              <div className="stat-value" style={{ color: stat.color }}>{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid-2 mb-6">
        {/* Weekly study hours */}
        <div className="card">
          <h3 className="font-bold mb-4">📈 Weekly Study Hours</h3>
          <Line data={weeklyChartData} options={{ ...chartOptions, plugins: { legend: { display: true, position: 'bottom' } } }} />
        </div>

        {/* Overall completion donut */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <h3 className="font-bold mb-4">🎯 Completion Overview</h3>
          <div style={{ maxWidth: 200, marginBottom: '1rem', position: 'relative' }}>
            <Doughnut data={doughnutData} options={{ responsive: true, cutout: '75%', plugins: { legend: { display: false } } }} />
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--success)' }}>{data.overallProgress}%</div>
              <div className="text-xs text-muted">Done</div>
            </div>
          </div>
          <div className="flex gap-4 text-sm">
            <div className="flex items-center gap-2"><span style={{ width: 12, height: 12, borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />{data.completedTopics} completed</div>
            <div className="flex items-center gap-2"><span style={{ width: 12, height: 12, borderRadius: '50%', background: '#e2e8f0', display: 'inline-block' }} />{data.remainingTopics} remaining</div>
          </div>
        </div>
      </div>

      {/* Subject-wise bar chart */}
      <div className="card mb-6">
        <h3 className="font-bold mb-4">📚 Subject Progress</h3>
        <Bar data={subjectBarData} options={{ ...chartOptions, plugins: { legend: { display: true, position: 'bottom' } }, scales: { x: { stacked: false, grid: { display: false } }, y: { beginAtZero: true } } }} />
      </div>

      {/* Subject progress cards */}
      <div className="grid-auto">
        {data.subjectProgress.map(sub => (
          <div key={sub.id} className="card card-sm">
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center gap-2">
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: sub.color }} />
                <span className="font-semibold text-sm">{sub.name}</span>
              </div>
              <span className="font-bold" style={{ color: sub.color }}>{sub.progress}%</span>
            </div>
            <div className="progress-bar" style={{ height: 8, marginBottom: '0.5rem' }}>
              <div className="progress-fill" style={{ width: `${sub.progress}%`, background: sub.color }} />
            </div>
            <div className="flex justify-between text-xs text-muted">
              <span>{sub.completed} completed</span>
              <span>{sub.total - sub.completed} remaining</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
