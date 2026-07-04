import React, { useState, useEffect } from 'react';
import { plansAPI, examsAPI } from '../utils/api';

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [plans, setPlans] = useState([]);
  const [exams, setExams] = useState([]);
  const [selectedDay, setSelectedDay] = useState(null);

  useEffect(() => {
    const start = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const end = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
    Promise.all([plansAPI.getAll(start.toISOString(), end.toISOString()), examsAPI.getAll()])
      .then(([planRes, examRes]) => { setPlans(planRes.data.data); setExams(examRes.data.data); })
      .catch(() => {});
  }, [currentDate]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();

  const getDayData = (day) => {
    const date = new Date(year, month, day);
    const dateStr = date.toDateString();
    const plan = plans.find(p => new Date(p.date).toDateString() === dateStr);
    const exam = exams.find(e => new Date(e.examDate).toDateString() === dateStr);
    return { plan, exam };
  };

  const selectedDayData = selectedDay ? getDayData(selectedDay) : null;

  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const dayNames = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

  return (
    <div className="animate-fade">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold">Calendar View</h2>
        <div className="flex items-center gap-3">
          <button className="btn btn-secondary btn-sm" onClick={() => setCurrentDate(new Date(year, month - 1, 1))}>‹ Prev</button>
          <span className="font-bold">{monthNames[month]} {year}</span>
          <button className="btn btn-secondary btn-sm" onClick={() => setCurrentDate(new Date(year, month + 1, 1))}>Next ›</button>
          <button className="btn btn-ghost btn-sm" onClick={() => setCurrentDate(new Date())}>Today</button>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          {/* Day headers */}
          <div className="calendar-grid mb-2">
            {dayNames.map(d => <div key={d} style={{ textAlign:'center', fontSize:'0.7rem', fontWeight:700, color:'var(--text-muted)', padding:'0.25rem 0' }}>{d}</div>)}
          </div>
          {/* Day cells */}
          <div className="calendar-grid">
            {Array(firstDay).fill(null).map((_, i) => <div key={`empty-${i}`} />)}
            {Array.from({length: daysInMonth}, (_, i) => i + 1).map(day => {
              const { plan, exam } = getDayData(day);
              const isToday = today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;
              const isSelected = selectedDay === day;
              const hasPlan = plan && plan.sessions?.length > 0;
              const completedSessions = plan?.sessions?.filter(s => s.status === 'completed').length || 0;
              return (
                <div
                  key={day}
                  className={`calendar-day ${isToday ? 'today' : ''} ${hasPlan ? 'has-plan' : ''}`}
                  style={{ border: isSelected ? '2px solid var(--primary)' : exam ? '2px solid var(--danger)' : undefined, position:'relative' }}
                  onClick={() => setSelectedDay(selectedDay === day ? null : day)}
                >
                  <span style={{ fontSize:'0.8rem' }}>{day}</span>
                  <div className="day-dots">
                    {hasPlan && <div className="dot" style={{ background:'var(--primary)' }} />}
                    {exam && <div className="dot" style={{ background:'var(--danger)' }} />}
                    {completedSessions > 0 && <div className="dot" style={{ background:'var(--success)' }} />}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex gap-4 mt-4" style={{ fontSize:'0.7rem' }}>
            <div className="flex items-center gap-1"><div className="dot" style={{ width:8,height:8,borderRadius:'50%',background:'var(--primary)' }} /> Study plan</div>
            <div className="flex items-center gap-1"><div className="dot" style={{ width:8,height:8,borderRadius:'50%',background:'var(--danger)' }} /> Exam day</div>
            <div className="flex items-center gap-1"><div className="dot" style={{ width:8,height:8,borderRadius:'50%',background:'var(--success)' }} /> Completed</div>
          </div>
        </div>

        {/* Day detail */}
        <div className="card">
          {selectedDay ? (
            <>
              <h3 className="font-bold mb-4">
                {monthNames[month]} {selectedDay}, {year}
              </h3>
              {selectedDayData?.exam && (
                <div className="mb-4 p-3 rounded" style={{ background:'rgba(239,68,68,.1)', border:'1px solid var(--danger)', borderRadius:'var(--radius-sm)' }}>
                  <div className="flex items-center gap-2 mb-1">
                    <span style={{ color:'var(--danger)' }}>📝</span>
                    <span className="font-bold text-sm" style={{ color:'var(--danger)' }}>EXAM DAY</span>
                  </div>
                  <div className="font-semibold">{selectedDayData.exam.subjectName}</div>
                  {selectedDayData.exam.venue && <div className="text-xs text-muted mt-1">📍 {selectedDayData.exam.venue}</div>}
                  <div className="text-xs text-muted">⏱️ {selectedDayData.exam.duration} hours</div>
                </div>
              )}
              {selectedDayData?.plan?.sessions?.length > 0 ? (
                <>
                  <div className="flex justify-between items-center mb-3">
                    <span className="font-semibold text-sm">Study Sessions</span>
                    <span className="text-xs text-muted">
                      {selectedDayData.plan.sessions.filter(s=>s.status==='completed').length}/{selectedDayData.plan.sessions.length} done
                    </span>
                  </div>
                  {selectedDayData.plan.sessions.map((s, i) => (
                    <div key={i} className="flex items-center gap-2 p-2 rounded mb-2" style={{ background:'var(--surface2)', border:'1px solid var(--border)' }}>
                      <div style={{ width:8,height:8,borderRadius:'50%',background:s.status==='completed'?'var(--success)':s.status==='skipped'?'var(--danger)':'var(--primary)',flexShrink:0 }} />
                      <div style={{ flex:1, minWidth:0 }}>
                        <div className="text-sm truncate">{s.topic}</div>
                        <div className="text-xs text-muted">{s.subjectName} · {s.duration}min</div>
                      </div>
                      <span className={`badge ${s.status==='completed'?'badge-success':s.status==='skipped'?'badge-high':'badge-primary'}`}>{s.status}</span>
                    </div>
                  ))}
                </>
              ) : (
                <div className="empty-state" style={{ padding:'1.5rem 0' }}>
                  <div className="empty-icon" style={{ fontSize:'2rem' }}>📅</div>
                  <p className="text-muted text-sm">No study plan for this day</p>
                </div>
              )}
            </>
          ) : (
            <div className="empty-state" style={{ padding:'2rem 0' }}>
              <div className="empty-icon">🗓️</div>
              <h4 className="empty-title">Select a day</h4>
              <p className="empty-desc">Click on any date to see your study plan and exam details for that day.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
