import React, { useMemo, useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { MONTHLY_TREND_6M } from '../data/initialData';
import { formatCompactRp, formatDateId, formatRp } from '../utils/format';

type PeriodKey = 'today' | 'week' | 'month' | 'year';

export const DashboardPage: React.FC = () => {
  const {
    t,
    lang,
    transactions,
    totalBalance,
    octoberIncome,
    octoberExpense,
    octoberNet,
    totalSavings,
    totalLiabilities,
    savings,
    openQuickAdd,
    setActiveRoute,
  } = useFinance();

  const [period, setPeriod] = useState<PeriodKey>('month');
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 5;

  const periodStats = useMemo(() => {
    if (period === 'today') {
      const todayTx = transactions.filter((tx) => tx.date === '2024-10-24');
      const inc = todayTx.filter((tx) => tx.type === 'income').reduce((s, x) => s + x.amount, 0);
      const exp = todayTx.filter((tx) => tx.type === 'expense').reduce((s, x) => s + x.amount, 0);
      return { income: inc, expense: exp, net: inc - exp };
    }
    if (period === 'week') {
      const weekTx = transactions.filter((tx) => tx.date >= '2024-10-18' && tx.date <= '2024-10-24');
      const inc = weekTx.filter((tx) => tx.type === 'income').reduce((s, x) => s + x.amount, 0);
      const exp = weekTx.filter((tx) => tx.type === 'expense').reduce((s, x) => s + x.amount, 0);
      return { income: inc, expense: exp, net: inc - exp };
    }
    if (period === 'year') {
      const yearInc = transactions.filter((tx) => tx.type === 'income').reduce((s, x) => s + x.amount, 0) + 50100000;
      const yearExp = transactions.filter((tx) => tx.type === 'expense').reduce((s, x) => s + x.amount, 0) + 23700000;
      return { income: yearInc, expense: yearExp, net: yearInc - yearExp };
    }
    return { income: octoberIncome, expense: octoberExpense, net: octoberNet };
  }, [period, transactions, octoberIncome, octoberExpense, octoberNet]);

  const savingsProgress = useMemo(() => {
    const target = savings.reduce((s, g) => s + g.targetAmount, 0);
    if (!target) return 85;
    return Math.min(100, Math.round((totalSavings / target) * 100));
  }, [savings, totalSavings]);

  const totalPages = Math.max(1, Math.ceil(transactions.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const visibleTransactions = transactions.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className="flex flex-col w-full pb-16">
      {/* Top Banner / Header context */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="font-headline-xl text-on-surface">{t('main_dashboard')}</h1>
          <p className="font-body-md text-on-surface-variant">{t('dashboard_subtitle')}</p>
        </div>

        {/* Period Filter */}
        <div className="flex items-center bg-surface-container-high p-1 rounded-xl self-start md:self-auto">
          {(
            [
              { id: 'today', labelKey: 'today' },
              { id: 'week', labelKey: 'this_week' },
              { id: 'month', labelKey: 'this_month' },
              { id: 'year', labelKey: 'this_year' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              onClick={() => setPeriod(item.id)}
              className={`px-4 py-2 rounded-lg font-label-md font-medium transition-all cursor-pointer whitespace-nowrap ${
                period === item.id
                  ? 'bg-surface text-on-surface shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {t(item.labelKey)}
            </button>
          ))}
        </div>
      </div>

      {/* 1. Financial Overview Cards (Bento Grid) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
        {/* Total Saldo */}
        <div
          onClick={() => setActiveRoute('rekening-dompet')}
          className="bg-surface-container-low p-6 rounded-2xl shadow-sm hover:shadow-md transition-all relative overflow-hidden group cursor-pointer"
        >
          <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-secondary/5 rounded-full blur-2xl group-hover:bg-secondary/10 transition-all" />
          <div className="flex items-center justify-between mb-4">
            <span className="font-label-md text-on-surface-variant font-medium">
              {t('total_balance')}
            </span>
            <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-secondary">
              <span className="material-symbols-outlined text-[20px]">account_balance_wallet</span>
            </div>
          </div>
          <div className="font-headline-lg font-tabular-nums text-on-surface mb-2">
            {formatRp(totalBalance)}
          </div>
          <div className="flex items-center gap-2 text-secondary font-body-sm font-medium">
            <span className="material-symbols-outlined text-[16px]">trending_up</span>
            <span>{t('balance_trend')}</span>
          </div>
        </div>

        {/* Total Uang Masuk */}
        <div
          onClick={() => setActiveRoute('uang-masuk')}
          className="bg-surface-container-low p-6 rounded-2xl shadow-sm hover:shadow-md transition-all relative overflow-hidden group cursor-pointer"
        >
          <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-secondary/5 rounded-full blur-2xl group-hover:bg-secondary/10 transition-all" />
          <div className="flex items-center justify-between mb-4">
            <span className="font-label-md text-on-surface-variant font-medium">
              {t('total_income')}
            </span>
            <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary">
              <span className="material-symbols-outlined material-symbols-filled text-[20px]">
                south_west
              </span>
            </div>
          </div>
          <div className="font-headline-lg font-tabular-nums text-on-surface mb-2">
            {formatRp(periodStats.income)}
          </div>
          <div className="flex items-center gap-2 text-secondary font-body-sm font-medium">
            <span className="material-symbols-outlined text-[16px]">arrow_upward</span>
            <span>{t('income_stable')}</span>
          </div>
        </div>

        {/* Total Uang Keluar */}
        <div
          onClick={() => setActiveRoute('uang-keluar')}
          className="bg-surface-container-low p-6 rounded-2xl shadow-sm hover:shadow-md transition-all relative overflow-hidden group cursor-pointer"
        >
          <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-error/5 rounded-full blur-2xl group-hover:bg-error/10 transition-all" />
          <div className="flex items-center justify-between mb-4">
            <span className="font-label-md text-on-surface-variant font-medium">
              {t('total_expense')}
            </span>
            <div className="w-10 h-10 rounded-xl bg-error-container/45 flex items-center justify-center text-error">
              <span className="material-symbols-outlined material-symbols-filled text-[20px]">
                north_east
              </span>
            </div>
          </div>
          <div className="font-headline-lg font-tabular-nums text-on-surface mb-2">
            {formatRp(periodStats.expense)}
          </div>
          <div className="flex items-center gap-2 text-error font-body-sm font-medium">
            <span className="material-symbols-outlined text-[16px]">arrow_downward</span>
            <span>{t('expense_trend')}</span>
          </div>
        </div>

        {/* Sisa Arus Kas */}
        <div
          onClick={() => setActiveRoute('laporan-keuangan')}
          className="bg-surface-container-low p-6 rounded-2xl shadow-sm hover:shadow-md transition-all relative overflow-hidden group cursor-pointer"
        >
          <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-all" />
          <div className="flex items-center justify-between mb-4">
            <span className="font-label-md text-on-surface-variant font-medium">
              {t('remaining_cash')}
            </span>
            <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-on-surface">
              <span className="material-symbols-outlined text-[20px]">payments</span>
            </div>
          </div>
          <div className="font-headline-lg font-tabular-nums text-on-surface mb-2">
            {periodStats.net < 0 ? '-' : ''}
            {formatRp(periodStats.net)}
          </div>
          <div className="flex items-center gap-2 text-secondary font-body-sm font-medium">
            <span className="material-symbols-outlined text-[16px]">check_circle</span>
            <span>{t('surplus_healthy')}</span>
          </div>
        </div>

        {/* Total Tabungan */}
        <div
          onClick={() => setActiveRoute('tabungan')}
          className="bg-surface-container-low p-6 rounded-2xl shadow-sm hover:shadow-md transition-all relative overflow-hidden group cursor-pointer"
        >
          <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-secondary/5 rounded-full blur-2xl group-hover:bg-secondary/10 transition-all" />
          <div className="flex items-center justify-between mb-4">
            <span className="font-label-md text-on-surface-variant font-medium">
              {t('total_savings')}
            </span>
            <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-secondary">
              <span className="material-symbols-outlined text-[20px]">savings</span>
            </div>
          </div>
          <div className="font-headline-lg font-tabular-nums text-on-surface mb-2">
            {formatRp(totalSavings)}
          </div>
          <div className="flex items-center gap-2 text-secondary font-body-sm font-medium">
            <span className="material-symbols-outlined text-[16px]">flag</span>
            <span>
              {savingsProgress}% {lang === 'en' ? 'of target' : 'dari target'}
            </span>
          </div>
        </div>

        {/* Total Kewajiban */}
        <div
          onClick={() => setActiveRoute('cicilan-tagihan')}
          className="bg-surface-container-low p-6 rounded-2xl shadow-sm hover:shadow-md transition-all relative overflow-hidden group cursor-pointer"
        >
          <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-error/5 rounded-full blur-2xl group-hover:bg-error/10 transition-all" />
          <div className="flex items-center justify-between mb-4">
            <span className="font-label-md text-on-surface-variant font-medium">
              {t('total_liabilities')}
            </span>
            <div className="w-10 h-10 rounded-xl bg-error-container/45 flex items-center justify-center text-error">
              <span className="material-symbols-outlined text-[20px]">credit_card</span>
            </div>
          </div>
          <div className="font-headline-lg font-tabular-nums text-on-surface mb-2">
            {formatRp(totalLiabilities)}
          </div>
          <div className="flex items-center gap-2 text-on-surface-variant font-body-sm font-medium">
            <span className="material-symbols-outlined text-[16px]">schedule</span>
            <span>{t('due_soon')}</span>
          </div>
        </div>
      </div>

      {/* 2. Financial Charts Section & Smart Insights Widget */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
        {/* Income vs Expense Bar Chart */}
        <div className="lg:col-span-2 bg-surface-container-low p-6 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="font-headline-md text-on-surface">{t('chart_title')}</h2>
              <p className="font-body-sm text-on-surface-variant">{t('chart_subtitle')}</p>
            </div>
            <div className="flex items-center gap-4 font-body-sm">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-secondary" />
                <span className="text-on-surface-variant">{t('legend_income')}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-error" />
                <span className="text-on-surface-variant">{t('legend_expense')}</span>
              </div>
            </div>
          </div>

          <div className="h-64 w-full flex items-end justify-between gap-3 md:gap-4 pt-8 px-2 relative">
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-25">
              <div className="w-full border-b border-outline-variant" />
              <div className="w-full border-b border-outline-variant" />
              <div className="w-full border-b border-outline-variant" />
              <div className="w-full border-b border-outline-variant" />
            </div>

            {MONTHLY_TREND_6M.map((m, idx) => {
              const isCurrent = idx === MONTHLY_TREND_6M.length - 1;
              const incVal = isCurrent ? octoberIncome : m.income;
              const expVal = isCurrent ? octoberExpense : m.expense;
              const incHeight = isCurrent
                ? Math.min(100, Math.max(25, Math.round((octoberIncome / 13000000) * 95)))
                : m.incomePct;
              const expHeight = isCurrent
                ? Math.min(100, Math.max(15, Math.round((octoberExpense / 13000000) * 95)))
                : m.expensePct;

              return (
                <div
                  key={m.monthId}
                  onMouseEnter={() => setHoveredMonth(idx)}
                  onMouseLeave={() => setHoveredMonth(null)}
                  className="flex-1 flex flex-col items-center gap-2 h-full justify-end z-10 group relative cursor-pointer"
                >
                  {hoveredMonth === idx && (
                    <div className="absolute -top-2 bg-inverse-surface text-inverse-on-surface px-2.5 py-1.5 rounded-lg text-[11px] font-tabular-nums shadow-lg whitespace-nowrap z-20 pointer-events-none">
                      <div className="text-secondary-fixed">+{formatCompactRp(incVal)}</div>
                      <div className="text-error-container">-{formatCompactRp(expVal)}</div>
                    </div>
                  )}
                  <div className="w-full flex items-end justify-center gap-1.5 h-48">
                    <div
                      className="w-1/2 max-w-[26px] bg-secondary rounded-t-lg transition-all duration-200 group-hover:opacity-90"
                      style={{ height: `${incHeight}%` }}
                    />
                    <div
                      className="w-1/2 max-w-[26px] bg-error rounded-t-lg transition-all duration-200 group-hover:opacity-90"
                      style={{ height: `${expHeight}%` }}
                    />
                  </div>
                  <span
                    className={`font-body-sm ${
                      isCurrent ? 'text-on-surface font-semibold' : 'text-on-surface-variant'
                    }`}
                  >
                    {lang === 'en' ? m.monthEn : m.monthId}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Smart Insights Widget */}
        <div className="bg-surface-container-low p-6 rounded-2xl shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-headline-md text-on-surface">{t('smart_insights')}</h2>
              <span className="material-symbols-outlined text-secondary">lightbulb</span>
            </div>
            <p className="font-body-sm text-on-surface-variant mb-6">{t('insights_subtitle')}</p>

            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-surface flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-secondary/10 text-secondary flex items-center justify-center shrink-0 mt-0.5">
                  <span className="material-symbols-outlined text-[18px]">verified</span>
                </div>
                <div>
                  <div className="font-label-md text-on-surface">{t('insight_1_title')}</div>
                  <div className="font-body-sm text-on-surface-variant">{t('insight_1_desc')}</div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-surface flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-error-container/45 text-error flex items-center justify-center shrink-0 mt-0.5">
                  <span className="material-symbols-outlined text-[18px]">pie_chart</span>
                </div>
                <div>
                  <div className="font-label-md text-on-surface">{t('insight_2_title')}</div>
                  <div className="font-body-sm text-on-surface-variant">{t('insight_2_desc')}</div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-surface flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-secondary/10 text-secondary flex items-center justify-center shrink-0 mt-0.5">
                  <span className="material-symbols-outlined text-[18px]">trending_up</span>
                </div>
                <div>
                  <div className="font-label-md text-on-surface">{t('insight_3_title')}</div>
                  <div className="font-body-sm text-on-surface-variant">{t('insight_3_desc')}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-outline-variant/20">
            <button
              onClick={() => setActiveRoute('laporan-keuangan')}
              className="w-full py-2.5 rounded-xl bg-surface-container-high text-on-surface font-medium font-label-md hover:bg-surface-container-highest transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{t('view_full_report')}</span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. Recent Transactions Table Section */}
      <div className="bg-surface-container-low rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-headline-md text-on-surface">{t('recent_transactions')}</h2>
            <p className="font-body-sm text-on-surface-variant">
              {t('recent_transactions_subtitle')}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveRoute('transaksi')}
              className="px-4 py-2 rounded-xl bg-surface-container-high text-on-surface font-label-md font-medium hover:bg-surface-container-highest transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <span>{t('view_all')}</span>
            </button>
            <button
              onClick={() => openQuickAdd('expense')}
              className="px-4 py-2 rounded-xl bg-primary text-on-primary font-label-md font-medium hover:opacity-90 transition-opacity flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              <span>{t('add_transaction')}</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container/60 text-on-surface-variant font-label-sm uppercase tracking-wider">
                <th className="py-3.5 px-6 font-semibold">{t('th_date')}</th>
                <th className="py-3.5 px-6 font-semibold">{t('th_name')}</th>
                <th className="py-3.5 px-6 font-semibold">{t('th_category')}</th>
                <th className="py-3.5 px-6 font-semibold">{t('th_account')}</th>
                <th className="py-3.5 px-6 font-semibold">{t('th_type')}</th>
                <th className="py-3.5 px-6 font-semibold text-right">{t('th_amount')}</th>
                <th className="py-3.5 px-6 font-semibold text-center">{t('th_status')}</th>
                <th className="py-3.5 px-6 font-semibold">{t('th_note')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/10 font-body-md text-on-surface">
              {visibleTransactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-surface-container-high/40 transition-colors">
                  <td className="py-4 px-6 text-on-surface-variant font-body-sm font-tabular-nums whitespace-nowrap">
                    {formatDateId(tx.date, lang)}
                  </td>
                  <td className="py-4 px-6 font-medium whitespace-nowrap">{tx.name}</td>
                  <td className="py-4 px-6">
                    <span className="px-2.5 py-1 rounded-md bg-surface-container-high text-on-surface font-body-sm whitespace-nowrap">
                      {tx.category}
                    </span>
                  </td>
                  <td className="py-4 px-6 whitespace-nowrap">{tx.account}</td>
                  <td className="py-4 px-6 whitespace-nowrap">
                    {tx.type === 'income' ? (
                      <span className="inline-flex items-center gap-1 text-secondary font-medium">
                        <span className="material-symbols-outlined text-[16px]">south_west</span>
                        {t('type_in')}
                      </span>
                    ) : tx.type === 'expense' ? (
                      <span className="inline-flex items-center gap-1 text-error font-medium">
                        <span className="material-symbols-outlined text-[16px]">north_east</span>
                        {t('type_out')}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-on-surface-variant font-medium">
                        <span className="material-symbols-outlined text-[16px]">sync_alt</span>
                        {t('type_transfer')}
                      </span>
                    )}
                  </td>
                  <td
                    className={`py-4 px-6 text-right font-tabular-nums font-semibold whitespace-nowrap ${
                      tx.type === 'income'
                        ? 'text-secondary'
                        : tx.type === 'expense'
                        ? 'text-error'
                        : 'text-on-surface'
                    }`}
                  >
                    {tx.type === 'income' ? '+ ' : tx.type === 'expense' ? '- ' : ''}
                    {formatRp(tx.amount)}
                  </td>
                  <td className="py-4 px-6 text-center">
                    <span
                      className={`px-2.5 py-1 rounded-full font-body-sm font-medium whitespace-nowrap ${
                        tx.status === 'Berhasil'
                          ? 'bg-secondary/10 text-secondary'
                          : 'bg-surface-container-high text-on-surface-variant'
                      }`}
                    >
                      {tx.status === 'Berhasil' ? t('status_success') : t('status_pending')}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-on-surface-variant font-body-sm">{tx.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Table Footer / Pagination */}
        <div className="p-6 bg-surface-container/30 flex flex-col sm:flex-row items-center justify-between gap-4 font-body-sm text-on-surface-variant">
          <div>
            {lang === 'en'
              ? `Showing ${visibleTransactions.length} of ${transactions.length} transactions`
              : `Menampilkan ${visibleTransactions.length} dari ${transactions.length} transaksi`}
          </div>
          <div className="flex items-center gap-2">
            <button
              disabled={currentPage === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-lg bg-surface-container-high text-on-surface disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
            >
              {t('prev')}
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => (
              <button
                key={pNum}
                onClick={() => setPage(pNum)}
                className={`px-3 py-1.5 rounded-lg cursor-pointer ${
                  currentPage === pNum
                    ? 'bg-primary text-on-primary font-semibold'
                    : 'bg-surface-container-high text-on-surface'
                }`}
              >
                {pNum}
              </button>
            ))}
            <button
              disabled={currentPage === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1.5 rounded-lg bg-surface-container-high text-on-surface disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
            >
              {t('next')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
