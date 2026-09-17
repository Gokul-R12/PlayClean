import React, { useState, useEffect } from 'react';
import { ShieldCheck, AlertTriangle, Users, BookOpen, TrendingUp, Search, Eye, Bell, Send, RefreshCw, X } from 'lucide-react';
import apiService from '../services/api';

export const CoachDashboard = () => {
  const [selectedAthlete, setSelectedAthlete] = useState(null);
  const [academyData, setAcademyData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [coachError, setCoachError] = useState('');

  const loadCoachDashboard = () => {
    setLoading(true);
    setCoachError('');

    apiService.coach.getDashboard()
      .then(res => {
        if (res && res.success && res.academy) {
          setAcademyData(res.academy);
        } else {
          setCoachError(res?.message || 'Failed to load coach dashboard');
        }
      })
      .catch(err => {
        console.warn('Coach dashboard fetch error:', err.message);
        setCoachError(err.message || 'Unable to connect to coach service');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    loadCoachDashboard();
  }, []);

  const academyStats = academyData ? {
    name: academyData.name || 'Academy Hub',
    code: academyData.code || 'ACAD-01',
    complianceScore: academyData.compliance_score ?? 84,
    totalAthletes: academyData.total_athletes ?? (academyData.athletes?.length || 0),
    activeAthletes: academyData.active_athletes ?? (academyData.athletes?.length || 0),
    completionRate: academyData.completion_rate ?? 85,
    avgTueScore: academyData.avg_tue_score ?? 60
  } : null;

  const riskAlerts = (academyData && academyData.risk_alerts && academyData.risk_alerts.length > 0)
    ? academyData.risk_alerts.map((a, i) => ({
        id: a.id || i,
        title: a.title,
        level: a.severity || 'MEDIUM',
        desc: a.message || a.desc
      }))
    : [];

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
    : [];

  if (loading && !academyData) {
    return (
      <div className="max-w-md mx-auto p-8 text-center space-y-3 bg-white border-2 border-[#EADBC8] rounded-3xl my-12 shadow-sm">
        <RefreshCw className="w-8 h-8 text-[#D66F1F] animate-spin mx-auto" />
        <p className="text-sm font-black text-[#29170F]">Loading Coach & Academy Dashboard...</p>
        <p className="text-xs font-semibold text-[#6B4636]">Fetching squad compliance records from PlayClean backend</p>
      </div>
    );
  }

  if (coachError && !academyData) {
    return (
      <div className="max-w-md mx-auto p-8 text-center space-y-4 bg-white border-2 border-rose-200 rounded-3xl my-12 shadow-sm">
        <AlertTriangle className="w-8 h-8 text-rose-500 mx-auto" />
        <div>
          <h3 className="text-base font-black text-[#29170F]">Unable to Load Coach Dashboard</h3>
          <p className="text-xs font-bold text-rose-600 mt-1">{coachError}</p>
        </div>
        <button
          onClick={loadCoachDashboard}
          className="px-4 py-2 bg-[#D66F1F] hover:bg-[#B85814] text-white rounded-xl text-xs font-black cursor-pointer transition-colors shadow-sm"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-24 md:pb-8">
      
      {/* Coach Hero Banner */}
      <div className="bg-gradient-to-r from-[#FFF8EE] to-[#F4E7D2] border-2 border-[#EADBC8] p-6 sm:p-8 rounded-3xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-black uppercase tracking-widest text-[#D66F1F]">
            Academy Director & Coach Hub
          </span>
          <h1 className="text-3xl font-black text-[#29170F] font-outfit mt-1">
            {academyStats?.name || 'Academy Hub'}
          </h1>
          <p className="text-xs font-bold text-[#6B4636] mt-1">
            Code: {academyStats?.code} • Squad Anti-Doping Compliance Monitoring
          </p>
        </div>

        {/* Big Compliance Score */}
        <div className="flex items-center space-x-4 bg-white border-2 border-[#EADBC8] p-4 rounded-2xl shrink-0 shadow-sm">
          <div className="text-center">
            <span className="text-[10px] uppercase font-black text-[#8D6B5A] tracking-wider block">Compliance Score</span>
            <span className="text-3xl font-black text-[#D66F1F] font-outfit">{academyStats?.complianceScore}%</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-[#FAF0E6] text-[#D66F1F] flex items-center justify-center border border-[#D66F1F]/20">
            <ShieldCheck className="w-7 h-7 stroke-[2.5]" />
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border-2 border-[#EADBC8] p-5 rounded-3xl shadow-sm">
          <span className="text-xs font-bold text-[#8D6B5A] block mb-1">Total Squad Athletes</span>
          <div className="text-2xl font-black text-[#29170F] font-outfit">{academyStats?.totalAthletes ?? 0}</div>
        </div>
        <div className="bg-white border-2 border-[#EADBC8] p-5 rounded-3xl shadow-sm">
          <span className="text-xs font-bold text-[#8D6B5A] block mb-1">Quiz Completion Rate</span>
          <div className="text-2xl font-black text-emerald-700 font-outfit">{academyStats?.completionRate ?? 0}%</div>
        </div>
        <div className="bg-white border-2 border-[#EADBC8] p-5 rounded-3xl shadow-sm">
          <span className="text-xs font-bold text-[#8D6B5A] block mb-1">Avg TUE Mastery</span>
          <div className="text-2xl font-black text-[#D66F1F] font-outfit">{academyStats?.avgTueScore ?? 0}%</div>
        </div>
        <div className="bg-white border-2 border-[#EADBC8] p-5 rounded-3xl shadow-sm">
          <span className="text-xs font-bold text-[#8D6B5A] block mb-1">Active Alerts</span>
          <div className="text-2xl font-black text-rose-600 font-outfit">{riskAlerts.length} Alerts</div>
        </div>
      </div>

      {/* Risk Alerts Section */}
      <div className="bg-white border-2 border-[#EADBC8] p-6 rounded-3xl space-y-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-black text-[#29170F] font-outfit flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-[#D66F1F]" />
            <span>Academy Risk Alerts</span>
          </h3>
          <button className="bg-[#D66F1F] hover:bg-[#B85814] text-white text-xs font-black px-3.5 py-2 rounded-xl flex items-center space-x-1.5 shadow-sm transition-colors cursor-pointer">
            <Send className="w-3.5 h-3.5" />
            <span>Send Squad Broadcast</span>
          </button>
        </div>

        {riskAlerts.length === 0 ? (
          <p className="text-xs font-semibold text-[#6B4636] italic">No active compliance alerts for this squad.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {riskAlerts.map(alert => (
              <div key={alert.id} className="bg-[#FFF8EE] border-2 border-[#F0D5B0] p-4 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-[#29170F]">{alert.title}</span>
                  <span className="text-[10px] uppercase font-black px-2 py-0.5 bg-amber-100 text-amber-900 rounded border border-amber-300">
                    {alert.level}
                  </span>
                </div>
                <p className="text-xs font-medium text-[#6B4636]">{alert.desc}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Athlete Roster Table */}
      <div className="bg-white border-2 border-[#EADBC8] rounded-3xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-black text-[#29170F] font-outfit">Squad Roster & Compliance Breakdown</h3>
          <span className="text-xs font-semibold text-[#8D6B5A]">Click athlete to inspect gap analytics</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#29170F]">
            <thead className="bg-[#FAF7F2] uppercase text-[10px] font-black tracking-wider text-[#6B4636] border-b-2 border-[#EADBC8]">
              <tr>
                <th className="p-3.5">Athlete</th>
                <th className="p-3.5">Sport</th>
                <th className="p-3.5">Level</th>
                <th className="p-3.5">Knowledge Score</th>
                <th className="p-3.5">TUE Mastery</th>
                <th className="p-3.5">Risk Category</th>
                <th className="p-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y border-b border-[#EADBC8] divide-[#EADBC8]">
              {squadAthletes.length === 0 ? (
                <tr>
                  <td colSpan="7" className="p-6 text-center text-xs font-semibold text-[#8D6B5A]">
                    No athletes assigned to this academy squad yet.
                  </td>
                </tr>
              ) : (
                squadAthletes.map(ath => (
                  <tr key={ath.id} className="hover:bg-[#FAF7F2] transition-colors">
                    <td className="p-3.5 font-black text-[#29170F]">{ath.name}</td>
                    <td className="p-3.5 font-semibold text-[#6B4636]">{ath.sport}</td>
                    <td className="p-3.5 font-semibold text-[#6B4636]">{ath.level}</td>
                    <td className="p-3.5 font-black text-emerald-700">{ath.score}%</td>
                    <td className="p-3.5 font-black text-[#D66F1F]">{ath.tueScore}%</td>
                    <td className="p-3.5">
                      <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase border ${
                        ath.risk === 'High Risk' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                        ath.risk === 'TUE Risk' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                        'bg-emerald-50 text-emerald-700 border-emerald-200'
                      }`}>
                        {ath.risk}
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      <button
                        onClick={() => setSelectedAthlete(ath)}
                        className="bg-[#FAF7F2] hover:bg-[#F4E7D2] text-[#D66F1F] border border-[#EADBC8] px-3 py-1 rounded-xl font-bold flex items-center space-x-1 ml-auto cursor-pointer transition-colors shadow-2xs"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Details</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Selected Athlete Details Modal */}
      {selectedAthlete && (
        <div className="fixed inset-0 z-50 bg-[#29170F]/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FAF7F2] border-2 border-[#EADBC8] rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl relative animate-fade-in">
            <div className="flex items-center justify-between border-b-2 border-[#EADBC8] pb-3">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-[#D66F1F]">
                  Athlete Compliance Breakdown
                </span>
                <h3 className="text-xl font-black text-[#29170F] font-outfit">{selectedAthlete.name}</h3>
              </div>
              <button
                onClick={() => setSelectedAthlete(null)}
                className="w-8 h-8 rounded-full bg-white border border-[#EADBC8] text-[#6B4636] font-bold flex items-center justify-center text-sm cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-white p-3 rounded-2xl border border-[#EADBC8]">
                  <span className="text-[#8D6B5A] text-[10px] font-bold block uppercase">Sport & Level</span>
                  <span className="text-[#29170F] font-black">{selectedAthlete.sport} ({selectedAthlete.level})</span>
                </div>
                <div className="bg-white p-3 rounded-2xl border border-[#EADBC8]">
                  <span className="text-[#8D6B5A] text-[10px] font-bold block uppercase">Streak Days</span>
                  <span className="text-[#D66F1F] font-black">{selectedAthlete.streak} Days</span>
                </div>
              </div>

              <div className="bg-white p-3.5 rounded-2xl border border-[#EADBC8] space-y-2">
                <div className="flex justify-between font-bold">
                  <span className="text-[#6B4636]">Knowledge Score</span>
                  <span className="text-emerald-700">{selectedAthlete.score}%</span>
                </div>
                <div className="w-full bg-[#FAF7F2] h-2 rounded-full overflow-hidden border border-[#EADBC8]">
                  <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${selectedAthlete.score}%` }}></div>
                </div>
              </div>

              <div className="bg-white p-3.5 rounded-2xl border border-[#EADBC8] space-y-2">
                <div className="flex justify-between font-bold">
                  <span className="text-[#6B4636]">TUE Process Mastery</span>
                  <span className="text-[#D66F1F]">{selectedAthlete.tueScore}%</span>
                </div>
                <div className="w-full bg-[#FAF7F2] h-2 rounded-full overflow-hidden border border-[#EADBC8]">
                  <div className="bg-[#D66F1F] h-full rounded-full" style={{ width: `${selectedAthlete.tueScore}%` }}></div>
                </div>
              </div>

              <div className="bg-[#FFF8EE] border border-[#F0D5B0] p-3 rounded-2xl">
                <span className="font-bold text-[#B85814] block text-[11px] mb-0.5">Coach Recommendation</span>
                <p className="text-[11px] text-[#6B4636]">
                  {selectedAthlete.tueScore < 70
                    ? 'Assign TUE module and medication safety quiz to address therapeutic exemption gaps.'
                    : 'Athlete is meeting WADA/NADA compliance targets. Encourage ongoing daily scenario practice.'}
                </p>
              </div>
            </div>

            <button
              onClick={() => setSelectedAthlete(null)}
              className="w-full bg-[#D66F1F] hover:bg-[#B85814] text-white font-black py-3 rounded-2xl text-xs uppercase tracking-wider cursor-pointer shadow-sm transition-colors"
            >
              Close Profile
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default CoachDashboard;
