import React, { useState, useEffect } from 'react';
import { Database, Users, BookOpen, Plus, ShieldCheck, Activity, Trash2, Edit, X, RefreshCw, CheckCircle2 } from 'lucide-react';
import apiService from '../services/api';

export const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('metrics'); // metrics | users | quizzes | substances
  const [showAddQuizModal, setShowAddQuizModal] = useState(false);
  const [showAddSubstanceModal, setShowAddSubstanceModal] = useState(false);

  // Live state
  const [metrics, setMetrics] = useState(null);
  const [metricsLoading, setMetricsLoading] = useState(true);
  const [adminError, setAdminError] = useState('');
  const [users, setUsers] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [substances, setSubstances] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState(null);

  // Form states
  const [quizForm, setQuizForm] = useState({
    question_text: '',
    topic: 'Medicine Safety',
    difficulty: 'MEDIUM',
    options: ['', '', '', ''],
    correct_index: 0,
    explanation: '',
    xp_reward: 100,
    sport_id: 'sp-1'
  });

  const [substanceForm, setSubstanceForm] = useState({
    name: '',
    category: 'Stimulants',
    description: '',
    wada_code: 'S6',
    is_prohibited_in_competition: true,
    is_prohibited_out_of_competition: false,
    brand_names: '',
    medical_uses: '',
    health_risks: ''
  });

  const loadMetrics = () => {
    setMetricsLoading(true);
    setAdminError('');
    apiService.admin.getMetrics()
      .then(res => {
        if (res && res.success && res.metrics) {
          setMetrics(res.metrics);
        } else {
          setAdminError(res?.message || 'Failed to retrieve administrative metrics.');
        }
      })
      .catch(err => {
        console.warn('Admin metrics error:', err.message);
        setAdminError(err.message || 'Access denied or server error while loading admin metrics.');
      })
      .finally(() => {
        setMetricsLoading(false);
      });
  };

  useEffect(() => {
    loadMetrics();
  }, []);

  useEffect(() => {
    let isMounted = true;
    if (activeTab === 'users') {
      setLoading(true);
      apiService.admin.getUsers()
        .then(res => {
          if (isMounted && res && res.success && res.users) {
            setUsers(res.users);
          }
        })
        .catch(err => console.warn('Admin users error:', err.message))
        .finally(() => { if (isMounted) setLoading(false); });
    } else if (activeTab === 'quizzes') {
      setLoading(true);
      apiService.quizzes.getQuestions()
        .then(res => {
          if (isMounted && res && res.success && res.questions) {
            setQuizzes(res.questions);
          }
        })
        .catch(err => console.warn('Admin quizzes error:', err.message))
        .finally(() => { if (isMounted) setLoading(false); });
    } else if (activeTab === 'substances') {
      setLoading(true);
      apiService.substances.getAll()
        .then(res => {
          if (isMounted && res && res.success && res.substances) {
            setSubstances(res.substances);
          }
        })
        .catch(err => console.warn('Admin substances error:', err.message))
        .finally(() => { if (isMounted) setLoading(false); });
    }

    return () => { isMounted = false; };
  }, [activeTab]);

  const notify = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  const handleAddQuizSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await apiService.admin.addQuiz({
        ...quizForm,
        options: quizForm.options.filter(o => o.trim().length > 0)
      });
      if (res && res.success) {
        notify('Quiz question added successfully!');
        setShowAddQuizModal(false);
        setQuizForm({
          question_text: '',
          topic: 'Medicine Safety',
          difficulty: 'MEDIUM',
          options: ['', '', '', ''],
          correct_index: 0,
          explanation: '',
          xp_reward: 100,
          sport_id: 'sp-1'
        });
        apiService.quizzes.getQuestions().then(r => r.success && setQuizzes(r.questions));
      }
    } catch (err) {
      alert('Error adding quiz: ' + err.message);
    }
  };

  const handleAddSubstanceSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await apiService.admin.addSubstance(substanceForm);
      if (res && res.success) {
        notify('Prohibited substance added to registry!');
        setShowAddSubstanceModal(false);
        setSubstanceForm({
          name: '',
          category: 'Stimulants',
          description: '',
          wada_code: 'S6',
          is_prohibited_in_competition: true,
          is_prohibited_out_of_competition: false,
          brand_names: '',
          medical_uses: '',
          health_risks: ''
        });
        apiService.substances.getAll().then(r => r.success && setSubstances(r.substances));
      }
    } catch (err) {
      alert('Error adding substance: ' + err.message);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-24 md:pb-8">
      
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-20 right-6 z-50 bg-emerald-500 text-slate-950 px-4 py-3 rounded-2xl shadow-xl font-bold text-xs flex items-center space-x-2 animate-bounce">
          <CheckCircle2 className="w-4 h-4" />
          <span>{notification}</span>
        </div>
      )}

      {/* Admin Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-blue-950/60 border border-blue-800/40 p-6 sm:p-8 rounded-3xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-blue-400">NADA / WADA System Administrator Console</span>
          <h1 className="text-3xl font-black text-white font-outfit mt-1">PlayClean Control Hub</h1>
          <p className="text-xs text-slate-400 mt-1">Manage platform users, sports, quiz question repository, and prohibited substance database</p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setShowAddQuizModal(true)}
            className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-4 py-2.5 rounded-2xl text-xs flex items-center space-x-1.5 shadow-lg shadow-emerald-500/20 cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Add Quiz Question</span>
          </button>
          <button
            onClick={() => setShowAddSubstanceModal(true)}
            className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-4 py-2.5 rounded-2xl text-xs flex items-center space-x-1.5 shadow-lg cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Add Substance</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { id: 'metrics', label: 'System Analytics' },
          { id: 'users', label: 'User Directory' },
          { id: 'quizzes', label: 'Quiz Repository' },
          { id: 'substances', label: 'Substance DB' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`py-3 rounded-2xl text-xs font-extrabold uppercase tracking-wider transition-all border cursor-pointer ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white border-blue-500 shadow'
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Contents: Metrics */}
      {activeTab === 'metrics' && (
        <div className="space-y-6">
          {adminError && (
            <div className="p-4 bg-rose-950/80 border border-rose-800 rounded-2xl flex items-center justify-between text-xs text-rose-300">
              <span>{adminError}</span>
              <button
                onClick={loadMetrics}
                className="px-3 py-1 bg-rose-900 hover:bg-rose-800 text-white rounded-xl font-bold cursor-pointer transition-colors"
              >
                Retry
              </button>
            </div>
          )}

          {metricsLoading && (
            <div className="py-12 text-center space-y-2">
              <RefreshCw className="w-6 h-6 text-emerald-400 animate-spin mx-auto" />
              <p className="text-xs text-slate-400">Loading live administrative metrics from MySQL...</p>
            </div>
          )}

          {!metricsLoading && metrics && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl">
                <span className="text-xs font-semibold text-slate-400 block mb-1">Total Platform Users</span>
                <div className="text-3xl font-black text-white font-outfit">{metrics.total_users ?? 0}</div>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl">
                <span className="text-xs font-semibold text-slate-400 block mb-1">Registered Athletes</span>
                <div className="text-3xl font-black text-emerald-400 font-outfit">{metrics.total_athletes ?? 0}</div>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl">
                <span className="text-xs font-semibold text-slate-400 block mb-1">Quizzes Completed</span>
                <div className="text-3xl font-black text-blue-400 font-outfit">{metrics.total_quizzes_completed ?? 0}</div>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl">
                <span className="text-xs font-semibold text-slate-400 block mb-1">OCR Scans Performed</span>
                <div className="text-3xl font-black text-amber-400 font-outfit">{metrics.total_scans_performed ?? 0}</div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab Contents: Users */}
      {activeTab === 'users' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold text-white font-outfit">User Management Directory</h3>
            {loading && <RefreshCw className="w-4 h-4 text-slate-400 animate-spin" />}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 uppercase text-[10px] font-extrabold tracking-wider text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-3">User Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Language</th>
                  <th className="p-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {!loading && users.length === 0 && (
                  <tr>
                    <td colSpan="5" className="p-6 text-center text-slate-400">No users found in database.</td>
                  </tr>
                )}
                {users.map((u, i) => (
                  <tr key={u.id || i} className="hover:bg-slate-850/60">
                    <td className="p-3 font-bold text-white">{u.full_name || u.name}</td>
                    <td className="p-3 text-slate-400">{u.email}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                        u.role === 'admin' ? 'bg-purple-950 text-purple-400 border-purple-800' :
                        u.role === 'coach' ? 'bg-blue-950 text-blue-400 border-blue-800' :
                        'bg-emerald-950 text-emerald-400 border-emerald-800'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3 uppercase">{u.preferred_language || u.language || 'en'}</td>
                    <td className="p-3 text-right text-emerald-400 font-semibold">Active</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab Contents: Quizzes */}
      {activeTab === 'quizzes' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold text-white font-outfit">Quiz Question Repository</h3>
            {loading && <RefreshCw className="w-4 h-4 text-slate-400 animate-spin" />}
          </div>
          <div className="space-y-3">
            {quizzes.map((q, idx) => (
              <div key={q.id || idx} className="bg-slate-950 border border-slate-800 p-4 rounded-2xl space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">{q.topic} • {q.difficulty}</span>
                  <span className="text-xs font-bold text-amber-400">+{q.xp_reward || 100} XP</span>
                </div>
                <p className="text-sm font-semibold text-white">{q.question_text}</p>
                <p className="text-xs text-slate-400">Explanation: {q.explanation}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab Contents: Substances */}
      {activeTab === 'substances' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold text-white font-outfit">Prohibited Substance Database</h3>
            {loading && <RefreshCw className="w-4 h-4 text-slate-400 animate-spin" />}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {substances.map((s, idx) => (
              <div key={s.id || idx} className="bg-slate-950 border border-slate-800 p-4 rounded-2xl space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-white">{s.name}</span>
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 bg-rose-950 text-rose-400 rounded border border-rose-800">
                    {s.wada_code}
                  </span>
                </div>
                <p className="text-xs text-slate-400">{s.category}</p>
                <p className="text-xs text-slate-300 line-clamp-2">{s.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Quiz Modal */}
      {showAddQuizModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-white">Add New Quiz Question</h3>
              <button onClick={() => setShowAddQuizModal(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddQuizSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Question Text</label>
                <textarea
                  required
                  rows={2}
                  value={quizForm.question_text}
                  onChange={e => setQuizForm({ ...quizForm, question_text: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  placeholder="Enter the question..."
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 mb-1">Topic</label>
                  <input
                    type="text"
                    value={quizForm.topic}
                    onChange={e => setQuizForm({ ...quizForm, topic: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Difficulty</label>
                  <select
                    value={quizForm.difficulty}
                    onChange={e => setQuizForm({ ...quizForm, difficulty: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-white"
                  >
                    <option value="EASY">EASY</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HARD">HARD</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Options (4 choices)</label>
                {quizForm.options.map((opt, i) => (
                  <div key={i} className="flex items-center space-x-2 mb-1.5">
                    <input
                      type="radio"
                      name="correct_choice"
                      checked={quizForm.correct_index === i}
                      onChange={() => setQuizForm({ ...quizForm, correct_index: i })}
                      className="accent-emerald-500"
                    />
                    <input
                      type="text"
                      required
                      placeholder={`Option ${i + 1}`}
                      value={opt}
                      onChange={e => {
                        const newOpts = [...quizForm.options];
                        newOpts[i] = e.target.value;
                        setQuizForm({ ...quizForm, options: newOpts });
                      }}
                      className="flex-1 bg-slate-950 border border-slate-800 rounded-xl p-2 text-white"
                    />
                  </div>
                ))}
                <span className="text-[10px] text-slate-500">Radio button selects the correct answer.</span>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Explanation</label>
                <textarea
                  rows={2}
                  value={quizForm.explanation}
                  onChange={e => setQuizForm({ ...quizForm, explanation: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-white"
                  placeholder="Explain why this answer is correct..."
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddQuizModal(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl font-bold hover:bg-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-500 text-slate-950 rounded-xl font-extrabold hover:bg-emerald-400 cursor-pointer"
                >
                  Save Question
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Substance Modal */}
      {showAddSubstanceModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-white">Add Prohibited Substance</h3>
              <button onClick={() => setShowAddSubstanceModal(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddSubstanceSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 mb-1">Substance Name</label>
                  <input
                    type="text"
                    required
                    value={substanceForm.name}
                    onChange={e => setSubstanceForm({ ...substanceForm, name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-white"
                    placeholder="e.g. Pseudoephedrine"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">WADA Code</label>
                  <input
                    type="text"
                    required
                    value={substanceForm.wada_code}
                    onChange={e => setSubstanceForm({ ...substanceForm, wada_code: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-white"
                    placeholder="e.g. S6"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Category</label>
                <input
                  type="text"
                  required
                  value={substanceForm.category}
                  onChange={e => setSubstanceForm({ ...substanceForm, category: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-white"
                  placeholder="e.g. Stimulants"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Description & Threshold</label>
                <textarea
                  rows={2}
                  value={substanceForm.description}
                  onChange={e => setSubstanceForm({ ...substanceForm, description: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-white"
                  placeholder="Details of rule prohibition..."
                />
              </div>
              <div className="flex gap-4">
                <label className="flex items-center space-x-1 text-slate-300">
                  <input
                    type="checkbox"
                    checked={substanceForm.is_prohibited_in_competition}
                    onChange={e => setSubstanceForm({ ...substanceForm, is_prohibited_in_competition: e.target.checked })}
                    className="accent-emerald-500"
                  />
                  <span>Prohibited In-Comp</span>
                </label>
                <label className="flex items-center space-x-1 text-slate-300">
                  <input
                    type="checkbox"
                    checked={substanceForm.is_prohibited_out_of_competition}
                    onChange={e => setSubstanceForm({ ...substanceForm, is_prohibited_out_of_competition: e.target.checked })}
                    className="accent-emerald-500"
                  />
                  <span>Prohibited Out-of-Comp</span>
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddSubstanceModal(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl font-bold hover:bg-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-500 cursor-pointer"
                >
                  Save Substance
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminDashboard;

