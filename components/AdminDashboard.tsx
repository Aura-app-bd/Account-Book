import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store/AppContext';
import { LogOut, Users, ShoppingBag, Database, Search, ChevronDown, ChevronUp } from 'lucide-react';
import { Customer, Transaction, ShopProfile } from '../types';

interface AccountData {
  profile: ShopProfile;
  customers: Customer[];
  transactions: Transaction[];
  updatedAt: string;
}

const AdminDashboard: React.FC = () => {
  const { logout, t } = useAppStore();
  const [allData, setAllData] = useState<Record<string, AccountData>>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedShop, setExpandedShop] = useState<string | null>(null);

  useEffect(() => {
    // FIX: Use TALLY_KHATA_ACCOUNTS (Uppercase) to match AppContext
    const data = localStorage.getItem('TALLY_KHATA_ACCOUNTS');
    if (data) {
      try {
        setAllData(JSON.parse(data));
      } catch (e) {
        console.error("Failed to parse DB", e);
      }
    }
  }, []);

  const accounts = Object.values(allData) as AccountData[];
  const totalShops = accounts.length;
  const totalCustomers = accounts.reduce((acc, curr) => acc + (curr.customers?.length || 0), 0);
  const totalTransactionVolume = accounts.reduce((acc, curr) => {
      const txSum = curr.transactions?.reduce((sum, t) => sum + t.amount, 0) || 0;
      return acc + txSum;
  }, 0);

  const filteredAccounts = accounts.filter(acc => 
      acc.profile.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      acc.profile.mobile.includes(searchTerm)
  );

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT' }).format(amount);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans max-w-md mx-auto shadow-2xl overflow-hidden relative">
      
      {/* Header */}
      <div className="bg-slate-800 p-4 flex justify-between items-center sticky top-0 z-30 border-b border-slate-700">
        <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center text-white">
                 <Database size={18} />
            </div>
            <div>
                <h1 className="font-bold text-lg leading-none text-white">{t('adminPanel')}</h1>
                <p className="text-xs text-slate-400">Super Admin</p>
            </div>
        </div>
        <button 
            onClick={logout}
            className="text-slate-400 hover:text-white p-1"
        >
            <LogOut size={20} />
        </button>
      </div>

      <div className="p-4 space-y-6">
          
          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                  <p className="text-slate-400 text-xs font-bold uppercase">{t('totalShops')}</p>
                  <h3 className="text-2xl font-bold text-white mt-1">{totalShops}</h3>
              </div>
              <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                  <p className="text-slate-400 text-xs font-bold uppercase">{t('systemCustomers')}</p>
                  <h3 className="text-2xl font-bold text-blue-400 mt-1">{totalCustomers}</h3>
              </div>
              <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 col-span-2">
                  <p className="text-slate-400 text-xs font-bold uppercase">{t('totalVolume')}</p>
                  <h3 className="text-3xl font-bold text-emerald-400 mt-1">{formatCurrency(totalTransactionVolume)}</h3>
              </div>
          </div>

          {/* Search */}
          <div className="relative">
              <Search className="absolute left-3 top-3 text-slate-500" size={20} />
              <input 
                  type="text" 
                  placeholder="Search shops..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 text-white pl-10 pr-4 py-3 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none placeholder-slate-500"
              />
          </div>

          {/* Shop List */}
          <div className="space-y-3 pb-10">
              <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wide">Registered Shops</h3>
              
              {filteredAccounts.map((acc, idx) => (
                  <div key={idx} className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
                      <div 
                        className="p-4 flex justify-between items-center cursor-pointer hover:bg-slate-750 transition"
                        onClick={() => setExpandedShop(expandedShop === acc.profile.mobile ? null : acc.profile.mobile)}
                      >
                          <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-slate-700 rounded-full flex items-center justify-center">
                                  <ShoppingBag size={18} className="text-slate-300"/>
                              </div>
                              <div>
                                  <h4 className="font-bold text-white">{acc.profile.name}</h4>
                                  <p className="text-xs text-slate-400">{acc.profile.mobile} • {acc.profile.type}</p>
                              </div>
                          </div>
                          <div className="flex items-center gap-3">
                               <div className="text-right">
                                   <p className="text-xs text-slate-500">Users</p>
                                   <p className="font-bold text-white">{acc.customers?.length || 0}</p>
                               </div>
                               {expandedShop === acc.profile.mobile ? <ChevronUp size={16} className="text-slate-500"/> : <ChevronDown size={16} className="text-slate-500"/>}
                          </div>
                      </div>

                      {/* Expanded Details */}
                      {expandedShop === acc.profile.mobile && (
                          <div className="bg-slate-900/50 p-4 border-t border-slate-700 text-sm">
                              <div className="grid grid-cols-2 gap-4 mb-4">
                                  <div>
                                      <p className="text-slate-500 text-xs">Total Tx Count</p>
                                      <p className="font-mono text-white">{acc.transactions?.length || 0}</p>
                                  </div>
                                  <div>
                                      <p className="text-slate-500 text-xs">Last Active</p>
                                      <p className="font-mono text-white text-xs">
                                        {acc.updatedAt ? new Date(acc.updatedAt).toLocaleDateString() : 'N/A'}
                                      </p>
                                  </div>
                              </div>
                              
                              <p className="text-xs font-bold text-slate-500 mb-2 uppercase">Top Customers</p>
                              <div className="space-y-2">
                                  {acc.customers?.slice(0, 3).map(c => (
                                      <div key={c.id} className="flex justify-between items-center bg-slate-800 p-2 rounded">
                                          <span className="text-slate-300">{c.name}</span>
                                          <span className={`${c.balance > 0 ? 'text-rose-400' : 'text-emerald-400'} font-mono`}>
                                              {c.balance}
                                          </span>
                                      </div>
                                  ))}
                                  {(!acc.customers || acc.customers.length === 0) && (
                                      <p className="text-slate-600 italic">No customers yet</p>
                                  )}
                              </div>
                          </div>
                      )}
                  </div>
              ))}
          </div>
      </div>
    </div>
  );
};

export default AdminDashboard;