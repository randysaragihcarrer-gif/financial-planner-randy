import React from 'react';
import { useFinance } from '../context/FinanceContext';
import { RouteId } from '../types/finance';

interface NavItem {
  id: RouteId;
  labelKey: string;
  icon: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', labelKey: 'nav_dashboard', icon: 'dashboard' },
  { id: 'transaksi', labelKey: 'nav_transaksi', icon: 'receipt_long' },
  { id: 'uang-masuk', labelKey: 'nav_uang_masuk', icon: 'south_west' },
  { id: 'uang-keluar', labelKey: 'nav_uang_keluar', icon: 'north_east' },
  { id: 'transfer-antar-rekening', labelKey: 'nav_transfer', icon: 'sync_alt' },
  { id: 'rekening-dompet', labelKey: 'nav_rekening', icon: 'account_balance_wallet' },
  { id: 'cicilan-tagihan', labelKey: 'nav_cicilan', icon: 'payments' },
  { id: 'tabungan', labelKey: 'nav_tabungan', icon: 'savings' },
  { id: 'utang-piutang', labelKey: 'nav_utang', icon: 'handshake' },
  { id: 'anggaran-bulanan', labelKey: 'nav_anggaran', icon: 'pie_chart' },
  { id: 'laporan-keuangan', labelKey: 'nav_laporan', icon: 'description' },
  { id: 'analisis', labelKey: 'nav_analisis', icon: 'analytics' },
  { id: 'kalender', labelKey: 'nav_kalender', icon: 'calendar_month' },
  { id: 'kategori', labelKey: 'nav_kategori', icon: 'label' },
  { id: 'notifikasi', labelKey: 'nav_notifikasi', icon: 'notifications' },
  { id: 'pengaturan', labelKey: 'nav_pengaturan', icon: 'settings' },
];

export const Sidebar: React.FC = () => {
  const {
    activeRoute,
    setActiveRoute,
    sidebarCollapsed,
    setSidebarCollapsed,
    mobileMenuOpen,
    setMobileMenuOpen,
    unreadNotificationsCount,
    logout,
    t,
  } = useFinance();

  const handleNav = (id: RouteId) => {
    setActiveRoute(id);
    setMobileMenuOpen(false);
  };

  return (
    <>
      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <aside
        className={`fixed left-0 top-0 h-full bg-surface-container-low z-50 flex flex-col pt-6 pb-8 shadow-[0_1px_8px_rgba(0,0,0,0.04)] transition-all duration-200 ${
          sidebarCollapsed ? 'w-20' : 'w-72'
        } ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="px-6 mb-8 flex items-center justify-between gap-2">
          {!sidebarCollapsed && (
            <button
              onClick={() => handleNav('dashboard')}
              className="font-headline-sm text-on-surface whitespace-nowrap text-left cursor-pointer"
            >
              {t('brand')}
            </button>
          )}
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:flex items-center justify-center w-8 h-8 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors cursor-pointer shrink-0 mx-auto lg:mx-0"
          >
            <span className="material-symbols-outlined text-[20px]">
              {sidebarCollapsed ? 'chevron_right' : 'chevron_left'}
            </span>
          </button>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden flex items-center justify-center w-8 h-8 rounded-lg text-on-surface-variant hover:bg-surface-container-high"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-1 overflow-y-auto no-scrollbar">
          {NAV_ITEMS.map((item) => {
            const isActive = activeRoute === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                title={sidebarCollapsed ? t(item.labelKey) : undefined}
                className={`w-full flex items-center px-4 py-3 rounded-xl transition-all text-left cursor-pointer ${
                  isActive
                    ? 'bg-primary text-on-primary font-bold shadow-sm'
                    : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface font-medium'
                } ${sidebarCollapsed ? 'justify-center px-2' : ''}`}
              >
                <span
                  className={`material-symbols-outlined text-[20px] shrink-0 ${
                    sidebarCollapsed ? '' : 'mr-3'
                  }`}
                >
                  {item.icon}
                </span>
                {!sidebarCollapsed && (
                  <span className="truncate flex-1 text-sm">{t(item.labelKey)}</span>
                )}
                {!sidebarCollapsed && item.id === 'notifikasi' && unreadNotificationsCount > 0 && (
                  <span
                    className={`ml-2 px-1.5 py-0.5 text-[11px] font-bold rounded-full ${
                      isActive ? 'bg-on-primary text-primary' : 'bg-error text-on-error'
                    }`}
                  >
                    {unreadNotificationsCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="px-4 pt-4 border-t border-surface-variant/40">
          <button
            onClick={logout}
            title={sidebarCollapsed ? t('logout') : undefined}
            className={`w-full flex items-center px-4 py-3 rounded-xl text-error hover:bg-error-container/25 transition-all cursor-pointer font-medium text-sm ${
              sidebarCollapsed ? 'justify-center px-2' : ''
            }`}
          >
            <span
              className={`material-symbols-outlined text-[20px] shrink-0 ${
                sidebarCollapsed ? '' : 'mr-3'
              }`}
            >
              logout
            </span>
            {!sidebarCollapsed && <span>{t('logout')}</span>}
          </button>
        </div>
      </aside>
    </>
  );
};
