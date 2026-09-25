import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  AlertTriangle, 
  Users, 
  BookOpen, 
  TrendingUp, 
  Search, 
  Eye, 
  Bell, 
  Send, 
  RefreshCw, 
  X, 
  LogOut 
} from 'lucide-react';
import apiService from '../services/api';
import { useApp } from '../store/AppContext';
import { Button } from '../components/ui/Button';
import { LanguageSelector } from '../components/ui/LanguageSelector';

export const CoachDashboard = () => {
  const { user, logoutUser, setCurrentView } = useApp();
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

  const handleLogout = () => {
    logoutUser();
  };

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
      <div className="min-h-screen bg-pc-off-white text-pc-brown flex flex-col justify-center items-center p-4">
        <div className="max-w-md w-full p-8 text-center space-y-3 bg-white border-2 border-pc-cream rounded-3xl shadow-soft">
          <RefreshCw className="w-8 h-8 text-pc-orange animate-spin mx-auto" />
          <p className="text-sm font-black text-pc-brown font-outfit">Loading Coach & Academy Dashboard...</p>
          <p className="text-xs font-semibold text-pc-brown-soft">Fetching squad compliance records from PlayClean backend</p>
        </div>
      </div>
    );
  }

  if (coachError && !academyData) {
    return (
      <div className="min-h-screen bg-pc-off-white text-pc-brown flex flex-col justify-center items-center p-4">
        <div className="max-w-md w-full p-8 text-center space-y-4 bg-white border-2 border-rose-200 rounded-3xl shadow-soft">
          <AlertTriangle className="w-8 h-8 text-rose-500 mx-auto" />
          <div>
            <h3 className="text-base font-black text-pc-brown font-outfit">Unable to Load Coach Dashboard</h3>
            <p className="text-xs font-bold text-rose-600 mt-1">{coachError}</p>
          </div>
          <div className="flex items-center justify-center gap-2 pt-2">
            <button
              onClick={loadCoachDashboard}
              className="px-4 py-2 bg-pc-orange hover:bg-pc-orange-dark text-white rounded-xl text-xs font-black cursor-pointer transition-colors shadow-sm font-outfit"
            >
              Retry Connection
            </button>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleLogout}
              className="gap-1.5 border-2 border-pc-cream text-xs"
            >
              <LogOut className="w-4 h-4" />
              <span>LOGOUT</span>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-pc-off-white text-pc-brown flex flex-col font-sans selection:bg-pc-orange selection:text-white">
      {/* ─────────────────────────────────────────────────────────── */}
      {/* 1. TOP COACH HUD / NAVIGATION BAR                           */}
      {/* ─────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b-2 border-pc-cream px-4 sm:px-8 py-3">
        <div className="w-full max-w-6xl mx-auto flex items-center justify-between gap-4">
          
          {/* Brand Logo & Title */}
          <div 
            className="flex items-center gap-3 cursor-pointer select-none"
            onClick={() => setCurrentView('coach_dash')}
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-pc-orange flex items-center justify-center text-lg sm:text-xl shadow-xs border border-pc-orange-dark/20 shrink-0">
              🐯
            </div>
            <div>
              <div className="text-lg sm:text-xl font-black font-outfit text-pc-brown tracking-tight leading-none">
                PLAY<span className="text-pc-orange">CLEAN</span>
              </div>
              <span className="text-[10px] font-black font-outfit uppercase tracking-widest text-pc-brown-soft">
                Coach & Academy Portal
              </span>
            </div>
          </div>

          {/* Right Controls: Role Badge, Language, Logout Button */}
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden sm:inline-flex items-center gap-2 bg-pc-cream/70 border border-[#e3d1b8] px-3.5 py-1.5 rounded-pill text-xs font-black font-outfit text-pc-orange-dark uppercase tracking-wider shadow-xs">
              <span>📋</span>
              <span>{user?.name || 'Coach'} • {academyStats?.code || 'ACAD-01'}</span>
            </div>

            <LanguageSelector variant="light" />

            <Button
              variant="secondary"
              size="sm"
              onClick={handleLogout}
              className="flex items-center gap-1.5 border-2 border-pc-cream hover:border-red-200 hover:bg-red-50 hover:text-red-700 text-pc-brown font-black font-outfit text-xs px-3 sm:px-4 py-2 rounded-xl transition-all cursor-pointer shadow-xs"
              title="Sign out of Coach Portal"
            >
              <LogOut className="w-4 h-4 text-pc-brown-soft group-hover:text-red-600" />
              <span>LOGOUT</span>
            </Button>
          </div>
        </div>
      </header>

      {/* ─────────────────────────────────────────────────────────── */}
      {/* 2. MAIN DASHBOARD WORKSPACE                                 */}
      {/* ─────────────────────────────────────────────────────────── */}
      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6 pb-24 md:pb-12 flex-1">
        
        {/* Coach Hero Banner */}
        <div className="bg-gradient-to-r from-pc-cream/50 via-white to-pc-cream/30 border-2 border-pc-cream p-6 sm:p-8 rounded-3xl shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="text-xs font-black uppercase tracking-widest text-pc-orange font-outfit">
              Academy Director & Coach Hub
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-pc-brown font-outfit mt-1">
              {academyStats?.name || 'Academy Hub'}
            </h1>
            <p className="text-xs font-bold text-pc-brown-soft mt-1">
              Code: {academyStats?.code} • Squad Anti-Doping Compliance Monitoring
            </p>
          </div>

          {/* Big Compliance Score */}
          <div className="flex items-center space-x-4 bg-white border-2 border-pc-cream p-4 rounded-2xl shrink-0 shadow-soft">
            <div className="text-center">
              <span className="text-[10px] uppercase font-black text-pc-brown-soft tracking-wider block font-outfit">
                Compliance Score
              </span>
              <span className="text-3xl font-black text-pc-orange font-outfit">
                {academyStats?.complianceScore}%
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-pc-cream text-pc-orange flex items-center justify-center border border-pc-orange/20 shadow-xs">
              <ShieldCheck className="w-7 h-7 stroke-[2.5]" />
            </div>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white border-2 border-pc-cream p-5 rounded-3xl shadow-soft">
            <span className="text-xs font-bold text-pc-brown-soft block mb-1 font-outfit">Total Squad Athletes</span>
            <div className="text-2xl font-black text-pc-brown font-outfit">{academyStats?.totalAthletes ?? 0}</div>
          </div>
          <div className="bg-white border-2 border-pc-cream p-5 rounded-3xl shadow-soft">
            <span className="text-xs font-bold text-pc-brown-soft block mb-1 font-outfit">Quiz Completion Rate</span>
            <div className="text-2xl font-black text-emerald-700 font-outfit">{academyStats?.completionRate ?? 0}%</div>
          </div>
          <div className="bg-white border-2 border-pc-cream p-5 rounded-3xl shadow-soft">
            <span className="text-xs font-bold text-pc-brown-soft block mb-1 font-outfit">Avg TUE Mastery</span>
            <div className="text-2xl font-black text-pc-orange font-outfit">{academyStats?.avgTueScore ?? 0}%</div>
          </div>
          <div className="bg-white border-2 border-pc-cream p-5 rounded-3xl shadow-soft">
            <span className="text-xs font-bold text-pc-brown-soft block mb-1 font-outfit">Active Alerts</span>
            <div className="text-2xl font-black text-rose-600 font-outfit">{riskAlerts.length} Alerts</div>
          </div>
        </div>

        {/* Risk Alerts Section */}
        <div className="bg-white border-2 border-pc-cream p-6 rounded-3xl space-y-4 shadow-soft">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-black text-pc-brown font-outfit flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-pc-orange" />
              <span>Academy Risk Alerts</span>
            </h3>
            <button className="bg-pc-orange hover:bg-pc-orange-dark text-white text-xs font-black px-3.5 py-2 rounded-xl flex items-center space-x-1.5 shadow-sm transition-all font-outfit cursor-pointer active:scale-95">
              <Send className="w-3.5 h-3.5" />
              <span>Send Squad Broadcast</span>
            </button>
          </div>

          {riskAlerts.length === 0 ? (
            <p className="text-xs font-semibold text-pc-brown-soft italic">No active compliance alerts for this squad.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {riskAlerts.map(alert => (
                <div key={alert.id} className="bg-pc-off-white border-2 border-pc-cream p-4 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-pc-brown font-outfit">{alert.title}</span>
                    <span className="text-[10px] uppercase font-black px-2 py-0.5 bg-amber-100 text-amber-900 rounded-pill border border-amber-300">
                      {alert.level}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-pc-brown-soft">{alert.desc}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Athlete Roster Table */}
        <div className="bg-white border-2 border-pc-cream rounded-3xl p-6 shadow-soft space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-black text-pc-brown font-outfit">Squad Roster & Compliance Breakdown</h3>
            <span className="text-xs font-semibold text-pc-brown-soft font-outfit">Click athlete to inspect gap analytics</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-pc-brown">
              <thead className="bg-pc-off-white uppercase text-[10px] font-black tracking-wider text-pc-brown-soft border-b-2 border-pc-cream font-outfit">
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
              <tbody className="divide-y border-b border-pc-cream divide-pc-cream">
                {squadAthletes.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="p-6 text-center text-xs font-semibold text-pc-brown-soft">
                      No athletes assigned to this academy squad yet.
                    </td>
                  </tr>
                ) : (
                  squadAthletes.map(ath => (
                    <tr key={ath.id} className="hover:bg-pc-off-white/80 transition-colors">
                      <td className="p-3.5 font-black text-pc-brown font-outfit">{ath.name}</td>
                      <td className="p-3.5 font-semibold text-pc-brown-soft">{ath.sport}</td>
                      <td className="p-3.5 font-semibold text-pc-brown-soft">{ath.level}</td>
                      <td className="p-3.5 font-black text-emerald-700">{ath.score}%</td>
                      <td className="p-3.5 font-black text-pc-orange">{ath.tueScore}%</td>
                      <td className="p-3.5">
                        <span className={`px-2.5 py-1 rounded-pill text-[10px] font-black uppercase border ${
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
                          className="bg-pc-off-white hover:bg-pc-cream text-pc-orange border border-pc-cream px-3 py-1 rounded-xl font-bold font-outfit flex items-center space-x-1 ml-auto cursor-pointer transition-colors shadow-2xs text-xs"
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
      </main>

      {/* ─────────────────────────────────────────────────────────── */}
      {/* 3. SELECTED ATHLETE DETAILS MODAL                           */}
      {/* ─────────────────────────────────────────────────────────── */}
      {selectedAthlete && (
        <div className="fixed inset-0 z-50 bg-pc-brown/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-pc-off-white border-2 border-pc-cream rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl relative">
            <div className="flex items-center justify-between border-b-2 border-pc-cream pb-3">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-pc-orange font-outfit">
                  Athlete Compliance Breakdown
                </span>
                <h3 className="text-xl font-black text-pc-brown font-outfit">{selectedAthlete.name}</h3>
              </div>
              <button
                onClick={() => setSelectedAthlete(null)}
                className="w-8 h-8 rounded-full bg-white border border-pc-cream text-pc-brown-soft hover:text-pc-brown font-bold flex items-center justify-center text-sm cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-white p-3 rounded-2xl border border-pc-cream shadow-xs">
                  <span className="text-pc-brown-soft text-[10px] font-bold block uppercase font-outfit">Sport & Level</span>
                  <span className="text-pc-brown font-black font-outfit">{selectedAthlete.sport} ({selectedAthlete.level})</span>
                </div>
                <div className="bg-white p-3 rounded-2xl border border-pc-cream shadow-xs">
                  <span className="text-pc-brown-soft text-[10px] font-bold block uppercase font-outfit">Streak Days</span>
                  <span className="text-pc-orange font-black font-outfit">{selectedAthlete.streak} Days</span>
                </div>
              </div>

              <div className="bg-white p-3.5 rounded-2xl border border-pc-cream space-y-2 shadow-xs">
                <div className="flex justify-between font-bold">
                  <span className="text-pc-brown-soft">Knowledge Score</span>
                  <span className="text-emerald-700 font-outfit">{selectedAthlete.score}%</span>
                </div>
                <div className="w-full bg-pc-off-white h-2 rounded-pill overflow-hidden border border-pc-cream">
                  <div className="bg-emerald-500 h-full rounded-pill" style={{ width: `${selectedAthlete.score}%` }}></div>
                </div>
              </div>

              <div className="bg-white p-3.5 rounded-2xl border border-pc-cream space-y-2 shadow-xs">
                <div className="flex justify-between font-bold">
                  <span className="text-pc-brown-soft">TUE Process Mastery</span>
                  <span className="text-pc-orange font-outfit">{selectedAthlete.tueScore}%</span>
                </div>
                <div className="w-full bg-pc-off-white h-2 rounded-pill overflow-hidden border border-pc-cream">
                  <div className="bg-pc-orange h-full rounded-pill" style={{ width: `${selectedAthlete.tueScore}%` }}></div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-pc-cream/50 to-pc-cream/30 border border-pc-cream p-3 rounded-2xl">
                <span className="font-bold text-pc-orange-dark block text-[11px] mb-0.5 font-outfit">Coach Recommendation</span>
                <p className="text-[11px] text-pc-brown-soft leading-relaxed">
                  {selectedAthlete.tueScore < 70
                    ? 'Assign TUE module and medication safety quiz to address therapeutic exemption gaps.'
                    : 'Athlete is meeting WADA/NADA compliance targets. Encourage ongoing daily scenario practice.'}
                </p>
              </div>
            </div>

            <button
              onClick={() => setSelectedAthlete(null)}
              className="w-full bg-pc-orange hover:bg-pc-orange-dark text-white font-black py-3 rounded-2xl text-xs uppercase tracking-wider cursor-pointer shadow-soft transition-colors font-outfit"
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
