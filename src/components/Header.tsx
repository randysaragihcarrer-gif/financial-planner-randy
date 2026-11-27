import React from 'react';
import { useFinance } from '../context/FinanceContext';

export const Header: React.FC = () => {
  const {
    sidebarCollapsed,
    setMobileMenuOpen,
    openQuickAdd,
    lang,
    setLang,
    unreadNotificationsCount,
    setActiveRoute,
    profile,
    t,
  } = useFinance();

  return (
    <header
      className={`fixed top-0 right-0 h-20 bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-30 px-4 md:px-8 flex items-center justify-between transition-all duration-200 left-0 ${
        sidebarCollapsed ? 'lg:left-20' : 'lg:left-72'
      }`}
    >
      <div className="flex items-center gap-3 text-on-surface-variant font-body-md">
        <button
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open menu"
          className="lg:hidden flex items-center justify-center w-10 h-10 rounded-xl bg-surface-container-high text-on-surface cursor-pointer"
        >
          <span className="material-symbols-outlined text-[22px]">menu</span>
        </button>
        <span className="material-symbols-outlined text-[20px] hidden sm:inline">
          calendar_today
        </span>
        <span className="hidden sm:inline whitespace-nowrap">{t('date_header')}</span>
      </div>

      <div className="flex items-center gap-3 md:gap-4">
        <button
          onClick={() => openQuickAdd('expense')}
          className="bg-primary text-on-primary px-3.5 md:px-4 py-2 rounded-xl font-label-md font-medium flex items-center gap-2 hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>{t('quick_add')}</span>
        </button>

        {/* Language & Currency Switcher */}
        <div className="hidden sm:flex items-center gap-2 bg-surface-container-high p-1 rounded-xl">
          <select
            aria-label="Language"
            value={lang}
            onChange={(e) => setLang(e.target.value as 'id' | 'en')}
            className="bg-transparent text-on-surface font-label-md font-medium px-2 py-1 outline-none cursor-pointer"
          >
            <option className="bg-surface text-on-surface" value="id">
              ID
            </option>
            <option className="bg-surface text-on-surface" value="en">
              EN
            </option>
          </select>
          <div className="w-px h-4 bg-outline-variant/40" />
          <div className="flex items-center gap-1 px-2 py-1 font-label-md font-medium text-on-surface bg-surface rounded-lg shadow-sm whitespace-nowrap">
            <span className="text-xs text-on-surface-variant">IDR</span>
            <span>Rp</span>
          </div>
        </div>

        {/* Notifications Bell */}
        <button
          onClick={() => setActiveRoute('notifikasi')}
          aria-label={t('nav_notifikasi')}
          className="relative flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-high hover:bg-surface-container-highest transition-colors cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-on-surface text-[20px]">
            notifications
          </span>
          {unreadNotificationsCount > 0 && (
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-error" />
          )}
        </button>

        {/* Profile Trigger */}
        <button
          onClick={() => setActiveRoute('pengaturan')}
          className="flex items-center gap-3 pl-2 border-l border-outline-variant/30 cursor-pointer hover:opacity-85 transition-opacity shrink-0"
        >
          <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center overflow-hidden">
            <span className="material-symbols-outlined text-on-primary text-[18px]">person</span>
          </div>
          <div className="hidden md:block text-left">
            <div className="font-label-md font-semibold text-on-surface leading-tight">
              {profile.name}
            </div>
            <div className="font-body-sm text-on-surface-variant leading-tight">
              {t('pro_member')}
            </div>
          </div>
        </button>
      </div>
    </header>
  );
};
