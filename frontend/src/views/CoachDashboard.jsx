import React, { useState, useEffect } from 'react';
import { ShieldCheck, AlertTriangle, Users, BookOpen, TrendingUp, Search, Eye, Bell, Send, RefreshCw } from 'lucide-react';
import apiService from '../services/api';

export const CoachDashboard = () => {
  const [selectedAthlete, setSelectedAthlete] = useState(null);
  const [academyData, setAcademyData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    apiService.coach.getDashboard()
      .then(res => {
        if (isMounted && res && res.success && res.academy) {
          setAcademyData(res.academy);
        }
      })
      .catch(err => {
        console.warn('Coach dashboard fetch error:', err.message);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => { isMounted = false; };
  }, []);

  const academyStats = academyData ? {
    name: academyData.name || 'National Sports Academy',
    code: academyData.code || 'NSA-IND-01',
    complianceScore: academyData.compliance_score ?? 84,
    totalAthletes: academyData.total_athletes ?? 12,
    activeAthletes: academyData.active_athletes ?? 12,
    completionRate: academyData.completion_rate ?? 88,
    avgTueScore: academyData.avg_tue_score ?? 56
  } : {
    name: 'National Sports Academy',
    code: 'NSA-IND-01',
    complianceScore: 84,
    totalAthletes: 12,
    activeAthletes: 12,
    completionRate: 88,
    avgTueScore: 56
  };

  const riskAlerts = (academyData && academyData.risk_alerts && academyData.risk_alerts.length > 0)
    ? academyData.risk_alerts.map((a, i) => ({
        id: a.id || i,
        title: a.title,
        level: a.severity || 'MEDIUM',
        desc: a.message || a.desc
      }))
    : [
        { id: 1, title: '5 Athletes have low TUE knowledge (<60%)', level: 'HIGH', desc: 'Athletes in Athletics and Weightlifting require Therapeutic Use Exemption refresher before State trials.' },
        { id: 2, title: 'OTC Cold Medicine Usage Alert', level: 'MEDIUM', desc: 'Flu season active. Send reminder regarding Pseudoephedrine in-competition prohibition.' }
      ];

  const squadAthletes = (academyData && academyData.athletes && academyData.athletes.length > 0)
    ? academyData.athletes.map((ath, idx) => ({
        id: ath.user_id || idx,
        name: ath.name || 'Athlete',
        sport: ath.sport || 'Athletics',
        level: ath.level || 'State',
        score: ath.knowledge_score ?? 70,
        tueScore: ath.tue_score ?? 60,
        streak: ath.streak ?? 1,
        risk: ath.risk_indicator || (ath.knowledge_score < 70 ? 'High Risk' : ath.tue_score < 60 ? 'TUE Risk' : 'Low Risk'),
        status: 'Active'
      }))
    : [
        { id: '1', name: 'Aarav Kumar', sport: 'Athletics', level: 'State', score: 84, tueScore: 54, streak: 7, risk: 'TUE Risk', status: 'Active' },
        { id: '2', name: 'Priya Sharma', sport: 'Weightlifting', level: 'National', score: 78, tueScore: 80, streak: 5, risk: 'Low Risk', status: 'Active' },
        { id: '3', name: 'Karthik Raja', sport: 'Football', level: 'District', score: 69, tueScore: 45, streak: 3, risk: 'High Risk', status: 'Active' },
        { id: '4', name: 'Rahul Nair', sport: 'Swimming', level: 'International', score: 93, tueScore: 90, streak: 14, risk: 'Low Risk', status: 'Active' },
        { id: '5', name: 'Sneha Patel', sport: 'Cricket', level: 'School', score: 55, tueScore: 40, streak: 2, risk: 'High Risk', status: 'Active' }
      ];

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-24 md:pb-8">
      
      {/* Coach Hero Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950/60 border border-emerald-800/40 p-6 sm:p-8 rounded-3xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-400">Academy Director & Coach Hub</span>
          <h1 className="text-3xl font-black text-white font-outfit mt-1">{academyStats.name}</h1>
          <p className="text-xs text-slate-400 mt-1">Code: {academyStats.code} • Squad Anti-Doping Compliance Monitoring</p>
        </div>

        {/* Big Compliance Score */}
        <div className="flex items-center space-x-4 bg-slate-950/80 border border-slate-800 p-4 rounded-2xl shrink-0">
          <div className="text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Compliance Score</span>
            <span className="text-3xl font-black text-emerald-400 font-outfit">{academyStats.complianceScore}%</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <ShieldCheck className="w-7 h-7 stroke-[2.5]" />
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
          <span className="text-xs font-semibold text-slate-400 block mb-1">Total Squad Athletes</span>
          <div className="text-2xl font-bold text-white font-outfit">{academyStats.totalAthletes}</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
          <span className="text-xs font-semibold text-slate-400 block mb-1">Quiz Completion Rate</span>
          <div className="text-2xl font-bold text-emerald-400 font-outfit">{academyStats.completionRate}%</div>
        </div>
        <div className="bg-slate-900 border border-amber-500/40 p-4 rounded-2xl">
          <span className="text-xs font-semibold text-amber-300 block mb-1">Avg TUE Mastery</span>
          <div className="text-2xl font-bold text-amber-400 font-outfit">{academyStats.avgTueScore}%</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
          <span className="text-xs font-semibold text-slate-400 block mb-1">Active Alerts</span>
          <div className="text-2xl font-bold text-rose-400 font-outfit">2 High Risk</div>
        </div>
      </div>

      {/* Risk Alerts Section */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white font-outfit flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <span>Academy Risk Alerts</span>
          </h3>
          <button className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold px-3 py-1.5 rounded-xl flex items-center space-x-1">
            <Send className="w-3.5 h-3.5" />
            <span>Send Squad Broadcast</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {riskAlerts.map(alert => (
            <div key={alert.id} className="bg-slate-950 border border-amber-800/60 p-4 rounded-2xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-400">{alert.title}</span>
                <span className="text-[10px] uppercase font-extrabold px-2 py-0.5 bg-amber-950 text-amber-300 rounded border border-amber-800">
                  {alert.level}
                </span>
              </div>
              <p className="text-xs text-slate-300">{alert.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Athlete Roster Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white font-outfit">Squad Roster & Compliance Breakdown</h3>
          <span className="text-xs text-slate-400">Click athlete to inspect gap analytics</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 uppercase text-[10px] font-extrabold tracking-wider text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3">Athlete</th>
                <th className="p-3">Sport</th>
                <th className="p-3">Level</th>
                <th className="p-3">Knowledge Score</th>
                <th className="p-3">TUE Mastery</th>
                <th className="p-3">Risk Category</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {squadAthletes.map(ath => (
                <tr key={ath.id} className="hover:bg-slate-850/60 transition-colors">
                  <td className="p-3 font-bold text-white">{ath.name}</td>
                  <td className="p-3">{ath.sport}</td>
                  <td className="p-3">{ath.level}</td>
                  <td className="p-3 font-bold text-emerald-400">{ath.score}%</td>
                  <td className="p-3 font-bold text-amber-400">{ath.tueScore}%</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase border ${
                      ath.risk === 'High Risk' ? 'bg-rose-950 text-rose-400 border-rose-800' :
                      ath.risk === 'TUE Risk' ? 'bg-amber-950 text-amber-400 border-amber-800' :
                      'bg-emerald-950 text-emerald-400 border-emerald-800'
                    }`}>
                      {ath.risk}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => setSelectedAthlete(ath)}
                      className="bg-slate-800 hover:bg-slate-700 text-emerald-400 px-3 py-1 rounded-lg font-bold flex items-center space-x-1 ml-auto"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Details</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
