import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Customer, ShopProfile, Transaction, Language, DashboardStats } from '../types';
import { MOCK_CUSTOMERS, TRANSLATIONS } from '../constants';

interface AppContextType {
  customers: Customer[];
  transactions: Transaction[];
  profile: ShopProfile;
  language: Language;
  stats: DashboardStats;
  isLocked: boolean;
  isAdmin: boolean;
  addCustomer: (name: string, mobile: string) => void;
  addTransaction: (customerId: string, amount: number, type: 'BAKI' | 'JOMA', note?: string, relatedTransactionId?: string) => void;
  editTransaction: (id: string, amount: number, type: 'BAKI' | 'JOMA', note?: string) => void;
  deleteTransaction: (id: string) => void;
  registerShop: (name: string, type: string, mobile: string) => void;
  login: (mobile: string, pin?: string) => boolean;
  logout: () => void;
  setLanguage: (lang: Language) => void;
  updatePin: (pin: string | null) => void;
  unlockApp: (pin: string) => boolean;
  t: (key: keyof typeof TRANSLATIONS.EN) => string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Local Storage Key
const STORAGE_KEY = 'TALLY_KHATA_ACCOUNTS';
const LAST_USER_KEY = 'TALLY_KHATA_LAST_USER';

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // State
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [profile, setProfile] = useState<ShopProfile>({
    name: '',
    type: '',
    mobile: '',
    isOnboarded: false,
  });
  const [language, setLanguage] = useState<Language>('BN'); // Default to Bengali
  const [stats, setStats] = useState<DashboardStats>({
    totalSales: 0,
    totalCollection: 0,
    totalDue: 0,
  });
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);

  // Initial Load: Check if there was a last logged in user and if they have a PIN
  useEffect(() => {
    const lastUserMobile = localStorage.getItem(LAST_USER_KEY);
    if (lastUserMobile) {
      // Special check for persistent admin session (optional, usually admin logs out)
      if (lastUserMobile === '00000') {
          setIsAdmin(true);
          setProfile({ name: 'Admin', type: 'System', mobile: '00000', isOnboarded: true });
          return;
      }

      const allAccounts = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      const userData = allAccounts[lastUserMobile];
      
      if (userData) {
        setProfile(userData.profile);
        setCustomers(userData.customers || []);
        setTransactions(userData.transactions || []);
        
        // If user has a PIN, lock the app immediately
        if (userData.profile.pinCode) {
          setIsLocked(true);
        }
      }
    }
  }, []);

  // Calculate stats whenever data changes
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    
    let sales = 0;
    let collection = 0;
    
    transactions.forEach(t => {
      const tDate = t.date.split('T')[0];
      if (tDate === today) {
        if (t.type === 'BAKI') sales += t.amount;
        if (t.type === 'JOMA') collection += t.amount;
      }
    });

    const totalDue = customers.reduce((acc, curr) => acc + curr.balance, 0);

    setStats({
      totalSales: sales,
      totalCollection: collection,
      totalDue: totalDue
    });
  }, [customers, transactions]);

  // Persist data whenever it changes (Skip for Admin)
  useEffect(() => {
    if (profile.isOnboarded && profile.mobile && !isAdmin) {
      const allAccounts = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      
      allAccounts[profile.mobile] = {
        profile,
        customers,
        transactions,
        updatedAt: new Date().toISOString()
      };

      localStorage.setItem(STORAGE_KEY, JSON.stringify(allAccounts));
      localStorage.setItem(LAST_USER_KEY, profile.mobile);
    }
  }, [customers, transactions, profile, isAdmin]);

  // Actions
  const addCustomer = (name: string, mobile: string) => {
    const newCustomer: Customer = {
      id: Date.now().toString(),
      name,
      mobile,
      balance: 0,
    };
    setCustomers(prev => [...prev, newCustomer]);
  };

  const addTransaction = (customerId: string, amount: number, type: 'BAKI' | 'JOMA', note?: string, relatedTransactionId?: string) => {
    const newTx: Transaction = {
      id: Date.now().toString(),
      customerId,
      amount,
      type,
      date: new Date().toISOString(),
      note,
      relatedTransactionId,
    };

    setTransactions(prev => {
        const updated = [newTx, ...prev];
        return updated;
    });

    setCustomers(prev => prev.map(c => {
      if (c.id === customerId) {
        const newBalance = type === 'BAKI' 
          ? c.balance + amount 
          : c.balance - amount;
        return { ...c, balance: newBalance, lastTransactionDate: newTx.date };
      }
      return c;
    }));
  };

  const recalculateBalance = (customerId: string, allTxs: Transaction[]) => {
      const customerTxs = allTxs.filter(t => t.customerId === customerId);
      const newBalance = customerTxs.reduce((acc, curr) => {
          return curr.type === 'BAKI' ? acc + curr.amount : acc - curr.amount;
      }, 0);
      
      const sorted = [...customerTxs].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      const lastTxDate = sorted.length > 0 ? sorted[0].date : undefined;

      setCustomers(prev => prev.map(c => {
        if (c.id === customerId) {
          return { ...c, balance: newBalance, lastTransactionDate: lastTxDate || c.lastTransactionDate };
        }
        return c;
      }));
  };

  const editTransaction = (id: string, amount: number, type: 'BAKI' | 'JOMA', note?: string) => {
      setTransactions(prev => {
          const updated = prev.map(t => t.id === id ? { ...t, amount, type, note } : t);
          const tx = prev.find(t => t.id === id);
          if (tx) {
             // We use 'updated' here because setTransactions setState is async but we are passing the calculated array value
             recalculateBalance(tx.customerId, updated);
          }
          return updated;
      });
  };

  const deleteTransaction = (id: string) => {
      const tx = transactions.find(t => t.id === id);
      if (!tx) return;
      
      const updatedTxs = transactions.filter(t => t.id !== id);
      setTransactions(updatedTxs);
      recalculateBalance(tx.customerId, updatedTxs);
  };

  const registerShop = (name: string, type: string, mobile: string) => {
    const newProfile = { name, type, mobile, isOnboarded: true };
    setProfile(newProfile);
    setCustomers(MOCK_CUSTOMERS); 
    setTransactions([]);
    setIsLocked(false);
  };

  const login = (mobile: string, pin?: string): boolean => {
    // Admin Login Backdoor
    if (mobile === '00000') {
        setIsAdmin(true);
        setProfile({ name: 'System Admin', type: 'Super User', mobile: '00000', isOnboarded: true });
        localStorage.setItem(LAST_USER_KEY, '00000');
        setIsLocked(false);
        return true;
    }

    const allAccounts = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    const userData = allAccounts[mobile];

    if (userData) {
        // If user has a PIN, verify it
        if (userData.profile.pinCode && userData.profile.pinCode !== pin) {
            return false;
        }

        // Login Success
        setIsAdmin(false);
        setProfile(userData.profile);
        setCustomers(userData.customers || []);
        setTransactions(userData.transactions || []);
        setIsLocked(false); 
        return true;
    }
    return false;
  };

  const logout = () => {
    setProfile({
        name: '',
        type: '',
        mobile: '',
        isOnboarded: false
    });
    setCustomers([]);
    setTransactions([]);
    setIsLocked(false);
    setIsAdmin(false);
    localStorage.removeItem(LAST_USER_KEY);
  };

  const updatePin = (pin: string | null) => {
      setProfile(prev => ({
          ...prev,
          pinCode: pin || undefined
      }));
  };

  const unlockApp = (pin: string): boolean => {
      if (profile.pinCode === pin) {
          setIsLocked(false);
          return true;
      }
      return false;
  };

  const t = (key: keyof typeof TRANSLATIONS.EN) => {
    return TRANSLATIONS[language][key] || key;
  };

  return (
    <AppContext.Provider value={{
      customers,
      transactions,
      profile,
      language,
      stats,
      isLocked,
      isAdmin,
      addCustomer,
      addTransaction,
      editTransaction,
      deleteTransaction,
      registerShop,
      login,
      logout,
      setLanguage,
      updatePin,
      unlockApp,
      t
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppStore = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppStore must be used within AppProvider');
  return context;
};