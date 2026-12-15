import { AlertCircle, CheckCircle2, Droplets, MapPin, Phone, Search } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { useAppContext } from '../context/AppContext';
import type { BloodDonor } from '../types';
import { formatNum, pick, toBnDigits } from '../utils/format';

const GROUP_FILTERS = ['ALL', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

function getEligibility(lastDonationDate: string | null) {
  if (!lastDonationDate) {
    return {
      eligible: true,
      labelBn: 'সম্ভাব্য উপযুক্ত (চিকিৎসকের যাচাই সাপেক্ষে)',
      labelEn: 'Likely Eligible (Medical check required)',
    };
  }
  const parsed = new Date(lastDonationDate);
  if (Number.isNaN(parsed.getTime())) {
    return {
      eligible: true,
      labelBn: 'চিকিৎসকের যাচাই সাপেক্ষে',
      labelEn: 'Requires medical verification',
    };
  }
  const days = Math.floor((Date.now() - parsed.getTime()) / 86400000);
  if (days >= 90) {
    return {
      eligible: true,
      labelBn: '৯০+ দিন পূর্ণ (চিকিৎসকের যাচাই সাপেক্ষে)',
      labelEn: '90+ days elapsed (Verify medically)',
    };
  }
  return {
    eligible: false,
    labelBn: 'সাম্প্রতিক রক্তদান (বিরতি প্রয়োজন)',
    labelEn: 'Recent donation (Rest period)',
  };
}

export function BloodDonorsPage() {
  const { lang, overview, refreshOverview } = useAppContext();
  const [donors, setDonors] = useState<BloodDonor[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedGroup, setSelectedGroup] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('group') || 'ALL';
  });
  const [locationQuery, setLocationQuery] = useState('');

  // Registration form
  const [regName, setRegName] = useState('');
  const [regGroup, setRegGroup] = useState('O+');
  const [regPhone, setRegPhone] = useState('');
  const [regLocation, setRegLocation] = useState('');
  const [regLastDate, setRegLastDate] = useState('');
  const [regConsent, setRegConsent] = useState(false);
  const [regSubmitting, setRegSubmitting] = useState(false);
  const [regNotice, setRegNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Removal/update request form
  const [reqName, setReqName] = useState('');
  const [reqPhone, setReqPhone] = useState('');
  const [reqType, setReqType] = useState<'remove' | 'update'>('remove');
  const [reqDetails, setReqDetails] = useState('');
  const [reqSubmitting, setReqSubmitting] = useState(false);
  const [reqNotice, setReqNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        setLoading(true);
        const res = await fetch('/api/public/blood-donors');
        if (res.ok) {
          const data = await res.json();
          if (active) setDonors(data.donors || []);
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

  const filtered = donors.filter((d) => {
    if (selectedGroup !== 'ALL' && d.bloodGroup !== selectedGroup) return false;
    if (locationQuery.trim()) {
      const q = locationQuery.trim().toLowerCase();
      if (!d.location.toLowerCase().includes(q) && !d.name.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const contactPhones = overview?.settings?.contact_info?.contactPhones?.length
    ? overview.settings.contact_info.contactPhones
    : ['01516500274', '01881266498', '01873942012', '01681789311'];

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegNotice(null);
    if (!regConsent) {
      setRegNotice({
        type: 'error',
        text: pick(lang, 'তালিকায় নাম প্রকাশের জন্য সম্মতি চেকবক্স নির্বাচন করুন।', 'Please check the consent box to proceed.'),
      });
      return;
    }
    try {
      setRegSubmitting(true);
      const res = await fetch('/api/public/blood-donors/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regName,
          bloodGroup: regGroup,
          phone: regPhone,
          location: regLocation,
          lastDonationDate: regLastDate || null,
          consentToPublish: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');
      setRegNotice({
        type: 'success',
        text: pick(
          lang,
          'আপনার নিবন্ধন আবেদনটি জমা হয়েছে। অ্যাডমিন যাচাইয়ের পর ডিরেক্টরিতে যুক্ত করা হবে, ইনশাআল্লাহ।',
          'Your registration has been submitted for admin verification.'
        ),
      });
      setRegName('');
      setRegPhone('');
      setRegLocation('');
      setRegLastDate('');
      setRegConsent(false);
      void refreshOverview();
    } catch (err) {
      setRegNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to register',
      });
    } finally {
      setRegSubmitting(false);
    }
  };

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setReqNotice(null);
    try {
      setReqSubmitting(true);
      const res = await fetch('/api/public/blood-donors/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          donorName: reqName,
          phone: reqPhone,
          requestType: reqType,
          details: reqDetails,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Request failed');
      setReqNotice({
        type: 'success',
        text: pick(
          lang,
          'আপনার অনুরোধটি গৃহীত হয়েছে। শীঘ্রই অ্যাডমিন টিম ব্যবস্থা নেবেন।',
          'Your request has been received. Our admin team will update it shortly.'
        ),
      });
      setReqName('');
      setReqPhone('');
      setReqDetails('');
    } catch (err) {
      setReqNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to submit request',
      });
    } finally {
      setReqSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-wider text-[#B45309]">
            {pick(lang, 'জরুরি রক্তদান সেবা', 'EMERGENCY BLOOD DONOR DIRECTORY')}
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#1C1917]">
            {pick(lang, 'স্বেচ্ছায় রক্তদাতা ডিরেক্টরি', 'Voluntary Blood Donor Directory')}
          </h1>
          <p className="text-sm text-stone-600">
            {pick(
              lang,
              `${formatNum(donors.length, lang)} জন যাচাইকৃত স্বেচ্ছায় রক্তদাতা নিবন্ধিত আছেন। রক্তের গ্রুপ ও এলাকা অনুযায়ী খুঁজুন।`,
              `${donors.length} verified and consented blood donors are registered. Search by blood group and location.`
            )}
          </p>
        </div>
        <a
          href="#register"
          className="inline-flex items-center justify-center px-4 py-2.5 bg-[#14532D] hover:bg-[#0F3F22] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          {pick(lang, 'রক্তদাতা হিসেবে নিবন্ধন করুন', 'Become a Blood Donor')}
        </a>
      </div>

      {/* Emergency Call Box */}
      <div className="bg-[#14532D] text-white rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-300">
            <Droplets className="w-4 h-4" />
            <span>{pick(lang, 'জরুরি রক্তের প্রয়োজন?', 'NEED BLOOD URGENTLY?')}</span>
          </div>
          <h2 className="text-xl font-bold">{pick(lang, 'সরাসরি সংগঠনের রক্তদান সেলে কল করুন', 'Call Our Emergency Blood Desk')}</h2>
          <p className="text-xs text-emerald-100/90">
            {pick(
              lang,
              'জরুরি প্রয়োজনে নিচের সংগঠনের যোগাযোগ নম্বরগুলোতে কল করুন।',
              'Call any of the official organization contact numbers below for urgent blood support.'
            )}
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
          {contactPhones.map((phone) => (
            <a
              key={phone}
              href={`tel:${phone}`}
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg bg-[#0F3F22] hover:bg-[#1B5E34] border border-emerald-700/60 font-mono text-xs sm:text-sm font-semibold tabular-nums whitespace-nowrap"
            >
              <Phone className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>{lang === 'bn' ? toBnDigits(phone) : phone}</span>
            </a>
          ))}
        </div>
      </div>

      {/* Medical Safety Notice */}
      <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-950">
        <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          {pick(
            lang,
            'রক্তদানের শারীরিক উপযুক্ততা অবশ্যই অনুমোদিত চিকিৎসক বা ব্লাড ব্যাংকের মাধ্যমে নিশ্চিত করতে হবে। তালিকায় থাকা কোনো রক্তদাতার তাৎক্ষণিক প্রাপ্যতা স্বয়ংক্রিয়ভাবে নিশ্চিত নয়। শুধুমাত্র সম্মতিপ্রাপ্ত ও অ্যাডমিন যাচাইকৃত রক্তদাতাদের তথ্যই এখানে প্রদর্শিত হয়।',
            'Medical eligibility must always be verified by an authorized physician or blood bank prior to donation. Availability of listed donors is subject to direct confirmation.'
          )}
        </p>
      </div>

      {/* Filter & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {GROUP_FILTERS.map((grp) => (
            <button
              key={grp}
              type="button"
              onClick={() => setSelectedGroup(grp)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-colors ${
                selectedGroup === grp
                  ? 'bg-[#991B1B] text-white'
                  : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
              }`}
            >
              {grp === 'ALL' ? pick(lang, 'সকল গ্রুপ', 'ALL') : grp}
            </button>
          ))}
        </div>
        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={locationQuery}
            onChange={(e) => setLocationQuery(e.target.value)}
            placeholder={pick(lang, 'এলাকা বা নাম লিখুন...', 'Search by location or name...')}
            className="w-full pl-9 pr-3 py-2 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#14532D]"
          />
        </div>
      </div>

      {/* Donor Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 animate-pulse">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="h-36 bg-stone-200 rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-2xl p-10 text-center space-y-2">
          <h3 className="text-base font-semibold text-stone-800">
            {pick(lang, 'এই ফিল্টারে কোনো রক্তদাতা পাওয়া যায়নি', 'No blood donors matched your filter')}
          </h3>
          <p className="text-sm text-stone-500">
            {pick(lang, 'অন্য রক্তের গ্রুপ নির্বাচন করুন অথবা জরুরি নম্বরে কল করুন।', 'Try another blood group or contact our emergency desk.')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((donor) => {
            const elig = getEligibility(donor.lastDonationDate);
            return (
              <div key={donor.id} className="bg-white rounded-xl border border-stone-200 p-5 flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {donor.photoUrl ? (
                      <ResilientImage
                        src={donor.photoUrl}
                        alt={donor.name}
                        className="w-12 h-12 rounded-full object-cover border border-stone-200 shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-[#F1EFE8] border border-stone-200 flex items-center justify-center font-bold text-[#14532D] shrink-0">
                        {donor.name.slice(0, 1)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="font-bold text-stone-900 truncate">{donor.name}</h3>
                      <div className="text-xs text-stone-500 flex items-center gap-1 truncate mt-0.5">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate">{donor.location}</span>
                      </div>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-lg text-[#991B1B] shrink-0">{donor.bloodGroup}</span>
                </div>

                <div className="space-y-2 pt-2 border-t border-stone-100">
                  <div className={`text-xs font-medium ${elig.eligible ? 'text-[#14532D]' : 'text-amber-700'}`}>
                    {pick(lang, elig.labelBn, elig.labelEn)}
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <a
                      href={`tel:${donor.phone}`}
                      className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-stone-800 hover:text-[#14532D] tabular-nums"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#14532D]" />
                      <span>{lang === 'bn' ? toBnDigits(donor.phone) : donor.phone}</span>
                    </a>
                    {donor.lastDonationDate && (
                      <span className="text-[11px] font-mono text-stone-500 tabular-nums">
                        {lang === 'bn' ? toBnDigits(donor.lastDonationDate) : donor.lastDonationDate}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Donor Registration & Removal/Update Forms */}
      <div id="register" className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 border-t border-stone-200">
        <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-2xl border border-stone-200 space-y-5">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#B45309]">{pick(lang, 'স্বেচ্ছায় রক্তদাতা নিবন্ধন', 'BECOME A BLOOD DONOR')}</p>
            <h2 className="text-2xl font-bold text-[#1C1917]">
              {pick(lang, 'রক্তদাতা হিসেবে আপনার নাম নিবন্ধন করুন', 'Register as a Voluntary Blood Donor')}
            </h2>
          </div>

          <form onSubmit={(e) => void handleRegister(e)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  {pick(lang, 'পূর্ণ নাম *', 'Full Name *')}
                </label>
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  {pick(lang, 'রক্তের গ্রুপ *', 'Blood Group *')}
                </label>
                <select
                  value={regGroup}
                  onChange={(e) => setRegGroup(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-stone-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                >
                  {GROUP_FILTERS.filter((g) => g !== 'ALL').map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  {pick(lang, 'মোবাইল নম্বর *', 'Phone Number *')}
                </label>
                <input
                  type="tel"
                  required
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-stone-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  {pick(lang, 'এলাকা / ঠিকানা *', 'Location / Area *')}
                </label>
                <input
                  type="text"
                  required
                  value={regLocation}
                  onChange={(e) => setRegLocation(e.target.value)}
                  placeholder={pick(lang, 'উত্তর কুলকুড়ি, ডামুড্যা', 'Uttar Kulkuri, Damudya')}
                  className="w-full px-3.5 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                {pick(lang, 'সর্বশেষ রক্তদানের তারিখ (ঐচ্ছিক)', 'Last Blood Donation Date (Optional)')}
              </label>
              <input
                type="date"
                value={regLastDate}
                onChange={(e) => setRegLastDate(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-stone-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#14532D]"
              />
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={regConsent}
                onChange={(e) => setRegConsent(e.target.checked)}
                className="mt-1 rounded border-stone-300 text-[#14532D] focus:ring-[#14532D]"
              />
              <span className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                {pick(
                  lang,
                  'আমি স্বেচ্ছায় আত-তাকওয়া ইসলামী সংগঠনের রক্তদাতা ডিরেক্টরিতে আমার নাম, রক্তের গ্রুপ, এলাকা এবং মোবাইল নম্বর প্রকাশের স্পষ্ট সম্মতি প্রদান করছি।',
                  'I voluntarily consent to publishing my name, blood group, location, and phone number in the At-Taqwa Islami Organization blood donor directory.'
                )}
              </span>
            </label>

            {regNotice && (
              <div
                className={`p-3.5 rounded-xl text-xs sm:text-sm flex items-start gap-2 ${
                  regNotice.type === 'success'
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                    : 'bg-red-50 border border-red-200 text-red-900'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{regNotice.text}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={regSubmitting}
              className="px-6 py-3 bg-[#14532D] hover:bg-[#0F3F22] disabled:opacity-50 text-white text-sm font-semibold rounded-lg transition-colors"
            >
              {regSubmitting
                ? pick(lang, 'জমা হচ্ছে...', 'Submitting...')
                : pick(lang, 'নিবন্ধন জমা দিন', 'Submit Donor Registration')}
            </button>
          </form>
        </div>

        <div className="lg:col-span-5 bg-[#F1EFE8] p-6 sm:p-8 rounded-2xl border border-stone-200 space-y-5">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-[#1C1917]">
              {pick(lang, 'তথ্য সংশোধন বা তালিকা থেকে অপসারণ', 'Update or Remove Donor Listing')}
            </h2>
            <p className="text-xs text-stone-600 leading-relaxed">
              {pick(
                lang,
                'আপনার তথ্য আপডেট করতে বা ডিরেক্টরি থেকে নাম সরাতে চাইলে নিচের ফর্মটি পূরণ করুন।',
                'Request an update to your last donation date or removal from the public directory.'
              )}
            </p>
          </div>

          <form onSubmit={(e) => void handleRequest(e)} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                {pick(lang, 'রক্তদাতার নাম *', 'Donor Name *')}
              </label>
              <input
                type="text"
                required
                value={reqName}
                onChange={(e) => setReqName(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#14532D]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                {pick(lang, 'নিবন্ধিত মোবাইল নম্বর *', 'Registered Phone *')}
              </label>
              <input
                type="tel"
                required
                value={reqPhone}
                onChange={(e) => setReqPhone(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-stone-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#14532D]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                {pick(lang, 'অনুরোধের ধরন', 'Request Type')}
              </label>
              <select
                value={reqType}
                onChange={(e) => setReqType(e.target.value === 'update' ? 'update' : 'remove')}
                className="w-full px-3 py-2 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#14532D]"
              >
                <option value="remove">{pick(lang, 'তালিকা থেকে নাম অপসারণ', 'Remove from directory')}</option>
                <option value="update">{pick(lang, 'তথ্য / রক্তদানের তারিখ আপডেট', 'Update donation date / info')}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                {pick(lang, 'বিস্তারিত *', 'Details *')}
              </label>
              <textarea
                rows={3}
                required
                value={reqDetails}
                onChange={(e) => setReqDetails(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#14532D]"
              />
            </div>

            {reqNotice && (
              <div
                className={`p-3 rounded-lg text-xs ${
                  reqNotice.type === 'success'
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                    : 'bg-red-50 border border-red-200 text-red-900'
                }`}
              >
                {reqNotice.text}
              </div>
            )}

            <button
              type="submit"
              disabled={reqSubmitting}
              className="w-full py-2.5 bg-stone-900 hover:bg-stone-800 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors"
            >
              {reqSubmitting ? pick(lang, 'পাঠানো হচ্ছে...', 'Sending...') : pick(lang, 'অনুরোধ পাঠান', 'Submit Request')}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
