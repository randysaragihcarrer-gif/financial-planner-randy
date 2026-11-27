import React, { useEffect, useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { CalendarEvent } from '../types/finance';

export type SettingsTab = 'profile' | 'notifications' | 'preferences' | 'calendar';

interface SettingsHubPageProps {
  initialTab?: SettingsTab;
}

export const SettingsHubPage: React.FC<SettingsHubPageProps> = ({ initialTab = 'profile' }) => {
  const {
    lang,
    profile,
    updateProfile,
    notifications,
    unreadNotificationsCount,
    markAllNotificationsRead,
    markNotificationRead,
    clearNotifications,
    devices,
    revokeDevice,
    prefs,
    updatePrefs,
    events,
    addCalendarEvent,
    resetAllData,
    showToast,
  } = useFinance();

  const [activeTab, setActiveTab] = useState<SettingsTab>(initialTab);
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Profile form state
  const [nameInput, setNameInput] = useState(profile.name);
  const [usernameInput, setUsernameInput] = useState(profile.username);
  const [emailInput, setEmailInput] = useState(profile.email);
  const [phoneInput, setPhoneInput] = useState(profile.phone);
  const [avatarError, setAvatarError] = useState(false);

  // Password form state
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');

  // Notification filter
  const [notifFilter, setNotifFilter] = useState<'all' | 'unread' | 'bill'>('all');

  // Modals
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [newEventDay, setNewEventDay] = useState(25);
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventAmount, setNewEventAmount] = useState('');
  const [newEventVariant, setNewEventVariant] = useState<CalendarEvent['variant']>('expense');

  // Calendar view mode
  const [calendarView, setCalendarView] = useState<'month' | 'week'>('month');

  const filteredNotifications = notifications.filter((n) => {
    if (notifFilter === 'unread') return n.unread;
    if (notifFilter === 'bill') return n.category === 'bill';
    return true;
  });

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: nameInput.trim() || profile.name,
      username: usernameInput.trim() || profile.username,
      email: emailInput.trim() || profile.email,
      phone: phoneInput.trim() || profile.phone,
    });
  };

  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPwd || newPwd.length < 8) {
      showToast(
        lang === 'en'
          ? 'New password must be at least 8 characters'
          : 'Kata sandi baru minimal 8 karakter'
      );
      return;
    }
    if (newPwd !== confirmPwd) {
      showToast(
        lang === 'en'
          ? 'Password confirmation does not match'
          : 'Konfirmasi kata sandi tidak cocok'
      );
      return;
    }
    setCurrentPwd('');
    setNewPwd('');
    setConfirmPwd('');
    showToast(lang === 'en' ? 'Password updated successfully!' : 'Kata sandi berhasil diperbarui!');
  };

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle.trim()) return;
    addCalendarEvent({
      day: Math.min(31, Math.max(1, Number(newEventDay) || 25)),
      month: 10,
      year: 2024,
      title: newEventTitle.trim(),
      amountLabel: newEventAmount.trim() || undefined,
      variant: newEventVariant,
    });
    setNewEventTitle('');
    setNewEventAmount('');
    setEventModalOpen(false);
  };

  const daysInOct = Array.from({ length: 31 }, (_, i) => i + 1);
  const visibleDays = calendarView === 'week' ? daysInOct.slice(20, 27) : daysInOct;

  return (
    <div className="flex flex-col w-full pb-16">
      {/* Top Hero & Breadcrumbs */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-label-sm text-on-surface-variant uppercase tracking-wider">
              Settings &amp; Center
            </span>
            <span className="text-outline-variant">•</span>
            <span className="font-label-sm text-secondary flex items-center gap-1 font-semibold">
              <span className="material-symbols-outlined material-symbols-filled text-[14px]">
                cloud_done
              </span>
              Ledger Sync: Active (SHA-256 Verified)
            </span>
          </div>
          <h1 className="font-headline-xl text-on-surface">
            {lang === 'en'
              ? 'Account, Notifications & Calendar Center'
              : 'Pusat Akun, Notifikasi & Kalender'}
          </h1>
          <p className="font-body-md text-on-surface-variant mt-1">
            {lang === 'en'
              ? 'Manage profile preferences, registered devices, reminder configurations, and financial schedule in one place.'
              : 'Kelola preferensi akun profil, perangkat terdaftar FCM, konfigurasi pengingat, dan jadwal keuangan dalam satu kendali.'}
          </p>
        </div>

        <button
          onClick={resetAllData}
          className="flex items-center gap-2 bg-surface-container-high hover:bg-surface-container-highest px-4 py-2.5 rounded-xl font-label-md font-semibold text-on-surface transition-colors self-start md:self-auto cursor-pointer whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[18px]">restart_alt</span>
          <span>{lang === 'en' ? 'Reset Demo Data' : 'Reset Data Demo'}</span>
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 bg-surface-container-low p-1.5 rounded-2xl mb-8 overflow-x-auto shadow-sm no-scrollbar">
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-5 py-3 rounded-xl font-label-md transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'profile'
              ? 'bg-primary text-on-primary shadow-sm'
              : 'text-on-surface-variant hover:bg-surface-container-high'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">person</span>
          <span>{lang === 'en' ? 'Profile & Security' : 'Profil & Keamanan'}</span>
        </button>

        <button
          onClick={() => setActiveTab('notifications')}
          className={`flex items-center gap-2 px-5 py-3 rounded-xl font-label-md transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'notifications'
              ? 'bg-primary text-on-primary shadow-sm'
              : 'text-on-surface-variant hover:bg-surface-container-high'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">notifications</span>
          <span>{lang === 'en' ? 'Notifications & Devices' : 'Pusat Notifikasi & FCM'}</span>
          {unreadNotificationsCount > 0 && (
            <span className="bg-error text-on-error text-xs px-2 py-0.5 rounded-full font-bold">
              {unreadNotificationsCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('preferences')}
          className={`flex items-center gap-2 px-5 py-3 rounded-xl font-label-md transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'preferences'
              ? 'bg-primary text-on-primary shadow-sm'
              : 'text-on-surface-variant hover:bg-surface-container-high'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">tune</span>
          <span>{lang === 'en' ? 'Preferences & PWA' : 'Pengaturan & PWA'}</span>
        </button>

        <button
          onClick={() => setActiveTab('calendar')}
          className={`flex items-center gap-2 px-5 py-3 rounded-xl font-label-md transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'calendar'
              ? 'bg-primary text-on-primary shadow-sm'
              : 'text-on-surface-variant hover:bg-surface-container-high'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">calendar_month</span>
          <span>{lang === 'en' ? 'Financial Calendar' : 'Kalender Keuangan'}</span>
        </button>
      </div>

      {/* TAB 1: Profile & Security */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="flex flex-col gap-6">
            <div className="bg-surface-container-low p-6 rounded-3xl shadow-sm flex flex-col items-center text-center relative overflow-hidden">
              <div className="absolute top-4 right-4 bg-secondary/10 text-secondary px-3 py-1 rounded-full font-label-sm font-semibold flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">verified</span> CFO
              </div>

              <div
                onClick={() => setAvatarModalOpen(true)}
                className="relative w-28 h-28 rounded-full mb-4 group cursor-pointer bg-primary-container flex items-center justify-center overflow-hidden shadow-md"
              >
                {!avatarError ? (
                  <img
                    src={profile.avatarUrl}
                    alt={`${profile.name} profile portrait`}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-headline-xl text-on-primary">
                    {profile.name.slice(0, 1).toUpperCase()}
                  </span>
                )}
                <div className="absolute inset-0 bg-primary/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-on-primary">
                  <span className="material-symbols-outlined text-[28px]">photo_camera</span>
                </div>
              </div>

              <h3 className="font-headline-md text-on-surface">{profile.name}</h3>
              <p className="font-body-md text-on-surface-variant">@{profile.username}</p>
              <span className="mt-2 bg-primary-container text-inverse-primary px-3 py-1 rounded-lg font-label-sm font-mono">
                UID: {profile.uid}
              </span>

              <div className="w-full mt-6 pt-6 border-t border-surface-variant/30 flex flex-col gap-3">
                <button
                  onClick={() => setAvatarModalOpen(true)}
                  className="w-full bg-surface-container-high text-on-surface py-2.5 rounded-xl font-label-md font-semibold hover:bg-surface-container transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">upload</span>
                  <span>{lang === 'en' ? 'Change Photo' : 'Ganti Foto Profil'}</span>
                </button>
                <button
                  onClick={() =>
                    showToast(
                      lang === 'en'
                        ? 'Cloud Ledger synchronized! SHA-256 verified.'
                        : 'Sinkronisasi Cloud Ledger berhasil! SHA-256 terverifikasi.'
                    )
                  }
                  className="w-full bg-secondary text-on-secondary py-2.5 rounded-xl font-label-md font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">sync</span>
                  <span>{lang === 'en' ? 'Sync Ledger' : 'Sinkronisasi Cloud'}</span>
                </button>
              </div>
            </div>

            <div className="bg-surface-container-low p-6 rounded-3xl shadow-sm">
              <h4 className="font-headline-sm text-on-surface mb-3">
                {lang === 'en' ? 'Session Security' : 'Keamanan Sesi'}
              </h4>
              <div className="space-y-3 font-body-md text-on-surface-variant">
                <div className="flex justify-between items-center">
                  <span>Last Login</span>
                  <span className="font-semibold text-on-surface">Hari ini, 08:30 WIB</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>IP Address</span>
                  <span className="font-semibold text-on-surface font-mono">182.253.11.90</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>2FA Status</span>
                  <span className="text-secondary font-semibold flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px]">check_circle</span> Aktif
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 flex flex-col gap-6">
            <div className="bg-surface-container-low p-6 md:p-8 rounded-3xl shadow-sm">
              <h3 className="font-headline-md text-on-surface mb-6 flex items-center gap-2">
                <span className="material-symbols-outlined text-[24px]">badge</span>
                <span>
                  {lang === 'en' ? 'Personal & Account Info' : 'Informasi Pribadi & Akun'}
                </span>
              </h3>
              <form onSubmit={handleSaveProfile} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block font-label-md font-medium text-on-surface mb-2">
                      {lang === 'en' ? 'Full Name' : 'Nama Lengkap'}
                    </label>
                    <input
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      className="w-full bg-surface-container px-4 py-3 rounded-xl text-on-surface focus:ring-2 focus:ring-secondary outline-none font-medium"
                    />
                  </div>
                  <div>
                    <label className="block font-label-md font-medium text-on-surface mb-2">
                      Username
                    </label>
                    <input
                      type="text"
                      value={usernameInput}
                      onChange={(e) => setUsernameInput(e.target.value)}
                      className="w-full bg-surface-container px-4 py-3 rounded-xl text-on-surface focus:ring-2 focus:ring-secondary outline-none font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-label-md font-medium text-on-surface mb-2">
                    {lang === 'en'
                      ? 'Email Address (Verified)'
                      : 'Alamat Email (Terverifikasi)'}
                  </label>
                  <div className="flex gap-3">
                    <input
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      className="flex-1 bg-surface-container px-4 py-3 rounded-xl text-on-surface focus:ring-2 focus:ring-secondary outline-none font-medium"
                    />
                    <span className="bg-secondary/10 text-secondary px-4 py-3 rounded-xl font-label-md font-semibold whitespace-nowrap">
                      {lang === 'en' ? 'Verified' : 'Terverifikasi'}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block font-label-md font-medium text-on-surface mb-2">
                    {lang === 'en' ? 'Phone / WhatsApp Number' : 'Nomor Telepon / WhatsApp'}
                  </label>
                  <input
                    type="text"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    className="w-full bg-surface-container px-4 py-3 rounded-xl text-on-surface focus:ring-2 focus:ring-secondary outline-none font-medium"
                  />
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="submit"
                    className="bg-primary text-on-primary px-6 py-3 rounded-xl font-label-md font-semibold hover:opacity-90 transition-opacity flex items-center gap-2 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">save</span>
                    <span>{lang === 'en' ? 'Save Changes' : 'Simpan Perubahan'}</span>
                  </button>
                </div>
              </form>
            </div>

            <div className="bg-surface-container-low p-6 md:p-8 rounded-3xl shadow-sm">
              <h3 className="font-headline-md text-on-surface mb-6 flex items-center gap-2">
                <span className="material-symbols-outlined text-[24px]">lock</span>
                <span>{lang === 'en' ? 'Change Password' : 'Ganti Kata Sandi'}</span>
              </h3>
              <form onSubmit={handleSavePassword} className="space-y-6">
                <div>
                  <label className="block font-label-md font-medium text-on-surface mb-2">
                    {lang === 'en' ? 'Current Password' : 'Kata Sandi Saat Ini'}
                  </label>
                  <input
                    type="password"
                    value={currentPwd}
                    onChange={(e) => setCurrentPwd(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full bg-surface-container px-4 py-3 rounded-xl text-on-surface focus:ring-2 focus:ring-secondary outline-none font-medium"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block font-label-md font-medium text-on-surface mb-2">
                      {lang === 'en' ? 'New Password' : 'Kata Sandi Baru'}
                    </label>
                    <input
                      type="password"
                      value={newPwd}
                      onChange={(e) => setNewPwd(e.target.value)}
                      placeholder="Minimal 8 karakter"
                      className="w-full bg-surface-container px-4 py-3 rounded-xl text-on-surface focus:ring-2 focus:ring-secondary outline-none font-medium"
                    />
                  </div>
                  <div>
                    <label className="block font-label-md font-medium text-on-surface mb-2">
                      {lang === 'en' ? 'Confirm New Password' : 'Konfirmasi Kata Sandi Baru'}
                    </label>
                    <input
                      type="password"
                      value={confirmPwd}
                      onChange={(e) => setConfirmPwd(e.target.value)}
                      placeholder="Ulangi kata sandi baru"
                      className="w-full bg-surface-container px-4 py-3 rounded-xl text-on-surface focus:ring-2 focus:ring-secondary outline-none font-medium"
                    />
                  </div>
                </div>
                <div className="pt-4 flex justify-end">
                  <button
                    type="submit"
                    className="bg-primary text-on-primary px-6 py-3 rounded-xl font-label-md font-semibold hover:opacity-90 transition-opacity flex items-center gap-2 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">vpn_key</span>
                    <span>{lang === 'en' ? 'Update Password' : 'Perbarui Kata Sandi'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Notification Center & FCM Devices */}
      {activeTab === 'notifications' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-surface-container-low p-6 md:p-8 rounded-3xl shadow-sm flex flex-col">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="font-headline-md text-on-surface">
                  {lang === 'en' ? 'Notification Center' : 'Pusat Notifikasi'}
                </h3>
                <p className="font-body-md text-on-surface-variant">
                  {lang === 'en'
                    ? 'System messages, bill reminders, and recent cash mutations.'
                    : 'Pesan sistem, pengingat tagihan, dan mutasi keuangan terbaru.'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={markAllNotificationsRead}
                  className="bg-surface-container-high px-4 py-2 rounded-xl font-label-md font-medium hover:bg-surface-container transition-colors cursor-pointer whitespace-nowrap"
                >
                  {lang === 'en' ? 'Mark Read' : 'Tandai Dibaca'}
                </button>
                <button
                  onClick={clearNotifications}
                  className="bg-error-container/40 text-error px-4 py-2 rounded-xl font-label-md font-medium hover:bg-error-container/60 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {lang === 'en' ? 'Clear All' : 'Hapus Semua'}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 mb-6 border-b border-surface-variant/30 pb-4 overflow-x-auto">
              <button
                onClick={() => setNotifFilter('all')}
                className={`px-4 py-1.5 rounded-lg font-label-sm font-semibold cursor-pointer whitespace-nowrap ${
                  notifFilter === 'all'
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                {lang === 'en' ? 'All' : 'Semua'} ({notifications.length})
              </button>
              <button
                onClick={() => setNotifFilter('unread')}
                className={`px-4 py-1.5 rounded-lg font-label-sm font-semibold cursor-pointer whitespace-nowrap ${
                  notifFilter === 'unread'
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                {lang === 'en' ? 'Unread' : 'Belum Dibaca'} ({unreadNotificationsCount})
              </button>
              <button
                onClick={() => setNotifFilter('bill')}
                className={`px-4 py-1.5 rounded-lg font-label-sm font-semibold cursor-pointer whitespace-nowrap ${
                  notifFilter === 'bill'
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                {lang === 'en' ? 'Bills & Installments' : 'Tagihan & Cicilan'}
              </button>
            </div>

            <div className="space-y-4 flex-1">
              {filteredNotifications.length === 0 ? (
                <div className="py-12 text-center text-on-surface-variant font-body-md">
                  {lang === 'en'
                    ? 'No notifications in this view.'
                    : 'Tidak ada notifikasi pada kategori ini.'}
                </div>
              ) : (
                filteredNotifications.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => markNotificationRead(item.id)}
                    className={`p-4 rounded-2xl flex items-start gap-4 relative cursor-pointer transition-all ${
                      item.unread
                        ? 'bg-surface-container hover:bg-surface-container-high'
                        : 'bg-surface-container-low border border-outline-variant/20 opacity-80'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        item.category === 'bill'
                          ? 'bg-secondary/10 text-secondary'
                          : item.category === 'income'
                          ? 'bg-primary-container text-inverse-primary'
                          : 'bg-surface-container-high text-on-surface'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                    </div>
                    <div className="flex-1 pr-4">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-label-md font-semibold text-on-surface">{item.title}</h4>
                        <span className="font-body-sm text-on-surface-variant whitespace-nowrap">
                          {item.timeAgo}
                        </span>
                      </div>
                      <p className="font-body-md text-on-surface-variant mt-1">{item.body}</p>
                    </div>
                    {item.unread && (
                      <span className="absolute top-4 right-4 w-2.5 h-2.5 rounded-full bg-error" />
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Registered Devices */}
          <div className="bg-surface-container-low p-6 md:p-8 rounded-3xl shadow-sm flex flex-col">
            <h3 className="font-headline-md text-on-surface mb-2">
              {lang === 'en' ? 'Registered Devices (FCM)' : 'Perangkat Terdaftar (FCM)'}
            </h3>
            <p className="font-body-md text-on-surface-variant mb-6">
              {lang === 'en'
                ? 'Manage messaging tokens connected to your account.'
                : 'Manajemen token Firebase Cloud Messaging yang terhubung ke akun Anda.'}
            </p>

            <div className="space-y-4 flex-1">
              {devices.length === 0 ? (
                <div className="py-8 text-center text-on-surface-variant font-body-sm">
                  {lang === 'en' ? 'No active devices.' : 'Tidak ada perangkat aktif.'}
                </div>
              ) : (
                devices.map((dev) => (
                  <div
                    key={dev.id}
                    className="p-4 rounded-2xl bg-surface-container flex flex-col gap-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span
                          className={`material-symbols-outlined text-[24px] ${
                            dev.isCurrent ? 'text-secondary' : 'text-on-surface-variant'
                          }`}
                        >
                          {dev.name.includes('iPhone') ? 'smartphone' : 'laptop_mac'}
                        </span>
                        <div>
                          <h4 className="font-label-md font-semibold text-on-surface">
                            {dev.name}
                          </h4>
                          <p className="font-body-sm text-on-surface-variant">{dev.os}</p>
                        </div>
                      </div>
                      {dev.isCurrent && (
                        <span className="bg-secondary/10 text-secondary text-xs px-2.5 py-1 rounded-full font-semibold">
                          Current
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] font-mono text-outline truncate bg-surface p-2 rounded-lg">
                      {dev.token}
                    </div>
                    <button
                      onClick={() => revokeDevice(dev.id)}
                      className="text-error font-label-sm font-semibold text-left hover:underline cursor-pointer"
                    >
                      {lang === 'en' ? 'Revoke FCM Access' : 'Cabut Akses FCM'}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Preferences & PWA */}
      {activeTab === 'preferences' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-surface-container-low p-6 md:p-8 rounded-3xl shadow-sm">
            <h3 className="font-headline-md text-on-surface mb-2">
              {lang === 'en'
                ? 'Reminders & Automation Settings'
                : 'Konfigurasi Pengingat & Otomasi'}
            </h3>
            <p className="font-body-md text-on-surface-variant mb-6">
              {lang === 'en'
                ? 'Configure automatic notification schedules to maintain financial health.'
                : 'Atur jadwal pengiriman notifikasi otomatis untuk menjaga kesehatan keuangan.'}
            </p>

            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 rounded-2xl bg-surface-container">
                <div>
                  <h4 className="font-label-md font-semibold text-on-surface">
                    Daily Financial Reminder
                  </h4>
                  <p className="font-body-sm text-on-surface-variant">
                    Pengingat harian untuk mencatat pengeluaran harian.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prefs.dailyReminder}
                    onChange={(e) => {
                      updatePrefs({ dailyReminder: e.target.checked });
                      showToast('Preferensi pengingat harian disimpan');
                    }}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-surface-container-high rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-secondary" />
                </label>
              </div>

              <div className="flex items-center justify-between p-4 rounded-2xl bg-surface-container">
                <div>
                  <h4 className="font-label-md font-semibold text-on-surface">
                    Bill &amp; Installment Alert
                  </h4>
                  <p className="font-body-sm text-on-surface-variant">
                    Notifikasi otomatis H-3 sebelum tagihan jatuh tempo.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prefs.billAlert}
                    onChange={(e) => {
                      updatePrefs({ billAlert: e.target.checked });
                      showToast('Preferensi alert tagihan disimpan');
                    }}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-surface-container-high rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-secondary" />
                </label>
              </div>

              <div className="flex items-center justify-between p-4 rounded-2xl bg-surface-container">
                <div>
                  <h4 className="font-label-md font-semibold text-on-surface">
                    Budget Warning (80% Limit)
                  </h4>
                  <p className="font-body-sm text-on-surface-variant">
                    Peringatan saat kategori pengeluaran mencapai 80% anggaran.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prefs.budgetWarning}
                    onChange={(e) => {
                      updatePrefs({ budgetWarning: e.target.checked });
                      showToast('Preferensi peringatan anggaran disimpan');
                    }}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-surface-container-high rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-secondary" />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block font-label-md font-medium text-on-surface mb-2">
                    {lang === 'en' ? 'Daily Reminder Time' : 'Jam Pengingat Harian'}
                  </label>
                  <input
                    type="time"
                    value={prefs.reminderTime}
                    onChange={(e) => updatePrefs({ reminderTime: e.target.value })}
                    className="w-full bg-surface-container px-4 py-3 rounded-xl text-on-surface focus:ring-2 focus:ring-secondary outline-none font-medium"
                  />
                </div>
                <div>
                  <label className="block font-label-md font-medium text-on-surface mb-2">
                    {lang === 'en' ? 'Time Zone' : 'Zona Waktu'}
                  </label>
                  <select
                    value={prefs.timezone}
                    onChange={(e) => updatePrefs({ timezone: e.target.value })}
                    className="w-full bg-surface-container px-4 py-3 rounded-xl text-on-surface focus:ring-2 focus:ring-secondary outline-none font-medium"
                  >
                    <option>WIB (GMT+7)</option>
                    <option>WITA (GMT+8)</option>
                    <option>WIT (GMT+9)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-surface-container-low p-6 md:p-8 rounded-3xl shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="font-headline-md text-on-surface mb-2">
                Progressive Web App (PWA)
              </h3>
              <p className="font-body-md text-on-surface-variant mb-6">
                Install aplikasi Financial Recording ke perangkat desktop atau mobile Anda untuk akses offline instan dan performa native.
              </p>

              <div className="p-6 rounded-2xl bg-primary-container text-inverse-primary mb-6 flex items-center gap-4">
                <span className="material-symbols-outlined text-[40px]">install_desktop</span>
                <div>
                  <h4 className="font-headline-sm font-semibold">
                    {lang === 'en' ? 'Ready to Install' : 'Siap Diinstall'}
                  </h4>
                  <p className="font-body-sm opacity-90">
                    Mendukung notifikasi pengingat, sinkronisasi lokal instan, dan akses cepat.
                  </p>
                </div>
              </div>

              <div className="space-y-3 font-body-md text-on-surface-variant">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-[18px]">check</span>
                  <span>Akses langsung dari Home Screen</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-[18px]">check</span>
                  <span>Penyimpanan lokal tetap aman saat offline</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-[18px]">check</span>
                  <span>Performa cepat tanpa gangguan</span>
                </div>
              </div>
            </div>

            <div className="pt-8">
              <button
                onClick={() =>
                  showToast(
                    lang === 'en'
                      ? 'PWA shortcut prompt triggered for your browser'
                      : 'Aplikasi siap ditambahkan ke perangkat Anda'
                  )
                }
                className="w-full bg-secondary text-on-secondary py-4 rounded-xl font-label-md font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2 shadow-lg cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">download</span>
                <span>{lang === 'en' ? 'Install App Now' : 'Install PWA Sekarang'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Financial Calendar */}
      {activeTab === 'calendar' && (
        <div className="bg-surface-container-low p-6 md:p-8 rounded-3xl shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h3 className="font-headline-md text-on-surface">
                {lang === 'en' ? 'Interactive Financial Calendar' : 'Kalender Keuangan Interaktif'}
              </h3>
              <p className="font-body-md text-on-surface-variant">
                Oktober 2024 — Jadwal gajian, tagihan, cicilan, dan tabungan.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center bg-surface-container p-1 rounded-xl">
                <button
                  onClick={() => setCalendarView('month')}
                  className={`px-4 py-2 rounded-lg font-label-md font-semibold cursor-pointer ${
                    calendarView === 'month'
                      ? 'bg-surface text-on-surface shadow-sm'
                      : 'text-on-surface-variant'
                  }`}
                >
                  {lang === 'en' ? 'Month' : 'Bulan'}
                </button>
                <button
                  onClick={() => setCalendarView('week')}
                  className={`px-4 py-2 rounded-lg font-label-md font-semibold cursor-pointer ${
                    calendarView === 'week'
                      ? 'bg-surface text-on-surface shadow-sm'
                      : 'text-on-surface-variant'
                  }`}
                >
                  {lang === 'en' ? 'Week' : 'Minggu'}
                </button>
              </div>
              <button
                onClick={() => setEventModalOpen(true)}
                className="bg-primary text-on-primary px-4 py-2.5 rounded-xl font-label-md font-semibold hover:opacity-90 transition-opacity flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]">add</span>
                <span>{lang === 'en' ? 'Add Event' : 'Tambah Agenda'}</span>
              </button>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="overflow-x-auto">
            <div className="min-w-[700px]">
              <div className="grid grid-cols-7 gap-3 mb-4 text-center">
                {['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'].map(
                  (dayName, idx) => (
                    <div
                      key={dayName}
                      className={`font-label-md font-semibold py-2 ${
                        idx >= 5 ? 'text-error' : 'text-on-surface-variant'
                      }`}
                    >
                      {dayName}
                    </div>
                  )
                )}
              </div>

              <div className="grid grid-cols-7 gap-3">
                {calendarView === 'month' && (
                  <div className="bg-surface-container p-3 rounded-2xl min-h-[108px] opacity-40">
                    <span className="font-body-sm font-semibold text-on-surface-variant">30</span>
                  </div>
                )}

                {visibleDays.map((dayNum) => {
                  const dayEvents = events.filter((ev) => ev.day === dayNum);
                  const isToday = dayNum === 24;
                  return (
                    <div
                      key={dayNum}
                      onClick={() => {
                        setNewEventDay(dayNum);
                        setEventModalOpen(true);
                      }}
                      className={`p-3 rounded-2xl min-h-[108px] cursor-pointer transition-colors ${
                        isToday
                          ? 'bg-surface-container-high ring-2 ring-secondary'
                          : 'bg-surface-container hover:bg-surface-container-high/70'
                      }`}
                    >
                      <span
                        className={`font-body-sm font-semibold ${
                          isToday ? 'text-secondary font-bold' : 'text-on-surface'
                        }`}
                      >
                        {isToday ? '24 (Hari Ini)' : dayNum}
                      </span>

                      <div className="mt-2 space-y-1.5">
                        {dayEvents.map((ev) => {
                          const style =
                            ev.variant === 'income'
                              ? 'bg-secondary/10 text-secondary'
                              : ev.variant === 'expense'
                              ? 'bg-error-container text-error'
                              : ev.variant === 'meeting'
                              ? 'bg-primary text-on-primary'
                              : 'bg-tertiary-fixed text-on-tertiary-fixed';
                          return (
                            <div
                              key={ev.id}
                              className={`text-[11px] p-1.5 rounded-lg font-medium leading-snug ${style}`}
                            >
                              {ev.title}
                              {ev.amountLabel ? ` (${ev.amountLabel})` : ''}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                {calendarView === 'month' &&
                  [1, 2, 3].map((nextDay) => (
                    <div
                      key={`next-${nextDay}`}
                      className="bg-surface-container p-3 rounded-2xl min-h-[108px] opacity-40"
                    >
                      <span className="font-body-sm font-semibold text-on-surface-variant">
                        {nextDay}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer Audit Trail */}
      <div className="mt-12 pt-8 border-t border-surface-variant/30 flex flex-col md:flex-row items-center justify-between gap-4 font-body-sm text-on-surface-variant">
        <div>Financial Recording By Randy — Personal Financial Management System</div>
        <div className="flex items-center gap-3 font-mono text-xs">
          <span className="flex items-center gap-1 text-secondary font-semibold">
            <span className="material-symbols-outlined text-[14px]">verified_user</span> SHA-256
            Secure Hash
          </span>
          <span>•</span>
          <span>Audit Trail: #9a8b76c5d4</span>
        </div>
      </div>

      {/* Avatar Modal */}
      {avatarModalOpen && (
        <div className="fixed inset-0 bg-primary/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface p-8 rounded-3xl max-w-md w-full shadow-2xl flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <h3 className="font-headline-md text-on-surface">
                {lang === 'en' ? 'Change Profile Photo' : 'Ganti Foto Profil'}
              </h3>
              <button
                onClick={() => setAvatarModalOpen(false)}
                className="text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="border-2 border-dashed border-outline-variant rounded-2xl p-8 flex flex-col items-center justify-center text-center">
              <span className="material-symbols-outlined text-[48px] text-on-surface-variant mb-2">
                cloud_upload
              </span>
              <p className="font-label-md font-semibold text-on-surface">
                Seret foto ke sini atau klik untuk browse
              </p>
              <p className="font-body-sm text-on-surface-variant mt-1">
                Format PNG, JPG max 5MB.
              </p>
            </div>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setAvatarModalOpen(false)}
                className="px-5 py-2.5 rounded-xl font-label-md font-medium text-on-surface hover:bg-surface-container cursor-pointer"
              >
                {lang === 'en' ? 'Cancel' : 'Batal'}
              </button>
              <button
                onClick={() => {
                  setAvatarModalOpen(false);
                  showToast('Foto profil berhasil diperbarui!');
                }}
                className="px-5 py-2.5 bg-primary text-on-primary rounded-xl font-label-md font-semibold cursor-pointer"
              >
                {lang === 'en' ? 'Save Photo' : 'Simpan Foto'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Calendar Event Modal */}
      {eventModalOpen && (
        <div className="fixed inset-0 bg-primary/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleAddEvent}
            className="bg-surface p-8 rounded-3xl max-w-md w-full shadow-2xl flex flex-col gap-5"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-headline-sm text-on-surface">
                {lang === 'en' ? 'Add Financial Event' : 'Tambah Agenda Kalender'}
              </h3>
              <button
                type="button"
                onClick={() => setEventModalOpen(false)}
                className="text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-label-sm text-on-surface-variant mb-1">
                  {lang === 'en' ? 'Day (Oct 2024)' : 'Tanggal (Okt 2024)'}
                </label>
                <input
                  type="number"
                  min={1}
                  max={31}
                  value={newEventDay}
                  onChange={(e) => setNewEventDay(Number(e.target.value))}
                  className="w-full bg-surface-container px-4 py-2.5 rounded-xl text-on-surface outline-none"
                />
              </div>
              <div>
                <label className="block font-label-sm text-on-surface-variant mb-1">
                  {lang === 'en' ? 'Type' : 'Jenis Agenda'}
                </label>
                <select
                  value={newEventVariant}
                  onChange={(e) => setNewEventVariant(e.target.value as CalendarEvent['variant'])}
                  className="w-full bg-surface-container px-4 py-2.5 rounded-xl text-on-surface outline-none"
                >
                  <option value="income">Pemasukan</option>
                  <option value="expense">Tagihan / Cicilan</option>
                  <option value="savings">Tabungan</option>
                  <option value="meeting">Audit / Evaluasi</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-label-sm text-on-surface-variant mb-1">
                {lang === 'en' ? 'Event Title' : 'Judul Agenda'}
              </label>
              <input
                type="text"
                required
                value={newEventTitle}
                onChange={(e) => setNewEventTitle(e.target.value)}
                placeholder="Contoh: Bayar Asuransi Kesehatan"
                className="w-full bg-surface-container px-4 py-2.5 rounded-xl text-on-surface outline-none"
              />
            </div>

            <div>
              <label className="block font-label-sm text-on-surface-variant mb-1">
                {lang === 'en' ? 'Amount Label (optional)' : 'Nominal Label (opsional)'}
              </label>
              <input
                type="text"
                value={newEventAmount}
                onChange={(e) => setNewEventAmount(e.target.value)}
                placeholder="Contoh: Rp 750rb"
                className="w-full bg-surface-container px-4 py-2.5 rounded-xl text-on-surface outline-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEventModalOpen(false)}
                className="px-5 py-2.5 rounded-xl font-label-md font-medium text-on-surface bg-surface-container-high cursor-pointer"
              >
                {lang === 'en' ? 'Cancel' : 'Batal'}
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-primary text-on-primary rounded-xl font-label-md font-semibold cursor-pointer"
              >
                {lang === 'en' ? 'Save Event' : 'Simpan Agenda'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
