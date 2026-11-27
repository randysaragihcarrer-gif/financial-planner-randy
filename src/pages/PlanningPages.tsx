import React, { useMemo, useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { formatDateId, formatRp } from '../utils/format';

export const BillsPage: React.FC = () => {
  const { lang, bills, accounts, payBill, addBill } = useFinance();
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState('2024-10-30');
  const [account, setAccount] = useState(accounts[0]?.name ?? 'BCA Utama');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !Number(amount)) return;
    addBill({
      title: title.trim(),
      category: 'Utilitas',
      dueDate,
      amount: Number(amount),
      account,
      paid: false,
      recurring: 'Bulanan',
    });
    setTitle('');
    setAmount('');
    setModalOpen(false);
  };

  return (
    <div className="flex flex-col w-full pb-16">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="font-headline-xl text-on-surface">
            {lang === 'en' ? 'Bills & Installments' : 'Cicilan & Tagihan'}
          </h1>
          <p className="font-body-md text-on-surface-variant">
            {lang === 'en'
              ? 'Track upcoming due dates and pay scheduled obligations in one click.'
              : 'Pantau tanggal jatuh tempo dan bayar kewajiban rutin dalam satu klik.'}
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-primary text-on-primary font-label-md font-medium flex items-center gap-2 self-start md:self-auto cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>{lang === 'en' ? 'Add Bill' : 'Tambah Tagihan'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {bills.map((bill) => (
          <div
            key={bill.id}
            className="bg-surface-container-low p-6 rounded-2xl shadow-sm flex flex-col justify-between gap-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-headline-sm text-on-surface">{bill.title}</h3>
                <p className="font-body-sm text-on-surface-variant mt-1">
                  {bill.recurring} • {bill.account} • Jatuh tempo {formatDateId(bill.dueDate, lang)}
                </p>
              </div>
              <span
                className={`px-3 py-1 rounded-full font-label-sm font-semibold whitespace-nowrap ${
                  bill.paid
                    ? 'bg-secondary/10 text-secondary'
                    : 'bg-error-container text-error'
                }`}
              >
                {bill.paid ? (lang === 'en' ? 'Paid' : 'Lunas') : lang === 'en' ? 'Due' : 'Belum Bayar'}
              </span>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-surface-variant/30">
              <div className="font-headline-md font-tabular-nums text-on-surface">
                {formatRp(bill.amount)}
              </div>
              {!bill.paid && (
                <button
                  onClick={() => payBill(bill.id)}
                  className="px-4 py-2 rounded-xl bg-secondary text-on-secondary font-label-md font-semibold hover:opacity-90 cursor-pointer"
                >
                  {lang === 'en' ? 'Pay Now' : 'Bayar Sekarang'}
                </button>
              )}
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
            <h3 className="font-headline-sm text-on-surface">
              {lang === 'en' ? 'New Bill Schedule' : 'Tambah Jadwal Tagihan'}
            </h3>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Nama tagihan / cicilan"
              className="w-full bg-surface-container-low px-4 py-3 rounded-xl outline-none"
            />
            <input
              type="number"
              min={1}
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Nominal (Rp)"
              className="w-full bg-surface-container-low px-4 py-3 rounded-xl outline-none font-tabular-nums"
            />
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full bg-surface-container-low px-4 py-3 rounded-xl outline-none"
            />
            <select
              value={account}
              onChange={(e) => setAccount(e.target.value)}
              className="w-full bg-surface-container-low px-4 py-3 rounded-xl outline-none"
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.name}>
                  {a.name}
                </option>
              ))}
            </select>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-surface-container-high cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-primary text-on-primary font-semibold cursor-pointer"
              >
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export const SavingsPage: React.FC = () => {
  const { lang, savings, accounts, depositSavings, addSavingsGoal } = useFinance();
  const [depositTarget, setDepositTarget] = useState<string | null>(null);
  const [depositAmount, setDepositAmount] = useState('500000');
  const [fromAcc, setFromAcc] = useState(accounts[0]?.name ?? 'BCA Utama');

  const [newOpen, setNewOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTarget, setNewTarget] = useState('');

  const handleDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!depositTarget) return;
    depositSavings(depositTarget, Number(depositAmount) || 0, fromAcc);
    setDepositTarget(null);
  };

  const handleNewGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !Number(newTarget)) return;
    addSavingsGoal({
      title: newTitle.trim(),
      currentAmount: 0,
      targetAmount: Number(newTarget),
      targetDate: '2025-06-30',
      category: 'Tabungan',
    });
    setNewTitle('');
    setNewTarget('');
    setNewOpen(false);
  };

  return (
    <div className="flex flex-col w-full pb-16">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="font-headline-xl text-on-surface">
            {lang === 'en' ? 'Savings Goals' : 'Tabungan & Target Dana'}
          </h1>
          <p className="font-body-md text-on-surface-variant">
            {lang === 'en'
              ? 'Monitor progress toward your emergency fund and financial milestones.'
              : 'Pantau progres dana darurat dan target keuangan jangka panjang Anda.'}
          </p>
        </div>
        <button
          onClick={() => setNewOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-primary text-on-primary font-label-md font-medium flex items-center gap-2 self-start md:self-auto cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>{lang === 'en' ? 'New Savings Goal' : 'Tambah Target'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {savings.map((goal) => {
          const pct = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
          return (
            <div
              key={goal.id}
              className="bg-surface-container-low p-6 rounded-2xl shadow-sm flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-label-sm text-secondary font-semibold">
                    {goal.category}
                  </span>
                  <span className="font-label-sm font-tabular-nums font-bold text-on-surface">
                    {pct}%
                  </span>
                </div>
                <h3 className="font-headline-sm text-on-surface mb-2">{goal.title}</h3>
                <div className="font-headline-md font-tabular-nums text-on-surface mb-3">
                  {formatRp(goal.currentAmount)}
                </div>
                <div className="w-full h-2.5 bg-surface-container-high rounded-full overflow-hidden mb-2">
                  <div className="bg-secondary h-full rounded-full" style={{ width: `${pct}%` }} />
                </div>
                <div className="flex justify-between font-body-sm text-on-surface-variant font-tabular-nums">
                  <span>Target: {formatRp(goal.targetAmount)}</span>
                  <span>{formatDateId(goal.targetDate, lang)}</span>
                </div>
              </div>

              <button
                onClick={() => setDepositTarget(goal.id)}
                className="w-full py-2.5 rounded-xl bg-surface-container-high text-on-surface font-label-md font-semibold hover:bg-surface-container-highest transition-colors cursor-pointer"
              >
                + {lang === 'en' ? 'Deposit Funds' : 'Setor Tabungan'}
              </button>
            </div>
          );
        })}
      </div>

      {depositTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleDeposit}
            className="bg-surface-container-lowest w-full max-w-md rounded-3xl p-6 md:p-8 shadow-2xl space-y-4"
          >
            <h3 className="font-headline-sm text-on-surface">
              {lang === 'en' ? 'Deposit to Savings Goal' : 'Setor ke Target Tabungan'}
            </h3>
            <input
              type="number"
              min={1}
              required
              value={depositAmount}
              onChange={(e) => setDepositAmount(e.target.value)}
              className="w-full bg-surface-container-low px-4 py-3 rounded-xl font-tabular-nums font-semibold outline-none"
            />
            <select
              value={fromAcc}
              onChange={(e) => setFromAcc(e.target.value)}
              className="w-full bg-surface-container-low px-4 py-3 rounded-xl outline-none"
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.name}>
                  {a.name} ({formatRp(a.balance)})
                </option>
              ))}
            </select>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDepositTarget(null)}
                className="px-4 py-2.5 rounded-xl bg-surface-container-high cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-secondary text-on-secondary font-semibold cursor-pointer"
              >
                Setor Sekarang
              </button>
            </div>
          </form>
        </div>
      )}

      {newOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleNewGoal}
            className="bg-surface-container-lowest w-full max-w-md rounded-3xl p-6 md:p-8 shadow-2xl space-y-4"
          >
            <h3 className="font-headline-sm text-on-surface">
              {lang === 'en' ? 'Create Savings Goal' : 'Buat Target Tabungan Baru'}
            </h3>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Nama target tabungan"
              className="w-full bg-surface-container-low px-4 py-3 rounded-xl outline-none"
            />
            <input
              type="number"
              min={1}
              required
              value={newTarget}
              onChange={(e) => setNewTarget(e.target.value)}
              placeholder="Target nominal (Rp)"
              className="w-full bg-surface-container-low px-4 py-3 rounded-xl font-tabular-nums outline-none"
            />
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setNewOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-surface-container-high cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-primary text-on-primary font-semibold cursor-pointer"
              >
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export const DebtsPage: React.FC = () => {
  const { lang, debts, accounts, recordDebtPayment, addDebt } = useFinance();
  const [openAdd, setOpenAdd] = useState(false);
  const [person, setPerson] = useState('');
  const [kind, setKind] = useState<'utang' | 'piutang'>('piutang');
  const [totalAmount, setTotalAmount] = useState('');
  const [note, setNote] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!person.trim() || !Number(totalAmount)) return;
    addDebt({
      person: person.trim(),
      kind,
      totalAmount: Number(totalAmount),
      paidAmount: 0,
      dueDate: '2024-11-30',
      note: note.trim() || 'Catatan baru',
    });
    setPerson('');
    setTotalAmount('');
    setNote('');
    setOpenAdd(false);
  };

  return (
    <div className="flex flex-col w-full pb-16">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="font-headline-xl text-on-surface">
            {lang === 'en' ? 'Debts & Receivables' : 'Utang & Piutang'}
          </h1>
          <p className="font-body-md text-on-surface-variant">
            {lang === 'en'
              ? 'Keep track of personal loans, installments, and receivables.'
              : 'Catat pinjaman yang Anda berikan maupun kewajiban utang secara transparan.'}
          </p>
        </div>
        <button
          onClick={() => setOpenAdd(true)}
          className="px-4 py-2.5 rounded-xl bg-primary text-on-primary font-label-md font-medium flex items-center gap-2 self-start md:self-auto cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>{lang === 'en' ? 'New Record' : 'Tambah Catatan'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {debts.map((d) => {
          const remaining = Math.max(0, d.totalAmount - d.paidAmount);
          const pct = Math.min(100, Math.round((d.paidAmount / d.totalAmount) * 100));
          return (
            <div
              key={d.id}
              className="bg-surface-container-low p-6 rounded-2xl shadow-sm flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full font-label-sm font-semibold mb-2 ${
                      d.kind === 'piutang'
                        ? 'bg-secondary/10 text-secondary'
                        : 'bg-error-container text-error'
                    }`}
                  >
                    {d.kind === 'piutang' ? 'Piutang (Tagihan Masuk)' : 'Utang (Kewajiban)'}
                  </span>
                  <h3 className="font-headline-sm text-on-surface">{d.person}</h3>
                  <p className="font-body-sm text-on-surface-variant">{d.note}</p>
                </div>
                <div className="text-right font-tabular-nums">
                  <div className="font-body-sm text-on-surface-variant">Sisa</div>
                  <div className="font-headline-md text-on-surface">{formatRp(remaining)}</div>
                </div>
              </div>

              <div className="w-full h-2 bg-surface-container-high rounded-full overflow-hidden">
                <div className="bg-secondary h-full rounded-full" style={{ width: `${pct}%` }} />
              </div>

              <div className="flex items-center justify-between font-body-sm text-on-surface-variant">
                <span>
                  Terbayar: {formatRp(d.paidAmount)} / {formatRp(d.totalAmount)}
                </span>
                {remaining > 0 && (
                  <button
                    onClick={() =>
                      recordDebtPayment(
                        d.id,
                        Math.min(remaining, 300000),
                        accounts[0]?.name ?? 'BCA Utama'
                      )
                    }
                    className="px-3.5 py-1.5 rounded-xl bg-primary text-on-primary font-label-sm font-semibold cursor-pointer"
                  >
                    Catat Bayar Rp 300rb
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {openAdd && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleAdd}
            className="bg-surface-container-lowest w-full max-w-md rounded-3xl p-6 md:p-8 shadow-2xl space-y-4"
          >
            <h3 className="font-headline-sm text-on-surface">Tambah Catatan Utang / Piutang</h3>
            <select
              value={kind}
              onChange={(e) => setKind(e.target.value as 'utang' | 'piutang')}
              className="w-full bg-surface-container-low px-4 py-3 rounded-xl outline-none"
            >
              <option value="piutang">Piutang (Orang berutang ke kita)</option>
              <option value="utang">Utang (Kewajiban kita)</option>
            </select>
            <input
              type="text"
              required
              value={person}
              onChange={(e) => setPerson(e.target.value)}
              placeholder="Nama pihak / instansi"
              className="w-full bg-surface-container-low px-4 py-3 rounded-xl outline-none"
            />
            <input
              type="number"
              min={1}
              required
              value={totalAmount}
              onChange={(e) => setTotalAmount(e.target.value)}
              placeholder="Total nominal (Rp)"
              className="w-full bg-surface-container-low px-4 py-3 rounded-xl font-tabular-nums outline-none"
            />
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Keterangan"
              className="w-full bg-surface-container-low px-4 py-3 rounded-xl outline-none"
            />
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setOpenAdd(false)}
                className="px-4 py-2.5 rounded-xl bg-surface-container-high cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-primary text-on-primary font-semibold cursor-pointer"
              >
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export const BudgetsPage: React.FC = () => {
  const { lang, budgets, transactions, updateBudgetLimit } = useFinance();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  const spentByCategory = useMemo(() => {
    const map = new Map<string, number>();
    transactions
      .filter((tx) => tx.type === 'expense' && tx.date.startsWith('2024-10'))
      .forEach((tx) => {
        map.set(tx.category, (map.get(tx.category) ?? 0) + tx.amount);
      });
    return map;
  }, [transactions]);

  return (
    <div className="flex flex-col w-full pb-16">
      <div className="mb-8">
        <h1 className="font-headline-xl text-on-surface">
          {lang === 'en' ? 'Monthly Budget' : 'Anggaran Bulanan'}
        </h1>
        <p className="font-body-md text-on-surface-variant">
          {lang === 'en'
            ? 'Compare actual October 2024 expenses against your category budget caps.'
            : 'Bandingkan realisasi pengeluaran Oktober 2024 terhadap batas anggaran per kategori.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {budgets.map((b) => {
          const spent = spentByCategory.get(b.category) ?? 0;
          const pct = Math.min(100, Math.round((spent / Math.max(1, b.limit)) * 100));
          const isWarning = pct >= 80;
          return (
            <div key={b.id} className="bg-surface-container-low p-6 rounded-2xl shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-headline-sm text-on-surface">{b.category}</h3>
                <span
                  className={`px-2.5 py-1 rounded-full font-label-sm font-semibold ${
                    isWarning ? 'bg-error-container text-error' : 'bg-secondary/10 text-secondary'
                  }`}
                >
                  {pct}% {lang === 'en' ? 'used' : 'terpakai'}
                </span>
              </div>

              <div className="w-full h-3 bg-surface-container-high rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${isWarning ? 'bg-error' : 'bg-secondary'}`}
                  style={{ width: `${pct}%` }}
                />
              </div>

              <div className="flex items-center justify-between font-body-sm text-on-surface-variant font-tabular-nums">
                <span>
                  Terpakai: <strong className="text-on-surface">{formatRp(spent)}</strong>
                </span>

                {editingId === b.id ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      className="w-28 bg-surface px-2 py-1 rounded-lg outline-none text-on-surface"
                    />
                    <button
                      onClick={() => {
                        updateBudgetLimit(b.id, Number(editValue) || b.limit);
                        setEditingId(null);
                      }}
                      className="px-2.5 py-1 bg-primary text-on-primary rounded-lg font-label-sm cursor-pointer"
                    >
                      OK
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setEditingId(b.id);
                      setEditValue(String(b.limit));
                    }}
                    className="hover:underline text-primary font-medium cursor-pointer"
                  >
                    Batas: {formatRp(b.limit)} (Ubah)
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const CategoriesPage: React.FC = () => {
  const { lang, categories, transactions, addCategory } = useFinance();
  const [name, setName] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('expense');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addCategory({
      name: name.trim(),
      type,
      icon: type === 'income' ? 'payments' : 'label',
    });
    setName('');
  };

  return (
    <div className="flex flex-col w-full pb-16">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="font-headline-xl text-on-surface">
            {lang === 'en' ? 'Transaction Categories' : 'Kategori Transaksi'}
          </h1>
          <p className="font-body-md text-on-surface-variant">
            {lang === 'en'
              ? 'Organize income sources and expense buckets for cleaner reports.'
              : 'Atur pos pemasukan dan pengeluaran agar analisis laporan lebih akurat.'}
          </p>
        </div>

        <form onSubmit={handleAdd} className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={lang === 'en' ? 'New category name...' : 'Nama kategori baru...'}
            className="bg-surface-container-low px-4 py-2.5 rounded-xl font-body-md outline-none"
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value as 'income' | 'expense')}
            className="bg-surface-container-low px-3 py-2.5 rounded-xl font-body-md outline-none"
          >
            <option value="expense">{lang === 'en' ? 'Expense' : 'Pengeluaran'}</option>
            <option value="income">{lang === 'en' ? 'Income' : 'Pemasukan'}</option>
          </select>
          <button
            type="submit"
            className="px-4 py-2.5 bg-primary text-on-primary rounded-xl font-label-md font-semibold cursor-pointer"
          >
            + {lang === 'en' ? 'Add' : 'Tambah'}
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((cat) => {
          const count = transactions.filter((tx) => tx.category === cat.name).length;
          return (
            <div
              key={cat.id}
              className="bg-surface-container-low p-5 rounded-2xl shadow-sm flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    cat.type === 'income'
                      ? 'bg-secondary/10 text-secondary'
                      : 'bg-surface-container-high text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]">{cat.icon}</span>
                </div>
                <div>
                  <div className="font-label-md font-semibold text-on-surface">{cat.name}</div>
                  <div className="font-body-sm text-on-surface-variant">
                    {cat.type === 'income' ? 'Pemasukan' : 'Pengeluaran'} • {count} transaksi
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
