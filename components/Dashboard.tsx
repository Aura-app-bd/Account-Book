import React from 'react';
import { useAppStore } from '../store/AppContext';
import { ArrowUpCircle, ArrowDownCircle, Users, Wallet, TrendingUp } from 'lucide-react';
import { Transaction } from '../types';

const Dashboard: React.FC = () => {
  const { stats, t, transactions, customers } = useAppStore();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT' }).format(amount);
  };

  const recentTransactions = transactions.slice(0, 10);

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      
      {/* Responsive Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Main Balance Card */}
          <div className="bg-gradient-to-br from-rose-600 to-rose-700 rounded-2xl p-6 text-white shadow-lg md:col-span-1 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Wallet size={100} />
            </div>
            <div className="flex items-center gap-2 mb-2 opacity-90 relative z-10">
            <Wallet size={20} />
            <span className="text-sm font-medium">{t('totalDue')}</span>
            </div>
            <div className="text-4xl font-bold tracking-tight relative z-10">
            {formatCurrency(stats.totalDue)}
            </div>
            <p className="text-xs text-rose-200 mt-2 opacity-80 relative z-10">
            * {t('balance')} across {customers.length} {t('customers')}
            </p>
          </div>

          {/* Sales Card */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-center">
            <div className="flex items-center gap-3 text-rose-600 mb-2">
                <div className="p-2 bg-rose-50 rounded-lg">
                    <ArrowUpCircle size={24} />
                </div>
                <span className="text-sm font-bold uppercase tracking-wide">{t('totalSales')}</span>
            </div>
            <div className="text-3xl font-bold text-gray-800 ml-1">{formatCurrency(stats.totalSales)}</div>
            <p className="text-xs text-gray-400 mt-2 ml-1">Today's total credit given</p>
          </div>

          {/* Collection Card */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-center">
            <div className="flex items-center gap-3 text-emerald-600 mb-2">
                <div className="p-2 bg-emerald-50 rounded-lg">
                    <ArrowDownCircle size={24} />
                </div>
                <span className="text-sm font-bold uppercase tracking-wide">{t('totalCollection')}</span>
            </div>
            <div className="text-3xl font-bold text-gray-800 ml-1">{formatCurrency(stats.totalCollection)}</div>
            <p className="text-xs text-gray-400 mt-2 ml-1">Today's total payment received</p>
          </div>
      </div>

      {/* Recent Activity Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div className="flex items-center gap-2">
              <TrendingUp size={20} className="text-gray-500"/>
              <h3 className="font-bold text-gray-700">{t('history')}</h3>
          </div>
          <span className="text-xs font-medium bg-gray-200 text-gray-600 px-2 py-1 rounded-full">Recent 10</span>
        </div>
        
        <div className="divide-y divide-gray-100">
          {recentTransactions.length > 0 ? (
            recentTransactions.map((tx) => {
              const customer = customers.find(c => c.id === tx.customerId);
              return (
                <div key={tx.id} className="p-4 hover:bg-gray-50 transition-colors flex justify-between items-center group">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-transform group-hover:scale-110 ${
                      tx.type === 'BAKI' ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-600'
                    }`}>
                      {tx.type === 'BAKI' ? <ArrowUpCircle size={24} /> : <ArrowDownCircle size={24} />}
                    </div>
                    <div>
                      <p className="font-bold text-gray-800 text-base">{customer?.name || 'Unknown'}</p>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                         <span>{new Date(tx.date).toLocaleDateString()}</span>
                         <span>•</span>
                         <span>{new Date(tx.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                      <div className={`font-bold text-lg ${
                        tx.type === 'BAKI' ? 'text-rose-600' : 'text-emerald-600'
                      }`}>
                        {tx.type === 'BAKI' ? '+' : '-'}{Math.abs(tx.amount)}
                      </div>
                      {tx.note && <p className="text-xs text-gray-400 hidden sm:block max-w-[150px] truncate">{tx.note}</p>}
                  </div>
                </div>
              );
            })
          ) : (
             <div className="p-12 text-center flex flex-col items-center gap-3 text-gray-400">
               <div className="bg-gray-100 p-4 rounded-full">
                   <TrendingUp size={32} className="opacity-50" />
               </div>
               <p>No recent transactions</p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;