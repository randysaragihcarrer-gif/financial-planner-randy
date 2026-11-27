export type Language = 'id' | 'en';

export type RouteId =
  | 'dashboard'
  | 'transaksi'
  | 'uang-masuk'
  | 'uang-keluar'
  | 'transfer-antar-rekening'
  | 'rekening-dompet'
  | 'cicilan-tagihan'
  | 'tabungan'
  | 'utang-piutang'
  | 'anggaran-bulanan'
  | 'laporan-keuangan'
  | 'analisis'
  | 'kalender'
  | 'kategori'
  | 'notifikasi'
  | 'pengaturan';

export type TransactionType = 'income' | 'expense' | 'transfer';
export type TransactionStatus = 'Berhasil' | 'Pending';

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  name: string;
  category: string;
  account: string;
  toAccount?: string;
  type: TransactionType;
  amount: number;
  status: TransactionStatus;
  note: string;
}

export interface Account {
  id: string;
  name: string;
  type: 'bank' | 'ewallet' | 'credit' | 'cash';
  numberMasked: string;
  balance: number;
  icon: string;
  color: string;
}

export interface BillItem {
  id: string;
  title: string;
  category: string;
  dueDate: string;
  amount: number;
  account: string;
  paid: boolean;
  recurring: string;
}

export interface SavingsGoal {
  id: string;
  title: string;
  currentAmount: number;
  targetAmount: number;
  targetDate: string;
  category: string;
}

export interface DebtItem {
  id: string;
  person: string;
  kind: 'utang' | 'piutang'; // utang = we owe, piutang = owed to us
  totalAmount: number;
  paidAmount: number;
  dueDate: string;
  note: string;
}

export interface BudgetItem {
  id: string;
  category: string;
  limit: number;
}

export interface CategoryItem {
  id: string;
  name: string;
  type: 'income' | 'expense';
  icon: string;
}

export interface CalendarEvent {
  id: string;
  day: number;
  month: number; // 10 for October 2024
  year: number;
  title: string;
  amountLabel?: string;
  variant: 'income' | 'expense' | 'savings' | 'meeting';
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  timeAgo: string;
  category: 'bill' | 'income' | 'security' | 'system';
  unread: boolean;
  icon: string;
}

export interface FcmDevice {
  id: string;
  name: string;
  os: string;
  token: string;
  isCurrent: boolean;
  statusText: string;
}

export interface UserProfile {
  name: string;
  username: string;
  email: string;
  phone: string;
  role: string;
  tier: string;
  uid: string;
  avatarUrl: string;
}

export interface NotificationPrefs {
  dailyReminder: boolean;
  billAlert: boolean;
  budgetWarning: boolean;
  reminderTime: string;
  timezone: string;
}
