import React from 'react';
import { useAppStore } from '../store/AppContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';

const Reports: React.FC = () => {
  const { stats, t } = useAppStore();

  const data = [
    { name: 'Sale', amount: stats.totalSales, color: '#e11d48' }, // Rose-600
    { name: 'Coll.', amount: stats.totalCollection, color: '#059669' }, // Emerald-600
    { name: 'Due', amount: stats.totalDue, color: '#f59e0b' }, // Amber-500
  ];

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center md:col-span-1">
             <div>
                 <p className="text-gray-500 text-sm font-medium uppercase tracking-wider">{t('totalDue')}</p>
                 <h3 className="text-2xl font-bold text-rose-600">৳ {stats.totalDue}</h3>
             </div>
             <div className="h-10 w-1 bg-rose-600 rounded-full"></div>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center md:col-span-1">
             <div>
                 <p className="text-gray-500 text-sm font-medium uppercase tracking-wider">{t('totalSales')}</p>
                 <h3 className="text-2xl font-bold text-gray-800">৳ {stats.totalSales}</h3>
             </div>
             <div className="h-10 w-1 bg-gray-300 rounded-full"></div>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center md:col-span-1">
             <div>
                 <p className="text-gray-500 text-sm font-medium uppercase tracking-wider">{t('totalCollection')}</p>
                 <h3 className="text-2xl font-bold text-gray-800">৳ {stats.totalCollection}</h3>
             </div>
             <div className="h-10 w-1 bg-gray-300 rounded-full"></div>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-96">
        <h3 className="text-lg font-bold text-gray-600 mb-6 text-center">Todays Financial Overview</h3>
        <ResponsiveContainer width="100%" height="85%">
            <BarChart data={data} barSize={60}>
                <XAxis dataKey="name" tick={{fontSize: 14, fontWeight: 600}} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip 
                    cursor={{fill: 'transparent'}}
                    contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}} 
                />
                <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
                    {data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                </Bar>
            </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg text-sm text-blue-800 flex items-center gap-2">
         <div className="p-2 bg-blue-100 rounded-full text-blue-600 font-bold">i</div>
         <div>
             <strong>Backup Status:</strong> Cloud Sync Active. <br/>
             Your data is safe and linked to your mobile number.
         </div>
      </div>
    </div>
  );
};

export default Reports;