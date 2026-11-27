import React, { useMemo, useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { TransactionType } from '../types/finance';
import { downloadCsv, formatDateId, formatRp } from '../utils/format';

interface TransactionsPageProps {
  mode: 'all' | 'income' | 'expense';
}

export const TransactionsPage: React.FC<TransactionsPageProps> = ({ mode }) => {
  const {
    lang,
    t,
    transactions,
    accounts,
    categories,
    openQuickAdd,
    deleteTransaction,
    toggleTransactionStatus,
    showToast,
  } = useFinance();

  const [search, setSearch] = useState('');
  const [accountFilter, setAccountFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const filtered = useMemo(() => {
    return transactions.filter((tx) => {
      if (mode === 'income' && tx.type !== 'income') return false;
      if (mode === 'expense' && tx.type !== 'expense') return false;
      if (accountFilter !== 'all' && tx.account !== accountFilter) return false;
      if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        if (
          !tx.name.toLowerCase().includes(q) &&
          !tx.category.toLowerCase().includes(q) &&
          !tx.note.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [transactions, mode, accountFilter, categoryFilter, search]);

  const totals = useMemo(() => {
    const inc = filtered.filter((x) => x.type === 'income').reduce((s, x) => s + x.amount, 0);
    const exp = filtered.filter((x) => x.type === 'expense').reduce((s, x) => s + x.amount, 0);
    return { inc, exp, net: inc - exp };
  }, [filtered]);

  const title =
    mode === 'income'
      ? lang === 'en'
        ? 'Income Ledger'
        : 'Uang Masuk (Pemasukan)'
      : mode === 'expense'
      ? lang === 'en'
        ? 'Expense Ledger'
        : 'Uang Keluar (Pengeluaran)'
      : lang === 'en'
      ? 'All Transactions'
      : 'Semua Transaksi';

  const defaultQuickType: TransactionType = mode === 'income' ? 'income' : 'expense';

  return (
    <div className="flex flex-col w-full pb-16">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="font-headline-xl text-on-surface">{title}</h1>
          <p className="font-body-md text-on-surface-variant">
            {lang === 'en'
              ? 'Manage, filter, and audit all recorded financial entries.'
              : 'Kelola, saring, dan audit seluruh catatan mutasi kas Anda.'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              downloadCsv(
                `transaksi-${mode}.csv`,
                ['Tanggal', 'Nama', 'Kategori', 'Rekening', 'Jenis', 'Nominal', 'Status', 'Keterangan'],
                filtered.map((tx) => [
                  tx.date,
                  tx.name,
                  tx.category,
                  tx.account,
                  tx.type,
                  tx.amount,
                  tx.status,
                  tx.note,
                ])
              );
              showToast(lang === 'en' ? 'CSV exported' : 'Data transaksi diekspor ke CSV');
            }}
            className="px-4 py-2.5 rounded-xl bg-surface-container-high text-on-surface font-label-md font-medium hover:bg-surface-container-highest transition-colors flex items-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => openQuickAdd(defaultQuickType)}
            className="px-4 py-2.5 rounded-xl bg-primary text-on-primary font-label-md font-medium hover:opacity-90 transition-opacity flex items-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span>{t('add_transaction')}</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-surface-container-low p-6 rounded-2xl shadow-sm">
          <div className="font-label-sm text-on-surface-variant mb-2">
            {lang === 'en' ? 'Total Inflow (Filtered)' : 'Total Uang Masuk'}
          </div>
          <div className="font-headline-lg font-tabular-nums text-secondary">
            {formatRp(totals.inc)}
          </div>
        </div>
        <div className="bg-surface-container-low p-6 rounded-2xl shadow-sm">
          <div className="font-label-sm text-on-surface-variant mb-2">
            {lang === 'en' ? 'Total Outflow (Filtered)' : 'Total Uang Keluar'}
          </div>
          <div className="font-headline-lg font-tabular-nums text-error">
            {formatRp(totals.exp)}
          </div>
        </div>
        <div className="bg-surface-container-low p-6 rounded-2xl shadow-sm">
          <div className="font-label-sm text-on-surface-variant mb-2">
            {lang === 'en' ? 'Matching Records' : 'Jumlah Transaksi'}
          </div>
          <div className="font-headline-lg font-tabular-nums text-on-surface">
            {filtered.length}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-surface-container-low p-5 rounded-2xl shadow-sm mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="relative md:col-span-2">
          <span className="material-symbols-outlined absolute left-3 top-2.5 text-[18px] text-on-surface-variant">
            search
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={lang === 'en' ? 'Search name, category, note...' : 'Cari nama, kategori, keterangan...'}
            className="w-full bg-surface-container-lowest pl-10 pr-4 py-2.5 rounded-xl font-body-md text-on-surface outline-none"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="bg-surface-container-lowest px-4 py-2.5 rounded-xl font-body-md text-on-surface outline-none"
        >
          <option value="all">{lang === 'en' ? 'All Categories' : 'Semua Kategori'}</option>
          {categories.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={accountFilter}
          onChange={(e) => setAccountFilter(e.target.value)}
          className="bg-surface-container-lowest px-4 py-2.5 rounded-xl font-body-md text-on-surface outline-none"
        >
          <option value="all">{lang === 'en' ? 'All Accounts' : 'Semua Rekening'}</option>
          {accounts.map((a) => (
            <option key={a.id} value={a.name}>
              {a.name}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-surface-container-low rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container/60 text-on-surface-variant font-label-sm uppercase tracking-wider">
                <th className="py-3.5 px-6 font-semibold">{t('th_date')}</th>
                <th className="py-3.5 px-6 font-semibold">{t('th_name')}</th>
                <th className="py-3.5 px-6 font-semibold">{t('th_category')}</th>
                <th className="py-3.5 px-6 font-semibold">{t('th_account')}</th>
                <th className="py-3.5 px-6 font-semibold text-right">{t('th_amount')}</th>
                <th className="py-3.5 px-6 font-semibold text-center">{t('th_status')}</th>
                <th className="py-3.5 px-6 font-semibold text-right">
                  {lang === 'en' ? 'Action' : 'Aksi'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/10 font-body-md text-on-surface">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-on-surface-variant">
                    {lang === 'en' ? 'No transactions found.' : 'Belum ada transaksi yang sesuai.'}
                  </td>
                </tr>
              ) : (
                filtered.map((tx) => (
                  <tr key={tx.id} className="hover:bg-surface-container-high/40 transition-colors">
                    <td className="py-4 px-6 font-body-sm text-on-surface-variant font-tabular-nums whitespace-nowrap">
                      {formatDateId(tx.date, lang)}
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-medium text-on-surface">{tx.name}</div>
                      <div className="font-body-sm text-on-surface-variant">{tx.note}</div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="px-2.5 py-1 rounded-md bg-surface-container-high font-body-sm">
                        {tx.category}
                      </span>
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap">{tx.account}</td>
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
                      <button
                        onClick={() => toggleTransactionStatus(tx.id)}
                        title="Klik untuk ubah status"
                        className={`px-2.5 py-1 rounded-full font-body-sm font-medium cursor-pointer ${
                          tx.status === 'Berhasil'
                            ? 'bg-secondary/10 text-secondary'
                            : 'bg-surface-container-high text-on-surface-variant'
                        }`}
                      >
                        {tx.status}
                      </button>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => deleteTransaction(tx.id)}
                        title={lang === 'en' ? 'Delete' : 'Hapus'}
                        className="text-on-surface-variant hover:text-error p-1.5 rounded-lg hover:bg-error-container/30 transition-colors cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
