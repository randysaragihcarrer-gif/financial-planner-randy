import React, { useEffect, useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { TransactionStatus, TransactionType } from '../types/finance';

export const QuickAddModal: React.FC = () => {
  const {
    quickAdd,
    closeQuickAdd,
    accounts,
    categories,
    addTransaction,
    lang,
  } = useFinance();

  const [type, setType] = useState<TransactionType>('expense');
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Makanan & Minuman');
  const [account, setAccount] = useState(accounts[0]?.name ?? 'BCA Utama');
  const [toAccount, setToAccount] = useState(accounts[1]?.name ?? 'GoPay Dompet');
  const [date, setDate] = useState('2024-10-24');
  const [status, setStatus] = useState<TransactionStatus>('Berhasil');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (quickAdd.open) {
      setType(quickAdd.defaultType);
      const filteredCats = categories.filter((c) =>
        quickAdd.defaultType === 'income' ? c.type === 'income' : c.type === 'expense'
      );
      if (filteredCats[0]) {
        setCategory(filteredCats[0].name);
      }
      setName('');
      setAmount('');
      setNote('');
      setStatus('Berhasil');
    }
  }, [quickAdd.open, quickAdd.defaultType, categories]);

  if (!quickAdd.open) return null;

  const availableCategories = categories.filter((c) =>
    type === 'income' ? c.type === 'income' : c.type === 'expense'
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount.replace(/\D/g, ''));
    if (!numericAmount || numericAmount <= 0) return;

    addTransaction({
      date,
      name:
        name.trim() ||
        (type === 'transfer' ? `Transfer ${account} → ${toAccount}` : category),
      category: type === 'transfer' ? 'Transfer' : category,
      account,
      toAccount: type === 'transfer' ? toAccount : undefined,
      type,
      amount: numericAmount,
      status,
      note: note.trim() || (type === 'income' ? 'Pemasukan tercatat' : 'Pengeluaran tercatat'),
    });
    closeQuickAdd();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-surface-container-lowest w-full max-w-lg rounded-3xl p-6 md:p-8 shadow-2xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-headline-sm text-on-surface">
              {lang === 'en' ? 'Quick Add Transaction' : 'Catat Transaksi Cepat'}
            </h3>
            <p className="font-body-sm text-on-surface-variant">
              {lang === 'en'
                ? 'Automatically updates account balances and reports'
                : 'Otomatis memperbarui saldo rekening dan laporan'}
            </p>
          </div>
          <button
            onClick={closeQuickAdd}
            className="w-9 h-9 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:text-on-surface cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Type Switcher */}
        <div className="grid grid-cols-3 gap-2 bg-surface-container p-1 rounded-xl">
          {(
            [
              { id: 'expense', labelId: 'Uang Keluar', labelEn: 'Expense', icon: 'north_east' },
              { id: 'income', labelId: 'Uang Masuk', labelEn: 'Income', icon: 'south_west' },
              { id: 'transfer', labelId: 'Transfer', labelEn: 'Transfer', icon: 'sync_alt' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setType(item.id);
                const match = categories.find(
                  (c) => c.type === (item.id === 'income' ? 'income' : 'expense')
                );
                if (match) setCategory(match.name);
              }}
              className={`py-2.5 px-3 rounded-lg font-label-md font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                type === item.id
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">{item.icon}</span>
              <span>{lang === 'en' ? item.labelEn : item.labelId}</span>
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-label-sm text-on-surface-variant mb-1.5">
                {lang === 'en' ? 'Amount (Rp)' : 'Nominal (Rp)'}
              </label>
              <input
                type="number"
                min={1}
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="250000"
                className="w-full bg-surface-container-low px-4 py-3 rounded-xl font-tabular-nums font-semibold text-on-surface outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block font-label-sm text-on-surface-variant mb-1.5">
                {lang === 'en' ? 'Date' : 'Tanggal'}
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-surface-container-low px-4 py-3 rounded-xl font-body-md text-on-surface outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div>
            <label className="block font-label-sm text-on-surface-variant mb-1.5">
              {lang === 'en' ? 'Transaction Name' : 'Nama Transaksi'}
            </label>
            <input
              type="text"
              required={type !== 'transfer'}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={
                type === 'income'
                  ? 'Contoh: Bonus Proyek Desain'
                  : type === 'transfer'
                  ? 'Contoh: Top Up GoPay'
                  : 'Contoh: Makan Siang & Kopi'
              }
              className="w-full bg-surface-container-low px-4 py-3 rounded-xl font-body-md text-on-surface outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-label-sm text-on-surface-variant mb-1.5">
                {type === 'transfer'
                  ? lang === 'en'
                    ? 'From Account'
                    : 'Dari Rekening'
                  : lang === 'en'
                  ? 'Account'
                  : 'Rekening / Dompet'}
              </label>
              <select
                value={account}
                onChange={(e) => setAccount(e.target.value)}
                className="w-full bg-surface-container-low px-4 py-3 rounded-xl font-body-md text-on-surface outline-none focus:ring-2 focus:ring-primary"
              >
                {accounts.map((a) => (
                  <option key={a.id} value={a.name}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>

            {type === 'transfer' ? (
              <div>
                <label className="block font-label-sm text-on-surface-variant mb-1.5">
                  {lang === 'en' ? 'To Account' : 'Ke Rekening'}
                </label>
                <select
                  value={toAccount}
                  onChange={(e) => setToAccount(e.target.value)}
                  className="w-full bg-surface-container-low px-4 py-3 rounded-xl font-body-md text-on-surface outline-none focus:ring-2 focus:ring-primary"
                >
                  {accounts.map((a) => (
                    <option key={a.id} value={a.name}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label className="block font-label-sm text-on-surface-variant mb-1.5">
                  {lang === 'en' ? 'Category' : 'Kategori'}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-surface-container-low px-4 py-3 rounded-xl font-body-md text-on-surface outline-none focus:ring-2 focus:ring-primary"
                >
                  {availableCategories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-label-sm text-on-surface-variant mb-1.5">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TransactionStatus)}
                className="w-full bg-surface-container-low px-4 py-3 rounded-xl font-body-md text-on-surface outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="Berhasil">Berhasil</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
            <div>
              <label className="block font-label-sm text-on-surface-variant mb-1.5">
                {lang === 'en' ? 'Note' : 'Keterangan'}
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={lang === 'en' ? 'Optional note...' : 'Catatan tambahan...'}
                className="w-full bg-surface-container-low px-4 py-3 rounded-xl font-body-md text-on-surface outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-surface-variant/30">
            <button
              type="button"
              onClick={closeQuickAdd}
              className="px-5 py-2.5 bg-surface-container-high text-on-surface rounded-xl font-label-md font-medium hover:bg-surface-container-highest transition-colors cursor-pointer"
            >
              {lang === 'en' ? 'Cancel' : 'Batal'}
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-primary text-on-primary rounded-xl font-label-md font-semibold hover:opacity-90 transition-opacity flex items-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">save</span>
              <span>{lang === 'en' ? 'Save Transaction' : 'Simpan Transaksi'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
