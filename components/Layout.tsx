import React, { useState } from 'react';
import { useAppStore } from '../store/AppContext';
import BottomNav from './BottomNav';
import Dashboard from './Dashboard';
import CustomerList from './CustomerList';
import Reports from './Reports';
import AIAssistant from './AIAssistant';
import CustomerDetail from './CustomerDetail';
import Onboarding from './Onboarding';
import PinLock from './PinLock';
import Settings from './Settings';
import AdminDashboard from './AdminDashboard';
import { Menu, Globe, LogOut, Settings as SettingsIcon, LayoutDashboard, Users, PieChart, MessageSquareText, Store } from 'lucide-react';

const Layout: React.FC = () => {
  const { profile, language, setLanguage, logout, t, isLocked, isAdmin } = useAppStore();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);

  // 0. Check Admin
  if (isAdmin) {
      return <AdminDashboard />;
  }

  // 1. Check Onboarding
  if (!profile.isOnboarded) {
    return <Onboarding />;
  }

  // 2. Check Security Lock
  if (isLocked) {
      return (
          <PinLock 
            mode="UNLOCK" 
            onSuccess={() => {/* State updates in AppContext automatically */}} 
          />
      );
  }

  // 3. Show Settings View
  if (showSettings) {
      return <Settings onBack={() => setShowSettings(false)} />;
  }

  // 4. Handle detailed customer view
  if (selectedCustomerId) {
    return (
      <CustomerDetail
        customerId={selectedCustomerId}
        onBack={() => setSelectedCustomerId(null)}
      />
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'customers':
        return <CustomerList onSelectCustomer={setSelectedCustomerId} />;
      case 'reports':
        return <Reports />;
      case 'assistant':
        return <AIAssistant />;
      default:
        return <Dashboard />;
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'dashboard', icon: LayoutDashboard },
    { id: 'customers', label: 'customers', icon: Users },
    { id: 'reports', label: 'reports', icon: PieChart },
    { id: 'assistant', label: 'assistant', icon: MessageSquareText },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      
      {/* Desktop Sidebar Navigation (Hidden on Mobile) */}
      <div className="hidden md:flex flex-col w-64 bg-slate-900 text-white fixed h-full z-40">
        <div className="p-6 flex items-center gap-3 border-b border-slate-800">
            <div className="w-10 h-10 bg-rose-600 rounded-lg flex items-center justify-center text-white">
                <Store size={24} />
            </div>
            <div>
                <h1 className="font-bold text-lg leading-tight">Account Book</h1>
                <p className="text-xs text-slate-400">Digital Ledger</p>
            </div>
        </div>
        
        <div className="flex-1 py-6 px-3 space-y-2">
            {navItems.map(item => (
                <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                        activeTab === item.id 
                        ? 'bg-rose-600 text-white shadow-lg' 
                        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                    }`}
                >
                    <item.icon size={20} />
                    <span className="font-medium">{t(item.label as any)}</span>
                </button>
            ))}
        </div>

        <div className="p-4 border-t border-slate-800">
            <div className="bg-slate-800 rounded-xl p-4 mb-4">
                <p className="text-xs text-slate-400 mb-1">{t('shopName')}</p>
                <p className="font-bold truncate">{profile.name}</p>
                <p className="text-xs text-slate-500">{profile.mobile}</p>
            </div>
            <button 
                onClick={logout}
                className="w-full flex items-center justify-center gap-2 text-rose-400 hover:text-rose-300 py-2"
            >
                <LogOut size={18} />
                <span>{t('logout')}</span>
            </button>
        </div>
      </div>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col md:ml-64 transition-all duration-300">
        
        {/* Top Bar (Mobile & Desktop) */}
        <div className="bg-rose-600 md:bg-white md:border-b md:border-gray-200 text-white md:text-gray-800 p-4 flex justify-between items-center sticky top-0 z-30 shadow-md md:shadow-sm">
            <div className="flex items-center gap-3 md:hidden">
                <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                    <Menu size={20} />
                </div>
                <div>
                    <h1 className="font-bold text-lg leading-none">{profile.name || 'Account Book'}</h1>
                    <p className="text-xs text-rose-100 opacity-80">{profile.type}</p>
                </div>
            </div>
            
            {/* Desktop Title */}
            <h2 className="hidden md:block text-xl font-bold text-gray-800 px-4">
                {t(activeTab as any)}
            </h2>

            <div className="flex items-center gap-2 px-2">
                <button 
                    onClick={() => setLanguage(language === 'EN' ? 'BN' : 'EN')}
                    className="flex items-center gap-1 text-xs bg-black/20 md:bg-gray-100 md:text-gray-700 px-3 py-1.5 rounded-full hover:bg-black/30 md:hover:bg-gray-200 transition font-medium"
                >
                    <Globe size={14} />
                    {language}
                </button>
                <button 
                    onClick={() => setShowSettings(true)}
                    className="text-white/80 md:text-gray-500 hover:text-white md:hover:text-rose-600 p-2 rounded-full hover:bg-black/10 md:hover:bg-rose-50 transition"
                    title={t('settings')}
                >
                    <SettingsIcon size={20} />
                </button>
            </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full h-full min-h-[calc(100vh-80px)]">
            {renderContent()}
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <BottomNav currentTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
};

export default Layout;