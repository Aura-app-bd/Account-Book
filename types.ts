export type TransactionType = 'BAKI' | 'JOMA'; // Baki = Credit (Red), Joma = Payment (Green)

export interface Transaction {
  id: string;
  customerId: string;
  amount: number;
  type: TransactionType;
  date: string; // ISO string
  note?: string;
  relatedTransactionId?: string;
}

export interface Customer {
  id: string;
  name: string;
  mobile: string;
  balance: number; // Positive means they owe money (Baki)
  lastTransactionDate?: string;
}

export interface ShopProfile {
  name: string;
  type: string;
  mobile: string;
  isOnboarded: boolean;
  pinCode?: string; // 4 digit pin
}

export type Language = 'EN' | 'BN';

export interface DashboardStats {
  totalSales: number; // Sum of all Baki
  totalCollection: number; // Sum of all Joma
  totalDue: number; // Current total outstanding balance
}