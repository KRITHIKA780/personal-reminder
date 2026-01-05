import React, { useState, useEffect } from 'react';
import {
    Plus, Search, LogOut, Calendar, Star, Trash2, Save, X,
    Smile, Frown, Meh, Zap, Heart, Moon, Sun, ArrowLeft,
    Clock, CheckCircle, List, GraduationCap, AlertCircle, Quote,
    ChevronLeft, ChevronRight, Bell, Sprout, Leaf, MessageSquare,
    Sparkles, Layers, History, TrendingUp, Filter, Activity,
    ZapOff, Award, Bookmark, Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const API_BASE = 'http://localhost:5000/api';

const COLLEGE_CALENDAR = {
    "2026-01-01": "Holiday - New Year 2026",
    "2026-01-03": "Guest Lecture 2",
    "2026-01-05": "VAC Starts",
    "2026-01-06": "VAC Progress",
    "2026-01-07": "VAC Progress",
    "2026-01-08": "VAC Progress",
    "2026-01-09": "VAC Progress",
    "2026-01-10": "VAC Ends",
    "2026-01-14": "Holiday - Pongal Celebrations",
    "2026-01-15": "Holiday - Pongal Celebrations",
    "2026-01-16": "Holiday - Pongal Celebrations",
    "2026-01-17": "Holiday - Pongal Celebrations",
    "2026-01-18": "Holiday - Pongal Celebrations",
    "2026-01-19": "Career Development Programme 1",
    "2026-01-20": "Professional Society Activity 2",
    "2026-01-22": "Counselling / Motivational Program",
    "2026-01-23": "AI Hackathon (Healthcare)",
    "2026-01-24": "AI Hackathon (Healthcare)",
    "2026-01-26": "Holiday - Republic Day",
    "2026-01-30": "Technical Symposium / Faculty Feedback",
    "2026-01-31": "National Level Workshop",
    "2026-02-01": "Thai Poosam - Holiday",
    "2026-02-09": "CIA - 1 (Internal Exams)",
    "2026-02-10": "CIA - 1 (Internal Exams)",
    "2026-02-11": "CIA - 1 (Internal Exams)",
    "2026-02-12": "CIA - 1 (Internal Exams)",
    "2026-02-20": "Cultural Fest",
    "2026-02-28": "National Science Day / Outreach",
    "2026-03-05": "Sports Day",
    "2026-03-06": "Annual Day",
    "2026-03-30": "CIA - 2 (Internal Exams)",
    "2026-03-31": "CIA - 2 (Internal Exams)",
};

// 🛠️ HELPER: Always get local date string YYYY-MM-DD to avoid timezone bugs
const getLocalDateString = (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const App = () => {
    const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [view, setView] = useState('planner');
    const [entries, setEntries] = useState([]);
    const [search, setSearch] = useState('');
    const [activeEntry, setActiveEntry] = useState(null);
    const [currentTime, setCurrentTime] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());

    useEffect(() => {
        if (token) fetchEntries();
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, [token]);

    const fetchEntries = async (q = '') => {
        try {
            const res = await fetch(`${API_BASE}/entries?search=${q}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            setEntries(Array.isArray(data) ? data : []);
        } catch (err) { console.error(err); }
    };

    const logout = () => {
        localStorage.clear();
        setToken(null);
        setUser(null);
    };

    const saveEntry = async (entryData) => {
        const isEdit = entryData.id;
        const method = isEdit ? 'PUT' : 'POST';
        const url = isEdit ? `${API_BASE}/entries/${entryData.id}` : `${API_BASE}/entries`;

        try {
            const res = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(entryData)
            });
            if (res.ok) {
                fetchEntries();
                setView('planner');
                setActiveEntry(null);
            }
        } catch (err) { alert('Failed to save'); }
    };

    const deleteEntry = async (id) => {
        if (!confirm('Permanently delete this memory?')) return;
        try {
            await fetch(`${API_BASE}/entries/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchEntries();
            setView('planner');
        } catch (err) { console.error(err); }
    };

    const getDayDetails = (date) => {
        const dateStr = getLocalDateString(date);
        return {
            userTasks: entries.filter(e => getLocalDateString(e.date) === dateStr),
            collegeEvent: COLLEGE_CALENDAR[dateStr],
            dateStr
        };
    };

    const selectedData = getDayDetails(selectedDate);
    const todayData = getDayDetails(new Date());

    if (!token) return <AuthPage setUser={setUser} setToken={setToken} />;

    return (
        <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>

            {/* 🔮 SIDEBAR NAVIGATION 🔮 */}
            <aside className="sidebar aurora-panel">
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '40px' }}>
                    <div style={{ width: '42px', height: '42px', background: 'linear-gradient(135deg, var(--electric-blue), var(--neon-purple))', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 15px rgba(0, 210, 255, 0.5)' }}>
                        <Sprout size={24} color="white" />
                    </div>
                    <div>
                        <h2 style={{ fontSize: '1.4rem', fontWeight: 900, color: 'white' }}>GROWTH</h2>
                        <p style={{ fontSize: '0.6rem', color: 'var(--text-muted)', letterSpacing: '0.2em' }}>ACCURATE REMINDERS</p>
                    </div>
                </div>

                {/* NEO-CALENDAR DATE PICKER */}
                <div style={{ marginBottom: '35px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px' }}>
                        {[...Array(31)].map((_, i) => {
                            const dayNum = i + 1;
                            const dateObj = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), dayNum);
                            const isSelected = selectedDate.getDate() === dayNum;
                            const isToday = new Date().getDate() === dayNum && new Date().getMonth() === new Date().getMonth();
                            const hasActivity = entries.some(e => getLocalDateString(e.date) === getLocalDateString(dateObj)) || COLLEGE_CALENDAR[getLocalDateString(dateObj)];

                            return (
                                <button
                                    key={dayNum}
                                    onClick={() => { setSelectedDate(dateObj); setView('planner'); }}
                                    style={{
                                        aspectRatio: '1', borderRadius: '8px', border: 'none', cursor: 'pointer', transition: '0.2s',
                                        background: isSelected ? 'var(--electric-blue)' : 'rgba(255,255,255,0.02)',
                                        color: isSelected ? '#000' : isToday ? 'var(--electric-blue)' : 'var(--text-muted)',
                                        fontWeight: isSelected || isToday ? 'bold' : 'normal',
                                        fontSize: '0.7rem',
                                        position: 'relative'
                                    }}
                                >
                                    {dayNum}
                                    {hasActivity && !isSelected && <div style={{ position: 'absolute', bottom: '15%', left: '50%', transform: 'translateX(-50%)', width: '3px', height: '3px', borderRadius: '50%', background: 'white', opacity: 0.6 }} />}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <NavBtn active={view === 'planner'} icon={<Layers size={18} />} label="Daily Roadmap" onClick={() => setView('planner')} />
                    <NavBtn active={view === 'dashboard'} icon={<History size={18} />} label="Vibe History" onClick={() => setView('dashboard')} />
                    <NavBtn active={false} icon={<Plus size={18} />} label="Add Memory" onClick={() => { setActiveEntry(null); setView('editor'); }} highlight />
                </nav>

                {/* Sidebar Mini-Reminder */}
                <div className="glass" style={{ marginTop: 'auto', padding: '16px', borderRadius: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--electric-blue)', marginBottom: '10px' }}>
                        <Bell size={14} />
                        <span style={{ fontSize: '0.7rem', fontWeight: 800 }}>LIVE REMINDER</span>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: 'white', fontWeight: 600 }}>
                        {todayData.collegeEvent || "Normal Academic Day"}
                    </p>
                    <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                        {todayData.userTasks.length} personal tasks sync'd.
                    </p>
                </div>
                <button onClick={logout} className="btn-glow" style={{ width: '100%', marginTop: '16px', background: 'rgba(255,0,0,0.1)', color: '#ff4444', border: '1px solid rgba(255,0,0,0.2)', padding: '10px' }}>
                    EXIT ROOM
                </button>
            </aside>

            {/* 🚀 CONTENT ENGINE 🚀 */}
            <main style={{ flex: 1, height: '100vh', display: 'flex', flexDirection: 'column' }}>

                {/* BIG REMINDER NOTIFICATION BAR */}
                <div style={{ height: '60px', background: 'rgba(0,0,0,0.8)', borderBottom: '2px solid var(--electric-blue)', display: 'flex', alignItems: 'center', padding: '0 30px' }}>
                    <div style={{ background: 'var(--electric-blue)', color: 'black', padding: '4px 12px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 900, marginRight: '20px' }}>ALERT</div>
                    <div className="ticker-wrap" style={{ flex: 1, border: 'none', background: 'none' }}>
                        <div className="ticker-content" style={{ color: 'white', fontSize: '0.95rem' }}>
                            {todayData.collegeEvent ? `⚠️ TODAY'S OFFICIAL EVENT: ${todayData.collegeEvent.toUpperCase()} | ` : "STATUS: NORMAL ACADEMIC OPERATIONS | "}
                            {todayData.userTasks.length > 0 ? `📝 REMINDER: ${todayData.userTasks[0].title.toUpperCase()} | ` : "PROMPT: LOG YOUR ACADEMIC PROGRESS TODAY | "}
                            {Object.entries(COLLEGE_CALENDAR).slice(0, 10).map(([date, event]) => (
                                <span key={date} style={{ opacity: 0.6 }}>UPCOMING: {event.toUpperCase()} ({new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}) // </span>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="main-view">
                    <AnimatePresence mode="wait">
                        {view === 'planner' && <PlannerView data={selectedData} date={selectedDate} setView={setView} setActiveEntry={setActiveEntry} />}
                        {view === 'dashboard' && <HistoryStream entries={entries} setView={setView} setActiveEntry={setActiveEntry} />}
                        {view === 'editor' && <MemoryEditor entry={activeEntry} defaultDate={selectedDate} fetch={fetchEntries} setView={setView} save={saveEntry} />}
                    </AnimatePresence>
                </div>

                {/* FLOATING STATUS HUB */}
                <div style={{ position: 'fixed', bottom: '24px', right: '24px', background: 'rgba(0,0,0,0.85)', padding: '12px 24px', borderRadius: '50px', border: '1px solid var(--electric-blue)', backdropFilter: 'blur(20px)', display: 'flex', alignItems: 'center', gap: '16px', zIndex: 100 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 10px #10b981' }} />
                        <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#10b981' }}>SYSTEM SYNC'D</span>
                    </div>
                    <div style={{ width: '1px', height: '16px', background: 'var(--glass-border)' }} />
                    <span style={{ fontSize: '0.9rem', fontWeight: 900, color: 'white', letterSpacing: '0.1em' }}>
                        {currentTime.toLocaleTimeString([], { hour12: true })}
                    </span>
                </div>
            </main>
        </div>
    );
};

const NavBtn = ({ active, icon, label, onClick, highlight }) => (
    <button onClick={onClick} style={{
        padding: '12px 16px', borderRadius: '12px', border: highlight ? 'none' : '1px solid var(--glass-border)', cursor: 'pointer', transition: '0.3s',
        display: 'flex', alignItems: 'center', gap: '12px',
        background: highlight ? 'linear-gradient(135deg, var(--electric-blue), var(--neon-purple))' : active ? 'rgba(255,255,255,0.06)' : 'transparent',
        color: highlight || active ? 'white' : 'var(--text-muted)'
    }}>
        {icon}
        <span style={{ fontWeight: 800, fontSize: '0.85rem' }}>{label}</span>
    </button>
);

const PlannerView = ({ data, date, setView, setActiveEntry }) => (
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <Sun size={18} color="var(--electric-blue)" />
            <span style={{ color: 'var(--electric-blue)', fontWeight: 900, letterSpacing: '0.2em', fontSize: '0.8rem' }}>
                {date.toLocaleDateString(undefined, { weekday: 'long' }).toUpperCase()}
            </span>
        </div>
        <h1 className="hero-date">{date.toLocaleDateString(undefined, { day: '2-digit', month: 'short' })}</h1>

        {data.collegeEvent && (
            <motion.div initial={{ scale: 0.98 }} animate={{ scale: 1 }} className="event-highlight" style={{ border: '2px solid #fbbf24' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#fbbf24', marginBottom: '16px' }}>
                    <GraduationCap size={32} />
                    <span style={{ letterSpacing: '0.2em', fontWeight: 900, fontSize: '0.8rem' }}>UNIVERSITY SCHEDULE</span>
                </div>
                <h2 style={{ fontSize: '4.5rem', fontWeight: 900, color: '#fbbf24', lineHeight: 1 }}>{data.collegeEvent}</h2>
                <p style={{ marginTop: '20px', color: 'rgba(255,255,255,0.6)', fontSize: '1.2rem', fontWeight: 600 }}>Logged in Department Master Roadmap</p>
            </motion.div>
        )}

        <div style={{ marginTop: '50px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 900 }}>PERSONAL OVERVIEW</h3>
                <button onClick={() => { setActiveEntry(null); setView('editor'); }} className="btn-glow">CREATE MEMORY</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: '24px' }}>
                {data.userTasks.map(task => (
                    <div key={task.id} onClick={() => { setActiveEntry(task); setView('editor'); }} className="memory-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                            <span style={{ color: 'var(--electric-blue)', fontWeight: 900, fontSize: '0.7rem' }}>TYPE: {task.mood.toUpperCase()}</span>
                            <Star size={16} fill={task.is_favorite ? 'white' : 'none'} color={task.is_favorite ? 'white' : 'rgba(255,255,255,0.1)'} />
                        </div>
                        <h4 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '8px' }}>{task.title}</h4>
                        <p style={{ color: 'var(--text-muted)', lineHeight: 1.6, fontSize: '0.95rem' }}>{task.content}</p>
                    </div>
                ))}
                {data.userTasks.length === 0 && !data.collegeEvent && (
                    <div style={{ padding: '60px', textAlign: 'center', borderRadius: '24px', border: '1px dashed var(--glass-border)', background: 'var(--glass-bg)' }}>
                        <ZapOff size={32} style={{ marginBottom: '16px', opacity: 0.2 }} />
                        <p style={{ color: 'var(--text-muted)' }}>This day is currently empty space.</p>
                    </div>
                )}
            </div>
        </div>
    </motion.div>
);

const HistoryStream = ({ entries, setView, setActiveEntry }) => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 style={{ fontSize: '3.5rem', fontWeight: 900, marginBottom: '40px' }}>HISTORY STREAM</h1>
        <div className="memory-path">
            {entries.map((entry, idx) => (
                <div key={entry.id} className="memory-card" onClick={() => { setActiveEntry(entry); setView('editor'); }}>
                    <div style={{ display: 'flex', gap: '20px' }}>
                        <div style={{ textAlign: 'center', minWidth: '60px' }}>
                            <p style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--electric-blue)' }}>{new Date(entry.date).getDate()}</p>
                            <p style={{ fontSize: '0.7rem', fontWeight: 900, opacity: 0.5 }}>{new Date(entry.date).toLocaleString('default', { month: 'short' }).toUpperCase()}</p>
                        </div>
                        <div>
                            <p style={{ fontSize: '0.65rem', color: 'var(--neon-purple)', fontWeight: 900, marginBottom: '4px' }}>MOOD: {entry.mood.toUpperCase()}</p>
                            <h3 style={{ fontSize: '1.3rem', fontWeight: 800 }}>{entry.title}</h3>
                            <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>{entry.content}</p>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    </motion.div>
);

const MemoryEditor = ({ entry, defaultDate, setView, fetch, save }) => {
    const [form, setForm] = useState(entry || { title: '', content: '', mood: 'productive', date: getLocalDateString(defaultDate), is_favorite: 0 });
    return (
        <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}>
            <div style={{ display: 'flex', gap: '12px', marginBottom: '32px' }}>
                <button onClick={() => setView('planner')} className="btn-glow" style={{ background: 'var(--glass-bg)', color: 'white' }}>DISCARD</button>
                <button onClick={() => save(form)} className="btn-glow">SAVE TO STREAM</button>
            </div>
            <div className="event-highlight" style={{ padding: '60px' }}>
                <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} style={{ width: 'auto', marginBottom: '30px', fontWeight: 900, fontSize: '1.2rem', background: '#000', border: '1px solid var(--electric-blue)' }} />
                <input type="text" placeholder="TITLE OF THIS MOMENT..." style={{ background: 'none', border: 'none', fontSize: '4rem', fontWeight: 900, outline: 'none', marginBottom: '30px' }} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
                <textarea placeholder="RECORD YOUR GROWTH..." style={{ background: 'none', border: 'none', minHeight: '350px', fontSize: '1.4rem', outline: 'none', resize: 'none' }} value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} />
            </div>
        </motion.div>
    );
};

const AuthPage = ({ setUser, setToken }) => {
    const [form, setForm] = useState({ username: '', password: '', isLogin: true });
    const submit = async (e) => {
        e.preventDefault();
        const res = await fetch(`${API_BASE}${form.isLogin ? '/login' : '/signup'}`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: form.username, password: form.password })
        });
        const data = await res.json();
        if (data.token) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            setToken(data.token);
            setUser(data.user);
        } else alert(data.error);
    };
    return (
        <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-dark)' }}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="aurora-panel" style={{ padding: '60px', width: '450px', borderRadius: '40px' }}>
                <h1 style={{ fontSize: '3rem', fontWeight: 900, marginBottom: '8px' }}>START</h1>
                <p style={{ color: 'var(--text-muted)', marginBottom: '40px' }}>Initializing User Space v3.0</p>
                <form onSubmit={submit}>
                    <input type="text" placeholder="Username" style={{ marginBottom: '15px' }} value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} />
                    <input type="password" placeholder="Passkey" style={{ marginBottom: '30px' }} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
                    <button className="btn-glow" style={{ width: '100%', fontSize: '1.2rem' }}>ENTER</button>
                </form>
                <p onClick={() => setForm({ ...form, isLogin: !form.isLogin })} style={{ marginTop: '24px', textAlign: 'center', cursor: 'pointer', color: 'var(--electric-blue)', fontWeight: 800 }}>
                    {form.isLogin ? "NEW_ID? REGISTER" : "BACK TO LOGIN"}
                </p>
            </motion.div>
        </div>
    );
};

export default App;
