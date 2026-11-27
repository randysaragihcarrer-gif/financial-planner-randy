import React, { useMemo, useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { MONTHLY_TREND_6M } from '../data/initialData';
import { downloadCsv, formatCompactRp, formatRp } from '../utils/format';

type AnalyticsPeriod = 'month' | '6months' | 'year';

export const AnalyticsPage: React.FC = () => {
  const {
    lang,
    octoberIncome,
    octoberExpense,
    octoberNet,
    totalSavings,
    totalLiabilities,
    transactions,
    setActiveRoute,
    showToast,
  } = useFinance();

  const [period, setPeriod] = useState<AnalyticsPeriod>('month');
  const [refreshTick, setRefreshTick] = useState(0);

  const savingsRatePct = useMemo(() => {
    if (octoberIncome <= 0) return 35;
    return Math.max(0, Math.min(95, Math.round((octoberNet / octoberIncome) * 100)));
  }, [octoberIncome, octoberNet]);

  const dtiPct = useMemo(() => {
    if (octoberIncome <= 0) return 12.4;
    return Number(((totalLiabilities / Math.max(1, octoberIncome)) * 100 * 0.43).toFixed(1));
  }, [totalLiabilities, octoberIncome]);

  const healthScore = useMemo(() => {
    const base = Math.round(62 + Math.min(25, savingsRatePct * 0.35) - Math.min(15, dtiPct * 0.3));
    return Math.min(98, Math.max(55, base + (refreshTick % 2 === 1 ? 1 : 0)));
  }, [savingsRatePct, dtiPct, refreshTick]);

  const categoryBreakdown = useMemo(() => {
    const octoberExpenses = transactions.filter(
      (tx) => tx.type === 'expense' && tx.date.startsWith('2024-10')
    );
    const total = octoberExpenses.reduce((s, x) => s + x.amount, 0) || 1;
    const map = new Map<string, number>();
    octoberExpenses.forEach((tx) => {
      map.set(tx.category, (map.get(tx.category) ?? 0) + tx.amount);
    });
    const list = Array.from(map.entries())
      .map(([cat, amount]) => ({
        category: cat,
        amount,
        pct: Math.round((amount / total) * 100),
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 4);
    return list;
  }, [transactions]);

  const handleExport = () => {
    downloadCsv(
      'analisis-keuangan-randy.csv',
      ['Metrik', 'Nilai', 'Catatan'],
      [
        ['Skor Kesehatan Keuangan', `${healthScore}/100`, 'Sehat & Terkendali'],
        ['Pemasukan Oktober', formatRp(octoberIncome), 'Pendapatan bersih'],
        ['Pengeluaran Oktober', formatRp(octoberExpense), 'Terkendali'],
        ['Arus Kas Bersih', formatRp(octoberNet), `Savings rate ${savingsRatePct}%`],
        ['Debt-to-Income Ratio', `${dtiPct}%`, 'Kategori Sangat Sehat'],
        ['Total Tabungan', formatRp(totalSavings), 'Target Q4 85%'],
      ]
    );
    showToast(
      lang === 'en'
        ? 'Financial analysis exported as CSV'
        : 'Analisis keuangan berhasil diekspor ke CSV'
    );
  };

  const handleRefreshInsights = () => {
    setRefreshTick((t) => t + 1);
    showToast(
      lang === 'en'
        ? 'Smart Insights recalculated from latest ledger'
        : 'Smart Insights diperbarui dari data ledger terbaru'
    );
  };

  const multiplier = period === '6months' ? 6 : period === 'year' ? 12 : 1;

  return (
    <div className="flex flex-col w-full pb-16">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 text-on-surface-variant font-body-sm uppercase tracking-wider font-semibold mb-1">
            <span>{lang === 'en' ? 'Financial Analysis' : 'Analisis Keuangan'}</span>
            <span>/</span>
            <span>Financial Recording By Randy</span>
          </div>
          <h1 className="font-headline-xl text-on-surface">
            {lang === 'en'
              ? 'Financial Analysis & Smart Insights'
              : 'Analisis Keuangan & Smart Insights'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center bg-surface-container-low rounded-xl p-1 shadow-sm">
            {(
              [
                { id: 'month', idLabel: 'Bulan Ini', enLabel: 'This Month' },
                { id: '6months', idLabel: '6 Bulan Terakhir', enLabel: 'Last 6 Months' },
                { id: 'year', idLabel: 'Tahun Ini', enLabel: 'This Year' },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                onClick={() => setPeriod(btn.id)}
                className={`px-3 py-1.5 rounded-lg font-label-md font-medium transition-all cursor-pointer whitespace-nowrap ${
                  period === btn.id
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {lang === 'en' ? btn.enLabel : btn.idLabel}
              </button>
            ))}
          </div>

          <button
            onClick={handleExport}
            className="bg-surface-container-low text-on-surface px-4 py-2 rounded-xl font-label-md font-medium flex items-center gap-2 hover:bg-surface-container-high transition-all shadow-sm cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            <span>{lang === 'en' ? 'Export Analysis' : 'Export Analisis'}</span>
          </button>

          <button
            onClick={handleRefreshInsights}
            className="bg-secondary text-on-secondary px-4 py-2 rounded-xl font-label-md font-medium flex items-center gap-2 hover:opacity-90 transition-opacity shadow-sm cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
            <span>{lang === 'en' ? 'Refresh Insights' : 'Refresh Insights'}</span>
          </button>
        </div>
      </div>

      {/* Financial Health Score & Quick Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
        {/* Health Score Card */}
        <div className="lg:col-span-4 bg-surface-container-low rounded-2xl p-6 shadow-sm flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-secondary/10 rounded-full blur-2xl" />
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="font-label-md uppercase tracking-wider text-on-surface-variant">
                {lang === 'en' ? 'Financial Health Score' : 'Skor Kesehatan Keuangan'}
              </span>
              <span className="bg-secondary-container text-on-secondary-container px-2.5 py-1 rounded-full font-label-sm font-semibold flex items-center gap-1 whitespace-nowrap">
                <span className="material-symbols-outlined text-[14px]">verified</span>
                <span>{lang === 'en' ? 'Healthy' : 'Sehat & Terkendali'}</span>
              </span>
            </div>

            <div className="flex items-baseline gap-2 mb-6 font-tabular-nums">
              <span className="text-5xl font-bold text-on-surface tracking-tight">
                {healthScore}
              </span>
              <span className="font-headline-md text-on-surface-variant">/100</span>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between font-body-md mb-1">
                  <span className="text-on-surface-variant">
                    {lang === 'en' ? 'Savings Ratio' : 'Rasio Tabungan'}
                  </span>
                  <span className="font-semibold font-tabular-nums text-on-surface">
                    {savingsRatePct}% (Target &gt; 20%)
                  </span>
                </div>
                <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                  <div
                    className="bg-secondary h-full rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, savingsRatePct + 20)}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between font-body-md mb-1">
                  <span className="text-on-surface-variant">
                    {lang === 'en' ? 'Budget Discipline' : 'Kedisiplinan Anggaran'}
                  </span>
                  <span className="font-semibold font-tabular-nums text-on-surface">92%</span>
                </div>
                <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                  <div className="bg-secondary h-full rounded-full" style={{ width: '92%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between font-body-md mb-1">
                  <span className="text-on-surface-variant">
                    {lang === 'en' ? 'Debt Ratio (DTI)' : 'Rasio Utang (DTI)'}
                  </span>
                  <span className="font-semibold font-tabular-nums text-on-surface">
                    {dtiPct}% (Aman &lt; 30%)
                  </span>
                </div>
                <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                  <div className="bg-secondary h-full rounded-full" style={{ width: '30%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between font-body-md mb-1">
                  <span className="text-on-surface-variant">
                    {lang === 'en' ? 'Recording Consistency' : 'Konsistensi Pencatatan'}
                  </span>
                  <span className="font-semibold font-tabular-nums text-on-surface">98%</span>
                </div>
                <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                  <div className="bg-secondary h-full rounded-full" style={{ width: '98%' }} />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-surface-variant/30 flex items-center justify-between font-body-sm text-on-surface-variant">
            <span>{lang === 'en' ? 'Last evaluation: Today' : 'Evaluasi terakhir: Hari ini'}</span>
            <button
              onClick={() => setActiveRoute('laporan-keuangan')}
              className="text-secondary font-medium hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>{lang === 'en' ? 'Indicator Details' : 'Detail Indikator'}</span>
              <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
            </button>
          </div>
        </div>

        {/* Key Financial Ratios Grid */}
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="bg-surface-container-low rounded-2xl p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="font-body-md text-on-surface-variant">Savings Rate</span>
                <div className="w-10 h-10 rounded-xl bg-secondary-container/50 flex items-center justify-center text-secondary">
                  <span className="material-symbols-outlined">savings</span>
                </div>
              </div>
              <div className="font-headline-lg font-tabular-nums text-on-surface mb-1">
                {formatRp(octoberNet * multiplier)}
              </div>
              <div className="font-body-sm text-secondary font-medium flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">trending_up</span>
                <span>+4.2% dari bulan lalu</span>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-surface-variant/30 font-body-sm text-on-surface-variant">
              {lang === 'en'
                ? 'Portion of net cash flow retained'
                : 'Porsi surplus dari pendapatan bersih'}
            </div>
          </div>

          <div className="bg-surface-container-low rounded-2xl p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="font-body-md text-on-surface-variant">Debt-to-Income Ratio</span>
                <div className="w-10 h-10 rounded-xl bg-primary-fixed/50 flex items-center justify-center text-on-primary-fixed">
                  <span className="material-symbols-outlined">percent</span>
                </div>
              </div>
              <div className="font-headline-lg font-tabular-nums text-on-surface mb-1">
                {dtiPct}%
              </div>
              <div className="font-body-sm text-secondary font-medium flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">check_circle</span>
                <span>{lang === 'en' ? 'Very Healthy Category' : 'Kategori Sangat Sehat'}</span>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-surface-variant/30 font-body-sm text-on-surface-variant">
              {lang === 'en'
                ? 'Monthly installment obligations vs income'
                : 'Total cicilan bulanan terhadap pendapatan'}
            </div>
          </div>

          <div className="bg-surface-container-low rounded-2xl p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="font-body-md text-on-surface-variant">Expense Velocity</span>
                <div className="w-10 h-10 rounded-xl bg-error-container/50 flex items-center justify-center text-error">
                  <span className="material-symbols-outlined">speed</span>
                </div>
              </div>
              <div className="font-headline-lg font-tabular-nums text-on-surface mb-1">
                {formatRp(Math.round(octoberExpense / 24))}
              </div>
              <div className="font-body-sm text-error font-medium flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">trending_down</span>
                <span>
                  {lang === 'en' ? 'Average daily spending' : 'Pengeluaran harian rata-rata'}
                </span>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-surface-variant/30 font-body-sm text-on-surface-variant">
              {lang === 'en'
                ? 'Current budget consumption speed'
                : 'Kecepatan penggunaan anggaran berjalan'}
            </div>
          </div>

          <div className="bg-surface-container-low rounded-2xl p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="font-body-md text-on-surface-variant">Runway / Burn Rate</span>
                <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-on-surface">
                  <span className="material-symbols-outlined">local_fire_department</span>
                </div>
              </div>
              <div className="font-headline-lg font-tabular-nums text-on-surface mb-1">
                {(totalSavings / Math.max(1, octoberExpense)).toFixed(1)}{' '}
                {lang === 'en' ? 'Months' : 'Bulan'}
              </div>
              <div className="font-body-sm text-secondary font-medium flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">shield</span>
                <span>{lang === 'en' ? 'Emergency fund safe' : 'Dana darurat aman'}</span>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-surface-variant/30 font-body-sm text-on-surface-variant">
              {lang === 'en'
                ? 'Financial resilience without new income'
                : 'Ketahanan finansial tanpa pemasukan baru'}
            </div>
          </div>
        </div>
      </div>

      {/* Charts Grid Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
        {/* Cash Flow Trend Chart */}
        <div className="lg:col-span-8 bg-surface-container-low rounded-2xl p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="font-headline-sm text-on-surface">
                {lang === 'en' ? '6-Month Cash Flow Trend' : 'Tren Arus Kas 6 Bulan Terakhir'}
              </h2>
              <p className="font-body-md text-on-surface-variant">
                {lang === 'en'
                  ? 'Comparison of Income, Expenses, and Net Cash Flow'
                  : 'Komparasi Pemasukan, Pengeluaran, dan Net Cash Flow'}
              </p>
            </div>
            <div className="flex items-center gap-4 font-body-sm">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-secondary" />
                <span>{lang === 'en' ? 'Income' : 'Pemasukan'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-error" />
                <span>{lang === 'en' ? 'Expenses' : 'Pengeluaran'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-primary" />
                <span>Net Flow</span>
              </div>
            </div>
          </div>

          <div className="h-64 w-full relative flex items-end justify-between pt-8 pb-4 px-2">
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20">
              <div className="border-b border-outline w-full" />
              <div className="border-b border-outline w-full" />
              <div className="border-b border-outline w-full" />
              <div className="border-b border-outline w-full" />
            </div>

            {MONTHLY_TREND_6M.map((m) => (
              <div
                key={m.monthId}
                className="relative z-10 flex flex-col items-center gap-2 flex-1 group"
              >
                <div className="flex items-end gap-1.5 h-48 w-full justify-center">
                  <div
                    className="w-3.5 bg-secondary rounded-t-sm transition-all group-hover:opacity-85"
                    style={{ height: `${m.incomePct}%` }}
                    title={`Pemasukan: ${formatCompactRp(m.income)}`}
                  />
                  <div
                    className="w-3.5 bg-error rounded-t-sm transition-all group-hover:opacity-85"
                    style={{ height: `${m.expensePct}%` }}
                    title={`Pengeluaran: ${formatCompactRp(m.expense)}`}
                  />
                  <div
                    className="w-3.5 bg-primary rounded-t-sm transition-all group-hover:opacity-85"
                    style={{ height: `${m.netPct}%` }}
                    title={`Net: ${formatCompactRp(m.income - m.expense)}`}
                  />
                </div>
                <span className="font-body-sm text-on-surface-variant font-medium">
                  {lang === 'en' ? m.monthEn : m.monthId}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Expense Category Comparison */}
        <div className="lg:col-span-4 bg-surface-container-low rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-headline-sm text-on-surface">
                {lang === 'en' ? 'Category Comparison' : 'Komparasi Kategori'}
              </h2>
              <span className="font-body-sm text-on-surface-variant">
                {lang === 'en' ? 'This Month' : 'Bulan Ini'}
              </span>
            </div>

            <div className="space-y-4">
              {categoryBreakdown.map((item, index) => (
                <div key={item.category}>
                  <div className="flex justify-between font-body-md mb-1">
                    <span className="font-medium text-on-surface">{item.category}</span>
                    <span
                      className={`font-body-sm font-semibold flex items-center gap-0.5 ${
                        index === 0 ? 'text-secondary' : 'text-error'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[14px]">
                        {index === 0 ? 'arrow_downward' : 'arrow_upward'}
                      </span>
                      {index === 0 ? '5.2%' : `${(index + 1) * 2.1}%`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between font-body-sm text-on-surface-variant mb-1.5 font-tabular-nums">
                    <span>{formatRp(item.amount)}</span>
                    <span>
                      {item.pct}% {lang === 'en' ? 'of total' : 'dari total'}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                    <div
                      className="bg-primary h-full rounded-full"
                      style={{ width: `${Math.min(100, Math.max(15, item.pct * 1.5))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-surface-variant/30">
            <button
              onClick={() => setActiveRoute('kategori')}
              className="w-full text-secondary font-medium font-body-sm flex items-center justify-between hover:underline cursor-pointer"
            >
              <span>{lang === 'en' ? 'View All Categories' : 'Lihat Semua Kategori'}</span>
              <span className="material-symbols-outlined text-[16px]">chevron_right</span>
            </button>
          </div>
        </div>
      </div>

      {/* Savings & Emergency Fund Growth Projection */}
      <div className="bg-surface-container-low rounded-2xl p-6 shadow-sm mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
          <div>
            <h2 className="font-headline-sm text-on-surface">
              {lang === 'en'
                ? 'Savings & Emergency Fund Growth Projection'
                : 'Proyeksi Pertumbuhan Tabungan & Dana Darurat'}
            </h2>
            <p className="font-body-md text-on-surface-variant">
              {lang === 'en'
                ? 'Financial target simulation based on your last 6 months saving trends'
                : 'Simulasi pencapaian target keuangan berdasarkan tren menabung 6 bulan terakhir'}
            </p>
          </div>
          <span className="bg-secondary-container text-on-secondary-container px-3 py-1 rounded-xl font-label-sm font-semibold self-start md:self-auto">
            {lang === 'en' ? 'Q4 Target 85% Achieved' : 'Target Q4 Tercapai 85%'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-surface-container rounded-xl p-5 flex flex-col justify-between">
            <div>
              <div className="font-body-sm text-on-surface-variant mb-1">
                {lang === 'en' ? 'Current Emergency Fund' : 'Dana Darurat Saat Ini'}
              </div>
              <div className="font-headline-md font-tabular-nums text-on-surface mb-2">
                {formatRp(totalSavings)}
              </div>
              <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden mb-2">
                <div className="bg-secondary h-full rounded-full" style={{ width: '85%' }} />
              </div>
            </div>
            <div className="flex justify-between font-body-sm text-on-surface-variant font-tabular-nums">
              <span>Target: Rp 29.500.000</span>
              <span className="font-semibold text-secondary">85%</span>
            </div>
          </div>

          <div className="bg-surface-container rounded-xl p-5 flex flex-col justify-between">
            <div>
              <div className="font-body-sm text-on-surface-variant mb-1">
                {lang === 'en' ? 'Long-Term Savings' : 'Tabungan Jangka Panjang'}
              </div>
              <div className="font-headline-md font-tabular-nums text-on-surface mb-2">
                Rp 128.000.000
              </div>
              <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden mb-2">
                <div className="bg-primary h-full rounded-full" style={{ width: '64%' }} />
              </div>
            </div>
            <div className="flex justify-between font-body-sm text-on-surface-variant font-tabular-nums">
              <span>Target: Rp 200.000.000</span>
              <span className="font-semibold text-primary">64%</span>
            </div>
          </div>

          <div className="bg-surface-container rounded-xl p-5 flex flex-col justify-between">
            <div>
              <div className="font-body-sm text-on-surface-variant mb-1">
                {lang === 'en' ? 'Year-End Projection' : 'Proyeksi Akhir Tahun'}
              </div>
              <div className="font-headline-md font-tabular-nums text-on-surface mb-2">
                Rp 195.000.000
              </div>
              <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden mb-2">
                <div className="bg-secondary-fixed-dim h-full rounded-full" style={{ width: '92%' }} />
              </div>
            </div>
            <div className="flex justify-between font-body-sm text-on-surface-variant font-tabular-nums">
              <span>{lang === 'en' ? 'Estimated Surplus' : 'Estimasi Surplus'}</span>
              <span className="font-semibold text-secondary">+{formatCompactRp(octoberNet * 2)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Smart Recommendations */}
      <div className="bg-surface-container-low rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">auto_awesome</span>
            </div>
            <div>
              <h2 className="font-headline-sm text-on-surface">
                {lang === 'en'
                  ? 'Smart Insights & Recommendations'
                  : 'Smart Insights & Rekomendasi'}
              </h2>
              <p className="font-body-md text-on-surface-variant">
                {lang === 'en'
                  ? 'Automatic analysis based on your transaction patterns'
                  : 'Analisis otomatis berdasarkan pola transaksi dan perilaku keuangan Anda'}
              </p>
            </div>
          </div>
          <span className="font-body-sm text-on-surface-variant hidden sm:block">
            {lang === 'en' ? 'Updated moments ago' : 'Diperbarui baru saja'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-surface-container rounded-xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="bg-secondary-container text-on-secondary-container px-2.5 py-1 rounded-full font-label-sm font-semibold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">trending_down</span>
                  <span>{lang === 'en' ? 'Positive' : 'Positif'}</span>
                </span>
                <span className="font-body-sm text-on-surface-variant">Kategori Makanan</span>
              </div>
              <p className="font-body-md text-on-surface font-medium mb-4">
                Pengeluaran Makanan turun 5.2% dibanding bulan lalu. Anda berhasil menghemat sekitar Rp 350.000 pada pos ini.
              </p>
            </div>
            <button
              onClick={() => setActiveRoute('anggaran-bulanan')}
              className="font-body-sm text-secondary font-medium flex items-center gap-1 cursor-pointer hover:underline"
            >
              <span>{lang === 'en' ? 'Review budget limits' : 'Lihat anggaran bulanan'}</span>
              <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
            </button>
          </div>

          <div className="bg-surface-container rounded-xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="bg-primary-fixed text-on-primary-fixed px-2.5 py-1 rounded-full font-label-sm font-semibold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">task_alt</span>
                  <span>{lang === 'en' ? 'On Track' : 'Target Tercapai'}</span>
                </span>
                <span className="font-body-sm text-on-surface-variant">Dana Darurat</span>
              </div>
              <p className="font-body-md text-on-surface font-medium mb-4">
                Target Dana Darurat tercapai 85%. Anda hanya butuh 1.5 bulan lagi untuk memenuhi kuota ideal 6 bulan pengeluaran.
              </p>
            </div>
            <button
              onClick={() => setActiveRoute('tabungan')}
              className="font-body-sm text-primary font-medium flex items-center gap-1 cursor-pointer hover:underline"
            >
              <span>{lang === 'en' ? 'View savings progress' : 'Lihat progres target'}</span>
              <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
            </button>
          </div>

          <div className="bg-surface-container rounded-xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="bg-tertiary-fixed text-on-tertiary-fixed px-2.5 py-1 rounded-full font-label-sm font-semibold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">lightbulb</span>
                  <span>{lang === 'en' ? 'Recommendation' : 'Saran'}</span>
                </span>
                <span className="font-body-sm text-on-surface-variant">Arus Kas Surplus</span>
              </div>
              <p className="font-body-md text-on-surface font-medium mb-4">
                Alokasikan sebagian surplus arus kas bulan ini ({formatRp(Math.round(octoberNet * 0.5))}) ke instrumen berisiko rendah seperti SBN atau Reksa Dana Pasar Uang.
              </p>
            </div>
            <button
              onClick={() => setActiveRoute('transfer-antar-rekening')}
              className="font-body-sm text-on-tertiary-fixed-variant font-medium flex items-center gap-1 cursor-pointer hover:underline"
            >
              <span>{lang === 'en' ? 'Allocate surplus' : 'Alokasikan dana'}</span>
              <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
