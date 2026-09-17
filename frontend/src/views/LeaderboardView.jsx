import React, { useState, useEffect } from 'react';
import { Trophy, Award, Flame, ShieldCheck, RefreshCw, ArrowLeft } from 'lucide-react';
import { useApp } from '../store/AppContext';
import apiService from '../services/api';

export const LeaderboardView = () => {
  const { user, setCurrentView, t } = useApp();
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
    <div className="max-w-2xl mx-auto space-y-6 pb-20">
      
      {/* Header */}
      <div className="bg-white border-2 border-pc-cream p-5 rounded-3xl shadow-soft space-y-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-2xl bg-pc-cream border-2 border-pc-orange text-pc-orange flex items-center justify-center shadow-xs">
            <Trophy className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <h2 className="text-xl font-black text-pc-brown font-outfit m-0">
              {t('leaderboard.title', 'Clean Sport Leaderboard')}
            </h2>
            <p className="text-xs text-pc-brown-soft mt-0.5 m-0">
              {t('leaderboard.subtitle', 'Rankings based primarily on Knowledge Score & secondary XP')}
            </p>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="grid grid-cols-3 gap-2">
          {['global', 'sport', 'academy'].map((tabKey) => (
            <button
              key={tabKey}
              onClick={() => setTab(tabKey)}
              className={`py-2 rounded-xl text-xs font-black font-outfit uppercase tracking-wider transition-all border-2 cursor-pointer ${
                tab === tabKey 
                  ? 'bg-pc-orange text-white border-pc-orange shadow-soft' 
                  : 'bg-white text-pc-brown-soft border-pc-cream hover:border-pc-orange/50 hover:text-pc-brown'
              }`}
            >
              {t(`leaderboard.${tabKey}`, tabKey)}
            </button>
          ))}
        </div>
      </div>

      {/* Error Alert */}
      {leaderboardError && (
        <div className="bg-red-50 border-2 border-red-300 rounded-2xl p-4 flex items-center justify-between text-xs text-red-900 font-medium">
          <span>{leaderboardError}</span>
          <button
            onClick={loadLeaderboard}
            className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold cursor-pointer transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading Spinner */}
      {loading && (
        <div className="py-12 text-center space-y-2">
          <RefreshCw className="w-6 h-6 text-pc-orange animate-spin mx-auto" />
          <p className="text-xs text-pc-brown-soft">Loading verified leaderboard rankings...</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && !leaderboardError && leaderboardData.length === 0 && (
        <div className="bg-white border-2 border-pc-cream rounded-3xl p-8 text-center space-y-2 shadow-soft">
          <p className="text-sm font-black text-pc-brown font-outfit">No athletes ranked yet in this category</p>
          <p className="text-xs text-pc-brown-soft">Complete anti-doping quizzes and games to gain Knowledge Score and appear on the leaderboard.</p>
        </div>
      )}

      {/* Roster List */}
      {!loading && leaderboardData.length > 0 && (
        <div className="space-y-2.5">
          {leaderboardData.map((item) => {
            const isTop3 = item.rank <= 3;
            const badgeColors = [
              'bg-amber-400 text-pc-brown font-black',
              'bg-slate-200 text-pc-brown font-black',
              'bg-amber-700 text-white font-black'
            ];

            const isCurrentUser = item.name === user.name || (user.name === 'Athlete' && item.name === 'Aarav Kumar');

            return (
              <div
                key={item.rank}
                className={`p-4 rounded-3xl border-2 flex items-center justify-between transition-all ${
                  isCurrentUser
                    ? 'bg-pc-cream/60 border-pc-orange shadow-soft'
                    : 'bg-white border-pc-cream shadow-xs'
                }`}
              >
                <div className="flex items-center space-x-3.5">
                  <div className={`w-9 h-9 rounded-2xl flex items-center justify-center text-xs font-outfit ${
                    isTop3 ? badgeColors[item.rank - 1] : 'bg-pc-cream text-pc-brown-soft font-bold'
                  }`}>
                    #{item.rank}
                  </div>

                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-pc-brown font-outfit text-sm sm:text-base">{item.name}</span>
                      <span className="text-xs">{item.sportIcon}</span>
                    </div>
                    <span className="text-xs text-pc-brown-soft">{item.level}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-3 text-right">
                  <div>
                    <div className="flex items-center justify-end space-x-1 text-pc-orange-dark font-black font-outfit text-sm">
                      <ShieldCheck className="w-4 h-4 text-pc-orange" />
                      <span>{item.knowledgeScore}%</span>
                    </div>
                    <span className="text-[10px] text-pc-brown-soft font-bold uppercase font-outfit">{item.xp} XP</span>
                  </div>

                  <div className="flex items-center space-x-1 text-pc-orange-dark text-xs font-bold bg-pc-cream px-2.5 py-1 rounded-full border border-[#e3d1b8]">
                    <Flame className="w-3.5 h-3.5 text-pc-orange fill-pc-orange" />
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

export default LeaderboardView;
