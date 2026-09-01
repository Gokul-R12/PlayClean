import React, { useState } from 'react';
import { Database, Users, BookOpen, Plus, ShieldCheck, Activity, Trash2, Edit } from 'lucide-react';

export const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('metrics'); // metrics | users | quizzes | substances
  const [showAddQuizModal, setShowAddQuizModal] = useState(false);
  const [showAddSubstanceModal, setShowAddSubstanceModal] = useState(false);

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-24 md:pb-8">
      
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
            className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-4 py-2.5 rounded-2xl text-xs flex items-center space-x-1.5 shadow-lg shadow-emerald-500/20"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Add Quiz Question</span>
          </button>
          <button
            onClick={() => setShowAddSubstanceModal(true)}
            className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-4 py-2.5 rounded-2xl text-xs flex items-center space-x-1.5 shadow-lg"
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
            className={`py-3 rounded-2xl text-xs font-extrabold uppercase tracking-wider transition-all border ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white border-blue-500 shadow'
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Contents */}
      {activeTab === 'metrics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl">
              <span className="text-xs font-semibold text-slate-400 block mb-1">Total Platform Users</span>
              <div className="text-3xl font-black text-white font-outfit">520</div>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl">
              <span className="text-xs font-semibold text-slate-400 block mb-1">Registered Athletes</span>
              <div className="text-3xl font-black text-emerald-400 font-outfit">480</div>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl">
              <span className="text-xs font-semibold text-slate-400 block mb-1">Quizzes Completed</span>
              <div className="text-3xl font-black text-blue-400 font-outfit">2,450</div>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl">
              <span className="text-xs font-semibold text-slate-400 block mb-1">OCR Scans Performed</span>
              <div className="text-3xl font-black text-amber-400 font-outfit">890</div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <h3 className="text-lg font-bold text-white font-outfit">User Management Directory</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 uppercase text-[10px] font-extrabold tracking-wider text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-3">User Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Language</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                <tr>
                  <td className="p-3 font-bold text-white">Aarav Kumar</td>
                  <td className="p-3 text-slate-400">aarav@playclean.org</td>
                  <td className="p-3"><span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 text-[10px] font-bold uppercase">Athlete</span></td>
                  <td className="p-3 uppercase">English</td>
                  <td className="p-3 text-right text-slate-400">Active</td>
                </tr>
                <tr>
                  <td className="p-3 font-bold text-white">Coach Vikram Singh</td>
                  <td className="p-3 text-slate-400">coach@nsa.org</td>
                  <td className="p-3"><span className="px-2 py-0.5 rounded bg-blue-950 text-blue-400 text-[10px] font-bold uppercase">Coach</span></td>
                  <td className="p-3 uppercase">Tamil</td>
                  <td className="p-3 text-right text-slate-400">Active</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};
