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
        <div className="fixed top-20 right-6 z-50 bg-[#D66F1F] text-white px-5 py-3 rounded-2xl shadow-xl font-black text-xs flex items-center space-x-2 animate-bounce">
          <CheckCircle2 className="w-4 h-4" />
          <span>{notification}</span>
        </div>
      )}

      {/* Admin Header */}
      <div className="bg-gradient-to-r from-[#FFF8EE] to-[#F4E7D2] border-2 border-[#EADBC8] p-6 sm:p-8 rounded-3xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-black uppercase tracking-widest text-[#D66F1F]">
            NADA / WADA System Administrator Console
          </span>
          <h1 className="text-3xl font-black text-[#29170F] font-outfit mt-1">PlayClean Control Hub</h1>
          <p className="text-xs font-semibold text-[#6B4636] mt-1">
            Manage platform users, sports, quiz question repository, and prohibited substance database
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setShowAddQuizModal(true)}
            className="bg-[#D66F1F] hover:bg-[#B85814] text-white font-black px-4 py-2.5 rounded-2xl text-xs flex items-center space-x-1.5 shadow-sm cursor-pointer transition-all hover:scale-[1.02]"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Add Quiz Question</span>
          </button>
          <button
            onClick={() => setShowAddSubstanceModal(true)}
            className="bg-white hover:bg-[#FAF7F2] text-[#29170F] border-2 border-[#EADBC8] font-black px-4 py-2.5 rounded-2xl text-xs flex items-center space-x-1.5 shadow-sm cursor-pointer transition-all hover:scale-[1.02]"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Add Substance</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { id: 'metrics', label: 'System Analytics' },
          { id: 'users', label: 'User Directory' },
          { id: 'quizzes', label: 'Quiz Repository' },
          { id: 'substances', label: 'Substance DB' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`py-3 rounded-2xl text-xs font-black uppercase tracking-wider transition-all border-2 cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#D66F1F] text-white border-[#B85814] shadow-sm'
                : 'bg-white text-[#6B4636] border-[#EADBC8] hover:bg-[#FAF7F2]'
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
            <div className="p-4 bg-rose-50 border-2 border-rose-200 rounded-2xl flex items-center justify-between text-xs text-rose-800 font-bold">
              <span>{adminError}</span>
              <button
                onClick={loadMetrics}
                className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold cursor-pointer transition-colors"
              >
                Retry
              </button>
            </div>
          )}

          {metricsLoading && (
            <div className="py-12 text-center space-y-2">
              <RefreshCw className="w-6 h-6 text-[#D66F1F] animate-spin mx-auto" />
              <p className="text-xs font-semibold text-[#6B4636]">Loading live administrative metrics...</p>
            </div>
          )}

          {!metricsLoading && metrics && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white border-2 border-[#EADBC8] p-5 rounded-3xl shadow-sm">
                <span className="text-xs font-bold text-[#8D6B5A] block mb-1">Total Platform Users</span>
                <div className="text-3xl font-black text-[#29170F] font-outfit">{metrics.total_users ?? 0}</div>
              </div>
              <div className="bg-white border-2 border-[#EADBC8] p-5 rounded-3xl shadow-sm">
                <span className="text-xs font-bold text-[#8D6B5A] block mb-1">Registered Athletes</span>
                <div className="text-3xl font-black text-[#D66F1F] font-outfit">{metrics.total_athletes ?? 0}</div>
              </div>
              <div className="bg-white border-2 border-[#EADBC8] p-5 rounded-3xl shadow-sm">
                <span className="text-xs font-bold text-[#8D6B5A] block mb-1">Quizzes Completed</span>
                <div className="text-3xl font-black text-emerald-700 font-outfit">{metrics.total_quizzes_completed ?? 0}</div>
              </div>
              <div className="bg-white border-2 border-[#EADBC8] p-5 rounded-3xl shadow-sm">
                <span className="text-xs font-bold text-[#8D6B5A] block mb-1">OCR Scans Performed</span>
                <div className="text-3xl font-black text-[#B85814] font-outfit">{metrics.total_scans_performed ?? 0}</div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab Contents: Users */}
      {activeTab === 'users' && (
        <div className="bg-white border-2 border-[#EADBC8] rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-black text-[#29170F] font-outfit">User Management Directory</h3>
            {loading && <RefreshCw className="w-4 h-4 text-[#D66F1F] animate-spin" />}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#29170F]">
              <thead className="bg-[#FAF7F2] uppercase text-[10px] font-black tracking-wider text-[#6B4636] border-b-2 border-[#EADBC8]">
                <tr>
                  <th className="p-3.5">User Name</th>
                  <th className="p-3.5">Email</th>
                  <th className="p-3.5">Role</th>
                  <th className="p-3.5">Language</th>
                  <th className="p-3.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EADBC8] border-b border-[#EADBC8]">
                {!loading && users.length === 0 && (
                  <tr>
                    <td colSpan="5" className="p-6 text-center text-[#8D6B5A]">No users found in database.</td>
                  </tr>
                )}
                {users.map((u, i) => (
                  <tr key={u.id || i} className="hover:bg-[#FAF7F2] transition-colors">
                    <td className="p-3.5 font-bold text-[#29170F]">{u.full_name || u.name}</td>
                    <td className="p-3.5 text-[#6B4636]">{u.email}</td>
                    <td className="p-3.5">
                      <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase border ${
                        u.role === 'admin' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                        u.role === 'coach' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                        'bg-emerald-50 text-emerald-700 border-emerald-200'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3.5 uppercase font-bold text-[#8D6B5A]">{u.preferred_language || u.language || 'en'}</td>
                    <td className="p-3.5 text-right text-emerald-700 font-bold">Active</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab Contents: Quizzes */}
      {activeTab === 'quizzes' && (
        <div className="bg-white border-2 border-[#EADBC8] rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-black text-[#29170F] font-outfit">Quiz Question Repository</h3>
            {loading && <RefreshCw className="w-4 h-4 text-[#D66F1F] animate-spin" />}
          </div>
          <div className="space-y-3">
            {quizzes.map((q, idx) => (
              <div key={q.id || idx} className="bg-[#FAF7F2] border-2 border-[#EADBC8] p-4 rounded-2xl space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-black text-[#D66F1F] uppercase tracking-wider">{q.topic} • {q.difficulty}</span>
                  <span className="text-xs font-black text-amber-700">+{q.xp_reward || 100} XP</span>
                </div>
                <p className="text-sm font-bold text-[#29170F]">{q.question_text}</p>
                <p className="text-xs text-[#6B4636]">Explanation: {q.explanation}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab Contents: Substances */}
      {activeTab === 'substances' && (
        <div className="bg-white border-2 border-[#EADBC8] rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-black text-[#29170F] font-outfit">Prohibited Substance Database</h3>
            {loading && <RefreshCw className="w-4 h-4 text-[#D66F1F] animate-spin" />}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {substances.map((s, idx) => (
              <div key={s.id || idx} className="bg-[#FAF7F2] border-2 border-[#EADBC8] p-4 rounded-2xl space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-black text-[#29170F]">{s.name}</span>
                  <span className="text-[10px] font-black uppercase px-2.5 py-0.5 bg-rose-50 text-rose-700 rounded-full border border-rose-200">
                    {s.wada_code}
                  </span>
                </div>
                <p className="text-xs font-bold text-[#D66F1F]">{s.category}</p>
                <p className="text-xs text-[#6B4636] line-clamp-2">{s.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Quiz Modal */}
      {showAddQuizModal && (
        <div className="fixed inset-0 z-50 bg-[#29170F]/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FAF7F2] border-2 border-[#EADBC8] rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b-2 border-[#EADBC8] pb-3">
              <h3 className="text-lg font-black text-[#29170F]">Add New Quiz Question</h3>
              <button onClick={() => setShowAddQuizModal(false)} className="w-8 h-8 rounded-full bg-white border border-[#EADBC8] text-[#6B4636] font-bold flex items-center justify-center text-sm cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddQuizSubmit} className="space-y-3.5 text-xs font-semibold text-[#29170F]">
              <div>
                <label className="block text-[#6B4636] mb-1 font-bold">Question Text</label>
                <textarea
                  required
                  rows={2}
                  value={quizForm.question_text}
                  onChange={e => setQuizForm({ ...quizForm, question_text: e.target.value })}
                  className="w-full bg-white border-2 border-[#EADBC8] rounded-xl p-3 text-[#29170F] focus:border-[#D66F1F] focus:outline-none"
                  placeholder="Enter the question..."
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[#6B4636] mb-1 font-bold">Topic</label>
                  <input
                    type="text"
                    value={quizForm.topic}
                    onChange={e => setQuizForm({ ...quizForm, topic: e.target.value })}
                    className="w-full bg-white border-2 border-[#EADBC8] rounded-xl p-2.5 text-[#29170F] focus:border-[#D66F1F] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[#6B4636] mb-1 font-bold">Difficulty</label>
                  <select
                    value={quizForm.difficulty}
                    onChange={e => setQuizForm({ ...quizForm, difficulty: e.target.value })}
                    className="w-full bg-white border-2 border-[#EADBC8] rounded-xl p-2.5 text-[#29170F] focus:border-[#D66F1F] focus:outline-none"
                  >
                    <option value="EASY">EASY</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HARD">HARD</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[#6B4636] mb-1 font-bold">Options (4 choices)</label>
                {quizForm.options.map((opt, i) => (
                  <div key={i} className="flex items-center space-x-2 mb-1.5">
                    <input
                      type="radio"
                      name="correct_choice"
                      checked={quizForm.correct_index === i}
                      onChange={() => setQuizForm({ ...quizForm, correct_index: i })}
                      className="accent-[#D66F1F]"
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
                      className="flex-1 bg-white border-2 border-[#EADBC8] rounded-xl p-2 text-[#29170F] focus:border-[#D66F1F] focus:outline-none"
                    />
                  </div>
                ))}
                <span className="text-[10px] text-[#8D6B5A]">Select the radio button next to the correct answer.</span>
              </div>
              <div>
                <label className="block text-[#6B4636] mb-1 font-bold">Explanation</label>
                <textarea
                  rows={2}
                  value={quizForm.explanation}
                  onChange={e => setQuizForm({ ...quizForm, explanation: e.target.value })}
                  className="w-full bg-white border-2 border-[#EADBC8] rounded-xl p-2.5 text-[#29170F] focus:border-[#D66F1F] focus:outline-none"
                  placeholder="Explain why this answer is correct..."
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddQuizModal(false)}
                  className="px-4 py-2.5 bg-white border border-[#EADBC8] text-[#6B4636] rounded-xl font-bold hover:bg-[#F4E7D2] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-[#D66F1F] text-white rounded-xl font-black hover:bg-[#B85814] cursor-pointer shadow-sm"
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
        <div className="fixed inset-0 z-50 bg-[#29170F]/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FAF7F2] border-2 border-[#EADBC8] rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b-2 border-[#EADBC8] pb-3">
              <h3 className="text-lg font-black text-[#29170F]">Add Prohibited Substance</h3>
              <button onClick={() => setShowAddSubstanceModal(false)} className="w-8 h-8 rounded-full bg-white border border-[#EADBC8] text-[#6B4636] font-bold flex items-center justify-center text-sm cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddSubstanceSubmit} className="space-y-3.5 text-xs font-semibold text-[#29170F]">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[#6B4636] mb-1 font-bold">Substance Name</label>
                  <input
                    type="text"
                    required
                    value={substanceForm.name}
                    onChange={e => setSubstanceForm({ ...substanceForm, name: e.target.value })}
                    className="w-full bg-white border-2 border-[#EADBC8] rounded-xl p-2.5 text-[#29170F] focus:border-[#D66F1F] focus:outline-none"
                    placeholder="e.g. Pseudoephedrine"
                  />
                </div>
                <div>
                  <label className="block text-[#6B4636] mb-1 font-bold">WADA Code</label>
                  <input
                    type="text"
                    required
                    value={substanceForm.wada_code}
                    onChange={e => setSubstanceForm({ ...substanceForm, wada_code: e.target.value })}
                    className="w-full bg-white border-2 border-[#EADBC8] rounded-xl p-2.5 text-[#29170F] focus:border-[#D66F1F] focus:outline-none"
                    placeholder="e.g. S6"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[#6B4636] mb-1 font-bold">Category</label>
                <input
                  type="text"
                  required
                  value={substanceForm.category}
                  onChange={e => setSubstanceForm({ ...substanceForm, category: e.target.value })}
                  className="w-full bg-white border-2 border-[#EADBC8] rounded-xl p-2.5 text-[#29170F] focus:border-[#D66F1F] focus:outline-none"
                  placeholder="e.g. Stimulants"
                />
              </div>
              <div>
                <label className="block text-[#6B4636] mb-1 font-bold">Description & Threshold</label>
                <textarea
                  rows={2}
                  value={substanceForm.description}
                  onChange={e => setSubstanceForm({ ...substanceForm, description: e.target.value })}
                  className="w-full bg-white border-2 border-[#EADBC8] rounded-xl p-2.5 text-[#29170F] focus:border-[#D66F1F] focus:outline-none"
                  placeholder="Details of rule prohibition..."
                />
              </div>
              <div className="flex gap-4">
                <label className="flex items-center space-x-1.5 text-[#6B4636] font-bold">
                  <input
                    type="checkbox"
                    checked={substanceForm.is_prohibited_in_competition}
                    onChange={e => setSubstanceForm({ ...substanceForm, is_prohibited_in_competition: e.target.checked })}
                    className="accent-[#D66F1F]"
                  />
                  <span>Prohibited In-Comp</span>
                </label>
                <label className="flex items-center space-x-1.5 text-[#6B4636] font-bold">
                  <input
                    type="checkbox"
                    checked={substanceForm.is_prohibited_out_of_competition}
                    onChange={e => setSubstanceForm({ ...substanceForm, is_prohibited_out_of_competition: e.target.checked })}
                    className="accent-[#D66F1F]"
                  />
                  <span>Prohibited Out-of-Comp</span>
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddSubstanceModal(false)}
                  className="px-4 py-2.5 bg-white border border-[#EADBC8] text-[#6B4636] rounded-xl font-bold hover:bg-[#F4E7D2] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-[#D66F1F] text-white rounded-xl font-black hover:bg-[#B85814] cursor-pointer shadow-sm"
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
