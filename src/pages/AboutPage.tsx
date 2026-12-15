import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { useAppContext } from '../context/AppContext';
import type { Member } from '../types';
import {
  ACTIVE_ADVISORY_DESIGNATION,
  CORE_OBJECTIVES,
  CORE_VALUES,
  formatDesignation,
  pick,
  toBnDigits,
} from '../utils/format';

export function AboutPage() {
  const { lang, navigate, overview } = useAppContext();
  const org = overview?.settings?.org_info;
  const homepage = overview?.settings?.homepage_config;
  const [members, setMembers] = useState<Member[]>([]);

  useEffect(() => {
    let active = true;
    fetch('/api/public/members')
      .then((res) => (res.ok ? res.json() : { members: [] }))
      .then((data) => {
        if (active) setMembers(data.members || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const responsibleMembers = members.filter(
    (m) =>
      m.designation &&
      m.designation.trim() !== ACTIVE_ADVISORY_DESIGNATION &&
      m.designation.trim() !== 'সদস্য' &&
      m.designation.trim() !== 'সাধারণ সদস্য'
  );
  const advisoryMembers = members.filter(
    (m) => m.designation && m.designation.trim() === ACTIVE_ADVISORY_DESIGNATION
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
      <div className="flex flex-col sm:flex-row sm:items-center gap-6">
        <ResilientImage
          src={homepage?.logoUrl || '/assets/aistudio/at_takwa_logo_d2310c07.jpg'}
          alt={pick(lang, 'আত-তাকওয়া ইসলামী সংগঠন লোগো', 'At-Taqwa Islami Organization Logo')}
          className="w-24 h-24 rounded-full object-cover border border-stone-200 bg-white shrink-0"
        />
        <div className="max-w-3xl space-y-2">
          <p className="text-xs font-semibold tracking-wider text-[#B45309]">
            {pick(lang, 'সংগঠন পরিচিতি', 'ABOUT THE ORGANIZATION')}
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#1C1917] leading-tight">
            {pick(lang, org?.nameBn || 'আত-তাকওয়া ইসলামী সংগঠন', org?.nameEn || 'At-Taqwa Islami Organization')}
          </h1>
          <p className="text-base text-stone-600">
            {pick(
              lang,
              org?.typeBn || 'অরাজনৈতিক, অর্থনৈতিক ও সামাজিক কল্যাণ সংগঠন · স্থাপিত: ২০২৬ ইং',
              org?.typeEn || 'Non-Political, Economic & Social Welfare Organization · Est. 2026'
            )}
          </p>
        </div>
      </div>

      <div className="rounded-2xl overflow-hidden border border-stone-200 bg-[#0B202B]">
        <ResilientImage
          src={homepage?.coverBannerUrl || '/assets/aistudio/at_takway_islami_songothon_e417c312.jpg'}
          alt={pick(lang, 'আত-তাকওয়া ইসলামী সংগঠন ব্যানার', 'At-Taqwa Islami Organization Cover Banner')}
          className="w-full h-auto object-contain"
        />
      </div>

      <div className="bg-white border border-stone-200 rounded-2xl p-8 sm:p-10 space-y-3">
        <div className="text-xs font-semibold text-[#14532D]">{pick(lang, 'আমাদের মূল লক্ষ্য', 'PRIMARY OBJECTIVE')}</div>
        <blockquote className="text-xl sm:text-2xl font-semibold text-[#1C1917] leading-relaxed">
          “
          {pick(
            lang,
            org?.primaryObjectiveBn ||
              'আল্লাহর সন্তুষ্টি অর্জনের লক্ষ্যে মানবসেবা করা এবং একটি সুন্দর, মানবিক, নৈতিক ও মাদকমুক্ত সমাজ গঠনে ভূমিকা রাখা।',
            org?.primaryObjectiveEn ||
              'Serving humanity for the sake of Allah (SWT) and contributing to a compassionate, ethical, and drug-free society.'
          )}
          ”
        </blockquote>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-stone-200 space-y-3">
          <h2 className="text-lg font-bold text-[#14532D]">
            {pick(lang, 'আমাদের দৃষ্টিভঙ্গি (Vision)', 'Our Vision')}
          </h2>
          <p className="text-sm text-stone-600 leading-relaxed">{pick(lang, org?.visionBn || '', org?.visionEn || '')}</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-stone-200 space-y-3">
          <h2 className="text-lg font-bold text-[#14532D]">{pick(lang, 'আমাদের মিশন (Mission)', 'Our Mission')}</h2>
          <p className="text-sm text-stone-600 leading-relaxed">{pick(lang, org?.missionBn || '', org?.missionEn || '')}</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-stone-200 space-y-3">
          <h2 className="text-lg font-bold text-[#14532D]">{pick(lang, 'প্রতিষ্ঠার প্রেক্ষাপট', 'Founding Story')}</h2>
          <p className="text-sm text-stone-600 leading-relaxed">
            {pick(lang, org?.foundingStoryBn || '', org?.foundingStoryEn || '')}
          </p>
        </div>
      </div>

      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-[#1C1917]">
          {pick(lang, 'সংগঠনের প্রধান ৮টি উদ্দেশ্য', 'Our 8 Core Objectives')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CORE_OBJECTIVES.map((obj, idx) => (
            <div key={idx} className="bg-white p-5 rounded-xl border border-stone-200 flex items-start gap-4">
              <span className="font-mono tabular-nums text-sm font-bold text-[#14532D] shrink-0">
                {lang === 'bn' ? toBnDigits(String(idx + 1).padStart(2, '0')) : String(idx + 1).padStart(2, '0')}.
              </span>
              <p className="text-sm sm:text-base text-stone-700 leading-relaxed">{pick(lang, obj.bn, obj.en)}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-[#1C1917]">{pick(lang, 'আমাদের মূল মূল্যবোধ', 'Core Values')}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CORE_VALUES.map((val, idx) => (
            <div key={idx} className="bg-[#F1EFE8] p-6 rounded-xl border border-stone-200 space-y-2">
              <h3 className="text-base font-bold text-[#14532D]">{pick(lang, val.titleBn, val.titleEn)}</h3>
              <p className="text-sm text-stone-700 leading-relaxed">{pick(lang, val.descBn, val.descEn)}</p>
            </div>
          ))}
        </div>
      </div>

      {(responsibleMembers.length > 0 || advisoryMembers.length > 0) && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-2xl font-bold text-[#1C1917]">
              {pick(lang, 'সংগঠনের দায়িত্বশীল ও সক্রিয় সদস্যবৃন্দ', 'Members’ Responsibilities & Active Members')}
            </h2>
            <button
              type="button"
              onClick={() => navigate('/members')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14532D] hover:underline"
            >
              <span>{pick(lang, 'সাধারণ সদস্যসহ সকল সদস্য দেখুন', 'View All Members')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {responsibleMembers.length > 0 && (
              <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
                <div className="px-5 py-3.5 bg-[#F9F8F4] border-b border-stone-200 text-sm font-bold text-[#1C1917]">
                  {pick(lang, 'দায়িত্বপ্রাপ্ত সদস্যবৃন্দ', 'Members’ Responsibilities')}
                </div>
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#F9F8F4]/60 border-b border-stone-200 text-xs text-stone-500">
                      <th className="py-2.5 px-4 font-semibold w-12">{pick(lang, 'ক্র.', 'No.')}</th>
                      <th className="py-2.5 px-4 font-semibold">{pick(lang, 'নাম', 'Name')}</th>
                      <th className="py-2.5 px-4 font-semibold">{pick(lang, 'দায়িত্ব', 'Responsibility')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {responsibleMembers.map((m, idx) => (
                      <tr key={m.id}>
                        <td className="py-2.5 px-4 font-mono tabular-nums text-xs text-stone-500">
                          {lang === 'bn' ? toBnDigits(idx + 1) : idx + 1}
                        </td>
                        <td className="py-2.5 px-4 text-sm font-semibold text-stone-900">{m.name}</td>
                        <td className="py-2.5 px-4 text-xs text-stone-700">{formatDesignation(m.designation, lang)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {advisoryMembers.length > 0 && (
              <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
                <div className="px-5 py-3.5 bg-[#F9F8F4] border-b border-stone-200 text-sm font-bold text-[#1C1917]">
                  {pick(lang, 'সক্রিয় ও উপদেষ্টা সদস্যবৃন্দ', 'Active & Advisory Members')}
                </div>
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#F9F8F4]/60 border-b border-stone-200 text-xs text-stone-500">
                      <th className="py-2.5 px-4 font-semibold w-12">{pick(lang, 'ক্র.', 'No.')}</th>
                      <th className="py-2.5 px-4 font-semibold">{pick(lang, 'নাম', 'Name')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {advisoryMembers.map((m, idx) => (
                      <tr key={m.id}>
                        <td className="py-2.5 px-4 font-mono tabular-nums text-xs text-stone-500">
                          {lang === 'bn' ? toBnDigits(idx + 1) : idx + 1}
                        </td>
                        <td className="py-2.5 px-4 text-sm font-semibold text-stone-900">{m.name}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="bg-[#14532D] text-white rounded-2xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <h2 className="text-xl sm:text-2xl font-bold">
            {pick(lang, 'সংগঠনের সকল সদস্যবৃন্দ ও স্বেচ্ছাসেবক', 'All Organization Members')}
          </h2>
          <p className="text-sm text-emerald-100 max-w-2xl">
            {pick(
              lang,
              'দায়িত্বপ্রাপ্ত সদস্য, সক্রিয় ও উপদেষ্টা সদস্য এবং সকল সাধারণ সদস্যদের তালিকা দেখুন।',
              'Explore our full directory of responsible members, active & advisory members, and general members.'
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/members')}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-[#14532D] font-semibold text-sm rounded-lg hover:bg-stone-100 whitespace-nowrap shrink-0"
        >
          <span>{pick(lang, 'সদস্য ডিরেক্টরি দেখুন', 'View Members Directory')}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
