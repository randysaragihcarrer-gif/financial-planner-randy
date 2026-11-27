import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_ACCOUNTS,
  INITIAL_BILLS,
  INITIAL_BUDGETS,
  INITIAL_CATEGORIES,
  INITIAL_DEBTS,
  INITIAL_DEVICES,
  INITIAL_EVENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PREFS,
  INITIAL_PROFILE,
  INITIAL_SAVINGS,
  INITIAL_TRANSACTIONS,
} from '../data/initialData';
import { TRANSLATIONS } from '../i18n/translations';
import {
  Account,
  BillItem,
  BudgetItem,
  CalendarEvent,
  CategoryItem,
  DebtItem,
  FcmDevice,
  Language,
  NotificationItem,
  NotificationPrefs,
  RouteId,
  SavingsGoal,
  Transaction,
  TransactionType,
  UserProfile,
} from '../types/finance';

interface StoredState {
  transactions: Transaction[];
  accounts: Account[];
  bills: BillItem[];
  savings: SavingsGoal[];
  debts: DebtItem[];
  budgets: BudgetItem[];
  categories: CategoryItem[];
  events: CalendarEvent[];
  notifications: NotificationItem[];
  devices: FcmDevice[];
  profile: UserProfile;
  prefs: NotificationPrefs;
  lang: Language;
}

const STORAGE_KEY = 'fintech_randy_ledger_v1';

function loadStoredState(): StoredState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredState>;
      return {
        transactions: parsed.transactions ?? INITIAL_TRANSACTIONS,
        accounts: parsed.accounts ?? INITIAL_ACCOUNTS,
        bills: parsed.bills ?? INITIAL_BILLS,
        savings: parsed.savings ?? INITIAL_SAVINGS,
        debts: parsed.debts ?? INITIAL_DEBTS,
        budgets: parsed.budgets ?? INITIAL_BUDGETS,
        categories: parsed.categories ?? INITIAL_CATEGORIES,
        events: parsed.events ?? INITIAL_EVENTS,
        notifications: parsed.notifications ?? INITIAL_NOTIFICATIONS,
        devices: parsed.devices ?? INITIAL_DEVICES,
        profile: parsed.profile ?? INITIAL_PROFILE,
        prefs: parsed.prefs ?? INITIAL_PREFS,
        lang: parsed.lang ?? 'id',
      };
    }
  } catch {
    // ignore corrupted storage
  }
  return {
    transactions: INITIAL_TRANSACTIONS,
    accounts: INITIAL_ACCOUNTS,
    bills: INITIAL_BILLS,
    savings: INITIAL_SAVINGS,
    debts: INITIAL_DEBTS,
    budgets: INITIAL_BUDGETS,
    categories: INITIAL_CATEGORIES,
    events: INITIAL_EVENTS,
    notifications: INITIAL_NOTIFICATIONS,
    devices: INITIAL_DEVICES,
    profile: INITIAL_PROFILE,
    prefs: INITIAL_PREFS,
    lang: 'id',
  };
}

interface QuickAddConfig {
  open: boolean;
  defaultType: TransactionType;
}

interface FinanceContextValue {
  isAuthenticated: boolean;
  login: () => void;
  logout: () => void;
  activeRoute: RouteId;
  setActiveRoute: (route: RouteId) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (v: boolean) => void;
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string) => string;

  // Data
  transactions: Transaction[];
  accounts: Account[];
  bills: BillItem[];
  savings: SavingsGoal[];
  debts: DebtItem[];
  budgets: BudgetItem[];
  categories: CategoryItem[];
  events: CalendarEvent[];
  notifications: NotificationItem[];
  devices: FcmDevice[];
  profile: UserProfile;
  prefs: NotificationPrefs;

  // Computed
  totalBalance: number;
  octoberIncome: number;
  octoberExpense: number;
  octoberNet: number;
  totalSavings: number;
  totalLiabilities: number;
  unreadNotificationsCount: number;

  // Actions
  quickAdd: QuickAddConfig;
  openQuickAdd: (defaultType?: TransactionType) => void;
  closeQuickAdd: () => void;
  addTransaction: (tx: Omit<Transaction, 'id'>) => void;
  deleteTransaction: (id: string) => void;
  toggleTransactionStatus: (id: string) => void;
  transferFunds: (fromAccName: string, toAccName: string, amount: number, note: string, date: string) => void;
  addAccount: (acc: Omit<Account, 'id'>) => void;
  payBill: (billId: string) => void;
  addBill: (bill: Omit<BillItem, 'id'>) => void;
  depositSavings: (goalId: string, amount: number, fromAccount: string) => void;
  addSavingsGoal: (goal: Omit<SavingsGoal, 'id'>) => void;
  recordDebtPayment: (debtId: string, amount: number, account: string) => void;
  addDebt: (debt: Omit<DebtItem, 'id'>) => void;
  updateBudgetLimit: (id: string, limit: number) => void;
  addCategory: (cat: Omit<CategoryItem, 'id'>) => void;
  addCalendarEvent: (ev: Omit<CalendarEvent, 'id'>) => void;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
  revokeDevice: (id: string) => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  updatePrefs: (patch: Partial<NotificationPrefs>) => void;
  resetAllData: () => void;

  // Toast
  toastMsg: string | null;
  showToast: (msg: string) => void;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = useMemo(() => loadStoredState(), []);
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [activeRoute, setActiveRoute] = useState<RouteId>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [transactions, setTransactions] = useState<Transaction[]>(initial.transactions);
  const [accounts, setAccounts] = useState<Account[]>(initial.accounts);
  const [bills, setBills] = useState<BillItem[]>(initial.bills);
  const [savings, setSavings] = useState<SavingsGoal[]>(initial.savings);
  const [debts, setDebts] = useState<DebtItem[]>(initial.debts);
  const [budgets, setBudgets] = useState<BudgetItem[]>(initial.budgets);
  const [categories, setCategories] = useState<CategoryItem[]>(initial.categories);
  const [events, setEvents] = useState<CalendarEvent[]>(initial.events);
  const [notifications, setNotifications] = useState<NotificationItem[]>(initial.notifications);
  const [devices, setDevices] = useState<FcmDevice[]>(initial.devices);
  const [profile, setProfile] = useState<UserProfile>(initial.profile);
  const [prefs, setPrefs] = useState<NotificationPrefs>(initial.prefs);
  const [lang, setLang] = useState<Language>(initial.lang);

  const [quickAdd, setQuickAdd] = useState<QuickAddConfig>({ open: false, defaultType: 'expense' });
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      const payload: StoredState = {
        transactions,
        accounts,
        bills,
        savings,
        debts,
        budgets,
        categories,
        events,
        notifications,
        devices,
        profile,
        prefs,
        lang,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore quota errors
    }
  }, [
    transactions,
    accounts,
    bills,
    savings,
    debts,
    budgets,
    categories,
    events,
    notifications,
    devices,
    profile,
    prefs,
    lang,
  ]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
  };

  useEffect(() => {
    if (!toastMsg) return;
    const timer = setTimeout(() => setToastMsg(null), 3200);
    return () => clearTimeout(timer);
  }, [toastMsg]);

  const t = (key: string) => TRANSLATIONS[lang][key] ?? TRANSLATIONS.id[key] ?? key;

  const login = () => {
    setIsAuthenticated(true);
    setActiveRoute('dashboard');
    showToast(lang === 'en' ? 'Signed in as Randy (Pro Member)' : 'Berhasil masuk sebagai Randy (Pro Member)');
  };

  const logout = () => {
    setIsAuthenticated(false);
    setMobileMenuOpen(false);
  };

  const openQuickAdd = (defaultType: TransactionType = 'expense') => {
    setQuickAdd({ open: true, defaultType });
  };

  const closeQuickAdd = () => {
    setQuickAdd((prev) => ({ ...prev, open: false }));
  };

  const addTransaction = (tx: Omit<Transaction, 'id'>) => {
    const newTx: Transaction = { ...tx, id: `tx-${Date.now()}` };
    setTransactions((prev) => [newTx, ...prev]);

    if (tx.type === 'income') {
      setAccounts((prev) =>
        prev.map((a) => (a.name === tx.account ? { ...a, balance: a.balance + tx.amount } : a))
      );
    } else if (tx.type === 'expense') {
      setAccounts((prev) =>
        prev.map((a) => (a.name === tx.account ? { ...a, balance: a.balance - tx.amount } : a))
      );
    } else if (tx.type === 'transfer' && tx.toAccount) {
      setAccounts((prev) =>
        prev.map((a) => {
          if (a.name === tx.account) return { ...a, balance: a.balance - tx.amount };
          if (a.name === tx.toAccount) return { ...a, balance: a.balance + tx.amount };
          return a;
        })
      );
    }

    showToast(
      lang === 'en'
        ? `Transaction "${tx.name}" recorded`
        : `Transaksi "${tx.name}" berhasil dicatat`
    );
  };

  const deleteTransaction = (id: string) => {
    const target = transactions.find((item) => item.id === id);
    if (!target) return;
    setTransactions((prev) => prev.filter((item) => item.id !== id));
    if (target.type === 'income') {
      setAccounts((prev) =>
        prev.map((a) => (a.name === target.account ? { ...a, balance: a.balance - target.amount } : a))
      );
    } else if (target.type === 'expense') {
      setAccounts((prev) =>
        prev.map((a) => (a.name === target.account ? { ...a, balance: a.balance + target.amount } : a))
      );
    }
    showToast(lang === 'en' ? 'Transaction removed' : 'Transaksi berhasil dihapus');
  };

  const toggleTransactionStatus = (id: string) => {
    setTransactions((prev) =>
      prev.map((tx) =>
        tx.id === id
          ? { ...tx, status: tx.status === 'Berhasil' ? 'Pending' : 'Berhasil' }
          : tx
      )
    );
  };

  const transferFunds = (
    fromAccName: string,
    toAccName: string,
    amount: number,
    note: string,
    date: string
  ) => {
    if (fromAccName === toAccName || amount <= 0) return;
    addTransaction({
      date,
      name: `Transfer ${fromAccName} → ${toAccName}`,
      category: 'Transfer',
      account: fromAccName,
      toAccount: toAccName,
      type: 'transfer',
      amount,
      status: 'Berhasil',
      note: note || 'Transfer antar rekening',
    });
  };

  const addAccount = (acc: Omit<Account, 'id'>) => {
    setAccounts((prev) => [...prev, { ...acc, id: `acc-${Date.now()}` }]);
    showToast(lang === 'en' ? `Account "${acc.name}" added` : `Rekening "${acc.name}" ditambahkan`);
  };

  const payBill = (billId: string) => {
    const target = bills.find((b) => b.id === billId);
    if (!target || target.paid) return;
    setBills((prev) => prev.map((b) => (b.id === billId ? { ...b, paid: true } : b)));
    addTransaction({
      date: '2024-10-24',
      name: `Bayar ${target.title}`,
      category: target.category,
      account: target.account,
      type: 'expense',
      amount: target.amount,
      status: 'Berhasil',
      note: 'Pembayaran tagihan terjadwal',
    });
  };

  const addBill = (bill: Omit<BillItem, 'id'>) => {
    setBills((prev) => [{ ...bill, id: `bill-${Date.now()}` }, ...prev]);
    showToast(lang === 'en' ? 'Bill schedule added' : 'Jadwal tagihan ditambahkan');
  };

  const depositSavings = (goalId: string, amount: number, fromAccount: string) => {
    const goal = savings.find((s) => s.id === goalId);
    if (!goal || amount <= 0) return;
    setSavings((prev) =>
      prev.map((s) => (s.id === goalId ? { ...s, currentAmount: s.currentAmount + amount } : s))
    );
    setAccounts((prev) =>
      prev.map((a) => (a.name === fromAccount ? { ...a, balance: a.balance - amount } : a))
    );
    showToast(
      lang === 'en'
        ? `Deposited to "${goal.title}"`
        : `Setoran ke "${goal.title}" berhasil dicatat`
    );
  };

  const addSavingsGoal = (goal: Omit<SavingsGoal, 'id'>) => {
    setSavings((prev) => [...prev, { ...goal, id: `sav-${Date.now()}` }]);
    showToast(lang === 'en' ? 'Savings goal created' : 'Target tabungan baru dibuat');
  };

  const recordDebtPayment = (debtId: string, amount: number, account: string) => {
    const target = debts.find((d) => d.id === debtId);
    if (!target || amount <= 0) return;
    setDebts((prev) =>
      prev.map((d) =>
        d.id === debtId
          ? { ...d, paidAmount: Math.min(d.totalAmount, d.paidAmount + amount) }
          : d
      )
    );
    addTransaction({
      date: '2024-10-24',
      name:
        target.kind === 'piutang'
          ? `Pembayaran Piutang dari ${target.person}`
          : `Cicilan Utang ke ${target.person}`,
      category: target.kind === 'piutang' ? 'Piutang' : 'Lainnya',
      account,
      type: target.kind === 'piutang' ? 'income' : 'expense',
      amount,
      status: 'Berhasil',
      note: target.note,
    });
  };

  const addDebt = (debt: Omit<DebtItem, 'id'>) => {
    setDebts((prev) => [{ ...debt, id: `debt-${Date.now()}` }, ...prev]);
    showToast(lang === 'en' ? 'Record added' : 'Catatan utang/piutang ditambahkan');
  };

  const updateBudgetLimit = (id: string, limit: number) => {
    setBudgets((prev) => prev.map((b) => (b.id === id ? { ...b, limit } : b)));
    showToast(lang === 'en' ? 'Budget updated' : 'Batas anggaran diperbarui');
  };

  const addCategory = (cat: Omit<CategoryItem, 'id'>) => {
    setCategories((prev) => [...prev, { ...cat, id: `cat-${Date.now()}` }]);
    showToast(lang === 'en' ? `Category "${cat.name}" added` : `Kategori "${cat.name}" ditambahkan`);
  };

  const addCalendarEvent = (ev: Omit<CalendarEvent, 'id'>) => {
    setEvents((prev) => [...prev, { ...ev, id: `ev-${Date.now()}` }]);
    showToast(lang === 'en' ? 'Calendar event added' : 'Agenda kalender ditambahkan');
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    showToast(lang === 'en' ? 'All notifications marked read' : 'Semua notifikasi ditandai sudah dibaca');
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)));
  };

  const clearNotifications = () => {
    setNotifications([]);
    showToast(lang === 'en' ? 'Notifications cleared' : 'Pusat notifikasi dibersihkan');
  };

  const revokeDevice = (id: string) => {
    const dev = devices.find((d) => d.id === id);
    setDevices((prev) => prev.filter((d) => d.id !== id));
    showToast(
      lang === 'en'
        ? `FCM access revoked for ${dev?.name ?? 'device'}`
        : `Akses FCM untuk ${dev?.name ?? 'perangkat'} berhasil dicabut`
    );
  };

  const updateProfile = (patch: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
    showToast(
      lang === 'en'
        ? 'Profile updated and synced'
        : 'Profil berhasil diperbarui dan disinkronkan!'
    );
  };

  const updatePrefs = (patch: Partial<NotificationPrefs>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
  };

  const resetAllData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setTransactions(INITIAL_TRANSACTIONS);
    setAccounts(INITIAL_ACCOUNTS);
    setBills(INITIAL_BILLS);
    setSavings(INITIAL_SAVINGS);
    setDebts(INITIAL_DEBTS);
    setBudgets(INITIAL_BUDGETS);
    setCategories(INITIAL_CATEGORIES);
    setEvents(INITIAL_EVENTS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setDevices(INITIAL_DEVICES);
    setProfile(INITIAL_PROFILE);
    setPrefs(INITIAL_PREFS);
    showToast(lang === 'en' ? 'Demo data reset to defaults' : 'Data demo dikembalikan ke awal');
  };

  const totalBalance = useMemo(
    () => accounts.reduce((sum, acc) => sum + acc.balance, 0),
    [accounts]
  );

  const octoberTx = useMemo(
    () => transactions.filter((tx) => tx.date.startsWith('2024-10')),
    [transactions]
  );

  const octoberIncome = useMemo(
    () => octoberTx.filter((tx) => tx.type === 'income').reduce((sum, tx) => sum + tx.amount, 0),
    [octoberTx]
  );

  const octoberExpense = useMemo(
    () => octoberTx.filter((tx) => tx.type === 'expense').reduce((sum, tx) => sum + tx.amount, 0),
    [octoberTx]
  );

  const octoberNet = octoberIncome - octoberExpense;

  const totalSavings = useMemo(
    () => savings.reduce((sum, s) => sum + s.currentAmount, 0),
    [savings]
  );

  const totalLiabilities = useMemo(
    () => bills.filter((b) => !b.paid).reduce((sum, b) => sum + b.amount, 0),
    [bills]
  );

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => n.unread).length,
    [notifications]
  );

  return (
    <FinanceContext.Provider
      value={{
        isAuthenticated,
        login,
        logout,
        activeRoute,
        setActiveRoute,
        sidebarCollapsed,
        setSidebarCollapsed,
        mobileMenuOpen,
        setMobileMenuOpen,
        lang,
        setLang,
        t,
        transactions,
        accounts,
        bills,
        savings,
        debts,
        budgets,
        categories,
        events,
        notifications,
        devices,
        profile,
        prefs,
        totalBalance,
        octoberIncome,
        octoberExpense,
        octoberNet,
        totalSavings,
        totalLiabilities,
        unreadNotificationsCount,
        quickAdd,
        openQuickAdd,
        closeQuickAdd,
        addTransaction,
        deleteTransaction,
        toggleTransactionStatus,
        transferFunds,
        addAccount,
        payBill,
        addBill,
        depositSavings,
        addSavingsGoal,
        recordDebtPayment,
        addDebt,
        updateBudgetLimit,
        addCategory,
        addCalendarEvent,
        markAllNotificationsRead,
        markNotificationRead,
        clearNotifications,
        revokeDevice,
        updateProfile,
        updatePrefs,
        resetAllData,
        toastMsg,
        showToast,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
};

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance must be used inside FinanceProvider');
  return ctx;
}
