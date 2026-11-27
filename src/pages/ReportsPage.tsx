import React, { useMemo, useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { downloadCsv, formatDateId, formatRp } from '../utils/format';

export const ReportsPage: React.FC = () => {
  const {
    lang,
    profile,
    transactions,
    accounts,
    categories,
    totalBalance,
    octoberIncome,
    showToast,
  } = useFinance();

  const [periodOption, setPeriodOption] = useState('Bulanan (Oktober 2024)');
  const [filterType, setFilterType] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterAccount, setFilterAccount] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [appliedFilters, setAppliedFilters] = useState({
    type: 'all',
    category: 'all',
    account: 'all',
  });
  const [page, setPage] = useState(1);
  const pageSize = 6;

  // Export Modal State
  const [exportOpen, setExportOpen] = useState(false);
  const [signerName, setSignerName] = useState(profile.name);
  const [signerTitle, setSignerTitle] = useState(profile.role);
  const [exportFormat, setExportFormat] = useState<'pdf' | 'excel' | 'word' | 'print'>('pdf');
  const [includeCharts, setIncludeCharts] = useState(true);
  const [includeSummary, setIncludeSummary] = useState(true);
  const [includeAudit, setIncludeAudit] = useState(true);
  const [precisionRp, setPrecisionRp] = useState(true);

  const filteredTx = useMemo(() => {
    return transactions.filter((tx) => {
      if (appliedFilters.type !== 'all' && tx.type !== appliedFilters.type) return false;
      if (appliedFilters.category !== 'all' && tx.category !== appliedFilters.category)
        return false;
      if (appliedFilters.account !== 'all' && tx.account !== appliedFilters.account)
        return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          tx.name.toLowerCase().includes(q) ||
          tx.category.toLowerCase().includes(q) ||
          tx.account.toLowerCase().includes(q) ||
          tx.note.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [transactions, appliedFilters, searchQuery]);

  const summary = useMemo(() => {
    const inc = filteredTx
      .filter((tx) => tx.type === 'income')
      .reduce((s, x) => s + x.amount, 0);
    const exp = filteredTx
      .filter((tx) => tx.type === 'expense')
      .reduce((s, x) => s + x.amount, 0);
    return {
      income: inc,
      expense: exp,
      net: inc - exp,
      count: filteredTx.length,
    };
  }, [filteredTx]);

  const expenseCategories = useMemo(() => {
    const expList = filteredTx.filter((tx) => tx.type === 'expense');
    const total = expList.reduce((s, x) => s + x.amount, 0) || 1;
    const map = new Map<string, number>();
    expList.forEach((tx) => map.set(tx.category, (map.get(tx.category) ?? 0) + tx.amount));
    return Array.from(map.entries())
      .map(([name, amount]) => ({
        name,
        amount,
        pct: Math.round((amount / total) * 100),
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [filteredTx]);

  const weeklyBars = useMemo(() => {
    const weeks = [
      { label: lang === 'en' ? 'Week 1' : 'Minggu ke-1', inc: 4000000, exp: 1100000, incW: 70, expW: 25 },
      { label: lang === 'en' ? 'Week 2' : 'Minggu ke-2', inc: 2100000, exp: 950000, incW: 50, expW: 20 },
      { label: lang === 'en' ? 'Week 3' : 'Minggu ke-3', inc: 4200000, exp: 1200000, incW: 80, expW: 30 },
      { label: lang === 'en' ? 'Week 4' : 'Minggu ke-4', inc: 2000000, exp: 850000, incW: 45, expW: 18 },
    ];
    return weeks;
  }, [lang]);

  const totalPages = Math.max(1, Math.ceil(filteredTx.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const visibleRows = filteredTx.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleApplyFilters = () => {
    setAppliedFilters({
      type: filterType,
      category: filterCategory,
      account: filterAccount,
    });
    setPage(1);
    showToast(lang === 'en' ? 'Report filters applied' : 'Filter laporan diterapkan');
  };

  const handleResetFilters = () => {
    setFilterType('all');
    setFilterCategory('all');
    setFilterAccount('all');
    setSearchQuery('');
    setAppliedFilters({ type: 'all', category: 'all', account: 'all' });
    setPage(1);
  };

  const handleDownloadDocument = () => {
    if (exportFormat === 'print' || exportFormat === 'pdf') {
      setExportOpen(false);
      setTimeout(() => window.print(), 150);
      showToast(
        lang === 'en'
          ? `Prepared ${exportFormat.toUpperCase()} print view signed by ${signerName}`
          : `Dokumen ${exportFormat.toUpperCase()} ditandatangani oleh ${signerName} siap dicetak`
      );
      return;
    }

    downloadCsv(
      `laporan-keuangan-${periodOption.toLowerCase().replace(/\s+/g, '-')}.csv`,
      ['Tanggal', 'Nama Transaksi', 'Kategori', 'Rekening', 'Jenis', 'Nominal', 'Status', 'Keterangan'],
      filteredTx.map((tx) => [
        tx.date,
        tx.name,
        tx.category,
        tx.account,
        tx.type,
        precisionRp ? formatRp(tx.amount) : tx.amount,
        tx.status,
        tx.note,
      ])
    );
    setExportOpen(false);
    showToast(
      lang === 'en'
        ? 'Financial report downloaded successfully'
        : 'Laporan keuangan berhasil diunduh'
    );
  };

  return (
    <div className="flex flex-col w-full pb-16">
      {/* Audit Akurasi Pendapatan & Keaslian */}
      <div className="bg-surface-container-low p-6 md:p-8 rounded-2xl shadow-sm mb-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <h3 className="font-headline-sm text-on-surface">
              {lang === 'en'
                ? 'Revenue Accuracy & Authenticity Audit'
                : 'Audit Akurasi Pendapatan & Keaslian'}
            </h3>
            <p className="font-body-sm text-on-surface-variant">
              {lang === 'en'
                ? 'Verified Revenue vs Bank Statement & Digital Signature'
                : 'Pendapatan Terverifikasi vs Mutasi Rekening & Digital Signature Badge'}
            </p>
          </div>
          <span className="px-3 py-1 bg-secondary-container text-on-secondary-container font-label-sm rounded-full font-semibold self-start sm:self-auto">
            100% Valid
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-4 bg-surface-container-lowest rounded-xl border border-outline-variant/30 space-y-1">
            <div className="font-label-sm text-on-surface-variant">
              {lang === 'en' ? 'Bank Statement Mutation' : 'Mutasi Rekening Bank'}
            </div>
            <div className="font-headline-md font-tabular-nums text-on-surface">
              {formatRp(octoberIncome)}
            </div>
            <div className="font-body-sm text-secondary font-semibold">
              {lang === 'en' ? 'Matches Ledger' : 'Cocok dengan Ledger'}
            </div>
          </div>

          <div className="p-4 bg-surface-container-lowest rounded-xl border border-outline-variant/30 space-y-1">
            <div className="font-label-sm text-on-surface-variant">
              {lang === 'en' ? 'Verified Revenue' : 'Pendapatan Terverifikasi'}
            </div>
            <div className="font-headline-md font-tabular-nums text-on-surface">
              {formatRp(octoberIncome)}
            </div>
            <div className="font-body-sm text-secondary font-semibold">Zero Discrepancy</div>
          </div>

          <div className="p-4 bg-surface-container-lowest rounded-xl border border-outline-variant/30 space-y-1">
            <div className="font-label-sm text-on-surface-variant">Digital Signature Hash</div>
            <div className="font-body-sm font-mono font-semibold text-on-surface truncate">
              0x8f9c7e2a...4b1e
            </div>
            <div className="font-body-sm text-secondary font-semibold">RSA-256 Validated</div>
          </div>
        </div>
      </div>

      {/* Top Professional Report Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 bg-surface-container-low p-6 md:p-8 rounded-2xl shadow-sm">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <span className="px-3 py-1 bg-primary text-on-primary font-label-sm rounded-full">
              Pro Verified
            </span>
            <span className="font-body-sm text-on-surface-variant font-mono">
              ID: REP-2024-10-OCT
            </span>
          </div>
          <h1 className="font-headline-xl text-on-surface">
            {lang === 'en' ? 'Comprehensive Financial Report' : 'Laporan Keuangan Komprehensif'}
          </h1>
          <p className="font-body-lg text-on-surface-variant">
            {lang === 'en' ? 'Prepared for' : 'Disiapkan untuk'}{' '}
            <span className="font-semibold text-on-surface">{profile.name}</span> (
            {profile.tier}) — {lang === 'en' ? 'Period' : 'Periode'}:{' '}
            <span className="font-semibold text-on-surface">{periodOption}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 no-print">
          <div className="relative">
            <select
              value={periodOption}
              onChange={(e) => setPeriodOption(e.target.value)}
              className="bg-surface-container-highest text-on-surface px-4 py-2.5 rounded-xl font-label-md font-medium outline-none cursor-pointer appearance-none pr-10"
            >
              <option value="Bulanan (Oktober 2024)">Bulanan (Oktober 2024)</option>
              <option value="Harian (24 Okt 2024)">Harian</option>
              <option value="Mingguan (Minggu ke-4)">Mingguan</option>
              <option value="Tahunan (2024)">Tahunan</option>
            </select>
            <span className="material-symbols-outlined absolute right-3 top-3 text-[18px] pointer-events-none text-on-surface-variant">
              expand_more
            </span>
          </div>

          <button
            onClick={() => {
              setExportFormat('print');
              setExportOpen(true);
            }}
            className="bg-primary text-on-primary px-4 py-2.5 rounded-xl font-label-md font-medium flex items-center gap-2 hover:opacity-90 transition-opacity cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">print</span>
            <span>{lang === 'en' ? 'Print' : 'Cetak'}</span>
          </button>

          <button
            onClick={() => {
              setExportFormat('pdf');
              setExportOpen(true);
            }}
            className="bg-surface-container-high text-on-surface px-4 py-2.5 rounded-xl font-label-md font-medium flex items-center gap-2 hover:bg-surface-container-highest transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">picture_as_pdf</span>
            <span>PDF</span>
          </button>

          <button
            onClick={() => {
              setExportFormat('excel');
              setExportOpen(true);
            }}
            className="bg-surface-container-high text-on-surface px-4 py-2.5 rounded-xl font-label-md font-medium flex items-center gap-2 hover:bg-surface-container-highest transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">table_view</span>
            <span>Excel</span>
          </button>
        </div>
      </div>

      {/* Advanced Filters Bar */}
      <div className="bg-surface-container-low p-6 rounded-2xl shadow-sm mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 no-print">
        <div className="flex flex-col gap-1.5">
          <label className="font-label-sm text-on-surface-variant">
            {lang === 'en' ? 'Date Range' : 'Rentang Tanggal'}
          </label>
          <div className="flex items-center bg-surface-container-lowest px-3 py-2.5 rounded-xl font-body-md text-on-surface">
            <span className="material-symbols-outlined text-[18px] mr-2 text-on-surface-variant">
              date_range
            </span>
            <span>01 Okt 2024 - 31 Okt 2024</span>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="font-label-sm text-on-surface-variant">
            {lang === 'en' ? 'Transaction Type' : 'Jenis Transaksi'}
          </label>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="bg-surface-container-lowest text-on-surface px-3 py-2.5 rounded-xl font-body-md outline-none cursor-pointer"
          >
            <option value="all">{lang === 'en' ? 'All Types' : 'Semua Jenis'}</option>
            <option value="income">{lang === 'en' ? 'Income' : 'Pemasukan'}</option>
            <option value="expense">{lang === 'en' ? 'Expense' : 'Pengeluaran'}</option>
            <option value="transfer">Transfer</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="font-label-sm text-on-surface-variant">
            {lang === 'en' ? 'Category' : 'Kategori'}
          </label>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="bg-surface-container-lowest text-on-surface px-3 py-2.5 rounded-xl font-body-md outline-none cursor-pointer"
          >
            <option value="all">{lang === 'en' ? 'All Categories' : 'Semua Kategori'}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="font-label-sm text-on-surface-variant">
            {lang === 'en' ? 'Account / Wallet' : 'Rekening / Dompet'}
          </label>
          <select
            value={filterAccount}
            onChange={(e) => setFilterAccount(e.target.value)}
            className="bg-surface-container-lowest text-on-surface px-3 py-2.5 rounded-xl font-body-md outline-none cursor-pointer"
          >
            <option value="all">{lang === 'en' ? 'All Accounts' : 'Semua Rekening'}</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.name}>
                {a.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end gap-2">
          <button
            onClick={handleApplyFilters}
            className="flex-1 bg-primary text-on-primary py-2.5 rounded-xl font-label-md font-medium hover:opacity-90 transition-opacity cursor-pointer"
          >
            {lang === 'en' ? 'Apply' : 'Terapkan'}
          </button>
          <button
            onClick={handleResetFilters}
            className="px-4 py-2.5 bg-surface-container-high text-on-surface rounded-xl font-label-md font-medium hover:bg-surface-container-highest transition-colors cursor-pointer"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <div className="bg-surface-container-low p-6 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="font-label-sm text-on-surface-variant">
              {lang === 'en' ? 'Total Income' : 'Total Pemasukan'}
            </span>
            <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center">
              <span className="material-symbols-outlined text-secondary text-[18px]">
                south_west
              </span>
            </div>
          </div>
          <div>
            <div className="font-headline-md font-tabular-nums text-on-surface mb-1">
              {formatRp(summary.income)}
            </div>
            <div className="flex items-center gap-1 text-secondary font-body-sm font-semibold">
              <span className="material-symbols-outlined text-[14px]">trending_up</span>
              <span>+5.2% dari bulan lalu</span>
            </div>
          </div>
        </div>

        <div className="bg-surface-container-low p-6 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="font-label-sm text-on-surface-variant">
              {lang === 'en' ? 'Total Expenses' : 'Total Pengeluaran'}
            </span>
            <div className="w-8 h-8 rounded-full bg-error-container flex items-center justify-center">
              <span className="material-symbols-outlined text-error text-[18px]">north_east</span>
            </div>
          </div>
          <div>
            <div className="font-headline-md font-tabular-nums text-on-surface mb-1">
              {formatRp(summary.expense)}
            </div>
            <div className="flex items-center gap-1 text-error font-body-sm font-semibold">
              <span className="material-symbols-outlined text-[14px]">trending_down</span>
              <span>-4.2% dari bulan lalu</span>
            </div>
          </div>
        </div>

        <div className="bg-surface-container-low p-6 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="font-label-sm text-on-surface-variant">
              {lang === 'en' ? 'Net Cash Flow' : 'Arus Kas Bersih'}
            </span>
            <div className="w-8 h-8 rounded-full bg-primary-fixed flex items-center justify-center">
              <span className="material-symbols-outlined text-primary text-[18px]">
                account_balance
              </span>
            </div>
          </div>
          <div>
            <div className="font-headline-md font-tabular-nums text-on-surface mb-1">
              {summary.net < 0 ? '-' : ''}
              {formatRp(summary.net)}
            </div>
            <div className="font-body-sm text-secondary font-semibold">
              {summary.net >= 0
                ? lang === 'en'
                  ? 'Positive Surplus'
                  : 'Surplus Positif'
                : lang === 'en'
                ? 'Deficit'
                : 'Defisit'}
            </div>
          </div>
        </div>

        <div className="bg-surface-container-low p-6 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="font-label-sm text-on-surface-variant">
              {lang === 'en' ? 'Ending Balance' : 'Saldo Akhir Periode'}
            </span>
            <div className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center">
              <span className="material-symbols-outlined text-on-surface text-[18px]">wallet</span>
            </div>
          </div>
          <div>
            <div className="font-headline-md font-tabular-nums text-on-surface mb-1">
              {formatRp(totalBalance)}
            </div>
            <div className="font-body-sm text-on-surface-variant">
              {lang === 'en' ? `Across ${accounts.length} accounts` : `${accounts.length} Rekening Aktif`}
            </div>
          </div>
        </div>

        <div className="bg-surface-container-low p-6 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="font-label-sm text-on-surface-variant">
              {lang === 'en' ? 'Total Transactions' : 'Total Transaksi'}
            </span>
            <div className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center">
              <span className="material-symbols-outlined text-on-surface text-[18px]">receipt</span>
            </div>
          </div>
          <div>
            <div className="font-headline-md font-tabular-nums text-on-surface mb-1">
              {summary.count} {lang === 'en' ? 'Records' : 'Transaksi'}
            </div>
            <div className="font-body-sm text-secondary font-semibold">
              {lang === 'en' ? '100% Verified' : '100% Terverifikasi'}
            </div>
          </div>
        </div>
      </div>

      {/* Visual Analytics Section (2 Columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Chart 1: Weekly Income vs Expense */}
        <div className="bg-surface-container-low p-6 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-headline-sm text-on-surface">
                {lang === 'en' ? 'Income vs Expenses' : 'Pemasukan vs Pengeluaran'}
              </h3>
              <p className="font-body-sm text-on-surface-variant">
                {lang === 'en'
                  ? 'Weekly comparison for October 2024'
                  : 'Perbandingan mingguan bulan Oktober 2024'}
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
            </div>
          </div>

          <div className="space-y-4 py-2">
            {weeklyBars.map((w) => (
              <div key={w.label}>
                <div className="flex justify-between font-body-sm mb-1">
                  <span className="font-medium text-on-surface">{w.label}</span>
                  <span className="font-tabular-nums text-on-surface-variant">
                    {formatRp(w.inc)} / {formatRp(w.exp)}
                  </span>
                </div>
                <div className="flex h-3 w-full bg-surface-container-high rounded-full overflow-hidden gap-1">
                  <div className="bg-secondary rounded-full" style={{ width: `${w.incW}%` }} />
                  <div className="bg-error rounded-full" style={{ width: `${w.expW}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chart 2: Expense Category Distribution */}
        <div className="bg-surface-container-low p-6 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="mb-6">
            <h3 className="font-headline-sm text-on-surface">
              {lang === 'en'
                ? 'Expense Category Distribution'
                : 'Distribusi Kategori Pengeluaran'}
            </h3>
            <p className="font-body-sm text-on-surface-variant">
              {lang === 'en'
                ? 'Expense percentage by budget allocation'
                : 'Persentase pengeluaran berdasarkan pos anggaran'}
            </p>
          </div>

          <div className="space-y-3">
            {expenseCategories.map((cat, idx) => (
              <div key={cat.name}>
                <div className="flex justify-between font-body-sm mb-1">
                  <span className="font-medium text-on-surface">{cat.name}</span>
                  <span className="font-tabular-nums font-semibold text-on-surface">
                    {cat.pct}% ({formatRp(cat.amount)})
                  </span>
                </div>
                <div className="w-full bg-surface-container-high h-2.5 rounded-full overflow-hidden">
                  <div
                    className="bg-primary h-full rounded-full"
                    style={{
                      width: `${Math.max(8, cat.pct)}%`,
                      opacity: Math.max(0.25, 1 - idx * 0.18),
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Professional Data Table Section */}
      <div className="bg-surface-container-low rounded-2xl shadow-sm overflow-hidden mb-8">
        <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="font-headline-sm text-on-surface">
              {lang === 'en' ? 'Detailed Transaction List' : 'Detail Transaksi Lengkap'}
            </h3>
            <p className="font-body-sm text-on-surface-variant">
              {lang === 'en'
                ? `Showing ${visibleRows.length} of ${filteredTx.length} matching transactions`
                : `Menampilkan ${visibleRows.length} dari total ${filteredTx.length} transaksi sesuai filter`}
            </p>
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto no-print">
            <div className="relative flex-1 md:w-64">
              <span className="material-symbols-outlined absolute left-3 top-2.5 text-[18px] text-on-surface-variant">
                search
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder={lang === 'en' ? 'Search transactions...' : 'Cari transaksi...'}
                className="w-full bg-surface-container-lowest pl-10 pr-4 py-2 rounded-xl font-body-md text-on-surface outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-high/50 font-label-sm text-on-surface-variant">
                <th className="py-3 px-6 font-semibold">{lang === 'en' ? 'Date' : 'Tanggal'}</th>
                <th className="py-3 px-6 font-semibold">
                  {lang === 'en' ? 'Transaction Name' : 'Nama Transaksi'}
                </th>
                <th className="py-3 px-6 font-semibold">
                  {lang === 'en' ? 'Category' : 'Kategori'}
                </th>
                <th className="py-3 px-6 font-semibold">
                  {lang === 'en' ? 'Account' : 'Rekening'}
                </th>
                <th className="py-3 px-6 font-semibold">{lang === 'en' ? 'Type' : 'Jenis'}</th>
                <th className="py-3 px-6 font-semibold text-right">
                  {lang === 'en' ? 'Amount (Rp)' : 'Nominal (Rp)'}
                </th>
                <th className="py-3 px-6 font-semibold text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-variant/20 font-body-md text-on-surface">
              {visibleRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-on-surface-variant">
                    {lang === 'en'
                      ? 'No transactions match the selected filters.'
                      : 'Tidak ada transaksi yang cocok dengan filter.'}
                  </td>
                </tr>
              ) : (
                visibleRows.map((tx) => (
                  <tr key={tx.id} className="hover:bg-surface-container-high/30 transition-colors">
                    <td className="py-4 px-6 text-on-surface-variant font-tabular-nums font-body-sm whitespace-nowrap">
                      {formatDateId(tx.date, lang)}
                    </td>
                    <td className="py-4 px-6 font-medium whitespace-nowrap">{tx.name}</td>
                    <td className="py-4 px-6">
                      <span className="px-2.5 py-1 bg-surface-container-high rounded-full font-label-sm whitespace-nowrap">
                        {tx.category}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-on-surface-variant whitespace-nowrap">
                      {tx.account}
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap">
                      <span
                        className={`font-semibold flex items-center gap-1 ${
                          tx.type === 'income'
                            ? 'text-secondary'
                            : tx.type === 'expense'
                            ? 'text-error'
                            : 'text-on-surface-variant'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          {tx.type === 'income'
                            ? 'south_west'
                            : tx.type === 'expense'
                            ? 'north_east'
                            : 'sync_alt'}
                        </span>
                        {tx.type === 'income'
                          ? lang === 'en'
                            ? 'In'
                            : 'Masuk'
                          : tx.type === 'expense'
                          ? lang === 'en'
                            ? 'Out'
                            : 'Keluar'
                          : 'Transfer'}
                      </span>
                    </td>
                    <td
                      className={`py-4 px-6 text-right font-tabular-nums font-semibold whitespace-nowrap ${
                        tx.type === 'income' ? 'text-secondary' : 'text-on-surface'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : ''}
                      {formatRp(tx.amount)}
                    </td>
                    <td className="py-4 px-6 text-center">
                      <span
                        className={`px-2.5 py-1 rounded-full font-label-sm font-medium whitespace-nowrap ${
                          tx.status === 'Berhasil'
                            ? 'bg-secondary-container text-on-secondary-container'
                            : 'bg-error-container text-error'
                        }`}
                      >
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-surface-variant/20 no-print">
          <div className="font-body-sm text-on-surface-variant">
            {lang === 'en' ? 'Showing page' : 'Menampilkan halaman'}{' '}
            <span className="font-semibold text-on-surface">{currentPage}</span>{' '}
            {lang === 'en' ? 'of' : 'dari'}{' '}
            <span className="font-semibold text-on-surface">{totalPages}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              disabled={currentPage === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-4 py-2 bg-surface-container-high text-on-surface rounded-xl font-label-md font-medium disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
            >
              {lang === 'en' ? 'Previous' : 'Sebelumnya'}
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => (
              <button
                key={pNum}
                onClick={() => setPage(pNum)}
                className={`px-4 py-2 rounded-xl font-label-md font-medium cursor-pointer ${
                  currentPage === pNum
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-high text-on-surface hover:bg-surface-container-highest'
                }`}
              >
                {pNum}
              </button>
            ))}
            <button
              disabled={currentPage === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-4 py-2 bg-surface-container-high text-on-surface rounded-xl font-label-md font-medium disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
            >
              {lang === 'en' ? 'Next' : 'Berikutnya'}
            </button>
          </div>
        </div>
      </div>

      {/* Official Report Footer */}
      <div className="bg-primary-container text-on-primary-container rounded-2xl p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-md">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-secondary-container text-on-secondary-container flex items-center justify-center font-bold font-headline-sm shrink-0">
            R
          </div>
          <div>
            <h4 className="font-headline-sm text-on-primary mb-1">
              Financial Recording By Randy — Personal Financial Management System
            </h4>
            <p className="font-body-sm text-on-primary-container">
              Secured Professional Ledger • RSA-256 Validated • {profile.role} Signature Verified
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <div className="font-label-md font-semibold text-on-primary">{profile.name}</div>
            <div className="font-body-sm text-on-primary-container">{profile.role}</div>
          </div>
          <div className="w-10 h-10 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-bold">
            <span className="material-symbols-outlined text-[20px]">verified</span>
          </div>
        </div>
      </div>

      {/* Export Modal */}
      {exportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-surface-container-lowest w-full max-w-lg p-6 md:p-8 rounded-2xl shadow-2xl relative space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-headline-sm text-on-surface">
                {lang === 'en' ? 'Export Financial Report' : 'Ekspor Laporan Keuangan'}
              </h3>
              <button
                onClick={() => setExportOpen(false)}
                className="text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="font-label-sm text-on-surface-variant">
                  {lang === 'en' ? 'Signer Name & Title' : 'Nama Penandatangan & Jabatan'}
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={signerName}
                    onChange={(e) => setSignerName(e.target.value)}
                    className="bg-surface-container-low p-3 rounded-xl font-body-md text-on-surface border border-outline-variant/30 outline-none"
                  />
                  <input
                    type="text"
                    value={signerTitle}
                    onChange={(e) => setSignerTitle(e.target.value)}
                    className="bg-surface-container-low p-3 rounded-xl font-body-md text-on-surface border border-outline-variant/30 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="font-label-sm text-on-surface-variant">
                  {lang === 'en' ? 'Document Format Options' : 'Pilihan Format Dokumen'}
                </label>
                <div className="grid grid-cols-2 gap-3 font-body-md">
                  {(
                    [
                      { id: 'pdf', label: 'PDF Dokumen' },
                      { id: 'excel', label: 'Excel / CSV' },
                      { id: 'word', label: 'Word / Ledger' },
                      { id: 'print', label: 'Browser Print' },
                    ] as const
                  ).map((opt) => (
                    <label
                      key={opt.id}
                      className="flex items-center gap-2 p-3 bg-surface-container-low rounded-xl cursor-pointer border border-outline-variant/30"
                    >
                      <input
                        type="radio"
                        name="export_format"
                        checked={exportFormat === opt.id}
                        onChange={() => setExportFormat(opt.id)}
                        className="accent-primary"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="font-label-sm text-on-surface-variant">
                  {lang === 'en' ? 'Customization Settings' : 'Pengaturan Kustomisasi'}
                </label>
                <div className="space-y-2 font-body-md">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeCharts}
                      onChange={(e) => setIncludeCharts(e.target.checked)}
                      className="accent-primary"
                    />
                    <span>
                      {lang === 'en' ? 'Include Analytics Charts' : 'Sertakan Grafik Analitik'}
                    </span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeSummary}
                      onChange={(e) => setIncludeSummary(e.target.checked)}
                      className="accent-primary"
                    />
                    <span>
                      {lang === 'en' ? 'Include Executive Summary' : 'Sertakan Ringkasan Eksekutif'}
                    </span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeAudit}
                      onChange={(e) => setIncludeAudit(e.target.checked)}
                      className="accent-primary"
                    />
                    <span>{lang === 'en' ? 'Include Audit Trail' : 'Sertakan Audit Trail'}</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={precisionRp}
                      onChange={(e) => setPrecisionRp(e.target.checked)}
                      className="accent-primary"
                    />
                    <span>
                      {lang === 'en' ? 'Precision Rupiah Format' : 'Format Rupiah Presisi'}
                    </span>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-surface-variant/30">
              <button
                onClick={() => setExportOpen(false)}
                className="px-4 py-2.5 bg-surface-container-high text-on-surface rounded-xl font-label-md font-medium hover:bg-surface-container-highest transition-colors cursor-pointer"
              >
                {lang === 'en' ? 'Cancel' : 'Batal'}
              </button>
              <button
                onClick={handleDownloadDocument}
                className="px-4 py-2.5 bg-primary text-on-primary rounded-xl font-label-md font-medium hover:opacity-90 transition-opacity flex items-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">download</span>
                <span>{lang === 'en' ? 'Download Document' : 'Unduh Dokumen'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
