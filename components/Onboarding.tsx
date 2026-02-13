import React, { useState } from 'react';
import { useAppStore } from '../store/AppContext';
import { Store, ShoppingBag, Smartphone, LogIn, UserPlus, Lock } from 'lucide-react';

const Onboarding: React.FC = () => {
  const { registerShop, login, t, language, setLanguage } = useAppStore();
  const [view, setView] = useState<'REGISTER' | 'LOGIN'>('REGISTER');
  
  // Register State
  const [name, setName] = useState('');
  const [type, setType] = useState('');
  const [mobile, setMobile] = useState('');

  // Login State
  const [loginMobile, setLoginMobile] = useState('');
  const [loginPin, setLoginPin] = useState('');
  const [error, setError] = useState('');

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && mobile) {
      registerShop(name, type, mobile);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginMobile) {
        const success = login(loginMobile, loginPin);
        if (!success) {
            setError(t('invalidCredentials'));
        }
    }
  };

  return (
    <div className="min-h-screen bg-rose-600 flex flex-col items-center justify-center p-6 text-white relative overflow-hidden">
      
      {/* Background Decorative Circles */}
      <div className="absolute top-[-100px] left-[-100px] w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-[-100px] right-[-100px] w-80 h-80 bg-black/10 rounded-full blur-3xl"></div>

      <div className="w-full max-w-md space-y-6 relative z-10">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="bg-white/20 p-4 rounded-full w-24 h-24 mx-auto flex items-center justify-center shadow-2xl backdrop-blur-sm">
            <Store size={48} className="text-white" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight">{t('welcome')}</h1>
          <p className="text-rose-100 opacity-80">Digital Ledger for Modern Business</p>
          
          <div className="flex justify-center gap-2 mt-6">
             <button onClick={() => setLanguage('EN')} className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${language === 'EN' ? 'bg-white text-rose-600 shadow-lg' : 'bg-rose-700/50 text-rose-200 hover:bg-rose-700'}`}>ENG</button>
             <button onClick={() => setLanguage('BN')} className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${language === 'BN' ? 'bg-white text-rose-600 shadow-lg' : 'bg-rose-700/50 text-rose-200 hover:bg-rose-700'}`}>বাংলা</button>
          </div>
        </div>

        {/* View Switcher */}
        <div className="bg-rose-800/50 p-1 rounded-xl flex backdrop-blur-sm">
            <button 
                onClick={() => { setView('REGISTER'); setError(''); }}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-bold text-sm transition-all ${view === 'REGISTER' ? 'bg-white text-rose-600 shadow-md' : 'text-rose-200 hover:text-white'}`}
            >
                <UserPlus size={18} />
                {t('register')}
            </button>
            <button 
                onClick={() => { setView('LOGIN'); setError(''); }}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-bold text-sm transition-all ${view === 'LOGIN' ? 'bg-white text-rose-600 shadow-md' : 'text-rose-200 hover:text-white'}`}
            >
                <LogIn size={18} />
                {t('login')}
            </button>
        </div>

        {view === 'REGISTER' ? (
            <form onSubmit={handleRegister} className="bg-white rounded-2xl p-8 shadow-2xl space-y-5 text-gray-800 animate-in slide-in-from-right-10 duration-300">
            <h2 className="text-center font-bold text-gray-400 uppercase tracking-wide text-xs">{t('setupProfile')}</h2>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('shopName')}</label>
                <div className="relative">
                <ShoppingBag className="absolute left-3 top-3 text-gray-400" size={20} />
                <input
                    type="text"
                    required
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:outline-none transition-shadow"
                    placeholder={language === 'BN' ? 'দোকানের নাম লিখুন' : 'Enter Shop Name'}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('shopType')}</label>
                <input
                type="text"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:outline-none transition-shadow"
                placeholder={language === 'BN' ? 'মুদি, ফার্মেসি, ইত্যাদি' : 'Grocery, Pharmacy, etc.'}
                value={type}
                onChange={(e) => setType(e.target.value)}
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('mobileNumber')}</label>
                <div className="relative">
                <Smartphone className="absolute left-3 top-3 text-gray-400" size={20} />
                <input
                    type="tel"
                    required
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:outline-none transition-shadow"
                    placeholder="017..."
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                />
                </div>
            </div>

            <button
                type="submit"
                className="w-full bg-rose-600 text-white py-3.5 rounded-lg font-bold hover:bg-rose-700 transition-colors shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 active:translate-y-0"
            >
                {t('getStarted')}
            </button>
            </form>
        ) : (
            <form onSubmit={handleLogin} className="bg-white rounded-2xl p-8 shadow-2xl space-y-5 text-gray-800 animate-in slide-in-from-left-10 duration-300">
                <h2 className="text-center font-bold text-gray-400 uppercase tracking-wide text-xs">{t('login')}</h2>
                
                {error && (
                    <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-200 text-center font-medium animate-pulse">
                        {error}
                    </div>
                )}

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('mobileNumber')}</label>
                    <div className="relative">
                    <Smartphone className="absolute left-3 top-3 text-gray-400" size={20} />
                    <input
                        type="tel"
                        required
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:outline-none transition-shadow"
                        placeholder="017..."
                        value={loginMobile}
                        onChange={(e) => setLoginMobile(e.target.value)}
                    />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('enterPin')}</label>
                    <div className="relative">
                    <Lock className="absolute left-3 top-3 text-gray-400" size={20} />
                    <input
                        type="password"
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:outline-none tracking-widest text-lg transition-shadow"
                        placeholder="****"
                        maxLength={4}
                        value={loginPin}
                        onChange={(e) => setLoginPin(e.target.value)}
                    />
                    </div>
                </div>

                <button
                    type="submit"
                    className="w-full bg-rose-600 text-white py-3.5 rounded-lg font-bold hover:bg-rose-700 transition-colors shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 active:translate-y-0"
                >
                    {t('login')}
                </button>
            </form>
        )}

      </div>
    </div>
  );
};

export default Onboarding;