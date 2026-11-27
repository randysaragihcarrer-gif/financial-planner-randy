import React from 'react';
import { Header } from './components/Header';
import { QuickAddModal } from './components/QuickAddModal';
import { Sidebar } from './components/Sidebar';
import { Toast } from './components/Toast';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import { AccountsPage, TransferPage } from './pages/AccountsTransferPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import {
  BillsPage,
  BudgetsPage,
  CategoriesPage,
  DebtsPage,
  SavingsPage,
} from './pages/PlanningPages';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsHubPage } from './pages/SettingsHubPage';
import { TransactionsPage } from './pages/TransactionsPage';

const MainShell: React.FC = () => {
  const { isAuthenticated, activeRoute, sidebarCollapsed } = useFinance();

  if (!isAuthenticated) {
    return (
      <>
        <AuthPage />
        <Toast />
      </>
    );
  }

  const renderPage = () => {
    switch (activeRoute) {
      case 'dashboard':
        return <DashboardPage />;
      case 'transaksi':
        return <TransactionsPage mode="all" />;
      case 'uang-masuk':
        return <TransactionsPage mode="income" />;
      case 'uang-keluar':
        return <TransactionsPage mode="expense" />;
      case 'transfer-antar-rekening':
        return <TransferPage />;
      case 'rekening-dompet':
        return <AccountsPage />;
      case 'cicilan-tagihan':
        return <BillsPage />;
      case 'tabungan':
        return <SavingsPage />;
      case 'utang-piutang':
        return <DebtsPage />;
      case 'anggaran-bulanan':
        return <BudgetsPage />;
      case 'laporan-keuangan':
        return <ReportsPage />;
      case 'analisis':
        return <AnalyticsPage />;
      case 'kalender':
        return <SettingsHubPage initialTab="calendar" />;
      case 'kategori':
        return <CategoriesPage />;
      case 'notifikasi':
        return <SettingsHubPage initialTab="notifications" />;
      case 'pengaturan':
        return <SettingsHubPage initialTab="profile" />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <Sidebar />
      <div
        className={`transition-all duration-200 print-full ${
          sidebarCollapsed ? 'lg:pl-20' : 'lg:pl-72'
        }`}
      >
        <Header />
        <main className="relative pt-24 md:pt-28 bg-surface min-h-screen px-4 md:px-8 print-full">
          {renderPage()}
        </main>
      </div>
      <QuickAddModal />
      <Toast />
    </div>
  );
};

export default function App() {
  return (
    <FinanceProvider>
      <MainShell />
    </FinanceProvider>
  );
}
