import React, { useState, useRef, useEffect } from 'react';
import { aiAPI } from '../utils/api';
import ReactMarkdown from 'react-markdown';
import toast from 'react-hot-toast';

const QUICK_ACTIONS = [
  { label: 'Explain a concept', icon: '💡', prompt: 'Explain the concept of ' },
  { label: 'Generate viva questions', icon: '❓', prompt: 'Generate 10 viva questions for the topic: ' },
  { label: 'Summarize topic', icon: '📝', prompt: 'Summarize the following topic: ' },
  { label: 'Study tips', icon: '🎯', prompt: 'Give me study tips for ' },
  { label: 'Create mnemonics', icon: '🧠', prompt: 'Create a mnemonic to remember: ' },
  { label: 'Practice problems', icon: '✏️', prompt: 'Give me 5 practice problems on: ' },
];

export default function AIAssistant() {
  const [messages, setMessages] = useState([
    { role: 'bot', content: "Hi! I'm StudyBot 🤖\n\nI can help you:\n- **Explain concepts** in simple terms\n- **Generate viva questions** for exam prep\n- **Summarize topics** quickly\n- **Answer your study doubts**\n\nWhat would you like to learn today?", time: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('chat');
  const [vivaForm, setVivaForm] = useState({ topic: '', subject: '', count: 10, difficulty: 'medium' });
  const [vivaResult, setVivaResult] = useState('');
  const [vivaLoading, setVivaLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text = input) => {
    if (!text.trim() || loading) return;
    const userMsg = { role: 'user', content: text, time: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const history = messages.slice(-10).map(m => ({ role: m.role === 'bot' ? 'assistant' : 'user', content: m.content }));
      const res = await aiAPI.chat(text, history);
      setMessages(prev => [...prev, { role: 'bot', content: res.data.message, time: new Date() }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'bot', content: "Sorry, I couldn't process that. Please try again!", time: new Date() }]);
    } finally {
      setLoading(false);
    }
  };

  const generateVivaQuestions = async (e) => {
    e.preventDefault();
    if (!vivaForm.topic) return toast.error('Please enter a topic');
    setVivaLoading(true);
    try {
      const res = await aiAPI.vivaQuestions(vivaForm.topic, vivaForm.subject, vivaForm.count, vivaForm.difficulty);
      setVivaResult(res.data.questions);
    } catch (err) {
      toast.error('Failed to generate questions');
    } finally {
      setVivaLoading(false);
    }
  };

  const formatTime = (date) => new Date(date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="animate-fade" style={{ height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column' }}>
      {/* Tab bar */}
      <div className="flex gap-2 mb-4">
        {[
          { id: 'chat', label: '💬 Chat', icon: '💬' },
          { id: 'viva', label: '❓ Viva Generator', icon: '❓' },
        ].map(tab => (
          <button key={tab.id} className={`btn ${activeTab === tab.id ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setActiveTab(tab.id)}>
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'chat' ? (
        <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}>
          {/* Quick actions */}
          <div style={{ padding: '0.75rem', borderBottom: '1px solid var(--border)', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {QUICK_ACTIONS.map(action => (
              <button key={action.label} className="btn btn-secondary btn-sm" onClick={() => { setInput(action.prompt); }}>
                {action.icon} {action.label}
              </button>
            ))}
          </div>

          {/* Messages */}
          <div className="chat-messages" style={{ flex: 1 }}>
            {messages.map((msg, i) => (
              <div key={i} className={`chat-message ${msg.role}`}>
                {msg.role === 'bot' && (
                  <div style={{ fontSize: '1.2rem', marginBottom: '0.25rem' }}>🤖</div>
                )}
                <div className="message-bubble">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
                <div className="message-time">{formatTime(msg.time)}</div>
              </div>
            ))}
            {loading && (
              <div className="chat-message bot">
                <div style={{ fontSize: '1.2rem', marginBottom: '0.25rem' }}>🤖</div>
                <div className="message-bubble" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <div className="spinner" style={{ borderColor: 'rgba(99,102,241,0.2)', borderTopColor: 'var(--primary)' }} />
                  <span className="text-muted">Thinking...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="chat-input-area">
            <textarea
              className="form-input"
              style={{ resize: 'none', minHeight: 44, maxHeight: 120 }}
              placeholder="Ask me anything about your studies..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
              rows={1}
            />
            <button className="btn btn-primary" onClick={() => sendMessage()} disabled={loading || !input.trim()} style={{ flexShrink: 0 }}>
              {loading ? <span className="spinner" /> : '📤'}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid-2" style={{ flex: 1, alignItems: 'start' }}>
          <div className="card">
            <h3 className="font-bold mb-4">❓ Viva Question Generator</h3>
            <form onSubmit={generateVivaQuestions}>
              <div className="form-group">
                <label className="form-label">Topic *</label>
                <input className="form-input" placeholder="e.g. Photosynthesis, Newton's Laws" value={vivaForm.topic} onChange={e => setVivaForm(p => ({ ...p, topic: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Subject</label>
                <input className="form-input" placeholder="e.g. Biology, Physics" value={vivaForm.subject} onChange={e => setVivaForm(p => ({ ...p, subject: e.target.value }))} />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Number of Questions</label>
                  <input type="number" className="form-input" min={5} max={20} value={vivaForm.count} onChange={e => setVivaForm(p => ({ ...p, count: parseInt(e.target.value) }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Difficulty</label>
                  <select className="form-input form-select" value={vivaForm.difficulty} onChange={e => setVivaForm(p => ({ ...p, difficulty: e.target.value }))}>
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-full" disabled={vivaLoading}>
                {vivaLoading ? <><span className="spinner" /> Generating...</> : '❓ Generate Questions'}
              </button>
            </form>
          </div>

          <div className="card" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold">Generated Questions</h3>
              {vivaResult && (
                <button className="btn btn-ghost btn-sm" onClick={() => { navigator.clipboard.writeText(vivaResult); toast.success('Copied!'); }}>
                  📋 Copy
                </button>
              )}
            </div>
            {vivaResult ? (
              <div style={{ fontSize: '0.875rem', lineHeight: 1.7 }}>
                <ReactMarkdown>{vivaResult}</ReactMarkdown>
              </div>
            ) : (
              <div className="empty-state" style={{ padding: '2rem 0' }}>
                <div className="empty-icon">❓</div>
                <p className="text-muted text-sm">Fill in the form and generate viva questions for your exam prep!</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
