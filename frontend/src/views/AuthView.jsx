import React, { useState } from 'react';
import { useApp } from '../store/AppContext';
import { Shield, User, Mail, Lock, ChevronRight, AlertCircle, RefreshCw } from 'lucide-react';
import apiService from '../services/api';

export const AuthView = () => {
  const { loginUser, changeLanguage, setCurrentView } = useApp();
  const [authMode, setAuthMode] = useState('login'); // default to login for fast access
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Registration & Login Form State (pre-populated with working defaults)
  const [formData, setFormData] = useState({
    full_name: 'Aarav Kumar',
    email: 'aarav@playclean.org',
    password: 'password123',
    role: 'athlete',
    age: '21',
    gender: 'Male',
    weight_kg: '72',
    height_cm: '178',
    sport: 'Football',
    athlete_level: 'State',
    country: 'India',
    preferred_language: 'en'
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errorMsg) setErrorMsg('');
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    try {
      const sportMap = {
        'Athletics': 'sp-1',
        'Weightlifting': 'sp-2',
        'Football': 'sp-3',
        'Cricket': 'sp-4',
        'Swimming': 'sp-5',
        'Boxing': 'sp-6',
        'Wrestling': 'sp-7',
        'Cycling': 'sp-8',
        'Badminton': 'sp-9',
        'Basketball': 'sp-10'
      };

      const res = await apiService.auth.register({
        full_name: formData.full_name,
        email: formData.email,
        password: formData.password,
        role: formData.role || 'athlete',
        age: parseInt(formData.age || '21'),
        sport_id: sportMap[formData.sport] || 'sp-1',
        athlete_level: formData.athlete_level || 'State',
        country: formData.country || 'India',
        preferred_language: formData.preferred_language || 'en'
      });

      if (res.success) {
        loginUser(res);
        if (formData.preferred_language) {
          changeLanguage(formData.preferred_language);
        }
      } else {
        setErrorMsg(res.message || 'Registration failed');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Registration failed. Please check inputs and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    try {
      const res = await apiService.auth.login({
        email: formData.email,
        password: formData.password
      });

      if (res.success) {
        loginUser(res);
      } else {
        setErrorMsg(res.message || 'Invalid email or password');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Login failed. Please verify your email and password.');
    } finally {
      setIsLoading(false);
    }
  };

  const sportsList = ['Football', 'Athletics', 'Weightlifting', 'Cricket', 'Swimming', 'Boxing', 'Wrestling', 'Cycling', 'Badminton', 'Basketball'];
  const levelsList = ['School', 'District', 'State', 'National', 'International'];

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 selection:bg-emerald-500 selection:text-white">
      
      {/* Background Decorative Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-2xl w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative z-10 space-y-6">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center shadow-lg shadow-emerald-500/30">
            <Shield className="w-8 h-8 text-slate-950 font-black" />
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight font-outfit">
            Play<span className="text-emerald-400">Clean</span>
          </h1>
          <p className="text-xs text-slate-400">
            AI-Powered Personalized Anti-Doping Awareness Platform
          </p>
        </div>

        {/* Auth Mode Tabs */}
        <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
          <button
            type="button"
            onClick={() => { setAuthMode('register'); setErrorMsg(''); }}
            className={`py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
              authMode === 'register' ? 'bg-emerald-500 text-slate-950 shadow-lg font-black' : 'text-slate-400 hover:text-white'
            }`}
          >
            Create Athlete Profile
          </button>
          <button
            type="button"
            onClick={() => { setAuthMode('login'); setErrorMsg(''); }}
            className={`py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
              authMode === 'login' ? 'bg-emerald-500 text-slate-950 shadow-lg font-black' : 'text-slate-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
        </div>

        {/* Error Alert Banner */}
        {errorMsg && (
          <div className="bg-rose-950/80 border border-rose-800 text-rose-300 px-4 py-3 rounded-2xl text-xs flex items-center space-x-2 animate-fade-in">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span className="font-semibold">{errorMsg}</span>
          </div>
        )}

        {/* Registration Form */}
        {authMode === 'register' ? (
          <form onSubmit={handleRegisterSubmit} className="space-y-4 text-xs">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-400 uppercase tracking-wider mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="text"
                    name="full_name"
                    required
                    value={formData.full_name}
                    onChange={handleChange}
                    placeholder="e.g. Aarav Kumar"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-400 uppercase tracking-wider mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="aarav@playclean.org"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-400 uppercase tracking-wider mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="password"
                    name="password"
                    required
                    minLength={6}
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-emerald-400 uppercase tracking-wider mb-1">Select Sport Discipline</label>
                <select
                  name="sport"
                  value={formData.sport}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-emerald-500/60 text-emerald-400 font-extrabold rounded-xl px-3 py-2.5 outline-none cursor-pointer"
                >
                  {sportsList.map(s => (
                    <option key={s} value={s} className="bg-slate-900 text-white">{s}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Athlete Physical Metrics */}
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 block">
                Physical & Athlete Metrics
              </span>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block font-semibold text-slate-400 mb-1">Age (Years)</label>
                  <input
                    type="number"
                    name="age"
                    value={formData.age}
                    onChange={handleChange}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white text-center font-bold"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-400 mb-1">Gender</label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2 py-2 text-white text-center font-bold"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-400 mb-1">Body Weight (kg)</label>
                  <input
                    type="number"
                    name="weight_kg"
                    value={formData.weight_kg}
                    onChange={handleChange}
                    className="w-full bg-slate-900 border border-emerald-500/50 rounded-xl px-3 py-2 text-emerald-400 text-center font-black"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-400 mb-1">Height (cm)</label>
                  <input
                    type="number"
                    name="height_cm"
                    value={formData.height_cm}
                    onChange={handleChange}
                    className="w-full bg-slate-900 border border-emerald-500/50 rounded-xl px-3 py-2 text-emerald-400 text-center font-black"
                  />
                </div>
              </div>
            </div>

            {/* Level, Language & Role */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-bold text-slate-400 uppercase tracking-wider mb-1">Competitive Level</label>
                <select
                  name="athlete_level"
                  value={formData.athlete_level}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white"
                >
                  {levelsList.map(lvl => (
                    <option key={lvl} value={lvl} className="bg-slate-900">{lvl}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-400 uppercase tracking-wider mb-1">Language</label>
                <select
                  name="preferred_language"
                  value={formData.preferred_language}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white"
                >
                  <option value="en">English</option>
                  <option value="ta">தமிழ் (Tamil)</option>
                  <option value="hi">हिन्दी (Hindi)</option>
                  <option value="ml">മലയാളം (Malayalam)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-400 uppercase tracking-wider mb-1">User Role</label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white font-bold"
                >
                  <option value="athlete">Athlete</option>
                  <option value="coach">Coach / Academy</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-black py-3.5 rounded-2xl text-sm uppercase tracking-wider shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center space-x-2 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>CREATING PROFILE...</span>
                </>
              ) : (
                <>
                  <span>CREATE PROFILE & START GAME QUESTS</span>
                  <ChevronRight className="w-5 h-5 stroke-[3]" />
                </>
              )}
            </button>

          </form>
        ) : (
          /* Login Form */
          <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-400 uppercase tracking-wider mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="athlete@playclean.org"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-3 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-400 uppercase tracking-wider mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type="password"
                  name="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-3 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-black py-3.5 rounded-2xl text-sm uppercase tracking-wider shadow-lg shadow-emerald-500/25 transition-all cursor-pointer flex items-center justify-center space-x-2"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>SIGNING IN...</span>
                </>
              ) : (
                <span>SIGN IN TO DASHBOARD</span>
              )}
            </button>

            {/* Quick Demo Credentials for Fast Testing */}
            <div className="pt-3 border-t border-slate-800 space-y-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                Quick Select Demo Account (MySQL Seeded):
              </span>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setFormData(f => ({ ...f, email: 'aarav@playclean.org', password: 'password123' }))}
                  className="bg-slate-950 hover:bg-slate-800 border border-slate-800 p-2 rounded-xl text-left transition-colors cursor-pointer"
                >
                  <span className="block font-bold text-white text-[11px]">Athlete</span>
                  <span className="block text-[9px] text-slate-400 truncate">aarav@playclean.org</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFormData(f => ({ ...f, email: 'coach@nsa.org', password: 'password123' }))}
                  className="bg-slate-950 hover:bg-slate-800 border border-slate-800 p-2 rounded-xl text-left transition-colors cursor-pointer"
                >
                  <span className="block font-bold text-emerald-400 text-[11px]">Coach</span>
                  <span className="block text-[9px] text-slate-400 truncate">coach@nsa.org</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFormData(f => ({ ...f, email: 'admin@playclean.org', password: 'password123' }))}
                  className="bg-slate-950 hover:bg-slate-800 border border-slate-800 p-2 rounded-xl text-left transition-colors cursor-pointer"
                >
                  <span className="block font-bold text-amber-400 text-[11px]">Admin</span>
                  <span className="block text-[9px] text-slate-400 truncate">admin@playclean.org</span>
                </button>
              </div>
            </div>
          </form>
        )}

        <div className="text-center pt-2">
          <button
            type="button"
            onClick={() => setCurrentView('landing')}
            className="text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            ← Back to Landing Page
          </button>
        </div>

      </div>
    </div>
  );
};
export default AuthView;
