import React, { useState } from 'react';
import { useApp } from '../store/AppContext';
import { User, Mail, Lock, RefreshCw, ArrowLeft, Smartphone } from 'lucide-react';
import apiService from '../services/api';

import { Container } from '../components/ui/Container';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Toast } from '../components/ui/Toast';
import { LanguageSelector } from '../components/ui/LanguageSelector';
import { AnimatePresence, motion } from 'framer-motion';
import { PhoneConnectModal } from '../components/ui/PhoneConnectModal';

const InputField = ({ id, icon: Icon, type, name, placeholder, value, onChange, required = true, autoComplete, ...rest }) => (
  <div className="relative">
    {Icon && (
      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
        <Icon className="h-4 w-4 text-pc-brown-soft" />
      </div>
    )}
    <input
      id={id || name}
      type={type}
      name={name}
      required={required}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      autoComplete={autoComplete}
      className="block w-full pl-10 pr-3.5 py-3 border-2 border-pc-cream rounded-xl bg-white text-pc-brown text-sm placeholder-gray-400 focus:outline-none focus:border-pc-orange transition-colors"
      {...rest}
    />
  </div>
);

export const AuthView = ({ mode }) => {
  const { loginUser, setCurrentView, currentView, t } = useApp();
  
  // Use mode prop or currentView
  const isRegister = (mode || currentView) === 'register';
  
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'error' });
  const [isPhoneModalOpen, setIsPhoneModalOpen] = useState(false);

  // Pure identity form data (NO sport, NO knowledge level, NO language)
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    confirm_password: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (toast.visible) setToast({ ...toast, visible: false });
  };

  const switchMode = (newMode) => {
    setCurrentView(newMode);
    setToast({ visible: false, message: '', type: 'error' });
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password.length < 6) {
      setToast({ visible: true, message: 'Password must be at least 6 characters long', type: 'error' });
      return;
    }

    if (formData.password !== formData.confirm_password) {
      setToast({ visible: true, message: 'Passwords do not match', type: 'error' });
      return;
    }

    setToast({ visible: false, message: '', type: 'error' });
    setIsLoading(true);

    try {
      const res = await apiService.auth.register({
        full_name: formData.full_name,
        email: formData.email,
        password: formData.password,
        role: 'athlete'
      });

      if (res.success) {
        loginUser(res);
      } else {
        setToast({ visible: true, message: res.message || 'Registration failed', type: 'error' });
      }
    } catch (err) {
      setToast({ visible: true, message: err.message || 'Registration failed. Please check your inputs.', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setToast({ visible: false, message: '', type: 'error' });
    setIsLoading(true);

    try {
      const res = await apiService.auth.login({
        email: formData.email,
        password: formData.password
      });

      if (res.success) {
        loginUser(res);
      } else {
        setToast({ visible: true, message: res.message || 'Invalid email or password', type: 'error' });
      }
    } catch (err) {
      setToast({ visible: true, message: err.message || 'Login failed. Please verify your credentials.', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-pc-off-white flex flex-col justify-center items-center p-4 relative">
      {/* Top bar with back and compact language selector */}
      <div className="w-full max-w-md flex items-center justify-between mb-4 px-2">
        <button
          type="button"
          onClick={() => setCurrentView('landing')}
          className="flex items-center gap-1.5 text-xs font-bold font-outfit uppercase tracking-wider text-pc-brown-soft hover:text-pc-orange transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('nav.home', 'Home')}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPhoneModalOpen(true)}
            className="flex items-center gap-1 text-xs font-black font-outfit uppercase tracking-wider text-pc-brown bg-pc-cream/70 hover:bg-pc-cream border border-[#e3d1b8] px-2.5 py-1 rounded-pill transition-colors cursor-pointer shadow-xs"
          >
            <Smartphone className="w-3.5 h-3.5 text-pc-orange shrink-0" />
            <span>Phone</span>
          </button>
          <LanguageSelector variant="light" />
        </div>
      </div>

      <Container size="sm" className="max-w-md w-full relative z-10">
        <motion.div 
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-center mb-6"
        >
          <div className="w-14 h-14 mx-auto rounded-2xl bg-white border-2 border-pc-orange shadow-sm flex items-center justify-center overflow-hidden mb-3">
            <span className="text-2xl" role="img" aria-label="PlayClean Tiger Mascot">🐯</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black font-outfit text-pc-brown tracking-tight m-0">
            PLAY<span className="text-pc-orange">CLEAN</span>
          </h1>
          <p className="text-xs sm:text-sm font-semibold text-pc-brown-soft mt-1">
            {isRegister ? t('auth.createAthleteAccount', 'Create your athlete account.') : t('auth.welcomeBack', 'Welcome back, athlete.')}
          </p>
        </motion.div>

        <Card className="border-2 border-pc-cream shadow-soft">
          <CardContent className="p-6 sm:p-8">
            <AnimatePresence mode="wait">
              {isRegister ? (
                <motion.form 
                  key="register-form"
                  initial={{ opacity: 0, x: 15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -15 }}
                  onSubmit={handleRegisterSubmit} 
                  className="space-y-3.5"
                >
                  <div>
                    <label htmlFor="reg-full-name" className="block text-[11px] font-bold font-outfit uppercase tracking-wider text-pc-brown mb-1">
                      {t('auth.name', 'Name')}
                    </label>
                    <InputField 
                      id="reg-full-name"
                      icon={User} type="text" name="full_name" 
                      placeholder="Full Name" value={formData.full_name} onChange={handleChange} 
                      autoComplete="name"
                    />
                  </div>

                  <div>
                    <label htmlFor="reg-email" className="block text-[11px] font-bold font-outfit uppercase tracking-wider text-pc-brown mb-1">
                      {t('auth.email', 'Email')}
                    </label>
                    <InputField 
                      id="reg-email"
                      icon={Mail} type="email" name="email" 
                      placeholder="athlete@example.com" value={formData.email} onChange={handleChange} 
                      autoComplete="email"
                    />
                  </div>

                  <div>
                    <label htmlFor="reg-password" className="block text-[11px] font-bold font-outfit uppercase tracking-wider text-pc-brown mb-1">
                      {t('auth.password', 'Password')}
                    </label>
                    <InputField 
                      id="reg-password"
                      icon={Lock} type="password" name="password" 
                      placeholder="Minimum 6 characters" value={formData.password} onChange={handleChange} 
                      autoComplete="new-password"
                    />
                  </div>

                  <div>
                    <label htmlFor="reg-confirm-password" className="block text-[11px] font-bold font-outfit uppercase tracking-wider text-pc-brown mb-1">
                      {t('auth.confirmPassword', 'Confirm Password')}
                    </label>
                    <InputField 
                      id="reg-confirm-password"
                      icon={Lock} type="password" name="confirm_password" 
                      placeholder="Confirm your password" value={formData.confirm_password} onChange={handleChange} 
                      autoComplete="new-password"
                    />
                  </div>

                  <Button type="submit" size="lg" fullWidth disabled={isLoading} className="mt-5">
                    {isLoading ? <RefreshCw className="w-4 h-4 animate-spin mx-auto" /> : t('auth.submitRegister', 'START YOUR JOURNEY')}
                  </Button>

                  <div className="pt-3 text-center">
                    <p className="text-xs text-pc-brown-soft m-0">
                      {t('auth.alreadyAccount', 'Already have an account?')}
                      <button 
                        type="button" 
                        onClick={() => switchMode('login')} 
                        className="text-pc-orange font-bold font-outfit uppercase tracking-wider hover:underline ml-1 cursor-pointer"
                      >
                        {t('auth.login', 'LOG IN')}
                      </button>
                    </p>
                  </div>
                </motion.form>
              ) : (
                <motion.form 
                  key="login-form"
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 15 }}
                  onSubmit={handleLoginSubmit} 
                  className="space-y-4"
                >
                  <div>
                    <label htmlFor="login-email" className="block text-[11px] font-bold font-outfit uppercase tracking-wider text-pc-brown mb-1">
                      {t('auth.email', 'Email')}
                    </label>
                    <InputField 
                      id="login-email"
                      icon={Mail} type="email" name="email" 
                      placeholder="athlete@playclean.org" value={formData.email} onChange={handleChange} 
                      autoComplete="email"
                    />
                  </div>

                  <div>
                    <label htmlFor="login-password" className="block text-[11px] font-bold font-outfit uppercase tracking-wider text-pc-brown mb-1">
                      {t('auth.password', 'Password')}
                    </label>
                    <InputField 
                      id="login-password"
                      icon={Lock} type="password" name="password" 
                      placeholder="Enter your password" value={formData.password} onChange={handleChange} 
                      autoComplete="current-password"
                    />
                  </div>

                  <Button type="submit" size="lg" fullWidth disabled={isLoading} className="mt-4">
                    {isLoading ? <RefreshCw className="w-4 h-4 animate-spin mx-auto" /> : t('auth.submitLogin', 'ENTER PLAYCLEAN')}
                  </Button>

                  {/* Demo Login Buttons */}
                  <div className="pt-4 border-t border-pc-cream grid grid-cols-2 gap-2">
                    <button 
                      type="button" 
                      onClick={() => setFormData({...formData, email: 'aarav@playclean.org', password: 'password123'})}
                      className="text-[10px] uppercase font-bold text-pc-brown-soft bg-pc-cream hover:bg-[#e3d1b8] py-2 px-1 rounded-xl transition-colors font-outfit cursor-pointer"
                    >
                      Demo Athlete
                    </button>
                    <button 
                      type="button" 
                      onClick={() => setFormData({...formData, email: 'coach@nsa.org', password: 'password123'})}
                      className="text-[10px] uppercase font-bold text-pc-brown-soft bg-pc-cream hover:bg-[#e3d1b8] py-2 px-1 rounded-xl transition-colors font-outfit cursor-pointer"
                    >
                      Demo Coach
                    </button>
                  </div>

                  <div className="pt-3 text-center">
                    <p className="text-xs text-pc-brown-soft m-0">
                      {t('auth.noAccount', "Don't have an account?")}
                      <button 
                        type="button" 
                        onClick={() => switchMode('register')} 
                        className="text-pc-orange font-bold font-outfit uppercase tracking-wider hover:underline ml-1 cursor-pointer"
                      >
                        {t('auth.register', 'CREATE ACCOUNT')}
                      </button>
                    </p>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>
      </Container>

      <Toast 
        isVisible={toast.visible} 
        message={toast.message} 
        type={toast.type} 
        onClose={() => setToast({ ...toast, visible: false })} 
      />

      <PhoneConnectModal 
        isOpen={isPhoneModalOpen} 
        onClose={() => setIsPhoneModalOpen(false)} 
      />
    </div>
  );
};

export default AuthView;
