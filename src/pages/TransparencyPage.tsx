import { BookOpen, Eye, Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CopyButton } from '../components/CopyButton';
import { ResilientImage } from '../components/ResilientImage';
import { useAppContext } from '../context/AppContext';
import type { MemberLedgerRow, Transaction } from '../types';
import { EXPENSE_CATEGORIES, formatBDT, formatNum, MONTHS_LIST, pick, toBnDigits } from '../utils/format';

export function TransparencyPage() {
  const { lang, overview } = useAppContext();
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({
    totalIncome: 41800,
    totalExpense: 20000,
    currentBalance: 21800,
    expenseByCategory: {} as Record<string, number>,
  });
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [ledger, setLedger] = useState<MemberLedgerRow[]>([]);
  const [txFilter, setTxFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [memberSearch, setMemberSearch] = useState('');
  const [receiptModalUrl, setReceiptModalUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        setLoading(true);
        const res = await fetch('/api/public/transparency');
        if (res.ok) {
          const data = await res.json();
          if (active) {
            setSummary(data.summary);
            setTransactions(data.transactions || []);
            setLedger(data.memberLedger || []);
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  const contact = overview?.settings?.contact_info;
  const filteredTx = transactions.filter((t) => (txFilter === 'all' ? true : t.type === txFilter));
  const filteredLedger = ledger.filter((row) =>
    memberSearch.trim() ? row.name.toLowerCase().includes(memberSearch.trim().toLowerCase()) : true
  );
  const totalSaved = ledger.reduce((acc, row) => acc + (row.total || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="space-y-2 max-w-3xl">
        <p className="text-xs font-semibold tracking-wider text-[#B45309]">
          {pick(lang, 'আর্থিক স্বচ্ছতা ও জবাবদিহিতা', 'FINANCIAL TRANSPARENCY & LEDGER')}
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#1C1917]">
          {pick(lang, 'সংগঠনের আয়-ব্যয় ও সঞ্চয় হিসাব', 'Income, Expenditure & Member Savings')}
        </h1>
        <p className="text-sm sm:text-base text-stone-600">
          {pick(
            lang,
            'আত-তাকওয়া ইসলামী সংগঠনের প্রতিটি আয়, মানবিক ব্যয় ও সদস্যদের মাসিক সঞ্চয়ের হিসাব সর্বসাধারণের জন্য উন্মুক্ত।',
            'Every Taka collected from member savings or donations and every humanitarian disbursement is open for public review.'
          )}
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-6 rounded-2xl border border-stone-200">
          <div className="text-xs font-medium text-stone-500">{pick(lang, 'মোট তহবিল সংগ্রহ', 'Total Income Collected')}</div>
          <div className="text-3xl font-bold font-mono tabular-nums text-[#14532D] mt-2">
            {formatBDT(summary.totalIncome, lang)}
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-stone-200">
          <div className="text-xs font-medium text-stone-500">{pick(lang, 'মোট মানবিক ব্যয়', 'Total Humanitarian Spend')}</div>
          <div className="text-3xl font-bold font-mono tabular-nums text-[#B45309] mt-2">
            {formatBDT(summary.totalExpense, lang)}
          </div>
        </div>
        <div className="bg-[#14532D] text-white p-6 rounded-2xl">
          <div className="text-xs font-medium text-emerald-100">{pick(lang, 'বর্তমান অবশিষ্ট তহবিল', 'Available Fund Balance')}</div>
          <div className="text-3xl font-bold font-mono tabular-nums mt-2">{formatBDT(summary.currentBalance, lang)}</div>
        </div>
      </div>

      {/* Donation bKash & Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-[#F1EFE8] p-6 rounded-xl border border-stone-200 space-y-4">
          <h2 className="text-lg font-bold text-[#1C1917]">{pick(lang, 'অনুদান ও মাসিক সঞ্চয় পাঠান', 'Contribute via bKash')}</h2>
          <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
            {pick(
              lang,
              'সদস্যদের মাসিক সঞ্চয় বা সাধারণ মানবিক অনুদান নিচের বিকাশ নম্বরে প্রেরণ করে রেফারেন্সে আপনার নাম উল্লেখ করুন।',
              'Send monthly member savings or humanitarian donations to the official bKash number below and add your name in the reference.'
            )}
          </p>
          <div className="bg-white p-4 rounded-xl border border-stone-200 space-y-2">
            <div className="text-xs text-stone-500">{pick(lang, 'অফিশিয়াল বিকাশ নম্বর', 'Official bKash Number')}</div>
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-lg font-bold text-[#14532D] tabular-nums">
                {lang === 'bn' ? toBnDigits(contact?.bkashNumber || '01742287330') : contact?.bkashNumber || '01742287330'}
              </span>
              <CopyButton value={contact?.bkashNumber || '01742287330'} lang={lang} />
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white p-6 rounded-xl border border-stone-200 space-y-4">
          <h2 className="text-lg font-bold text-[#1C1917]">
            {pick(lang, 'খাতভিত্তিক মানবিক ব্যয় বিশ্লেষণ', 'Category-wise Humanitarian Expenditure')}
          </h2>
          {Object.entries(summary.expenseByCategory).length === 0 ? (
            <p className="text-sm text-stone-500">{pick(lang, 'কোনো ব্যয়ের তথ্য এখনো নথিভুক্ত হয়নি।', 'No expenses recorded yet.')}</p>
          ) : (
            <div className="space-y-3.5">
              {Object.entries(summary.expenseByCategory).map(([cat, amt]) => {
                const pct = summary.totalExpense > 0 ? Math.round((amt / summary.totalExpense) * 100) : 0;
                const label = EXPENSE_CATEGORIES[cat]
                  ? pick(lang, EXPENSE_CATEGORIES[cat].bn, EXPENSE_CATEGORIES[cat].en)
                  : cat;
                return (
                  <div key={cat} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span className="font-medium text-stone-800">{label}</span>
                      <span className="font-mono tabular-nums text-stone-700">
                        {formatBDT(amt, lang)} ({formatNum(pct, lang)}%)
                      </span>
                    </div>
                    <div className="h-2.5 bg-stone-100 rounded-full overflow-hidden">
                      <div className="h-full bg-[#14532D] rounded-full" style={{ width: `${Math.min(100, pct)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Verified Transactions Table */}
      <section className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="p-6 border-b border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#1C1917]">
              {pick(lang, 'আয়-ব্যয়ের লেনদেন বিবরণী', 'Verified Financial Transactions')}
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              {pick(lang, 'তারিখ, খাত, বিবরণ ও পরিমাণসহ সম্পূর্ণ হিসাব', 'Complete ledger with date, category, description, and amount')}
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#F9F8F4] rounded-lg border border-stone-200 self-start">
            {(['all', 'income', 'expense'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setTxFilter(tab)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  txFilter === tab ? 'bg-[#14532D] text-white' : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {tab === 'all' ? pick(lang, 'সকল', 'All') : tab === 'income' ? pick(lang, 'আয়', 'Income') : pick(lang, 'ব্যয়', 'Expense')}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#F9F8F4] border-b border-stone-200 text-xs text-stone-500">
                <th className="py-3 px-4 font-semibold">{pick(lang, 'তারিখ', 'Date')}</th>
                <th className="py-3 px-4 font-semibold">{pick(lang, 'ধরন', 'Type')}</th>
                <th className="py-3 px-4 font-semibold">{pick(lang, 'খাত', 'Category')}</th>
                <th className="py-3 px-4 font-semibold">{pick(lang, 'বিবরণ', 'Description')}</th>
                <th className="py-3 px-4 font-semibold text-right">{pick(lang, 'পরিমাণ', 'Amount')}</th>
                <th className="py-3 px-4 font-semibold text-center">{pick(lang, 'ভাউচার', 'Receipt')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-stone-500">
                    {pick(lang, 'লোড হচ্ছে...', 'Loading...')}
                  </td>
                </tr>
              ) : filteredTx.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-stone-500">
                    {pick(lang, 'কোনো লেনদেন পাওয়া যায়নি।', 'No transactions found.')}
                  </td>
                </tr>
              ) : (
                filteredTx.map((tx) => {
                  const catLabel = EXPENSE_CATEGORIES[tx.category]
                    ? pick(lang, EXPENSE_CATEGORIES[tx.category].bn, EXPENSE_CATEGORIES[tx.category].en)
                    : tx.category;
                  return (
                    <tr key={tx.id} className="hover:bg-stone-50/70">
                      <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-stone-600 whitespace-nowrap">
                        {lang === 'bn' ? toBnDigits(tx.transactionDate) : tx.transactionDate}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-semibold whitespace-nowrap">
                        <span className={tx.type === 'income' ? 'text-[#14532D]' : 'text-[#B45309]'}>
                          {tx.type === 'income' ? pick(lang, 'আয় (+)', 'Income (+)') : pick(lang, 'ব্যয় (−)', 'Expense (−)')}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-stone-700 whitespace-nowrap">{catLabel}</td>
                      <td className="py-3.5 px-4 text-stone-800 max-w-md">
                        <div>{pick(lang, tx.descriptionBn, tx.descriptionEn)}</div>
                        {tx.contributorLabel && <div className="text-xs text-stone-500 mt-0.5">{tx.contributorLabel}</div>}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold whitespace-nowrap">
                        <span className={tx.type === 'income' ? 'text-[#14532D]' : 'text-stone-900'}>
                          {formatBDT(tx.amount, lang)}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        {tx.receiptUrl ? (
                          <button
                            type="button"
                            onClick={() => setReceiptModalUrl(tx.receiptUrl)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#14532D] hover:underline"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>{pick(lang, 'দেখুন', 'View')}</span>
                          </button>
                        ) : (
                          <span className="text-xs text-stone-400">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Member Monthly Savings Ledger */}
      <section className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="p-6 border-b border-stone-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#14532D] mb-1">
              <BookOpen className="w-4 h-4" />
              <span>{pick(lang, 'সদস্যদের মাসিক সঞ্চয় হিসাব', 'MEMBER MONTHLY SAVINGS LEDGER')}</span>
            </div>
            <h2 className="text-xl font-bold text-[#1C1917]">
              {pick(lang, 'মাসিক সঞ্চয় ও সর্বমোট তহবিল খাতা', 'Monthly Member Contributions (Jan – Dec)')}
            </h2>
            <p className="text-xs text-stone-500 mt-0.5 font-mono tabular-nums">
              {pick(lang, 'মোট সদস্য:', 'Total Members:')} {formatNum(ledger.length, lang)} ·{' '}
              {pick(lang, 'সর্বমোট সঞ্চয়:', 'Total Saved:')} {formatBDT(totalSaved, lang)}
            </p>
          </div>
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={memberSearch}
              onChange={(e) => setMemberSearch(e.target.value)}
              placeholder={pick(lang, 'সদস্যের নাম খুঁজুন...', 'Search member...')}
              className="w-full pl-9 pr-3 py-2 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#14532D]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F9F8F4] border-b border-stone-200 text-stone-600">
                <th className="py-3 px-3 font-semibold sticky left-0 bg-[#F9F8F4] min-w-[170px]">
                  {pick(lang, 'সদস্যের নাম', 'Member Name')}
                </th>
                <th className="py-3 px-2.5 font-semibold text-right whitespace-nowrap">
                  {pick(lang, 'মাসিক ধার্য', 'Pledge')}
                </th>
                {MONTHS_LIST.map((m) => (
                  <th key={m.num} className="py-3 px-2 font-semibold text-right whitespace-nowrap">
                    {pick(lang, m.bn, m.en)}
                  </th>
                ))}
                <th className="py-3 px-3 font-semibold text-right bg-[#14532D]/5 text-[#14532D] whitespace-nowrap">
                  {pick(lang, 'সর্বমোট', 'Total')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredLedger.map((row) => (
                <tr key={row.id} className="hover:bg-stone-50">
                  <td className="py-2.5 px-3 font-medium text-stone-900 sticky left-0 bg-white border-r border-stone-100">
                    {row.name}
                  </td>
                  <td className="py-2.5 px-2.5 text-right font-mono tabular-nums text-stone-600">
                    {row.monthlyPledge > 0 ? formatNum(row.monthlyPledge, lang) : '—'}
                  </td>
                  {MONTHS_LIST.map((m) => {
                    const val = row.months[String(m.num)] || 0;
                    return (
                      <td
                        key={m.num}
                        className={`py-2.5 px-2 text-right font-mono tabular-nums ${
                          val > 0 ? 'text-stone-800' : 'text-stone-300'
                        }`}
                      >
                        {val > 0 ? formatNum(val, lang) : '—'}
                      </td>
                    );
                  })}
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums font-bold text-[#14532D] bg-[#14532D]/5">
                    {formatBDT(row.total, lang)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {receiptModalUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setReceiptModalUrl(null)}
        >
          <div className="bg-white rounded-2xl max-w-2xl w-full p-4 space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-stone-900">{pick(lang, 'রসিদ / ভাউচার', 'Receipt / Voucher')}</span>
              <button
                type="button"
                onClick={() => setReceiptModalUrl(null)}
                className="p-1.5 rounded-lg hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <ResilientImage src={receiptModalUrl} alt="Receipt" className="w-full max-h-[75vh] object-contain rounded-lg" />
          </div>
        </div>
      )}
    </div>
  );
}
