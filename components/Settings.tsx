import React, { useState } from 'react';
import { useAppStore } from '../store/AppContext';
import { Shield, Lock, Trash2, ArrowLeft } from 'lucide-react';
import PinLock from './PinLock';

interface SettingsProps {
  onBack: () => void;
}

const Settings: React.FC<SettingsProps> = ({ onBack }) => {
  const { profile, updatePin, t } = useAppStore();
  const [view, setView] = useState<'MENU' | 'SETUP_PIN'>('MENU');

  const handlePinSuccess = (pin: string) => {
      updatePin(pin);
      setView('MENU');
      alert(t('pinSetupSuccess'));
  };

  const handleRemovePin = () => {
      if (confirm('Are you sure you want to remove the PIN?')) {
          updatePin(null);
      }
  };

  if (view === 'SETUP_PIN') {
      return (
          <PinLock 
            mode="SETUP" 
            onSuccess={handlePinSuccess} 
            onCancel={() => setView('MENU')} 
          />
      );
  }

  return (
    <div className="bg-white min-h-screen pb-20 md:pb-0 animate-in slide-in-from-right-10 md:animate-none">
      {/* Header */}
      <div className="bg-white sticky top-0 z-10 border-b border-gray-200 px-4 py-3 flex items-center gap-3 shadow-sm md:hidden">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-600">
          <ArrowLeft size={24} />
        </button>
        <h2 className="font-bold text-lg text-gray-800">{t('settings')}</h2>
      </div>

      <div className="p-4 md:p-8 space-y-6 max-w-2xl mx-auto">
          {/* Desktop Back Button */}
          <button onClick={onBack} className="hidden md:flex items-center gap-2 text-gray-500 hover:text-gray-800 mb-6">
              <ArrowLeft size={20} />
              <span>Back to Dashboard</span>
          </button>

          <h2 className="text-2xl font-bold text-gray-800 hidden md:block mb-6">{t('settings')}</h2>

          {/* Security Section */}
          <div>
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 px-1">{t('security')}</h3>
              
              <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
                  <div className="p-6 flex items-center justify-between border-b border-gray-50">
                      <div className="flex items-center gap-4">
                          <div className={`p-3 rounded-full ${profile.pinCode ? 'bg-emerald-100 text-emerald-600' : 'bg-gray-100 text-gray-500'}`}>
                              <Shield size={24} />
                          </div>
                          <div>
                              <p className="font-bold text-gray-800 text-lg">PIN Code Protection</p>
                              <p className="text-sm text-gray-500">{profile.pinCode ? 'Your account is secured with a PIN' : 'Add a PIN to secure your account'}</p>
                          </div>
                      </div>
                      
                      {!profile.pinCode ? (
                          <button 
                            onClick={() => setView('SETUP_PIN')}
                            className="px-6 py-2 bg-rose-600 text-white font-bold rounded-lg hover:bg-rose-700 transition"
                          >
                              {t('save')}
                          </button>
                      ) : (
                          <button 
                            onClick={handleRemovePin}
                            className="p-3 text-rose-500 bg-rose-50 rounded-lg hover:bg-rose-100 hover:text-rose-600 transition"
                            title="Remove PIN"
                          >
                              <Trash2 size={20} />
                          </button>
                      )}
                  </div>

                  {profile.pinCode && (
                      <button 
                        onClick={() => setView('SETUP_PIN')}
                        className="w-full p-6 flex items-center gap-3 text-left hover:bg-gray-50 transition-colors"
                      >
                         <Lock size={20} className="text-gray-400" />
                         <span className="font-medium text-gray-700">{t('changePin')}</span>
                      </button>
                  )}
              </div>
          </div>
      </div>
    </div>
  );
};

export default Settings;