import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ShopProfile, Customer, Transaction, Language } from '../types';
import { ArrowUpCircle, ArrowDownCircle, Printer, Globe, Store } from 'lucide-react';
import { TRANSLATIONS } from '../constants';

const PublicCustomerProfile: React.FC = () => {
  const { shopMobile, customerId } = useParams<{ shopMobile: string; customerId: string }>();
  const [data, setData] = useState<{
    profile: ShopProfile;
    customer: Customer;
    transactions: Transaction[];
  } | null>(null);
  
  const [loading, setLoading] = useState(true);
  const [language, setLanguage] = useState<Language>('BN'); // Default to Bangla for public view

  const t = (key: keyof typeof TRANSLATIONS.EN) => {
    return TRANSLATIONS[language][key] || key;
  };

  useEffect(() => {
    if (shopMobile && customerId) {
       // FIX: Use TALLY_KHATA_ACCOUNTS (Uppercase) to match AppContext
       const allData = localStorage.getItem('TALLY_KHATA_ACCOUNTS');
       if (allData) {
           try {
               const accounts = JSON.parse(allData);
               const shopData = accounts[shopMobile];
               
               if (shopData) {
                   const customer = (shopData.customers || []).find((c: Customer) => c.id === customerId);
                   if (customer) {
                       const shopTransactions = shopData.transactions || [];
                       const transactions = shopTransactions.filter((t: Transaction) => t.customerId === customerId);
                       // Sort transactions by date descending (newest first)
                       transactions.sort((a: Transaction, b: Transaction) => new Date(b.date).getTime() - new Date(a.date).getTime());
                       
                       setData({
                           profile: shopData.profile,
                           customer,
                           transactions
                       });
                   }
               }
           } catch (e) {
               console.error("Failed to load public profile data", e);
           }
       }
    }
    setLoading(false);
  }, [shopMobile, customerId]);

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-gray-100"><div className="w-8 h-8 border-4 border-rose-600 border-t-transparent rounded-full animate-spin"></div></div>;
  
  if (!data) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-4 text-center">
        <Store size={48} className="text-gray-300 mb-4" />
        <h2 className="text-xl font-bold text-gray-700">{t('notFound')}</h2>
        <p className="text-gray-500 mt-2">The link might be incorrect or the data is not available on this device.</p>
    </div>
  );

  const { profile, customer, transactions } = data;

  const totalBaki = transactions.filter(t => t.type === 'BAKI').reduce((sum, t) => sum + t.amount, 0);
  const totalJoma = transactions.filter(t => t.type === 'JOMA').reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="min-h-screen bg-gray-100 p-4 font-sans pb-20">
        <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-xl overflow-hidden print:shadow-none">
            {/* Header */}
            <div className="bg-slate-800 p-6 text-white relative print:bg-white print:text-black print:border-b-2 print:border-black">
                <div className="flex justify-between items-start">
                    <div className="text-center w-full">
                        <h1 className="text-2xl font-bold mb-1">{t('publicLedgerTitle')}</h1>
                        <p className="opacity-80 text-sm">{new Date().toLocaleDateString()}</p>
                    </div>
                </div>
                {/* Language Toggle */}
                <button 
                    onClick={() => setLanguage(language === 'EN' ? 'BN' : 'EN')}
                    className="absolute top-4 right-4 flex items-center gap-1 text-xs bg-white/20 px-2 py-1.5 rounded-full hover:bg-white/30 transition print:hidden"
                >
                    <Globe size={12} />
                    {language}
                </button>
            </div>

            <div className="p-6">
                {/* Shop & Customer Info */}
                <div className="flex flex-col md:flex-row justify-between gap-6 mb-8 border-b border-gray-100 pb-6 print:flex-row">
                    <div className="flex-1">
                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">
                            {t('shopDetails')}
                        </h3>
                        <p className="text-xl font-bold text-gray-800">{profile.name}</p>
                        <p className="text-gray-600 font-mono">{profile.mobile}</p>
                        <p className="text-sm text-gray-500">{profile.type}</p>
                    </div>
                    <div className="flex-1 md:text-right print:text-right">
                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">
                             {t('customerDetails')}
                        </h3>
                        <p className="text-xl font-bold text-gray-800">{customer.name}</p>
                        <p className="text-gray-600 font-mono">{customer.mobile}</p>
                    </div>
                </div>

                {/* Balance Card */}
                <div className="bg-gray-50 rounded-xl p-6 text-center mb-8 border border-gray-200 print:border-black">
                    <p className="text-gray-500 font-medium mb-1 uppercase tracking-wide text-xs">
                        {t('balance')}
                    </p>
                    <h2 className={`text-4xl font-bold ${customer.balance > 0 ? 'text-rose-600' : 'text-emerald-600'} print:text-black`}>
                        ৳ {customer.balance}
                    </h2>
                    <p className="text-xs text-gray-400 mt-2 font-bold uppercase">
                        {customer.balance > 0 
                          ? t('totalDue')
                          : 'Advanced Paid'}
                    </p>
                    
                    {/* Lifetime Stats */}
                    <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-gray-200">
                        <div>
                            <p className="text-xs text-gray-400 uppercase">Lifetime Credit</p>
                            <p className="font-bold text-rose-600">৳ {totalBaki}</p>
                        </div>
                        <div>
                             <p className="text-xs text-gray-400 uppercase">Lifetime Paid</p>
                             <p className="font-bold text-emerald-600">৳ {totalJoma}</p>
                        </div>
                    </div>
                </div>

                {/* Transactions Table */}
                <div className="mb-8">
                     <h3 className="font-bold text-gray-700 mb-4 flex items-center justify-between">
                        <span>{t('history')}</span>
                        <span className="text-xs font-normal text-gray-400 bg-gray-100 px-2 py-1 rounded-full">{transactions.length} Transactions</span>
                     </h3>
                     <div className="space-y-3">
                         {transactions.length === 0 ? (
                             <p className="text-center text-gray-400 italic">No transactions found.</p>
                         ) : (
                             transactions.map(tx => (
                                 <div key={tx.id} className="flex items-center justify-between p-3 bg-white border border-gray-100 rounded-lg shadow-sm print:border-gray-300 print:shadow-none">
                                     <div className="flex items-center gap-3">
                                         <div className={`p-2 rounded-full ${tx.type === 'BAKI' ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-600'} print:hidden`}>
                                             {tx.type === 'BAKI' ? <ArrowUpCircle size={18} /> : <ArrowDownCircle size={18} />}
                                         </div>
                                         <div>
                                             <p className="font-bold text-sm text-gray-800">
                                                 {tx.type === 'BAKI' 
                                                    ? t('bakiDesc')
                                                    : t('jomaDesc')
                                                 }
                                             </p>
                                             <p className="text-xs text-gray-500">
                                                 {new Date(tx.date).toLocaleDateString()} • {new Date(tx.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                             </p>
                                             {tx.note && <p className="text-xs text-gray-400 mt-0.5 italic">"{tx.note}"</p>}
                                         </div>
                                     </div>
                                     <span className={`font-mono font-bold ${tx.type === 'BAKI' ? 'text-rose-600' : 'text-emerald-600'} print:text-black`}>
                                         {tx.type === 'BAKI' ? '+' : '-'}{tx.amount}
                                     </span>
                                 </div>
                             ))
                         )}
                     </div>
                </div>

                {/* Footer */}
                <div className="text-center pt-6 border-t border-gray-100 print:hidden">
                    <button onClick={() => window.print()} className="inline-flex items-center gap-2 bg-slate-800 text-white px-6 py-2 rounded-full hover:bg-slate-700 transition font-medium shadow-lg">
                        <Printer size={16} />
                        {t('print')} / PDF
                    </button>
                    <div className="mt-6 flex items-center justify-center gap-2 text-rose-600 font-bold opacity-50">
                        <span>{t('poweredBy')}</span>
                    </div>
                </div>
                
                {/* Print Only Footer */}
                <div className="hidden print:block text-center mt-8 text-xs text-gray-400">
                    Generated by Account Book Digital Ledger
                </div>
            </div>
        </div>
    </div>
  );
};

export default PublicCustomerProfile;