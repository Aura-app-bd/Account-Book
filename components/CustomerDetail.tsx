import React, { useState } from 'react';
import { useAppStore } from '../store/AppContext';
import { ArrowLeft, Phone, MessageCircle, AlertTriangle, Check, Link as LinkIcon, Share2, Copy, ExternalLink, ArrowUpCircle, ArrowDownCircle, Edit2, Trash2, Printer } from 'lucide-react';
import { Transaction } from '../types';
import PinLock from './PinLock';

interface CustomerDetailProps {
  customerId: string;
  onBack: () => void;
}

const CustomerDetail: React.FC<CustomerDetailProps> = ({ customerId, onBack }) => {
  const { customers, transactions, addTransaction, editTransaction, deleteTransaction, t, profile } = useAppStore();
  const customer = customers.find(c => c.id === customerId);
  
  // Transaction Form State
  const [showForm, setShowForm] = useState<'BAKI' | 'JOMA' | null>(null);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [relatedTxId, setRelatedTxId] = useState<string | null>(null);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  
  // UI State
  const [toast, setToast] = useState<string | null>(null);
  const [showPinConfirm, setShowPinConfirm] = useState(false);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

  if (!customer) return null;

  const customerTransactions = transactions.filter(t => t.customerId === customerId);

  // Helper to execute actions (Save/Delete) with PIN check
  const executeWithPinCheck = (action: () => void) => {
      if (profile.pinCode) {
          setPendingAction(() => action);
          setShowPinConfirm(true);
      } else {
          action();
      }
  };

  const handleTransactionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !showForm) return;

    const performSubmit = () => {
        if (editingTx) {
            editTransaction(editingTx.id, parseFloat(amount), showForm, note);
            showToast(t('transactionUpdated'));
        } else {
            addTransaction(customerId, parseFloat(amount), showForm, note, relatedTxId || undefined);
            showToast(t('transactionAdded'));
        }
        resetForm();
    };

    if (editingTx) {
        // If editing, require PIN confirmation
        executeWithPinCheck(performSubmit);
    } else {
        // Adding new transaction typically doesn't require PIN unless strict mode (optional), 
        // but for now we follow standard flow (Add is free, Edit/Delete protected)
        performSubmit();
    }
  };

  const handleEditClick = (tx: Transaction) => {
      setEditingTx(tx);
      setAmount(tx.amount.toString());
      setNote(tx.note || '');
      setShowForm(tx.type);
      setRelatedTxId(tx.relatedTransactionId || null);
  };

  const handleDeleteClick = (txId: string) => {
      const confirmDelete = () => {
          if (confirm(t('confirmDelete'))) {
              executeWithPinCheck(() => {
                  deleteTransaction(txId);
                  showToast(t('transactionDeleted'));
              });
          }
      };
      confirmDelete();
  };

  const handlePinSuccess = (pin: string) => {
      if (pendingAction) {
          pendingAction();
      }
      setShowPinConfirm(false);
      setPendingAction(null);
  };

  const resetForm = () => {
      setAmount('');
      setNote('');
      setRelatedTxId(null);
      setEditingTx(null);
      setShowForm(null);
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const sendReminder = () => {
    showToast(t('reminderSent'));
  };

  const handleSettleTransaction = (tx: Transaction) => {
    setAmount(tx.amount.toString());
    const dateStr = new Date(tx.date).toLocaleDateString();
    setNote(`Ref: Baki (${dateStr})`);
    setRelatedTxId(tx.id);
    setShowForm('JOMA');
  };

  const getRelatedTransaction = (id: string) => {
    return customerTransactions.find(t => t.id === id);
  };

  const getProfileLink = () => {
    const baseUrl = window.location.href.split('#')[0];
    return `${baseUrl}#/p/${profile.mobile}/${customerId}`;
  };

  const copyProfileLink = () => {
      const link = getProfileLink();
      navigator.clipboard.writeText(link).then(() => {
          showToast(t('linkCopied'));
      });
  };

  const openProfileLink = () => {
      window.open(getProfileLink(), '_blank');
  };

  return (
    <div className="pb-24 md:pb-0 h-full flex flex-col">
      {/* Header */}
      <div className="bg-white sticky top-0 z-10 border-b border-gray-200 px-4 py-3 flex items-center gap-3 shadow-sm md:rounded-t-xl">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-full transition">
          <ArrowLeft size={24} />
        </button>
        <div className="flex-1">
          <h2 className="font-bold text-lg text-gray-800 leading-tight">{customer.name}</h2>
          <p className="text-xs text-gray-500">{customer.mobile}</p>
        </div>
        <div className="flex gap-2">
            <button className="p-2 bg-green-100 text-green-600 rounded-full hover:bg-green-200" onClick={() => window.open(`tel:${customer.mobile}`)} title="Call">
                <Phone size={20} />
            </button>
            <button className="p-2 bg-blue-100 text-blue-600 rounded-full hover:bg-blue-200" onClick={sendReminder} title="SMS">
                <MessageCircle size={20} />
            </button>
        </div>
      </div>

      <div className="flex-1 md:flex md:gap-6 md:p-6 md:bg-gray-50 overflow-hidden">
        
        {/* Left Side: Summary (Desktop) / Top (Mobile) */}
        <div className="md:w-1/3 md:min-w-[320px] space-y-4 md:space-y-6 overflow-y-auto no-scrollbar">
            {/* Summary Card */}
            <div className="m-4 md:m-0 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-center">
                <p className="text-gray-500 text-sm mb-1">{t('balance')}</p>
                <h1 className={`text-4xl font-bold ${customer.balance > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                ৳ {customer.balance}
                </h1>
                <p className="text-xs text-gray-400 mt-2">
                    {customer.balance > 0 ? t('totalDue') : 'Advanced'}
                </p>
                
                {/* Desktop Buttons (Usually Visible) */}
                <div className="hidden md:grid grid-cols-2 gap-4 mt-6">
                    <button
                        onClick={() => { resetForm(); setShowForm('BAKI'); }}
                        className="flex flex-col items-center justify-center gap-1 py-3 bg-rose-600 text-white rounded-xl shadow-lg hover:bg-rose-700 active:scale-95 transition-all"
                    >
                        <div className="flex items-center gap-2">
                            <ArrowUpCircle size={20} className="text-rose-200" />
                            <span className="font-bold">{t('baki')}</span>
                        </div>
                    </button>
                    <button
                        onClick={() => { resetForm(); setShowForm('JOMA'); }}
                        className="flex flex-col items-center justify-center gap-1 py-3 bg-emerald-600 text-white rounded-xl shadow-lg hover:bg-emerald-700 active:scale-95 transition-all"
                    >
                        <div className="flex items-center gap-2">
                            <ArrowDownCircle size={20} className="text-emerald-200" />
                            <span className="font-bold">{t('joma')}</span>
                        </div>
                    </button>
                </div>

                {customer.balance > 0 && (
                    <button 
                        onClick={sendReminder}
                        className="mt-6 flex items-center justify-center gap-2 w-full py-2.5 bg-rose-50 text-rose-700 rounded-lg text-sm font-bold border border-rose-100 hover:bg-rose-100 transition-colors"
                    >
                        <AlertTriangle size={16} />
                        {t('sendReminder')}
                    </button>
                )}
            </div>

            {/* Profile Link Section */}
            <div className="mx-4 md:mx-0">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between">
                    <div className="flex items-center gap-3 overflow-hidden">
                        <div className="bg-slate-200 p-2 rounded-lg text-slate-600">
                            <LinkIcon size={18} />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-slate-500 uppercase">{t('publicLedgerTitle')}</p>
                            <p className="text-xs text-slate-400 truncate w-full">{getProfileLink()}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button onClick={openProfileLink} className="p-2 hover:bg-slate-200 rounded-lg text-slate-600" title="Open">
                            <ExternalLink size={18} />
                        </button>
                        <button onClick={copyProfileLink} className="p-2 bg-white border border-slate-200 rounded-lg text-slate-700 shadow-sm hover:bg-slate-50" title={t('shareLink')}>
                            <Copy size={18} />
                        </button>
                    </div>
                </div>
            </div>
        </div>

        {/* Right Side: Transactions List */}
        <div className="flex-1 px-4 md:px-0 md:h-full md:flex md:flex-col overflow-hidden">
            <h3 className="text-sm font-bold text-gray-500 mb-3 uppercase tracking-wide md:mb-4">{t('history')}</h3>
            <div className="space-y-3 overflow-y-auto md:h-full md:pr-2 pb-20 md:pb-0">
            {customerTransactions.length === 0 ? (
                <div className="h-40 flex items-center justify-center text-gray-400 text-sm border-2 border-dashed border-gray-200 rounded-xl">
                    No transactions yet.
                </div>
            ) : (
                customerTransactions.map(tx => {
                    const relatedTx = tx.relatedTransactionId ? getRelatedTransaction(tx.relatedTransactionId) : null;
                    
                    return (
                        <div key={tx.id} className="bg-white p-4 rounded-xl border border-gray-100 flex justify-between items-start shadow-sm hover:shadow-md transition-shadow group">
                        <div className="flex items-start gap-4 flex-1">
                            <div className={`w-2 h-10 rounded-full mt-1 ${tx.type === 'BAKI' ? 'bg-rose-500' : 'bg-emerald-500'}`}></div>
                            <div>
                                <div className="flex items-center gap-2">
                                    <p className="text-sm font-bold text-gray-800">{tx.type === 'BAKI' ? t('bakiDesc') : t('jomaDesc')}</p>
                                    {relatedTx && (
                                        <div className="flex items-center text-[10px] text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100">
                                            <LinkIcon size={10} className="mr-1"/>
                                            Linked
                                        </div>
                                    )}
                                </div>
                                <p className="text-xs text-gray-400 mt-1">
                                {new Date(tx.date).toLocaleDateString()} • {new Date(tx.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                {tx.note && ` • ${tx.note}`}
                                </p>
                            </div>
                        </div>
                        
                        <div className="flex flex-col items-end gap-2">
                            <span className={`font-bold text-lg font-mono ${tx.type === 'BAKI' ? 'text-rose-600' : 'text-emerald-600'}`}>
                                {tx.type === 'BAKI' ? '+' : '-'}{tx.amount}
                            </span>
                            
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                {tx.type === 'BAKI' && (
                                    <button
                                        onClick={() => handleSettleTransaction(tx)}
                                        className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100"
                                        title={t('pay')}
                                    >
                                        <Check size={14} strokeWidth={3} />
                                    </button>
                                )}
                                <button 
                                    onClick={() => handleEditClick(tx)}
                                    className="p-1.5 text-gray-400 hover:bg-gray-100 hover:text-blue-600 rounded-lg transition-colors"
                                >
                                    <Edit2 size={14} />
                                </button>
                                <button 
                                    onClick={() => handleDeleteClick(tx.id)}
                                    className="p-1.5 text-gray-400 hover:bg-gray-100 hover:text-rose-600 rounded-lg transition-colors"
                                >
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        </div>
                        </div>
                    );
                })
            )}
            </div>
        </div>
      </div>

      {/* Mobile Bottom Action Bar (Hidden on Desktop) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-200 flex gap-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-20">
        <button
          onClick={() => { resetForm(); setShowForm('BAKI'); }}
          className="flex-1 bg-white text-rose-600 border-2 border-rose-100 py-3 rounded-xl font-bold hover:bg-rose-50 active:scale-95 transition-all flex flex-col items-center justify-center"
        >
          <span className="text-sm">{t('baki')}</span>
        </button>
        <button
          onClick={() => { resetForm(); setShowForm('JOMA'); }}
          className="flex-1 bg-white text-emerald-600 border-2 border-emerald-100 py-3 rounded-xl font-bold hover:bg-emerald-50 active:scale-95 transition-all flex flex-col items-center justify-center"
        >
          <span className="text-sm">{t('joma')}</span>
        </button>
      </div>

      {/* Responsive Transaction Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-end md:items-center justify-center backdrop-blur-sm p-0 md:p-4">
          <div className="bg-white w-full max-w-md md:rounded-2xl rounded-t-2xl p-6 animate-in slide-in-from-bottom-10 md:zoom-in-95 md:slide-in-from-bottom-0 shadow-2xl">
            <h3 className={`text-xl font-bold mb-4 flex items-center gap-2 ${showForm === 'BAKI' ? 'text-rose-600' : 'text-emerald-600'}`}>
              <div className={`p-2 rounded-full ${showForm === 'BAKI' ? 'bg-rose-100' : 'bg-emerald-100'}`}>
                  {showForm === 'BAKI' ? <ArrowUpCircle size={20}/> : <ArrowDownCircle size={20}/>}
              </div>
              {editingTx ? t('edit') : t('addTransaction')}: {showForm === 'BAKI' ? t('baki') : t('joma')}
            </h3>
            <form onSubmit={handleTransactionSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('amount')}</label>
                <div className="relative">
                    <span className="absolute left-4 top-3.5 text-gray-400 font-bold text-xl">৳</span>
                    <input
                    type="number"
                    required
                    autoFocus
                    className="w-full pl-10 pr-4 py-3 text-2xl font-bold border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-400 focus:outline-none"
                    placeholder="0"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('note')}</label>
                <input
                  type="text"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-400 focus:outline-none"
                  placeholder="Note (optional)..."
                  value={note}
                  onChange={e => setNote(e.target.value)}
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 py-3 border border-gray-300 rounded-lg font-medium text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`flex-1 py-3 text-white rounded-lg font-bold shadow-md hover:opacity-90 transition-opacity ${
                      showForm === 'BAKI' ? 'bg-rose-600' : 'bg-emerald-600'
                  }`}
                >
                  {editingTx ? t('update') : t('submit')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PIN Confirmation Modal */}
      {showPinConfirm && (
          <PinLock 
            mode="UNLOCK" 
            title={t('enterPinToConfirm')}
            onSuccess={handlePinSuccess} 
            onCancel={() => { setShowPinConfirm(false); setPendingAction(null); }}
          />
      )}

      {/* Toast Notification */}
      {toast && (
          <div className="fixed top-24 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white px-6 py-3 rounded-full shadow-xl z-[60] text-sm font-medium animate-in fade-in zoom-in duration-300">
              {toast}
          </div>
      )}
    </div>
  );
};

export default CustomerDetail;