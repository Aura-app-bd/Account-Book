import React, { useState } from 'react';
import { useAppStore } from '../store/AppContext';
import { Plus, Search, User, Phone, ChevronRight, Wallet } from 'lucide-react';

interface CustomerListProps {
  onSelectCustomer: (id: string) => void;
}

const CustomerList: React.FC<CustomerListProps> = ({ onSelectCustomer }) => {
  const { customers, t, addCustomer } = useAppStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newMobile, setNewMobile] = useState('');

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.mobile.includes(searchTerm)
  );

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newName && newMobile) {
      addCustomer(newName, newMobile);
      setNewName('');
      setNewMobile('');
      setIsAdding(false);
    }
  };

  if (isAdding) {
    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6 animate-in zoom-in-95 duration-200">
            <h2 className="text-xl font-bold mb-6 text-gray-800 text-center">{t('addCustomer')}</h2>
            <form onSubmit={handleAddSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('customerName')}</label>
                <div className="relative">
                <User className="absolute left-3 top-3 text-gray-400" size={20} />
                <input
                    type="text"
                    required
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:outline-none"
                    value={newName}
                    onChange={e => setNewName(e.target.value)}
                    placeholder="e.g. Rahim Store"
                />
                </div>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('mobileNumber')}</label>
                <div className="relative">
                <Phone className="absolute left-3 top-3 text-gray-400" size={20} />
                <input
                    type="tel"
                    required
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:outline-none"
                    value={newMobile}
                    onChange={e => setNewMobile(e.target.value)}
                    placeholder="01..."
                />
                </div>
            </div>
            <div className="flex gap-3 pt-4">
                <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="flex-1 py-3 border border-gray-300 rounded-lg font-medium text-gray-600 hover:bg-gray-50"
                >
                Cancel
                </button>
                <button
                type="submit"
                className="flex-1 py-3 bg-rose-600 text-white rounded-lg font-bold shadow-md hover:bg-rose-700"
                >
                {t('save')}
                </button>
            </div>
            </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 md:pb-0 h-full flex flex-col">
      {/* Search and Add Header */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            className="w-full pl-12 pr-4 py-3 border border-gray-200 shadow-sm rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
            placeholder={t('mobileNumber') + ' / ' + t('customerName')}
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        <button
          onClick={() => setIsAdding(true)}
          className="bg-rose-600 text-white px-6 py-3 rounded-xl shadow-md flex items-center justify-center gap-2 hover:bg-rose-700 transition font-bold"
        >
          <Plus size={24} />
          <span className="md:inline">{t('addCustomer')}</span>
        </button>
      </div>

      {/* Responsive Grid List */}
      <div className="flex-1 overflow-y-auto">
        {filteredCustomers.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-gray-400">
            <User size={48} className="mb-2 opacity-20" />
            <p>{t('emptyList')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredCustomers.map(customer => (
                <div
                key={customer.id}
                onClick={() => onSelectCustomer(customer.id)}
                className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 hover:shadow-md hover:border-rose-100 transition-all cursor-pointer group flex flex-col justify-between h-full"
                >
                <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 font-bold text-xl group-hover:bg-rose-50 group-hover:text-rose-600 transition-colors">
                            {customer.name.charAt(0)}
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-800 line-clamp-1">{customer.name}</h3>
                            <p className="text-sm text-gray-500">{customer.mobile}</p>
                        </div>
                    </div>
                </div>
                
                <div className="mt-auto border-t border-gray-50 pt-3">
                    <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-400 font-medium uppercase">{t('balance')}</span>
                        <div className={`font-bold text-lg ${customer.balance > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                            {customer.balance > 0 ? '' : ''} ৳ {Math.abs(customer.balance)}
                        </div>
                    </div>
                    <div className="flex justify-between items-center mt-1">
                         <span className={`text-[10px] px-2 py-0.5 rounded-full ${customer.balance > 0 ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'}`}>
                             {customer.balance > 0 ? 'DUE' : 'ADVANCE'}
                         </span>
                         <ChevronRight size={16} className="text-gray-300 group-hover:text-rose-400" />
                    </div>
                </div>
                </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerList;