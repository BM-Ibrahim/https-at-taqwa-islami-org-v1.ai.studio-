import { MapPin, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { useAppContext } from '../context/AppContext';
import type { Member } from '../types';
import { ACTIVE_ADVISORY_DESIGNATION, formatDesignation, formatNum, pick, toBnDigits } from '../utils/format';

export function MembersPage() {
  const { lang } = useAppContext();
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/public/members')
      .then((res) => (res.ok ? res.json() : { members: [] }))
      .then((data) => {
        if (active) setMembers(data.members || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const q = search.trim().toLowerCase();
  const matches = members.filter((m) =>
    q ? m.name.toLowerCase().includes(q) || m.designation.toLowerCase().includes(q) : true
  );

  const responsible = matches.filter(
    (m) =>
      m.designation &&
      m.designation.trim() !== ACTIVE_ADVISORY_DESIGNATION &&
      m.designation.trim() !== 'সদস্য' &&
      m.designation.trim() !== 'সাধারণ সদস্য'
  );
  const advisory = matches.filter((m) => m.designation?.trim() === ACTIVE_ADVISORY_DESIGNATION);
  const general = matches.filter(
    (m) =>
      !m.designation ||
      m.designation.trim() === 'সদস্য' ||
      m.designation.trim() === 'সাধারণ সদস্য'
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-wider text-[#B45309]">
            {pick(lang, 'সংগঠনের জনশক্তি', 'ORGANIZATION MEMBERS & VOLUNTEERS')}
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#1C1917]">
            {pick(lang, 'সদস্যবৃন্দ ও স্বেচ্ছাসেবক তালিকা', 'Members & Volunteers Directory')}
          </h1>
          <p className="text-sm text-stone-600 font-mono tabular-nums">
            {pick(lang, 'মোট নিবন্ধিত সদস্য:', 'Total Registered Members:')} {formatNum(members.length, lang)}
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={pick(lang, 'নাম বা পদবি খুঁজুন...', 'Search name or role...')}
            className="w-full pl-9 pr-3 py-2 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#14532D]"
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-pulse">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-24 bg-stone-200 rounded-xl" />
          ))}
        </div>
      ) : (
        <>
          {responsible.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-[#14532D]">
                {pick(lang, 'দায়িত্বপ্রাপ্ত সদস্যবৃন্দ', 'Responsible Committee Members')}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {responsible.map((m) => (
                  <div key={m.id} className="bg-white p-5 rounded-xl border border-stone-200 space-y-2">
                    <div className="flex items-center gap-3">
                      {m.photoUrl ? (
                        <ResilientImage src={m.photoUrl} alt={m.name} className="w-11 h-11 rounded-full object-cover" />
                      ) : (
                        <div className="w-11 h-11 rounded-full bg-[#14532D] text-white font-bold flex items-center justify-center shrink-0">
                          {m.name.slice(0, 1)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <h3 className="font-bold text-stone-900 truncate">{m.name}</h3>
                        <p className="text-xs text-[#B45309] font-medium leading-snug">
                          {formatDesignation(m.designation, lang)}
                        </p>
                      </div>
                    </div>
                    <div className="text-xs text-stone-500 flex items-center gap-1 pt-1">
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span className="truncate">{m.location}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {advisory.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-[#1C1917]">
                {pick(lang, 'সক্রিয় ও উপদেষ্টা সদস্যবৃন্দ', 'Active & Advisory Members')}
              </h2>
              <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 divide-y sm:divide-y-0 sm:gap-px bg-stone-100">
                  {advisory.map((m, idx) => (
                    <div key={m.id} className="bg-white p-4 flex items-center gap-3">
                      <span className="font-mono text-xs text-stone-400 tabular-nums w-6">
                        {lang === 'bn' ? toBnDigits(idx + 1) : idx + 1}.
                      </span>
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-stone-900 truncate">{m.name}</div>
                        <div className="text-xs text-stone-500 truncate">{m.location}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {general.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-[#1C1917]">
                {pick(lang, 'সকল সাধারণ সদস্যবৃন্দ', 'General Members')} ({formatNum(general.length, lang)})
              </h2>
              <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-stone-100">
                  {general.map((m, idx) => (
                    <div key={m.id} className="bg-white p-4 flex items-center gap-3">
                      <span className="font-mono text-xs text-stone-400 tabular-nums w-7">
                        {lang === 'bn' ? toBnDigits(idx + 1) : idx + 1}.
                      </span>
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-stone-900 truncate">{m.name}</div>
                        <div className="text-xs text-stone-500 truncate">{m.location}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
