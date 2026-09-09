import React, { useState, useEffect } from 'react';
import { Trophy, Award, Flame, ShieldCheck, RefreshCw } from 'lucide-react';
import { useApp } from '../store/AppContext';
import apiService from '../services/api';

export const LeaderboardView = () => {
  const { user } = useApp();
  const [tab, setTab] = useState('global');
  const [loading, setLoading] = useState(true);
  const [leaderboardError, setLeaderboardError] = useState('');
  const [leaderboardData, setLeaderboardData] = useState([]);

  const loadLeaderboard = () => {
    setLoading(true);
    setLeaderboardError('');

    const sportIdMap = {
      'Athletics': 'sp-1',
      'Weightlifting': 'sp-2',
      'Football': 'sp-3',
      'Cricket': 'sp-4',
      'Swimming': 'sp-5'
    };

    apiService.leaderboard.get({
      type: tab,
      sport_id: tab === 'sport' ? (sportIdMap[user.sport] || 'sp-1') : undefined,
      limit: 15
    })
      .then(res => {
        if (res && res.success && Array.isArray(res.leaderboard)) {
          setLeaderboardData(res.leaderboard);
        } else {
          setLeaderboardError(res?.message || 'Failed to load leaderboard');
        }
      })
      .catch(err => {
        console.warn('Leaderboard fetch error:', err.message);
        setLeaderboardError(err.message || 'Unable to connect to leaderboard service');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    loadLeaderboard();
  }, [tab, user.sport]);

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-24 md:pb-8">
      
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/40 flex items-center justify-center">
            <Trophy className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white font-outfit">Clean Sport Leaderboard</h2>
            <p className="text-xs text-slate-400">Rankings based primarily on Knowledge Score & secondary XP</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-3 gap-2">
          {['global', 'sport', 'academy'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all border cursor-pointer ${
                tab === t ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow' : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Error Alert */}
      {leaderboardError && (
        <div className="bg-rose-950/80 border border-rose-800 rounded-2xl p-4 flex items-center justify-between text-xs text-rose-300">
          <span>{leaderboardError}</span>
          <button
            onClick={loadLeaderboard}
            className="px-3 py-1 bg-rose-900 hover:bg-rose-800 text-white rounded-xl font-bold cursor-pointer transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading Spinner */}
      {loading && (
        <div className="py-12 text-center space-y-2">
          <RefreshCw className="w-6 h-6 text-emerald-400 animate-spin mx-auto" />
          <p className="text-xs text-slate-400">Loading verified leaderboard rankings...</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && !leaderboardError && leaderboardData.length === 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center space-y-2">
          <p className="text-sm font-bold text-white">No athletes ranked yet in this category</p>
          <p className="text-xs text-slate-400">Complete anti-doping quizzes and games to gain Knowledge Score and appear on the leaderboard.</p>
        </div>
      )}

      {/* Roster List */}
      {!loading && leaderboardData.length > 0 && (
        <div className="space-y-3">
        {leaderboardData.map((item) => {
          const isTop3 = item.rank <= 3;
          const badgeColors = [
            'bg-amber-400 text-slate-950 font-black',
            'bg-slate-300 text-slate-950 font-black',
            'bg-amber-700 text-white font-black'
          ];

          return (
            <div
              key={item.rank}
              className={`p-4 rounded-3xl border flex items-center justify-between transition-all ${
                item.name === user.name || (user.name === 'Athlete' && item.name === 'Aarav Kumar')
                  ? 'bg-gradient-to-r from-emerald-950/80 to-slate-900 border-emerald-500 shadow-xl'
                  : 'bg-slate-900/90 border-slate-800'
              }`}
            >
              <div className="flex items-center space-x-4">
                <div className={`w-9 h-9 rounded-2xl flex items-center justify-center text-sm ${
                  isTop3 ? badgeColors[item.rank - 1] : 'bg-slate-800 text-slate-400 font-bold'
                }`}>
                  #{item.rank}
                </div>

                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-white font-outfit text-base">{item.name}</span>
                    <span className="text-xs">{item.sportIcon}</span>
                  </div>
                  <span className="text-xs text-slate-400">{item.level}</span>
                </div>
              </div>

              <div className="flex items-center space-x-4 text-right">
                <div>
                  <div className="flex items-center justify-end space-x-1 text-emerald-400 font-extrabold text-sm">
                    <ShieldCheck className="w-4 h-4" />
                    <span>{item.knowledgeScore}%</span>
                  </div>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">{item.xp} XP</span>
                </div>

                <div className="flex items-center space-x-1 text-amber-400 text-xs font-bold bg-slate-950 px-2.5 py-1 rounded-full border border-slate-800">
                  <Flame className="w-3.5 h-3.5 fill-amber-400" />
                  <span>{item.streak}d</span>
                </div>
              </div>
            </div>
          );
        })}
        </div>
      )}

    </div>
  );
};
