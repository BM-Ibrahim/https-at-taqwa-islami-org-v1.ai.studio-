import { ArrowRight, Bell, Droplets } from 'lucide-react';
import { ActivityCard } from '../components/ActivityCard';
import { ResilientImage } from '../components/ResilientImage';
import { useAppContext } from '../context/AppContext';
import { CORE_OBJECTIVES, EXPENSE_CATEGORIES, formatBDT, formatNum, pick, toBnDigits } from '../utils/format';

const BLOOD_GROUPS = ['O+', 'A+', 'B+', 'AB+', 'O-', 'A-', 'B-', 'AB-'];

export function HomePage() {
  const { lang, navigate, overview, loadingOverview, overviewError, refreshOverview } = useAppContext();

  const homepage = overview?.settings?.homepage_config;
  const orgInfo = overview?.settings?.org_info;
  const stats = overview?.stats || {
    totalMembers: 47,
    totalBloodDonors: 15,
    totalProjectsCompleted: 4,
    totalCollected: 41800,
    totalSpent: 20000,
    remainingFund: 21800,
  };

  const featuredActivities = overview?.featuredActivities?.length
    ? overview.featuredActivities
    : overview?.recentActivities || [];
  const announcements = overview?.announcements || [];
  const bloodCounts = overview?.bloodGroupCounts || {};
  const expenseByCategory = overview?.expenseByCategory || {};

  if (loadingOverview && !overview) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10 animate-pulse">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 h-80 bg-stone-200 rounded-xl" />
          <div className="lg:col-span-6 h-80 bg-stone-200 rounded-xl" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="h-24 bg-stone-200 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (overviewError && !overview) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-stone-900">
          {pick(lang, 'তথ্য লোড করা যায়নি', 'Unable to load organization data')}
        </h2>
        <p className="text-sm text-stone-600">{overviewError}</p>
        <button
          type="button"
          onClick={() => void refreshOverview()}
          className="px-5 py-2.5 bg-[#14532D] text-white text-sm font-semibold rounded-lg"
        >
          {pick(lang, 'আবার চেষ্টা করুন', 'Try Again')}
        </button>
      </div>
    );
  }

  const kpis = [
    {
      labelBn: 'নিবন্ধিত সদস্য',
      labelEn: 'Registered Members',
      value: `${formatNum(stats.totalMembers, lang)}+`,
      onClick: () => navigate('/members'),
    },
    {
      labelBn: 'রক্তদাতা',
      labelEn: 'Blood Donors',
      value: formatNum(stats.totalBloodDonors, lang),
      onClick: () => navigate('/blood-donors'),
    },
    {
      labelBn: 'মানবিক কার্যক্রম',
      labelEn: 'Projects Completed',
      value: formatNum(stats.totalProjectsCompleted, lang),
      onClick: () => navigate('/activities'),
    },
    {
      labelBn: 'মোট তহবিল সংগ্রহ',
      labelEn: 'Total Collected',
      value: formatBDT(stats.totalCollected, lang),
      onClick: () => navigate('/transparency'),
    },
    {
      labelBn: 'মোট মানবিক ব্যয়',
      labelEn: 'Total Distributed',
      value: formatBDT(stats.totalSpent, lang),
      onClick: () => navigate('/transparency'),
    },
    {
      labelBn: 'বর্তমান অবশিষ্ট তহবিল',
      labelEn: 'Remaining Fund',
      value: formatBDT(stats.remainingFund, lang),
      highlight: true,
      onClick: () => navigate('/transparency'),
    },
  ];

  const totalSpent = stats.totalSpent > 0 ? stats.totalSpent : 20000;

  return (
    <div>
      {/* Cover Banner */}
      <section className="bg-[#0B202B] border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="rounded-xl overflow-hidden border border-white/10">
            <ResilientImage
              src={homepage?.coverBannerUrl || '/assets/aistudio/at_takway_islami_songothon_e417c312.jpg'}
              alt={pick(
                lang,
                'আত-তাকওয়া ইসলামী সংগঠন অফিশিয়াল ব্যানার',
                'At-Taqwa Islami Organization Official Cover Banner'
              )}
              className="w-full h-auto max-h-64 object-contain mx-auto"
            />
          </div>
        </div>
      </section>

      {/* Hero Split with Interactive Multi-Program Image Slider */}
      <section className="relative overflow-hidden bg-white border-b border-stone-200">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs sm:text-sm font-medium text-[#14532D] tracking-wide">
                {pick(
                  lang,
                  homepage?.heroBadgeBn || 'বিসমিল্লাহির রাহমানির রাহিম · উত্তর কুলকুড়ি, ডামুড্যা, শরীয়তপুর',
                  homepage?.heroBadgeEn || 'Bismillahir Rahmanir Rahim · Uttar Kulkuri, Damudya, Shariatpur'
                )}
              </p>
              <h1
                className="font-bold text-[#1C1917] leading-[1.2] tracking-tight"
                style={{ fontSize: 'clamp(2rem, 3.6vw, 3.25rem)', textWrap: 'balance' }}
              >
                {pick(
                  lang,
                  homepage?.heroTitleBn || 'মানুষের কল্যাণে নিবেদিত, আল্লাহর সন্তুষ্টি অর্জনে প্রতিশ্রুতিবদ্ধ।',
                  homepage?.heroTitleEn || 'In Service of Humanity, Seeking the Pleasure of Allah'
                )}
              </h1>
              <p className="text-base sm:text-lg text-stone-600 leading-relaxed max-w-xl">
                {pick(
                  lang,
                  homepage?.heroSubtitleBn ||
                    'আত-তাকওয়া ইসলামী সংগঠন একটি অরাজনৈতিক, অর্থনৈতিক ও সামাজিক কল্যাণমূলক সংগঠন।',
                  homepage?.heroSubtitleEn ||
                    'At-Taqwa Islami Organization is a community-based, non-profit Islamic social welfare initiative.'
                )}
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={() => navigate('/activities')}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#14532D] hover:bg-[#0F3F22] text-white text-sm font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap"
                >
                  <span>{pick(lang, 'মানবিক কার্যক্রম দেখুন', 'Explore Activities')}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/transparency')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14532D] hover:underline underline-offset-4 whitespace-nowrap"
                >
                  {pick(lang, 'আর্থিক স্বচ্ছতা ও হিসাব দেখুন', 'View Financial Transparency')}
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-72 sm:h-96 lg:h-full min-h-[340px] rounded-xl overflow-hidden border border-stone-200 bg-stone-100">
                <ResilientImage
                  src={homepage?.heroImageUrl || '/assets/aistudio/tran_b69564ee.jpg'}
                  alt={pick(
                    lang,
                    'আত-তাকওয়া ইসলামী সংগঠনের স্বেচ্ছাসেবকদের খাদ্য ও ত্রাণ বিতরণ',
                    'At-Taqwa Islami Organization volunteers with relief packages'
                  )}
                  fallbackTitle={pick(lang, 'আত-তাকওয়া ইসলামী সংগঠন', 'At-Taqwa Islami Organization')}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* KPI Strip */}
      <section className="bg-[#F9F8F4] border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {kpis.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={item.onClick}
                className={`text-left p-4 rounded-xl border transition-colors duration-150 ${
                  item.highlight
                    ? 'bg-[#14532D] text-white border-[#14532D] hover:bg-[#0F3F22]'
                    : 'bg-white text-[#1C1917] border-stone-200 hover:border-[#14532D]/40'
                }`}
              >
                <div className={`text-xs font-medium mb-1.5 ${item.highlight ? 'text-emerald-100' : 'text-stone-500'}`}>
                  {pick(lang, item.labelBn, item.labelEn)}
                </div>
                <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums">{item.value}</div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Core Objectives */}
      <section className="py-16 bg-[#F9F8F4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-semibold tracking-wider text-[#B45309]">
                {pick(lang, 'আমাদের লক্ষ্য ও উদ্দেশ্য', 'OUR MISSION & OBJECTIVES')}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1C1917] leading-snug">
                {pick(lang, 'মানবতার কল্যাণে এবং নৈতিক সমাজ গঠনে নিবেদিত উদ্যোগ', 'Dedicated to Humanity and Building a Moral Society')}
              </h2>
              <p className="text-base text-stone-700 leading-relaxed bg-white p-6 rounded-xl border border-stone-200">
                “
                {pick(
                  lang,
                  orgInfo?.primaryObjectiveBn ||
                    'আল্লাহর সন্তুষ্টি অর্জনের লক্ষ্যে মানবসেবা করা এবং একটি সুন্দর, মানবিক, নৈতিক ও মাদকমুক্ত সমাজ গঠনে ভূমিকা রাখা।',
                  orgInfo?.primaryObjectiveEn ||
                    'Serving humanity for the sake of Allah (SWT) and contributing to an ethical, compassionate, and drug-free society.'
                )}
                ”
              </p>
              <button
                type="button"
                onClick={() => navigate('/about')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14532D] hover:underline underline-offset-4"
              >
                <span>{pick(lang, 'সংগঠনের বিস্তারিত পরিচিতি পড়ুন', 'Read Full Organization Story')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {CORE_OBJECTIVES.map((obj, idx) => (
                <div key={idx} className="bg-white p-5 rounded-xl border border-stone-200 flex items-start gap-3.5">
                  <span className="font-mono tabular-nums text-xs font-semibold text-[#14532D] pt-0.5 shrink-0">
                    {lang === 'bn' ? toBnDigits(String(idx + 1).padStart(2, '0')) : String(idx + 1).padStart(2, '0')}.
                  </span>
                  <p className="text-sm text-stone-700 leading-relaxed">{pick(lang, obj.bn, obj.en)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured & All Programs with Multi-Image Sliders */}
      <section className="py-16 bg-white border-y border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#B45309] mb-2">
                {pick(lang, 'সাম্প্রতিক ও বিশেষ কার্যক্রম', 'FEATURED & RECENT ACTIVITIES')}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1C1917]">
                {pick(lang, 'মাঠপর্যায়ের মানবিক উদ্যোগসমূহ', 'Humanitarian Initiatives on the Ground')}
              </h2>
              <p className="text-sm text-stone-600 mt-1">
                {pick(
                  lang,
                  'প্রতিটি কর্মসূচির একাধিক ছবি স্লাইড আকারে দেখুন অথবা বিস্তারিত জানতে ক্লিক করুন।',
                  'Browse every program’s photo gallery directly in the card slider or click for full details.'
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/activities')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14532D] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              <span>{pick(lang, 'সকল কার্যক্রম দেখুন', 'View All Activities')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {featuredActivities.length === 0 ? (
            <div className="p-10 text-center bg-[#F9F8F4] rounded-xl border border-stone-200 text-stone-600 text-sm">
              {pick(lang, 'এখনো কোনো কার্যক্রম যুক্ত করা হয়নি।', 'No activities published yet.')}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {featuredActivities.map((activity) => (
                <ActivityCard
                  key={activity.id}
                  activity={activity}
                  lang={lang}
                  onOpen={(slug) => navigate(`/activities/${slug}`)}
                  variant="warm"
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Emergency Blood Donation Network Banner */}
      {homepage?.showBloodBanner !== false && (
        <section className="py-14 bg-[#14532D] text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-300">
                  <Droplets className="w-4 h-4" />
                  <span>{pick(lang, 'জরুরি রক্তদান নেটওয়ার্ক', 'EMERGENCY BLOOD DONATION NETWORK')}</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold leading-snug">
                  {pick(lang, 'এক ব্যাগ রক্ত বাঁচাতে পারে একটি অমূল্য প্রাণ', 'One Bag of Blood Can Save a Precious Life')}
                </h2>
                <p className="text-sm sm:text-base text-emerald-100/90 leading-relaxed max-w-2xl">
                  {pick(
                    lang,
                    'আমাদের নিবন্ধিত রক্তদাতা ডিরেক্টরি থেকে রক্তের গ্রুপ ও এলাকা অনুযায়ী দ্রুত রক্তদাতা খুঁজুন অথবা স্বেচ্ছায় রক্তদাতা হিসেবে নিবন্ধন করুন।',
                    'Search our verified donor directory by blood group and location, or register as a voluntary blood donor.'
                  )}
                </p>
                <div className="pt-1 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('/blood-donors')}
                    className="px-5 py-2.5 bg-white text-[#14532D] font-semibold text-sm rounded-lg hover:bg-stone-100 transition-colors whitespace-nowrap"
                  >
                    {pick(lang, 'রক্তদাতা ডিরেক্টরি দেখুন', 'Open Donor Directory')}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/blood-donors#register')}
                    className="px-5 py-2.5 border border-emerald-300/60 text-white font-semibold text-sm rounded-lg hover:bg-white/10 transition-colors whitespace-nowrap"
                  >
                    {pick(lang, 'রক্তদাতা হিসেবে নিবন্ধন করুন', 'Register as Blood Donor')}
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 grid grid-cols-4 gap-2.5">
                {BLOOD_GROUPS.map((group) => (
                  <button
                    key={group}
                    type="button"
                    onClick={() => navigate(`/blood-donors?group=${encodeURIComponent(group)}`)}
                    className="p-3 rounded-xl bg-[#0F3F22] hover:bg-[#1B5E34] border border-emerald-700/60 text-center transition-colors"
                  >
                    <div className="font-mono font-bold text-lg text-white">{group}</div>
                    <div className="text-[11px] text-emerald-200 font-mono tabular-nums mt-0.5">
                      {formatNum(bloodCounts[group] || 0, lang)} {pick(lang, 'জন', 'donors')}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Financial Transparency Preview */}
      {homepage?.showTransparencyPreview !== false && (
        <section className="py-16 bg-[#F9F8F4]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-semibold tracking-wider text-[#B45309]">
                {pick(lang, 'আর্থিক স্বচ্ছতা ও জবাবদিহিতা', 'FINANCIAL TRANSPARENCY')}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1C1917]">
                {pick(lang, 'প্রতিটি টাকার উন্মুক্ত হিসাব', 'Open Ledger for Every Taka')}
              </h2>
              <p className="text-sm text-stone-600 leading-relaxed">
                {pick(
                  lang,
                  'সংগঠনের সদস্যদের মাসিক সঞ্চয়, সাধারণ অনুদান এবং প্রতিটি মানবিক ব্যয়ের খাতভিত্তিক হিসাব সর্বসাধারণের জন্য উন্মুক্ত।',
                  'Every member savings contribution, donation, and humanitarian disbursement is publicly audited and documented.'
                )}
              </p>
              <button
                type="button"
                onClick={() => navigate('/transparency')}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#14532D] hover:bg-[#0F3F22] text-white text-sm font-semibold rounded-lg transition-colors"
              >
                <span>{pick(lang, 'সম্পূর্ণ আর্থিক হিসাব দেখুন', 'View Full Financial Report')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-stone-200 space-y-4">
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <h3 className="text-base font-bold text-[#1C1917]">
                  {pick(lang, 'খাতভিত্তিক ব্যয় সারসংক্ষেপ', 'Humanitarian Expenditure Breakdown')}
                </h3>
                <span className="font-mono tabular-nums text-sm font-bold text-[#14532D]">
                  {formatBDT(stats.totalSpent, lang)}
                </span>
              </div>
              {Object.entries(expenseByCategory).length === 0 ? (
                <p className="text-sm text-stone-500">{pick(lang, 'কোনো ব্যয়ের তথ্য এখনো নথিভুক্ত হয়নি।', 'No expenses recorded yet.')}</p>
              ) : (
                <div className="space-y-3">
                  {Object.entries(expenseByCategory).map(([cat, amount]) => {
                    const pct = Math.round((amount / totalSpent) * 100);
                    const catLabel = EXPENSE_CATEGORIES[cat]
                      ? pick(lang, EXPENSE_CATEGORIES[cat].bn, EXPENSE_CATEGORIES[cat].en)
                      : cat;
                    return (
                      <div key={cat} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs sm:text-sm">
                          <span className="font-medium text-stone-800">{catLabel}</span>
                          <span className="font-mono tabular-nums text-stone-700">
                            {formatBDT(amount, lang)} ({formatNum(pct, lang)}%)
                          </span>
                        </div>
                        <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
                          <div className="h-full bg-[#14532D] rounded-full" style={{ width: `${Math.min(100, pct)}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Announcements */}
      {homepage?.showAnnouncements !== false && announcements.length > 0 && (
        <section className="py-14 bg-white border-t border-stone-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="flex items-center gap-2 text-[#B45309] text-xs font-semibold tracking-wider">
              <Bell className="w-4 h-4" />
              <span>{pick(lang, 'জরুরি বিজ্ঞপ্তি ও ঘোষণা', 'RECENT ANNOUNCEMENTS')}</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {announcements.map((item) => (
                <div key={item.id} className="bg-[#F9F8F4] p-5 rounded-xl border border-stone-200 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span
                      className={`font-semibold ${
                        item.priority === 'urgent' ? 'text-[#991B1B]' : 'text-[#14532D]'
                      }`}
                    >
                      {item.priority === 'urgent'
                        ? pick(lang, 'জরুরি নোটিশ', 'Urgent Notice')
                        : pick(lang, 'সাধারণ বিজ্ঞপ্তি', 'Notice')}
                    </span>
                    <span className="font-mono tabular-nums text-stone-500">
                      {lang === 'bn' ? toBnDigits(item.publishedAt) : item.publishedAt}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#1C1917] leading-snug">
                    {pick(lang, item.titleBn, item.titleEn)}
                  </h3>
                  <p className="text-sm text-stone-600 leading-relaxed">{pick(lang, item.bodyBn, item.bodyEn)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
