import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';

export const AuthPage: React.FC = () => {
  const { login, showToast, lang } = useFinance();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('randy@fintech.id');
  const [password, setPassword] = useState('••••••••••••');
  const [fullName, setFullName] = useState('Randy');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('randy@fintech.id');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      login();
    }, 550);
  };

  const handleGoogleLogin = () => {
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      login();
    }, 400);
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setForgotOpen(false);
    showToast(
      lang === 'en'
        ? `Password recovery instructions sent to ${resetEmail}.`
        : `Instruksi pemulihan password telah dikirim ke ${resetEmail}.`
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-surface flex flex-col md:flex-row w-screen h-screen overflow-hidden">
      {/* Left Column: Branding, Illustration & Trust Indicators */}
      <div className="hidden md:flex md:w-1/2 bg-primary-container text-on-primary-container relative flex-col justify-between p-12 overflow-hidden">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-surface-tint/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-secondary/10 blur-3xl pointer-events-none" />

        {/* Top Brand Header */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-surface/10 backdrop-blur-md flex items-center justify-center text-on-primary">
            <span className="material-symbols-outlined text-[24px]">account_balance_wallet</span>
          </div>
          <div>
            <span className="font-headline-sm text-on-primary block">Financial Recording</span>
            <span className="font-body-sm text-on-primary-container tracking-wider uppercase font-medium">
              By Randy Pro Edition
            </span>
          </div>
        </div>

        {/* Center Hero Content */}
        <div className="relative z-10 my-auto max-w-lg">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface/10 backdrop-blur-md text-secondary-fixed font-label-sm mb-6">
            <span className="material-symbols-outlined text-[16px]">verified</span>
            <span>Secure Cloud Ledger</span>
          </div>
          <h1 className="font-headline-xl text-on-primary mb-4 leading-tight">
            Take Control of Your Money. Build Your Financial Future.
          </h1>
          <p className="font-body-lg text-on-primary-container/90 mb-8 leading-relaxed">
            Experience professional-grade financial management with real-time ledger synchronization, end-to-end protection, and intelligent audit trails.
          </p>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-surface/5 backdrop-blur-sm p-4 rounded-xl border border-surface/10">
              <span className="material-symbols-outlined text-secondary-fixed text-[24px] mb-2 block">
                shield_lock
              </span>
              <h3 className="font-label-md font-semibold text-on-primary mb-1">SSL 256-bit</h3>
              <p className="font-body-sm text-on-primary-container/80">
                Military-grade data protection in transit &amp; rest.
              </p>
            </div>
            <div className="bg-surface/5 backdrop-blur-sm p-4 rounded-xl border border-surface/10">
              <span className="material-symbols-outlined text-secondary-fixed text-[24px] mb-2 block">
                bolt
              </span>
              <h3 className="font-label-md font-semibold text-on-primary mb-1">Real-time Sync</h3>
              <p className="font-body-sm text-on-primary-container/80">
                Instant multi-account &amp; audit trail updates.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 flex items-center justify-between font-body-sm text-on-primary-container/70 pt-6 border-t border-surface/10">
          <span>© 2024 Financial Recording by Randy</span>
          <span className="text-on-primary font-medium">Pro Edition Ledger</span>
        </div>
      </div>

      {/* Right Column: Interactive Login / Register Form */}
      <div className="w-full md:w-1/2 h-full flex flex-col justify-between bg-surface overflow-y-auto p-8 md:p-16">
        <div className="flex justify-between items-center md:hidden mb-8">
          <span className="font-headline-sm text-on-surface">Fintech by Randy</span>
          <button
            type="button"
            onClick={() => setForgotOpen(true)}
            className="font-label-md text-primary font-medium"
          >
            Help
          </button>
        </div>

        <div className="max-w-md w-full mx-auto my-auto py-8">
          <div className="mb-8">
            <h2 className="font-headline-lg text-on-surface mb-2">
              {mode === 'login'
                ? lang === 'en'
                  ? 'Welcome Back'
                  : 'Selamat Datang Kembali'
                : lang === 'en'
                ? 'Create Pro Member Account'
                : 'Daftar Akun Pro Member'}
            </h2>
            <p className="font-body-md text-on-surface-variant">
              {mode === 'login'
                ? lang === 'en'
                  ? 'Sign in to your financial account to continue managing your cash flow.'
                  : 'Masuk ke akun keuangan Anda untuk melanjutkan pengelolaan finansial.'
                : lang === 'en'
                ? 'Start recording your transactions, budgets, and savings goals.'
                : 'Mulai catat transaksi, anggaran, dan target tabungan Anda.'}
            </p>
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={submitting}
            className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl bg-surface-container-low hover:bg-surface-container-high transition-all text-on-surface font-label-md font-medium mb-6 cursor-pointer disabled:opacity-60"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                fill="#EA4335"
              />
            </svg>
            <span>{lang === 'en' ? 'Continue with Google' : 'Masuk dengan Google'}</span>
          </button>

          <div className="relative flex items-center justify-center mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-outline-variant/30" />
            </div>
            <span className="relative px-4 bg-surface font-body-sm text-on-surface-variant uppercase tracking-wider">
              {lang === 'en' ? 'or with email' : 'atau dengan email'}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div className="space-y-1">
                <label className="font-label-md font-medium text-on-surface block">
                  {lang === 'en' ? 'Full Name' : 'Nama Lengkap'}
                </label>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-4 text-on-surface-variant text-[20px]">
                    person
                  </span>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Randy"
                    className="w-full pl-12 pr-4 py-3 rounded-xl bg-surface-container-low text-on-surface font-body-md outline-none focus:ring-2 focus:ring-primary transition-all"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="font-label-md font-medium text-on-surface block">
                {lang === 'en' ? 'Email or Username' : 'Email atau Username'}
              </label>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-4 text-on-surface-variant text-[20px]">
                  mail
                </span>
                <input
                  type="text"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="randy@fintech.id"
                  className="w-full pl-12 pr-4 py-3 rounded-xl bg-surface-container-low text-on-surface font-body-md outline-none focus:ring-2 focus:ring-primary transition-all"
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="font-label-md font-medium text-on-surface block">Password</label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => setForgotOpen(true)}
                    className="font-label-sm text-primary hover:underline font-medium cursor-pointer"
                  >
                    {lang === 'en' ? 'Forgot Password?' : 'Lupa Password?'}
                  </button>
                )}
              </div>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-4 text-on-surface-variant text-[20px]">
                  lock
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-12 pr-12 py-3 rounded-xl bg-surface-container-low text-on-surface font-body-md outline-none focus:ring-2 focus:ring-primary transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 text-on-surface-variant hover:text-on-surface cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between py-2">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded accent-primary cursor-pointer"
                />
                <span className="font-body-md text-on-surface">
                  {lang === 'en' ? 'Remember me' : 'Ingat Saya'}
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 rounded-xl bg-primary text-on-primary font-medium font-label-md hover:opacity-90 transition-opacity flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-70"
            >
              <span>
                {submitting
                  ? lang === 'en'
                    ? 'Verifying...'
                    : 'Memverifikasi...'
                  : mode === 'login'
                  ? lang === 'en'
                    ? 'Sign In to Account'
                    : 'Masuk ke Akun'
                  : lang === 'en'
                  ? 'Register & Sign In'
                  : 'Daftar & Masuk'}
              </span>
              {submitting && (
                <span className="material-symbols-outlined animate-spin text-[18px]">
                  progress_activity
                </span>
              )}
            </button>
          </form>

          <div className="mt-6 p-3 rounded-xl bg-surface-container-low flex items-center gap-3 font-body-sm text-on-surface-variant">
            <span className="material-symbols-outlined text-secondary text-[20px]">
              verified_user
            </span>
            <div>
              <span>
                {lang === 'en'
                  ? 'Protected by reCAPTCHA & End-to-End Encrypted Ledger.'
                  : 'Dilindungi oleh reCAPTCHA & Enkripsi Ledger End-to-End.'}
              </span>
            </div>
          </div>

          <div className="text-center mt-8">
            <p className="font-body-md text-on-surface-variant">
              {mode === 'login'
                ? lang === 'en'
                  ? "Don't have an account?"
                  : 'Belum punya akun?'
                : lang === 'en'
                ? 'Already have an account?'
                : 'Sudah punya akun?'}
              <button
                type="button"
                onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
                className="text-primary font-semibold hover:underline ml-1.5 cursor-pointer"
              >
                {mode === 'login'
                  ? lang === 'en'
                    ? 'Register as Pro Member'
                    : 'Daftar sebagai Pro Member'
                  : lang === 'en'
                  ? 'Sign In'
                  : 'Masuk Sekarang'}
              </button>
            </p>
          </div>
        </div>

        <div className="text-center md:text-left font-body-sm text-on-surface-variant pt-6">
          <span>Financial Recording • Secured Professional Ledger</span>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {forgotOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleResetPassword}
            className="bg-surface rounded-2xl max-w-md w-full p-6 shadow-xl border border-surface-container-high"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-headline-sm text-on-surface">Reset Password</h3>
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <p className="font-body-md text-on-surface-variant mb-6">
              {lang === 'en'
                ? 'Enter your registered email address and we will send account recovery instructions.'
                : 'Masukkan email terdaftar Anda. Kami akan mengirimkan instruksi pemulihan akun.'}
            </p>
            <div className="space-y-4">
              <div>
                <label className="font-label-md font-medium text-on-surface block mb-1">
                  {lang === 'en' ? 'Registered Email' : 'Email Terdaftar'}
                </label>
                <input
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-surface-container-low text-on-surface font-body-md outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-primary text-on-primary font-medium font-label-md hover:opacity-90 cursor-pointer"
              >
                {lang === 'en' ? 'Send Instructions' : 'Kirim Instruksi'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
