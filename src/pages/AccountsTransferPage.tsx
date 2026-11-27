import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { Account } from '../types/finance';
import { formatDateId, formatRp } from '../utils/format';

export const AccountsPage: React.FC = () => {
  const { lang, accounts, totalBalance, addAccount, setActiveRoute } = useFinance();
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState<Account['type']>('bank');
  const [numberMasked, setNumberMasked] = useState('');
  const [balance, setBalance] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addAccount({
      name: name.trim(),
      type,
      numberMasked: numberMasked.trim() || '•••• 0001',
      balance: Number(balance) || 0,
      icon:
        type === 'bank'
          ? 'account_balance'
          : type === 'credit'
          ? 'credit_card'
          : type === 'cash'
          ? 'payments'
          : 'account_balance_wallet',
      color: '#131a33',
    });
    setName('');
    setNumberMasked('');
    setBalance('');
    setModalOpen(false);
  };

  return (
    <div className="flex flex-col w-full pb-16">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="font-headline-xl text-on-surface">
            {lang === 'en' ? 'Accounts & Wallets' : 'Rekening & Dompet'}
          </h1>
          <p className="font-body-md text-on-surface-variant">
            {lang === 'en'
              ? `Total consolidated liquidity across ${accounts.length} active accounts: `
              : `Total likuiditas terkonsolidasi dari ${accounts.length} rekening aktif: `}
            <span className="font-semibold text-on-surface font-tabular-nums">
              {formatRp(totalBalance)}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveRoute('transfer-antar-rekening')}
            className="px-4 py-2.5 rounded-xl bg-surface-container-high text-on-surface font-label-md font-medium flex items-center gap-2 hover:bg-surface-container-highest cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">sync_alt</span>
            <span>{lang === 'en' ? 'Transfer Funds' : 'Transfer Saldo'}</span>
          </button>
          <button
            onClick={() => setModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-primary text-on-primary font-label-md font-medium flex items-center gap-2 hover:opacity-90 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span>{lang === 'en' ? 'Add Account' : 'Tambah Rekening'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {accounts.map((acc) => (
          <div
            key={acc.id}
            className="bg-surface-container-low p-6 rounded-2xl shadow-sm flex flex-col justify-between gap-6"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-primary-container text-on-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[22px]">{acc.icon}</span>
                </div>
                <div>
                  <h3 className="font-headline-sm text-on-surface">{acc.name}</h3>
                  <p className="font-body-sm text-on-surface-variant font-mono">
                    {acc.numberMasked}
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-secondary/10 text-secondary font-label-sm font-semibold uppercase">
                {acc.type}
              </span>
            </div>

            <div>
              <div className="font-body-sm text-on-surface-variant mb-1">
                {lang === 'en' ? 'Available Balance' : 'Saldo Tersedia'}
              </div>
              <div className="font-headline-lg font-tabular-nums text-on-surface">
                {formatRp(acc.balance)}
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleAdd}
            className="bg-surface-container-lowest w-full max-w-md rounded-3xl p-6 md:p-8 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-headline-sm text-on-surface">
                {lang === 'en' ? 'Add Account / Wallet' : 'Tambah Rekening / Dompet'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-on-surface-variant cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div>
              <label className="block font-label-sm text-on-surface-variant mb-1">
                {lang === 'en' ? 'Account Name' : 'Nama Rekening / Dompet'}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Bank Jago"
                className="w-full bg-surface-container-low px-4 py-3 rounded-xl outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-label-sm text-on-surface-variant mb-1">
                  {lang === 'en' ? 'Type' : 'Jenis'}
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as Account['type'])}
                  className="w-full bg-surface-container-low px-4 py-3 rounded-xl outline-none"
                >
                  <option value="bank">Bank</option>
                  <option value="ewallet">E-Wallet</option>
                  <option value="credit">Kartu Kredit</option>
                  <option value="cash">Tunai</option>
                </select>
              </div>
              <div>
                <label className="block font-label-sm text-on-surface-variant mb-1">
                  {lang === 'en' ? 'Initial Balance' : 'Saldo Awal (Rp)'}
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={balance}
                  onChange={(e) => setBalance(e.target.value)}
                  placeholder="1000000"
                  className="w-full bg-surface-container-low px-4 py-3 rounded-xl outline-none font-tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block font-label-sm text-on-surface-variant mb-1">
                {lang === 'en' ? 'Masked Number / Label' : 'Nomor Rekening / Label'}
              </label>
              <input
                type="text"
                value={numberMasked}
                onChange={(e) => setNumberMasked(e.target.value)}
                placeholder="•••• 1234"
                className="w-full bg-surface-container-low px-4 py-3 rounded-xl outline-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-surface-container-high text-on-surface font-label-md cursor-pointer"
              >
                {lang === 'en' ? 'Cancel' : 'Batal'}
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-primary text-on-primary font-label-md font-semibold cursor-pointer"
              >
                {lang === 'en' ? 'Save Account' : 'Simpan'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export const TransferPage: React.FC = () => {
  const { lang, accounts, transactions, transferFunds } = useFinance();
  const [fromAcc, setFromAcc] = useState(accounts[0]?.name ?? 'BCA Utama');
  const [toAcc, setToAcc] = useState(accounts[2]?.name ?? 'GoPay Dompet');
  const [amount, setAmount] = useState('500000');
  const [date, setDate] = useState('2024-10-24');
  const [note, setNote] = useState('Top up saldo operasional');

  const transfers = transactions.filter((tx) => tx.type === 'transfer');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(amount);
    if (!val || val <= 0 || fromAcc === toAcc) return;
    transferFunds(fromAcc, toAcc, val, note, date);
    setAmount('');
    setNote('');
  };

  return (
    <div className="flex flex-col w-full pb-16">
      <div className="mb-8">
        <h1 className="font-headline-xl text-on-surface">
          {lang === 'en' ? 'Account-to-Account Transfer' : 'Transfer Antar Rekening'}
        </h1>
        <p className="font-body-md text-on-surface-variant">
          {lang === 'en'
            ? 'Move funds seamlessly between bank accounts and digital wallets.'
            : 'Pindahkan dana antar rekening bank dan e-wallet secara instan.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-surface-container-low p-6 md:p-8 rounded-2xl shadow-sm space-y-5"
        >
          <h2 className="font-headline-md text-on-surface">
            {lang === 'en' ? 'New Transfer' : 'Buat Transfer Baru'}
          </h2>

          <div>
            <label className="block font-label-sm text-on-surface-variant mb-1.5">
              {lang === 'en' ? 'From Account' : 'Rekening Sumber'}
            </label>
            <select
              value={fromAcc}
              onChange={(e) => setFromAcc(e.target.value)}
              className="w-full bg-surface-container-lowest px-4 py-3 rounded-xl text-on-surface outline-none"
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.name}>
                  {a.name} ({formatRp(a.balance)})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-label-sm text-on-surface-variant mb-1.5">
              {lang === 'en' ? 'To Account' : 'Rekening Tujuan'}
            </label>
            <select
              value={toAcc}
              onChange={(e) => setToAcc(e.target.value)}
              className="w-full bg-surface-container-lowest px-4 py-3 rounded-xl text-on-surface outline-none"
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.name}>
                  {a.name} ({formatRp(a.balance)})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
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
                className="w-full bg-surface-container-lowest px-4 py-3 rounded-xl font-tabular-nums font-semibold outline-none"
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
                className="w-full bg-surface-container-lowest px-4 py-3 rounded-xl outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-label-sm text-on-surface-variant mb-1.5">
              {lang === 'en' ? 'Note' : 'Keterangan'}
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Catatan transfer..."
              className="w-full bg-surface-container-lowest px-4 py-3 rounded-xl outline-none"
            />
          </div>

          {fromAcc === toAcc && (
            <p className="font-body-sm text-error">
              {lang === 'en'
                ? 'Source and destination accounts must be different.'
                : 'Rekening sumber dan tujuan harus berbeda.'}
            </p>
          )}

          <button
            type="submit"
            disabled={fromAcc === toAcc}
            className="w-full py-3.5 rounded-xl bg-primary text-on-primary font-label-md font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">sync_alt</span>
            <span>{lang === 'en' ? 'Execute Transfer' : 'Proses Transfer'}</span>
          </button>
        </form>

        <div className="lg:col-span-7 bg-surface-container-low p-6 md:p-8 rounded-2xl shadow-sm">
          <h2 className="font-headline-md text-on-surface mb-4">
            {lang === 'en' ? 'Transfer History' : 'Riwayat Transfer'}
          </h2>
          {transfers.length === 0 ? (
            <div className="py-12 text-center text-on-surface-variant font-body-md">
              {lang === 'en'
                ? 'No inter-account transfers recorded yet. Submit the form to transfer funds.'
                : 'Belum ada riwayat transfer antar rekening. Gunakan formulir di samping untuk memindahkan saldo.'}
            </div>
          ) : (
            <div className="space-y-3">
              {transfers.map((tr) => (
                <div
                  key={tr.id}
                  className="p-4 rounded-xl bg-surface flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="font-label-md font-semibold text-on-surface">{tr.name}</div>
                    <div className="font-body-sm text-on-surface-variant">
                      {formatDateId(tr.date, lang)} • {tr.note}
                    </div>
                  </div>
                  <div className="font-tabular-nums font-semibold text-on-surface">
                    {formatRp(tr.amount)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
