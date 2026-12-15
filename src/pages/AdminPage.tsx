import {
  BookOpen,
  Check,
  Edit3,
  FolderKanban,
  HeartHandshake,
  LogOut,
  Mail,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { useAppContext } from '../context/AppContext';
import type { Activity, BloodDonor, MediaItem, MemberLedgerRow, Transaction } from '../types';
import {
  ACTIVITY_CATEGORIES,
  EXPENSE_CATEGORIES,
  formatBDT,
  formatNum,
  MONTHS_LIST,
  pick,
  toBnDigits,
} from '../utils/format';

interface ContactMsg {
  id: number;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

interface AdminOverview {
  financial: { totalIncome: number; totalExpense: number; currentBalance: number };
  counts: {
    pendingDonors: number;
    removalRequests: number;
    unreadMessages: number;
    totalMembers: number;
    totalActivities: number;
  };
  activities: Activity[];
  donors: BloodDonor[];
  messages: ContactMsg[];
  transactions: Transaction[];
  memberLedger: MemberLedgerRow[];
}

export function AdminPage() {
  const { lang, navigate, refreshOverview } = useAppContext();
  const [token, setToken] = useState<string>(() => {
    try {
      return sessionStorage.getItem('attaqwa_admin_token') || '';
    } catch {
      return '';
    }
  });
  const [needsSetup, setNeedsSetup] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [tab, setTab] = useState<'finance' | 'ledger' | 'activities' | 'donors' | 'messages'>('finance');
  const [data, setData] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Activity editor modal state
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [titleBn, setTitleBn] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [category, setCategory] = useState('Community Development');
  const [summaryBn, setSummaryBn] = useState('');
  const [descriptionBn, setDescriptionBn] = useState('');
  const [activityDate, setActivityDate] = useState(new Date().toISOString().slice(0, 10));
  const [location, setLocation] = useState('উত্তর কুলকুড়ি, ডামুড্যা, শরীয়তপুর');
  const [mediaList, setMediaList] = useState<MediaItem[]>([]);
  const [newSlideUrl, setNewSlideUrl] = useState('');
  const [newSlideCaption, setNewSlideCaption] = useState('');
  const [saving, setSaving] = useState(false);

  // Finance transaction modal state
  const [txFilter, setTxFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [showTxModal, setShowTxModal] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [txType, setTxType] = useState<'income' | 'expense'>('income');
  const [txCategory, setTxCategory] = useState('General Donation');
  const [txAmount, setTxAmount] = useState('');
  const [txDate, setTxDate] = useState(new Date().toISOString().slice(0, 10));
  const [txDescBn, setTxDescBn] = useState('');
  const [txDescEn, setTxDescEn] = useState('');
  const [txContributor, setTxContributor] = useState('');
  const [txReceiptUrl, setTxReceiptUrl] = useState('');
  const [confirmDeleteTxId, setConfirmDeleteTxId] = useState<number | null>(null);

  // Member ledger search & editor state
  const [ledgerSearch, setLedgerSearch] = useState('');
  const [editingMemberRow, setEditingMemberRow] = useState<MemberLedgerRow | null>(null);
  const [memberNameInput, setMemberNameInput] = useState('');
  const [memberPledgeInput, setMemberPledgeInput] = useState('100');
  const [memberMonthsInput, setMemberMonthsInput] = useState<Record<string, string>>({});
  const [confirmDeleteMemberId, setConfirmDeleteMemberId] = useState<number | null>(null);

  // New member modal state
  const [showNewMemberModal, setShowNewMemberModal] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberDesignation, setNewMemberDesignation] = useState('সাধারণ সদস্য');
  const [newMemberPledge, setNewMemberPledge] = useState('100');

  useEffect(() => {
    fetch('/api/admin/auth-status')
      .then((r) => r.json())
      .then((d) => setNeedsSetup(Boolean(d.needsSetup)))
      .catch(() => {});
  }, []);

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const loadAdminData = useCallback(async (tok: string) => {
    if (!tok) return;
    try {
      setLoading(true);
      const res = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${tok}` },
      });
      if (res.status === 401) {
        setToken('');
        sessionStorage.removeItem('attaqwa_admin_token');
        return;
      }
      if (res.ok) {
        const json = (await res.json()) as AdminOverview;
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) void loadAdminData(token);
  }, [token, loadAdminData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode }),
    });
    const json = await res.json();
    if (!res.ok) {
      setAuthError(json.error || 'Authentication failed');
      return;
    }
    setToken(json.token);
    sessionStorage.setItem('attaqwa_admin_token', json.token);
    setPasscode('');
    setNeedsSetup(false);
  };

  const handleLogout = async () => {
    if (token) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    setToken('');
    setData(null);
    sessionStorage.removeItem('attaqwa_admin_token');
  };

  // Activity slide editor handlers
  const openEditor = (act?: Activity) => {
    if (act) {
      setEditingActivity(act);
      setTitleBn(act.titleBn);
      setTitleEn(act.titleEn);
      setCategory(act.category);
      setSummaryBn(act.summaryBn);
      setDescriptionBn(act.descriptionBn);
      setActivityDate(act.activityDate);
      setLocation(act.location);
      setMediaList(act.media || []);
    } else {
      setEditingActivity(null);
      setTitleBn('');
      setTitleEn('');
      setCategory('Community Development');
      setSummaryBn('');
      setDescriptionBn('');
      setActivityDate(new Date().toISOString().slice(0, 10));
      setLocation('উত্তর কুলকুড়ি, ডামুড্যা, শরীয়তপুর');
      setMediaList([]);
    }
    setNewSlideUrl('');
    setNewSlideCaption('');
    setShowEditor(true);
  };

  const addSlide = () => {
    if (!newSlideUrl.trim()) return;
    setMediaList((prev) => [
      ...prev,
      {
        id: Date.now(),
        mediaType: 'image',
        url: newSlideUrl.trim(),
        captionBn: newSlideCaption.trim() || null,
        captionEn: newSlideCaption.trim() || null,
      },
    ]);
    setNewSlideUrl('');
    setNewSlideCaption('');
  };

  const removeSlide = (idx: number) => {
    setMediaList((prev) => prev.filter((_, i) => i !== idx));
  };

  const saveActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const url = editingActivity ? `/api/admin/activities/${editingActivity.id}` : '/api/admin/activities';
      const method = editingActivity ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          titleBn,
          titleEn: titleEn || titleBn,
          category,
          summaryBn,
          descriptionBn: descriptionBn || summaryBn,
          activityDate,
          location,
          isFeatured: true,
          isPublished: true,
          media: mediaList,
        }),
      });
      if (!res.ok) throw new Error('Save failed');
      setShowEditor(false);
      notify(pick(lang, 'কার্যক্রম ও ছবির স্লাইড সংরক্ষণ হয়েছে', 'Program and photo slides saved'));
      await loadAdminData(token);
      void refreshOverview();
    } finally {
      setSaving(false);
    }
  };

  // Financial transaction handlers
  const openTxModal = (tx?: Transaction) => {
    if (tx) {
      setEditingTx(tx);
      setTxType(tx.type);
      setTxCategory(tx.category);
      setTxAmount(String(tx.amount));
      setTxDate(tx.transactionDate);
      setTxDescBn(tx.descriptionBn);
      setTxDescEn(tx.descriptionEn);
      setTxContributor(tx.contributorLabel || '');
      setTxReceiptUrl(tx.receiptUrl || '');
    } else {
      setEditingTx(null);
      setTxType('income');
      setTxCategory('General Donation');
      setTxAmount('');
      setTxDate(new Date().toISOString().slice(0, 10));
      setTxDescBn('');
      setTxDescEn('');
      setTxContributor('');
      setTxReceiptUrl('');
    }
    setShowTxModal(true);
  };

  const saveTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(txAmount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) return;
    try {
      setSaving(true);
      const url = editingTx ? `/api/admin/transactions/${editingTx.id}` : '/api/admin/transactions';
      const method = editingTx ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          type: txType,
          category: txCategory,
          amount: numericAmount,
          transactionDate: txDate,
          descriptionBn: txDescBn,
          descriptionEn: txDescEn || txDescBn,
          contributorLabel: txContributor || null,
          receiptUrl: txReceiptUrl || null,
        }),
      });
      if (!res.ok) throw new Error('Save failed');
      setShowTxModal(false);
      notify(
        editingTx
          ? pick(lang, 'আয়/ব্যয়ের হিসাব আপডেট হয়েছে', 'Transaction updated & synced publicly')
          : pick(lang, 'নতুন লেনদেন যুক্ত হয়েছে', 'New transaction added & synced publicly')
      );
      await loadAdminData(token);
      void refreshOverview();
    } finally {
      setSaving(false);
    }
  };

  const deleteTransaction = async (id: number) => {
    await fetch(`/api/admin/transactions/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    setConfirmDeleteTxId(null);
    notify(pick(lang, 'লেনদেন মুছে ফেলা হয়েছে', 'Transaction deleted'));
    await loadAdminData(token);
    void refreshOverview();
  };

  // Member monthly savings handlers
  const openMemberLedgerModal = (row: MemberLedgerRow) => {
    setEditingMemberRow(row);
    setMemberNameInput(row.name);
    setMemberPledgeInput(String(row.monthlyPledge || 0));
    const monthsMap: Record<string, string> = {};
    for (const m of MONTHS_LIST) {
      monthsMap[String(m.num)] = String(row.months[String(m.num)] || 0);
    }
    setMemberMonthsInput(monthsMap);
  };

  const saveMemberLedger = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMemberRow) return;
    try {
      setSaving(true);
      const monthsPayload: Record<string, number> = {};
      for (const m of MONTHS_LIST) {
        monthsPayload[String(m.num)] = Math.max(0, Math.round(Number(memberMonthsInput[String(m.num)]) || 0));
      }
      const res = await fetch(`/api/admin/member-ledger/${editingMemberRow.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: memberNameInput,
          monthlyPledge: Math.max(0, Math.round(Number(memberPledgeInput) || 0)),
          months: monthsPayload,
        }),
      });
      if (!res.ok) throw new Error('Update failed');
      setEditingMemberRow(null);
      notify(pick(lang, 'সদস্যের সঞ্চয় হিসাব ও মোট তহবিল আপডেট হয়েছে', 'Member savings updated & synced publicly'));
      await loadAdminData(token);
      void refreshOverview();
    } finally {
      setSaving(false);
    }
  };

  const createMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberName.trim()) return;
    try {
      setSaving(true);
      const res = await fetch('/api/admin/members', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: newMemberName.trim(),
          designation: newMemberDesignation,
          monthlyPledge: Number(newMemberPledge) || 100,
        }),
      });
      if (!res.ok) throw new Error('Failed to create member');
      setShowNewMemberModal(false);
      setNewMemberName('');
      notify(pick(lang, 'নতুন সদস্য যুক্ত হয়েছে', 'New member added'));
      await loadAdminData(token);
      void refreshOverview();
    } finally {
      setSaving(false);
    }
  };

  const deleteMember = async (id: number) => {
    await fetch(`/api/admin/members/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    setConfirmDeleteMemberId(null);
    notify(pick(lang, 'সদস্য ও হিসাব অপসারণ করা হয়েছে', 'Member removed & fund synced'));
    await loadAdminData(token);
    void refreshOverview();
  };

  const approveDonor = async (id: number) => {
    await fetch(`/api/admin/blood-donors/${id}/approve`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    notify(pick(lang, 'রক্তদাতা অনুমোদিত হয়েছে', 'Blood donor approved'));
    await loadAdminData(token);
    void refreshOverview();
  };

  const deleteDonor = async (id: number) => {
    await fetch(`/api/admin/blood-donors/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    notify(pick(lang, 'রক্তদাতা অপসারণ করা হয়েছে', 'Donor removed'));
    await loadAdminData(token);
    void refreshOverview();
  };

  if (!token) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white rounded-2xl border border-stone-200 p-8 space-y-5">
          <div className="flex items-center gap-2.5 text-[#14532D]">
            <ShieldCheck className="w-6 h-6" />
            <h1 className="text-xl font-bold text-[#1C1917]">
              {pick(lang, 'অ্যাডমিন প্যানেল লগইন', 'Admin Portal Login')}
            </h1>
          </div>
          <p className="text-sm text-stone-600 leading-relaxed">
            {needsSetup
              ? pick(
                  lang,
                  'প্রথমবার ব্যবহারের জন্য কমপক্ষে ৪ অক্ষরের একটি অ্যাডমিন পাসকোড সেট করুন।',
                  'Set an admin passcode (minimum 4 characters) for first-time portal access.'
                )
              : pick(
                  lang,
                  'সদস্যদের জমার হিসাব, আয়-ব্যয়, ছবির স্লাইড ও রক্তদাতা পরিচালনা করতে আপনার অ্যাডমিন পাসকোড দিন।',
                  'Enter your admin passcode to manage finances, member contributions, slides, and donors.'
                )}
          </p>
          <form onSubmit={(e) => void handleLogin(e)} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                {needsSetup ? pick(lang, 'নতুন পাসকোড *', 'Create Passcode *') : pick(lang, 'অ্যাডমিন পাসকোড *', 'Admin Passcode *')}
              </label>
              <input
                type="password"
                required
                minLength={4}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#14532D]"
              />
            </div>
            {authError && <p className="text-xs text-red-700">{authError}</p>}
            <button
              type="submit"
              className="w-full py-2.5 bg-[#14532D] hover:bg-[#0F3F22] text-white text-sm font-semibold rounded-lg transition-colors"
            >
              {needsSetup ? pick(lang, 'পাসকোড সেট ও প্রবেশ করুন', 'Set Passcode & Enter') : pick(lang, 'প্রবেশ করুন', 'Sign In')}
            </button>
          </form>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-full text-center text-xs text-stone-500 hover:text-[#14532D]"
          >
            {pick(lang, '← মূল পাতায় ফিরে যান', '← Back to Home')}
          </button>
        </div>
      </div>
    );
  }

  const filteredTx = (data?.transactions || []).filter((t) => (txFilter === 'all' ? true : t.type === txFilter));
  const filteredLedger = (data?.memberLedger || []).filter((r) =>
    ledgerSearch.trim() ? r.name.toLowerCase().includes(ledgerSearch.trim().toLowerCase()) : true
  );
  const totalSavedLedger = (data?.memberLedger || []).reduce((acc, r) => acc + (r.total || 0), 0);
  const editingMemberPreviewTotal = Object.values(memberMonthsInput).reduce(
    (sum, v) => sum + Math.max(0, Math.round(Number(v) || 0)),
    0
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-[#14532D] text-white text-xs font-semibold shadow-lg">
          {toast}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1C1917]">{pick(lang, 'অ্যাডমিন ড্যাশবোর্ড', 'Admin Dashboard')}</h1>
          <p className="text-xs text-stone-500">
            {pick(
              lang,
              'এখান থেকে আয়-ব্যয় বা সদস্যদের সঞ্চয় পরিবর্তন করলে মূল ওয়েবসাইট ও আর্থিক স্বচ্ছতা পেজে স্বয়ংক্রিয়ভাবে আপডেট হয়ে যাবে।',
              'Any changes to income, expenses, or member savings automatically update the public website and transparency ledger.'
            )}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/transparency')}
            className="px-3.5 py-2 rounded-lg border border-stone-200 bg-white text-xs font-semibold text-[#14532D] hover:bg-stone-50"
          >
            {pick(lang, 'স্বচ্ছতা পেজ দেখুন →', 'View Public Ledger →')}
          </button>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-stone-200 bg-white text-xs font-semibold text-red-700 hover:bg-red-50"
          >
            <LogOut className="w-4 h-4" />
            <span>{pick(lang, 'সাইন আউট', 'Sign Out')}</span>
          </button>
        </div>
      </div>

      {data && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-stone-200">
            <div className="text-xs text-stone-500">{pick(lang, 'মোট তহবিল সংগ্রহ (আয়)', 'Total Collected (Income)')}</div>
            <div className="text-xl font-bold font-mono tabular-nums text-[#14532D] mt-1">
              {formatBDT(data.financial.totalIncome, lang)}
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-stone-200">
            <div className="text-xs text-stone-500">{pick(lang, 'মোট মানবিক খরচ (ব্যয়)', 'Total Spent (Expenses)')}</div>
            <div className="text-xl font-bold font-mono tabular-nums text-[#B45309] mt-1">
              {formatBDT(data.financial.totalExpense, lang)}
            </div>
          </div>
          <div className="bg-[#14532D] text-white p-4 rounded-xl">
            <div className="text-xs text-emerald-100">{pick(lang, 'বর্তমান অবশিষ্ট তহবিল', 'Remaining Balance')}</div>
            <div className="text-xl font-bold font-mono tabular-nums mt-1">
              {formatBDT(data.financial.currentBalance, lang)}
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-stone-200">
            <div className="text-xs text-stone-500">{pick(lang, 'নিবন্ধিত সদস্য', 'Total Members')}</div>
            <div className="text-xl font-bold font-mono tabular-nums text-stone-900 mt-1">
              {formatNum(data.counts.totalMembers, lang)}
            </div>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-stone-200 pb-3">
        <button
          type="button"
          onClick={() => setTab('finance')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
            tab === 'finance' ? 'bg-[#14532D] text-white' : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
          }`}
        >
          <Wallet className="w-4 h-4" />
          <span>{pick(lang, 'আয় ও খরচ (লেনদেন)', 'Income & Expenses')}</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('ledger')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
            tab === 'ledger' ? 'bg-[#14532D] text-white' : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>{pick(lang, 'সদস্য ও সঞ্চয় খাতা', 'Member Savings Ledger')}</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('activities')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
            tab === 'activities' ? 'bg-[#14532D] text-white' : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
          }`}
        >
          <FolderKanban className="w-4 h-4" />
          <span>{pick(lang, 'কার্যক্রম ও স্লাইড', 'Programs & Slides')}</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('donors')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
            tab === 'donors' ? 'bg-[#14532D] text-white' : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
          }`}
        >
          <HeartHandshake className="w-4 h-4" />
          <span>{pick(lang, 'রক্তদাতা', 'Blood Donors')}</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('messages')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
            tab === 'messages' ? 'bg-[#14532D] text-white' : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
          }`}
        >
          <Mail className="w-4 h-4" />
          <span>{pick(lang, 'বার্তাসমূহ', 'Messages')}</span>
        </button>
      </div>

      {loading && !data ? (
        <div className="p-10 text-center text-sm text-stone-500">{pick(lang, 'লোড হচ্ছে...', 'Loading...')}</div>
      ) : tab === 'finance' && data ? (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-white rounded-lg border border-stone-200 self-start">
              {(['all', 'income', 'expense'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setTxFilter(f)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                    txFilter === f ? 'bg-[#14532D] text-white' : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {f === 'all' ? pick(lang, 'সকল', 'All') : f === 'income' ? pick(lang, 'আয় (+)', 'Income (+)') : pick(lang, 'খরচ (−)', 'Expense (−)')}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => openTxModal()}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#14532D] hover:bg-[#0F3F22] text-white text-xs font-semibold rounded-lg self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>{pick(lang, 'নতুন আয় / খরচ যোগ করুন', 'Add Income / Expense')}</span>
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#F9F8F4] border-b border-stone-200 text-xs text-stone-500">
                    <th className="py-3 px-4 font-semibold">{pick(lang, 'তারিখ', 'Date')}</th>
                    <th className="py-3 px-4 font-semibold">{pick(lang, 'ধরন', 'Type')}</th>
                    <th className="py-3 px-4 font-semibold">{pick(lang, 'খাত', 'Category')}</th>
                    <th className="py-3 px-4 font-semibold">{pick(lang, 'বিবরণ', 'Description')}</th>
                    <th className="py-3 px-4 font-semibold text-right">{pick(lang, 'পরিমাণ', 'Amount')}</th>
                    <th className="py-3 px-4 font-semibold text-right">{pick(lang, 'সম্পাদনা / মুছুন', 'Actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filteredTx.length === 0 ? (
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
                          <td className="py-3 px-4 font-mono tabular-nums text-xs text-stone-600 whitespace-nowrap">
                            {lang === 'bn' ? toBnDigits(tx.transactionDate) : tx.transactionDate}
                          </td>
                          <td className="py-3 px-4 text-xs font-semibold whitespace-nowrap">
                            <span className={tx.type === 'income' ? 'text-[#14532D]' : 'text-[#B45309]'}>
                              {tx.type === 'income' ? pick(lang, 'আয় (+)', 'Income (+)') : pick(lang, 'খরচ (−)', 'Expense (−)')}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-xs text-stone-700 whitespace-nowrap">{catLabel}</td>
                          <td className="py-3 px-4 text-stone-800 max-w-md">
                            <div>{pick(lang, tx.descriptionBn, tx.descriptionEn)}</div>
                            {tx.contributorLabel && <div className="text-xs text-stone-500 mt-0.5">{tx.contributorLabel}</div>}
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold whitespace-nowrap">
                            <span className={tx.type === 'income' ? 'text-[#14532D]' : 'text-stone-900'}>
                              {formatBDT(tx.amount, lang)}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openTxModal(tx)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-200 text-xs font-semibold text-[#14532D] hover:bg-stone-50"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>{pick(lang, 'সম্পাদনা', 'Edit')}</span>
                              </button>
                              {confirmDeleteTxId === tx.id ? (
                                <button
                                  type="button"
                                  onClick={() => void deleteTransaction(tx.id)}
                                  className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold"
                                >
                                  {pick(lang, 'নিশ্চিত মুছুন', 'Confirm')}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteTxId(tx.id)}
                                  aria-label={pick(lang, 'মুছুন', 'Delete')}
                                  className="p-1.5 rounded-lg border border-red-200 text-red-700 hover:bg-red-50"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : tab === 'ledger' && data ? (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-stone-200">
            <div>
              <h2 className="text-base font-bold text-[#1C1917]">
                {pick(lang, 'সদস্যদের মাসিক সঞ্চয় ও জমার খাতা', 'Member Monthly Contributions (Jan – Dec)')}
              </h2>
              <p className="text-xs text-stone-500 font-mono tabular-nums mt-0.5">
                {pick(lang, 'মোট সদস্য:', 'Total Members:')} {formatNum(data.memberLedger.length, lang)} ·{' '}
                {pick(lang, 'সদস্য সঞ্চয় মোট:', 'Total Member Savings:')} {formatBDT(totalSavedLedger, lang)}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative w-56">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={ledgerSearch}
                  onChange={(e) => setLedgerSearch(e.target.value)}
                  placeholder={pick(lang, 'সদস্যের নাম খুঁজুন...', 'Search member...')}
                  className="w-full pl-9 pr-3 py-2 border border-stone-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                />
              </div>
              <button
                type="button"
                onClick={() => setShowNewMemberModal(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#14532D] text-white text-xs font-semibold rounded-lg whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>{pick(lang, 'নতুন সদস্য যোগ', 'Add Member')}</span>
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F9F8F4] border-b border-stone-200 text-stone-600">
                    <th className="py-3 px-3 font-semibold sticky left-0 bg-[#F9F8F4] min-w-[170px]">
                      {pick(lang, 'সদস্যের নাম', 'Member Name')}
                    </th>
                    <th className="py-3 px-2 font-semibold text-right whitespace-nowrap">
                      {pick(lang, 'ধার্য', 'Pledge')}
                    </th>
                    {MONTHS_LIST.map((m) => (
                      <th key={m.num} className="py-3 px-2 font-semibold text-right whitespace-nowrap">
                        {pick(lang, m.bn, m.en)}
                      </th>
                    ))}
                    <th className="py-3 px-3 font-semibold text-right bg-[#14532D]/5 text-[#14532D] whitespace-nowrap">
                      {pick(lang, 'সর্বমোট', 'Total')}
                    </th>
                    <th className="py-3 px-3 font-semibold text-right whitespace-nowrap">
                      {pick(lang, 'সম্পাদনা', 'Actions')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filteredLedger.map((row) => (
                    <tr key={row.id} className="hover:bg-stone-50">
                      <td className="py-2.5 px-3 font-medium text-stone-900 sticky left-0 bg-white border-r border-stone-100">
                        {row.name}
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums text-stone-600">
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
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openMemberLedgerModal(row)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-stone-200 text-xs font-semibold text-[#14532D] hover:bg-stone-50"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>{pick(lang, 'হিসাব এডিট', 'Edit')}</span>
                          </button>
                          {confirmDeleteMemberId === row.id ? (
                            <button
                              type="button"
                              onClick={() => void deleteMember(row.id)}
                              className="px-2 py-1 rounded bg-red-600 text-white text-[11px] font-semibold"
                            >
                              {pick(lang, 'নিশ্চিত', 'Confirm')}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteMemberId(row.id)}
                              aria-label={pick(lang, 'মুছুন', 'Delete')}
                              className="p-1 rounded border border-red-200 text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : tab === 'activities' && data ? (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => openEditor()}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#14532D] text-white text-xs font-semibold rounded-lg"
            >
              <Plus className="w-4 h-4" />
              <span>{pick(lang, 'নতুন কার্যক্রম যোগ করুন', 'Add New Program')}</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.activities.map((act) => (
              <div key={act.id} className="bg-white p-5 rounded-xl border border-stone-200 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs text-[#14532D] font-semibold">
                      {ACTIVITY_CATEGORIES[act.category]
                        ? pick(lang, ACTIVITY_CATEGORIES[act.category].bn, ACTIVITY_CATEGORIES[act.category].en)
                        : act.category}
                    </div>
                    <h3 className="font-bold text-stone-900 mt-0.5">{pick(lang, act.titleBn, act.titleEn)}</h3>
                    <div className="text-xs text-stone-500 font-mono mt-1">
                      {lang === 'bn' ? toBnDigits(act.media.length) : act.media.length} {pick(lang, 'টি মিডিয়া স্লাইড', 'media slides')}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openEditor(act)}
                    className="px-3 py-1.5 rounded-lg border border-stone-200 text-xs font-semibold text-[#14532D] hover:bg-stone-50 shrink-0"
                  >
                    {pick(lang, 'স্লাইড সম্পাদনা', 'Edit Slides')}
                  </button>
                </div>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {act.media
                    .filter((m) => m.mediaType === 'image')
                    .map((m, idx) => (
                      <ResilientImage
                        key={m.id ?? idx}
                        src={m.url}
                        alt={m.captionBn || act.titleBn}
                        className="w-16 h-12 rounded object-cover border border-stone-200 shrink-0"
                      />
                    ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : tab === 'donors' && data ? (
        <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F9F8F4] border-b border-stone-200 text-xs text-stone-500">
              <tr>
                <th className="py-3 px-4">{pick(lang, 'নাম', 'Name')}</th>
                <th className="py-3 px-4">{pick(lang, 'গ্রুপ', 'Group')}</th>
                <th className="py-3 px-4">{pick(lang, 'মোবাইল', 'Phone')}</th>
                <th className="py-3 px-4">{pick(lang, 'অবস্থা', 'Status')}</th>
                <th className="py-3 px-4 text-right">{pick(lang, 'কার্যক্রম', 'Action')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {data.donors.map((d) => (
                <tr key={d.id}>
                  <td className="py-3 px-4 font-medium">{d.name}</td>
                  <td className="py-3 px-4 font-mono font-bold text-[#991B1B]">{d.bloodGroup}</td>
                  <td className="py-3 px-4 font-mono">{d.phone}</td>
                  <td className="py-3 px-4 text-xs">
                    {d.status === 'pending' ? (
                      <span className="text-amber-700 font-semibold">{pick(lang, 'অপেক্ষমাণ', 'Pending')}</span>
                    ) : (
                      <span className="text-[#14532D] font-semibold">{pick(lang, 'অনুমোদিত', 'Approved')}</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    {d.status === 'pending' && (
                      <button
                        type="button"
                        onClick={() => void approveDonor(d.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#14532D] text-white text-xs rounded"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{pick(lang, 'অনুমোদন', 'Approve')}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void deleteDonor(d.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 border border-red-200 text-red-700 text-xs rounded hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : data ? (
        <div className="space-y-3">
          {data.messages.length === 0 ? (
            <div className="bg-white p-8 rounded-xl border border-stone-200 text-center text-sm text-stone-500">
              {pick(lang, 'কোনো যোগাযোগ বার্তা নেই।', 'No messages yet.')}
            </div>
          ) : (
            data.messages.map((m) => (
              <div key={m.id} className="bg-white p-5 rounded-xl border border-stone-200 space-y-2">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span className="font-bold text-stone-900 text-sm">{m.subject}</span>
                  <span className="font-mono">{m.createdAt.slice(0, 10)}</span>
                </div>
                <p className="text-sm text-stone-700">{m.message}</p>
                <div className="text-xs text-stone-500 font-mono">
                  {m.name} · {m.phone || m.email}
                </div>
              </div>
            ))
          )}
        </div>
      ) : null}

      {/* Add/Edit Transaction Modal */}
      {showTxModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setShowTxModal(false)}>
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h2 className="text-lg font-bold text-[#1C1917]">
                {editingTx ? pick(lang, 'আয়/খরচ সম্পাদনা', 'Edit Transaction') : pick(lang, 'নতুন আয় বা খরচ যোগ করুন', 'Add Income or Expense')}
              </h2>
              <button type="button" onClick={() => setShowTxModal(false)} className="p-1.5 rounded-lg hover:bg-stone-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={(e) => void saveTransaction(e)} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">{pick(lang, 'ধরন *', 'Type *')}</label>
                  <select
                    value={txType}
                    onChange={(e) => {
                      const nextType = e.target.value === 'income' ? 'income' : 'expense';
                      setTxType(nextType);
                      if (!editingTx) {
                        setTxCategory(nextType === 'income' ? 'General Donation' : 'Food Assistance');
                      }
                    }}
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm"
                  >
                    <option value="income">{pick(lang, 'আয় / অনুদান (+)', 'Income / Collection (+)')}</option>
                    <option value="expense">{pick(lang, 'খরচ / মানবিক ব্যয় (−)', 'Expense / Spend (−)')}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">{pick(lang, 'পরিমাণ (৳) *', 'Amount (BDT) *')}</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={txAmount}
                    onChange={(e) => setTxAmount(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">{pick(lang, 'খাত *', 'Category *')}</label>
                  <select
                    value={txCategory}
                    onChange={(e) => setTxCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm"
                  >
                    {Object.entries(EXPENSE_CATEGORIES).map(([k, v]) => (
                      <option key={k} value={k}>
                        {pick(lang, v.bn, v.en)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">{pick(lang, 'তারিখ *', 'Date *')}</label>
                  <input
                    type="date"
                    required
                    value={txDate}
                    onChange={(e) => setTxDate(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  {pick(lang, 'বিবরণ (বাংলা) *', 'Description (Bengali) *')}
                </label>
                <input
                  type="text"
                  required
                  value={txDescBn}
                  onChange={(e) => setTxDescBn(e.target.value)}
                  placeholder={pick(lang, 'যেমন: অসহায় পরিবারকে খাদ্য সহায়তা', 'e.g., Food relief distribution')}
                  className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    {pick(lang, 'দাতা / উৎস (ঐচ্ছিক)', 'Contributor / Source (Optional)')}
                  </label>
                  <input
                    type="text"
                    value={txContributor}
                    onChange={(e) => setTxContributor(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    {pick(lang, 'ভাউচার ছবির লিংক (ঐচ্ছিক)', 'Receipt Image URL (Optional)')}
                  </label>
                  <input
                    type="text"
                    value={txReceiptUrl}
                    onChange={(e) => setTxReceiptUrl(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowTxModal(false)}
                  className="px-4 py-2 border border-stone-200 rounded-lg text-xs font-semibold"
                >
                  {pick(lang, 'বাতিল', 'Cancel')}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-[#14532D] text-white rounded-lg text-xs font-semibold"
                >
                  {saving ? pick(lang, 'সংরক্ষণ হচ্ছে...', 'Saving...') : pick(lang, 'সংরক্ষণ করুন', 'Save Transaction')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Member Monthly Contributions Modal */}
      {editingMemberRow && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setEditingMemberRow(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div>
                <h2 className="text-lg font-bold text-[#1C1917]">
                  {pick(lang, 'সদস্যের মাসিক জমার হিসাব সম্পাদনা', 'Edit Member Monthly Savings')}
                </h2>
                <p className="text-xs text-stone-500">
                  {pick(lang, 'প্রতিটি মাসে কত টাকা দিয়েছেন তা লিখুন (০ দিলে ওই মাসের জমা মুছে যাবে)', 'Enter monthly amounts (set 0 to clear a month)')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingMemberRow(null)}
                className="p-1.5 rounded-lg hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={(e) => void saveMemberLedger(e)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    {pick(lang, 'সদস্যের নাম *', 'Member Name *')}
                  </label>
                  <input
                    type="text"
                    required
                    value={memberNameInput}
                    onChange={(e) => setMemberNameInput(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    {pick(lang, 'মাসিক ধার্য (৳)', 'Monthly Pledge (BDT)')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={memberPledgeInput}
                    onChange={(e) => setMemberPledgeInput(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {MONTHS_LIST.map((m) => (
                  <div key={m.num} className="bg-[#F9F8F4] p-2.5 rounded-lg border border-stone-200">
                    <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                      {pick(lang, m.bn, m.en)}
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={memberMonthsInput[String(m.num)] ?? '0'}
                      onChange={(e) =>
                        setMemberMonthsInput((prev) => ({ ...prev, [String(m.num)]: e.target.value }))
                      }
                      className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded text-sm font-mono tabular-nums"
                    />
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-stone-100">
                <div className="text-sm font-bold text-[#14532D] font-mono tabular-nums">
                  {pick(lang, 'নতুন সর্বমোট:', 'New Total:')} {formatBDT(editingMemberPreviewTotal, lang)}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingMemberRow(null)}
                    className="px-4 py-2 border border-stone-200 rounded-lg text-xs font-semibold"
                  >
                    {pick(lang, 'বাতিল', 'Cancel')}
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2 bg-[#14532D] text-white rounded-lg text-xs font-semibold"
                  >
                    {saving ? pick(lang, 'সংরক্ষণ হচ্ছে...', 'Saving...') : pick(lang, 'আপডেট সংরক্ষণ করুন', 'Save Contributions')}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Member Modal */}
      {showNewMemberModal && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setShowNewMemberModal(false)}
        >
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h2 className="text-lg font-bold text-[#1C1917]">{pick(lang, 'নতুন সদস্য যোগ করুন', 'Add New Member')}</h2>
              <button
                type="button"
                onClick={() => setShowNewMemberModal(false)}
                className="p-1.5 rounded-lg hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={(e) => void createMember(e)} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  {pick(lang, 'সদস্যের নাম *', 'Member Name *')}
                </label>
                <input
                  type="text"
                  required
                  value={newMemberName}
                  onChange={(e) => setNewMemberName(e.target.value)}
                  className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    {pick(lang, 'পদবি / ভূমিকা', 'Designation')}
                  </label>
                  <input
                    type="text"
                    value={newMemberDesignation}
                    onChange={(e) => setNewMemberDesignation(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    {pick(lang, 'মাসিক ধার্য (৳)', 'Monthly Pledge')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={newMemberPledge}
                    onChange={(e) => setNewMemberPledge(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm font-mono"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewMemberModal(false)}
                  className="px-4 py-2 border border-stone-200 rounded-lg text-xs font-semibold"
                >
                  {pick(lang, 'বাতিল', 'Cancel')}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-[#14532D] text-white rounded-lg text-xs font-semibold"
                >
                  {pick(lang, 'যোগ করুন', 'Add Member')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Program Slide Editor Modal */}
      {showEditor && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setShowEditor(false)}>
          <div
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h2 className="text-lg font-bold text-[#1C1917]">
                {editingActivity ? pick(lang, 'কার্যক্রম ও স্লাইড সম্পাদনা', 'Edit Program & Slides') : pick(lang, 'নতুন কার্যক্রম', 'New Program')}
              </h2>
              <button type="button" onClick={() => setShowEditor(false)} className="p-1.5 rounded-lg hover:bg-stone-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={(e) => void saveActivity(e)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    {pick(lang, 'শিরোনাম (বাংলা) *', 'Title (Bengali) *')}
                  </label>
                  <input
                    type="text"
                    required
                    value={titleBn}
                    onChange={(e) => setTitleBn(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    {pick(lang, 'শিরোনাম (ইংরেজি)', 'Title (English)')}
                  </label>
                  <input
                    type="text"
                    value={titleEn}
                    onChange={(e) => setTitleEn(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">{pick(lang, 'বিভাগ', 'Category')}</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm"
                  >
                    {Object.entries(ACTIVITY_CATEGORIES).map(([k, v]) => (
                      <option key={k} value={k}>
                        {pick(lang, v.bn, v.en)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">{pick(lang, 'তারিখ', 'Date')}</label>
                  <input
                    type="date"
                    value={activityDate}
                    onChange={(e) => setActivityDate(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">{pick(lang, 'স্থান', 'Location')}</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  {pick(lang, 'সংক্ষিপ্ত বিবরণ *', 'Summary *')}
                </label>
                <textarea
                  rows={2}
                  required
                  value={summaryBn}
                  onChange={(e) => setSummaryBn(e.target.value)}
                  className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm"
                />
              </div>

              <div className="border-t border-stone-200 pt-4 space-y-3">
                <div className="text-xs font-bold text-[#14532D]">
                  {pick(lang, 'স্লাইডারের ছবি সমূহ', 'Program Photo Slides')} ({mediaList.length})
                </div>

                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {mediaList.map((m, idx) => (
                    <div key={m.id ?? idx} className="flex items-center justify-between gap-3 p-2 bg-[#F9F8F4] rounded-lg border border-stone-200">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <ResilientImage src={m.url} alt="" className="w-12 h-9 rounded object-cover shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-medium truncate">{m.captionBn || m.url}</div>
                          <div className="text-[11px] font-mono text-stone-400 truncate">{m.url}</div>
                        </div>
                      </div>
                      <button type="button" onClick={() => removeSlide(idx)} className="p-1 text-red-600 hover:bg-red-50 rounded">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <input
                    type="text"
                    value={newSlideUrl}
                    onChange={(e) => setNewSlideUrl(e.target.value)}
                    placeholder={pick(lang, 'ছবির URL (/assets/... বা https://...)', 'Image URL')}
                    className="sm:col-span-5 px-3 py-2 border border-stone-200 rounded-lg text-xs"
                  />
                  <input
                    type="text"
                    value={newSlideCaption}
                    onChange={(e) => setNewSlideCaption(e.target.value)}
                    placeholder={pick(lang, 'ছবির ক্যাপশন (ঐচ্ছিক)', 'Slide caption (optional)')}
                    className="sm:col-span-5 px-3 py-2 border border-stone-200 rounded-lg text-xs"
                  />
                  <button
                    type="button"
                    onClick={addSlide}
                    className="sm:col-span-2 px-3 py-2 bg-stone-800 text-white text-xs font-semibold rounded-lg"
                  >
                    {pick(lang, 'যোগ', 'Add')}
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEditor(false)}
                  className="px-4 py-2 border border-stone-200 rounded-lg text-xs font-semibold"
                >
                  {pick(lang, 'বাতিল', 'Cancel')}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-[#14532D] text-white rounded-lg text-xs font-semibold"
                >
                  {saving ? pick(lang, 'সংরক্ষণ হচ্ছে...', 'Saving...') : pick(lang, 'সংরক্ষণ করুন', 'Save Program')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
