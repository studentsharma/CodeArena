import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { 
  Trophy, 
  Code, 
  Settings, 
  User, 
  Plus, 
  Play, 
  CheckCircle, 
  XCircle, 
  Clock, 
  LogOut, 
  ChevronRight, 
  Send,
  AlertCircle
} from 'lucide-react';

// --- API Configuration ---
const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
});

// Request interceptor to add the JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('contest_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [view, setView] = useState('login'); // login, register, dashboard, contest, admin-results
  const [activeContest, setActiveContest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // App Data State
  const [contests, setContests] = useState([]);
  const [submissions, setSubmissions] = useState([]);

  // Check for existing session on load
  useEffect(() => {
    const savedUser = localStorage.getItem('contest_user');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
      setView('dashboard');
    }
    setLoading(false);
  }, []);

  // Fetch dashboard data
  useEffect(() => {
    if (currentUser && view === 'dashboard') {
      fetchContests();
    }
  }, [currentUser, view]);

  const fetchContests = async () => {
    try {
      const res = await api.get('/contests');
      setContests(res.data);
    } catch (err) {
      setError('Failed to fetch contests');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('contest_token');
    localStorage.removeItem('contest_user');
    setCurrentUser(null);
    setView('login');
    setActiveContest(null);
  };

  // --- Views ---

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  if (view === 'login' || view === 'register') {
    return (
      <AuthPage 
        view={view} 
        setView={setView} 
        onAuthSuccess={(user, token) => {
          localStorage.setItem('contest_token', token);
          localStorage.setItem('contest_user', JSON.stringify(user));
          setCurrentUser(user);
          setView('dashboard');
        }} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2 font-bold text-indigo-600 text-xl cursor-pointer" onClick={() => setView('dashboard')}>
              <Trophy size={24} />
              <span>CodeBattle</span>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden sm:block text-right mr-2">
                <div className="text-sm font-semibold text-slate-700">{currentUser?.name}</div>
                <div className="text-xs text-slate-500 capitalize">{currentUser?.role}</div>
              </div>
              <button onClick={handleLogout} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                <LogOut size={20} />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {error && (
          <div className="mb-4 p-4 bg-red-50 text-red-600 rounded-lg flex items-center gap-2 border border-red-100">
            <AlertCircle size={18} /> {error}
          </div>
        )}

        {view === 'dashboard' && (
          <Dashboard 
            role={currentUser.role} 
            contests={contests} 
            refreshContests={fetchContests}
            onJoin={(c) => { setActiveContest(c); setView('contest'); }}
            onViewResults={(c) => { setActiveContest(c); setView('admin-results'); }}
          />
        )}

        {view === 'contest' && activeContest && (
          <ContestArena 
            contest={activeContest} 
            onBack={() => setView('dashboard')}
          />
        )}

        {view === 'admin-results' && activeContest && (
          <AdminResultsView 
            contest={activeContest}
            onBack={() => setView('dashboard')}
          />
        )}
      </main>
    </div>
  );
}

// --- Sub-Components ---

function AuthPage({ view, setView, onAuthSuccess }) {
  const [formData, setFormData] = useState({ email: '', password: '', name: '', role: 'participant' });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (view === 'login') {
        const res = await api.post('/auth/login', { email: formData.email, password: formData.password });
        onAuthSuccess(res.data.user, res.data.token);
      } else {
        await api.post('/auth/register', formData);
        setView('login');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-slate-100">
        <h1 className="text-2xl font-bold text-center text-slate-800 mb-6">
          {view === 'login' ? 'Welcome Back' : 'Create Account'}
        </h1>
        {error && <div className="mb-4 p-3 bg-red-50 text-red-600 rounded text-sm">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          {view === 'register' && (
            <>
              <input 
                className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-500" 
                placeholder="Full Name" 
                onChange={e => setFormData({...formData, name: e.target.value})}
                required
              />
              <select 
                className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
                onChange={e => setFormData({...formData, role: e.target.value})}
              >
                <option value="participant">Participant</option>
                <option value="admin">Admin</option>
              </select>
            </>
          )}
          <input 
            className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-500" 
            type="email" 
            placeholder="Email Address" 
            onChange={e => setFormData({...formData, email: e.target.value})}
            required
          />
          <input 
            className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-500" 
            type="password" 
            placeholder="Password" 
            onChange={e => setFormData({...formData, password: e.target.value})}
            required
          />
          <button className="w-full bg-indigo-600 text-white p-3 rounded-lg font-bold hover:bg-indigo-700 transition-all">
            {view === 'login' ? 'Login' : 'Register'}
          </button>
        </form>
        <button 
          onClick={() => setView(view === 'login' ? 'register' : 'login')}
          className="w-full mt-4 text-sm text-indigo-600 hover:underline"
        >
          {view === 'login' ? "Don't have an account? Register" : "Already have an account? Login"}
        </button>
      </div>
    </div>
  );
}

function Dashboard({ role, contests, onJoin, onViewResults, refreshContests }) {
  const [showContestModal, setShowContestModal] = useState(false);
  const [showProblemModal, setShowProblemModal] = useState(false);
  const [contestForm, setContestForm] = useState({ title: '', duration: 90 });
  const [problemForm, setProblemForm] = useState({ 
    contestId: '', title: '', description: '', inputFormat: '', outputFormat: '', 
    testCases: [{ input: '', expected: '' }] 
  });

  const handleCreateContest = async () => {
    await api.post('/contests', contestForm);
    setShowContestModal(false);
    refreshContests();
  };

  const handleCreateProblem = async () => {
    await api.post('/problems', problemForm);
    setShowProblemModal(false);
    setProblemForm({ contestId: '', title: '', description: '', inputFormat: '', outputFormat: '', testCases: [{ input: '', expected: '' }] });
  };

  const startContest = async (id) => {
    await api.post(`/contests/${id}/start`);
    refreshContests();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Contests</h2>
        {role === 'admin' && (
          <div className="flex gap-2">
             <button onClick={() => setShowProblemModal(true)} className="flex items-center gap-2 border border-indigo-600 text-indigo-600 px-4 py-2 rounded-lg hover:bg-indigo-50 transition-colors">
              <Plus size={18} /> <span>Add Problem</span>
            </button>
            <button onClick={() => setShowContestModal(true)} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors">
              <Plus size={18} /> <span>Create Contest</span>
            </button>
          </div>
        )}
      </div>

      <div className="grid gap-4">
        {contests.map(c => (
          <div key={c._id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-lg ${c.isStarted ? 'bg-green-50 text-green-600' : 'bg-slate-50 text-slate-400'}`}>
                {c.isStarted ? <Play size={24} /> : <Clock size={24} />}
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-lg">{c.title}</h3>
                <div className="text-sm text-slate-500">Duration: {c.duration} Mins • {c.isStarted ? 'Started' : 'Not Started'}</div>
              </div>
            </div>
            <div className="flex gap-2">
              {role === 'admin' ? (
                <>
                  {!c.isStarted && <button onClick={() => startContest(c._id)} className="px-4 py-2 bg-green-600 text-white rounded-lg">Start</button>}
                  <button onClick={() => onViewResults(c)} className="px-4 py-2 border rounded-lg hover:bg-slate-50">Results</button>
                </>
              ) : (
                <button disabled={!c.isStarted} onClick={() => onJoin(c)} className={`px-6 py-2 rounded-lg font-bold ${c.isStarted ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
                  {c.isStarted ? 'Enter Arena' : 'Wait'}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Admin Modals */}
      {showContestModal && (
        <Modal title="Create Contest" onClose={() => setShowContestModal(false)} onConfirm={handleCreateContest}>
          <input className="w-full p-2 border rounded mb-2" placeholder="Title" onChange={e => setContestForm({...contestForm, title: e.target.value})} />
        </Modal>
      )}

      {showProblemModal && (
        <Modal title="Add Problem" onClose={() => setShowProblemModal(false)} onConfirm={handleCreateProblem}>
          <select className="w-full p-2 border rounded mb-2" onChange={e => setProblemForm({...problemForm, contestId: e.target.value})}>
            <option value="">Select Contest</option>
            {contests.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
          </select>
          <input className="w-full p-2 border rounded mb-2" placeholder="Problem Title" onChange={e => setProblemForm({...problemForm, title: e.target.value})} />
          <textarea className="w-full p-2 border rounded mb-2" placeholder="Description" onChange={e => setProblemForm({...problemForm, description: e.target.value})} />
          <input className="w-full p-2 border rounded mb-2" placeholder="Input Format" onChange={e => setProblemForm({...problemForm, inputFormat: e.target.value})} />
          <input className="w-full p-2 border rounded mb-2" placeholder="Output Format" onChange={e => setProblemForm({...problemForm, outputFormat: e.target.value})} />
          <div className="text-xs font-bold text-slate-500 mb-1">Test Case 1</div>
          <input className="w-full p-2 border rounded mb-1 text-sm font-mono" placeholder="Input" onChange={e => {
            let tc = [...problemForm.testCases];
            tc[0].input = e.target.value;
            setProblemForm({...problemForm, testCases: tc});
          }} />
          <input className="w-full p-2 border rounded mb-1 text-sm font-mono" placeholder="Expected Output" onChange={e => {
            let tc = [...problemForm.testCases];
            tc[0].expected = e.target.value;
            setProblemForm({...problemForm, testCases: tc});
          }} />
        </Modal>
      )}
    </div>
  );
}

function ContestArena({ contest, onBack }) {
  const [problems, setProblems] = useState([]);
  const [activeProblemId, setActiveProblemId] = useState(null);
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('cpp');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userSubmissions, setUserSubmissions] = useState([]);
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    fetchProblems();
    fetchMySubmissions();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, []);

  const fetchProblems = async () => {
    const res = await api.get(`/contests/${contest._id}/problems`);
    setProblems(res.data);
    if (res.data.length > 0) setActiveProblemId(res.data[0]._id);
  };

  const fetchMySubmissions = async () => {
    const res = await api.get(`/submissions/${contest._id}`);
    setUserSubmissions(res.data);
  };

  const updateTimer = () => {
    const end = new Date(contest.startTime).getTime() + (contest.duration * 60000);
    const diff = end - Date.now();
    if (diff <= 0) { setTimeLeft('Ended'); return; }
    const m = Math.floor(diff / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    setTimeLeft(`${m}m ${s}s`);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await api.post('/submit', { problemId: activeProblemId, code, language });
      fetchMySubmissions();
      setCode('');
    } catch (err) {
      alert(err.response?.data?.message || 'Submission failed');
    }
    setIsSubmitting(false);
  };

  const activeProblem = problems.find(p => p._id === activeProblemId);

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-160px)]">
      <div className="w-full lg:w-72 flex flex-col gap-4">
        <div className="bg-slate-900 text-white p-4 rounded-xl text-center">
          <div className="text-xs text-indigo-400 font-bold">REMAINING</div>
          <div className="text-2xl font-mono">{timeLeft}</div>
        </div>
        <div className="bg-white p-4 rounded-xl border flex-1">
          <h3 className="font-bold mb-4">Problems</h3>
          {problems.map((p, idx) => (
            <button 
              key={p._id} 
              onClick={() => setActiveProblemId(p._id)}
              className={`w-full text-left p-3 rounded mb-2 flex justify-between items-center ${activeProblemId === p._id ? 'bg-indigo-600 text-white' : 'hover:bg-slate-50'}`}
            >
              <span>{idx + 1}. {p.title}</span>
              {userSubmissions.some(s => s.problemId === p._id && s.verdict === 'Accepted') && <CheckCircle size={16} />}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-xl border overflow-y-auto">
          {activeProblem ? (
            <>
              <h2 className="text-xl font-bold mb-4">{activeProblem.title}</h2>
              <p className="text-slate-600 mb-4 whitespace-pre-wrap">{activeProblem.description}</p>
              <div className="bg-slate-50 p-4 rounded border mb-4">
                <div className="text-xs font-bold text-slate-400 mb-2">INPUT FORMAT</div>
                <div className="text-sm">{activeProblem.inputFormat}</div>
              </div>
              <div className="bg-slate-50 p-4 rounded border">
                <div className="text-xs font-bold text-slate-400 mb-2">OUTPUT FORMAT</div>
                <div className="text-sm">{activeProblem.outputFormat}</div>
              </div>
            </>
          ) : <div className="text-slate-400">Loading problem...</div>}
        </div>

        <div className="bg-slate-900 rounded-xl overflow-hidden flex flex-col">
          <div className="p-2 bg-slate-800 border-b border-slate-700">
            <select className="bg-slate-700 text-white px-2 py-1 rounded text-sm" onChange={e => setLanguage(e.target.value)}>
              <option value="cpp">C++</option>
              <option value="python">Python</option>
              <option value="java">Java</option>
            </select>
          </div>
          <textarea 
            className="flex-1 bg-transparent text-indigo-300 p-4 font-mono text-sm outline-none resize-none" 
            placeholder="Write your code here..."
            value={code}
            onChange={e => setCode(e.target.value)}
          />
          <div className="p-4 bg-slate-800 flex justify-between items-center">
            <div className="text-slate-400 text-xs">
              {isSubmitting ? 'Evaluating...' : 'Status: Ready'}
            </div>
            <button 
              onClick={handleSubmit} 
              disabled={isSubmitting || timeLeft === 'Ended'}
              className="bg-indigo-600 text-white px-6 py-2 rounded font-bold hover:bg-indigo-500 disabled:bg-slate-600"
            >
              Submit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminResultsView({ contest, onBack }) {
  const [subs, setSubs] = useState([]);

  useEffect(() => {
    api.get(`/submissions/${contest._id}`).then(res => setSubs(res.data));
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="p-2 border rounded">Back</button>
        <h2 className="text-xl font-bold">All Submissions</h2>
      </div>
      <div className="bg-white border rounded-xl overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-xs font-bold text-slate-500">
            <tr>
              <th className="p-4">User</th>
              <th className="p-4">Lang</th>
              <th className="p-4">Verdict</th>
              <th className="p-4">Time</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {subs.map(s => (
              <tr key={s._id}>
                <td className="p-4 font-medium">{s.userName}</td>
                <td className="p-4 text-xs font-mono">{s.language}</td>
                <td className={`p-4 font-bold text-sm ${s.verdict === 'Accepted' ? 'text-green-600' : 'text-red-600'}`}>{s.verdict}</td>
                <td className="p-4 text-xs text-slate-400">{new Date(s.timestamp).toLocaleTimeString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Modal({ title, onClose, onConfirm, children }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
      <div className="bg-white rounded-xl w-full max-w-md p-6">
        <h3 className="text-xl font-bold mb-4">{title}</h3>
        {children}
        <div className="mt-6 flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2">Cancel</button>
          <button onClick={onConfirm} className="bg-indigo-600 text-white px-6 py-2 rounded font-bold">Save</button>
        </div>
      </div>
    </div>
  );
}