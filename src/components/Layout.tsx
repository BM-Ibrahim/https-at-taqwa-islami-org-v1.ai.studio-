import React, { useState } from 'react';
import { Mail, MapPin, Menu, MessageCircle, Phone, ShieldCheck, X } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { pick, toBnDigits } from '../utils/format';
import { CopyButton } from './CopyButton';

const NAV_ITEMS = [
  { path: '/', labelBn: 'মূল পাতা', labelEn: 'Home' },
  { path: '/about', labelBn: 'আমাদের সম্পর্কে', labelEn: 'About' },
  { path: '/activities', labelBn: 'কার্যক্রম', labelEn: 'Programs' },
  { path: '/blood-donors', labelBn: 'রক্তদান সেবা', labelEn: 'Blood Donors' },
  { path: '/transparency', labelBn: 'আর্থিক স্বচ্ছতা', labelEn: 'Transparency' },
];

export function BrandMark({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      <rect x="2" y="2" width="36" height="36" rx="8" fill="#14532D" />
      <path
        d="M20 7.5L23.5 13.5L30.5 13.5L26 19L30.5 24.5L23.5 24.5L20 30.5L16.5 24.5L9.5 24.5L14 19L9.5 13.5L16.5 13.5L20 7.5Z"
        stroke="#D97706"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="M22.2 14.3C19.6 14.3 17.5 16.4 17.5 19C17.5 21.6 19.6 23.7 22.2 23.7C23.2 23.7 24.2 23.4 25 22.8C23.8 24.3 22 25.2 20 25.2C16.6 25.2 13.8 22.4 13.8 19C13.8 15.6 16.6 12.8 20 12.8C22 12.8 23.8 13.7 25 15.2C24.2 14.6 23.2 14.3 22.2 14.3Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { lang, toggleLang, currentPath, navigate, overview } = useAppContext();
  const [mobileOpen, setMobileOpen] = useState(false);

  const cleanPath = currentPath.split('?')[0].split('#')[0] || '/';
  const isAdmin = cleanPath.startsWith('/admin');
  const orgInfo = overview?.settings?.org_info;
  const homepage = overview?.settings?.homepage_config;
  const contact = overview?.settings?.contact_info;
  const logoUrl = homepage?.logoUrl || '/assets/aistudio/at_takwa_logo_d2310c07.jpg';

  const go = (path: string) => {
    setMobileOpen(false);
    navigate(path);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F8F4] text-[#1C1917]">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => go('/')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] rounded-md"
          >
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={pick(lang, 'আত-তাকওয়া ইসলামী সংগঠন লোগো', 'At-Taqwa Logo')}
                className="w-9 h-9 rounded-full object-cover border border-stone-200 shrink-0 bg-white"
              />
            ) : (
              <BrandMark className="w-8 h-8 shrink-0" />
            )}
            <span className="text-base sm:text-lg font-bold tracking-tight text-[#14532D] whitespace-nowrap shrink-0">
              {pick(lang, orgInfo?.nameBn || 'আত-তাকওয়া ইসলামী সংগঠন', orgInfo?.nameEn || 'At-Taqwa Islami Org')}
            </span>
          </button>

          <nav
            aria-label={pick(lang, 'প্রধান নেভিগেশন', 'Primary navigation')}
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-stone-600"
          >
            {NAV_ITEMS.map((item) => {
              const active = item.path === '/' ? cleanPath === '/' : cleanPath.startsWith(item.path);
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => go(item.path)}
                  className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] ${
                    active
                      ? 'border-[#14532D] text-[#14532D] font-semibold'
                      : 'border-transparent hover:text-[#14532D] hover:border-stone-300'
                  }`}
                >
                  {pick(lang, item.labelBn, item.labelEn)}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => go('/blood-donors#register')}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#14532D] hover:bg-[#0F3F22] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#14532D]"
            >
              {pick(lang, 'রক্তদাতা হোন', 'Donate Blood')}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label={pick(lang, 'মেনু খুলুন', 'Toggle menu')}
              aria-expanded={mobileOpen}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-stone-200 text-stone-700 hover:bg-stone-100"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-stone-200 bg-white px-4 py-4 space-y-2">
            {[
              ...NAV_ITEMS,
              { path: '/members', labelBn: 'সদস্যবৃন্দ ও স্বেচ্ছাসেবক', labelEn: 'Members & Volunteers' },
              { path: '/contact', labelBn: 'যোগাযোগ', labelEn: 'Contact Us' },
              { path: '/admin', labelBn: 'অ্যাডমিন ড্যাশবোর্ড', labelEn: 'Admin Dashboard' },
            ].map((item) => {
              const active = item.path === '/' ? cleanPath === '/' : cleanPath.startsWith(item.path);
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => go(item.path)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    active ? 'bg-[#14532D]/10 text-[#14532D] font-semibold' : 'text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  {pick(lang, item.labelBn, item.labelEn)}
                </button>
              );
            })}
            <div className="pt-2 border-t border-stone-200 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  toggleLang();
                  setMobileOpen(false);
                }}
                className="px-3 py-2 text-xs font-semibold border border-stone-200 rounded-lg text-stone-700 hover:bg-stone-50"
              >
                {lang === 'bn' ? 'Switch to English' : 'বাংলায় দেখুন'}
              </button>
              <button
                type="button"
                onClick={() => go('/blood-donors#register')}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#14532D] rounded-lg"
              >
                {pick(lang, 'রক্তদাতা হোন', 'Donate Blood')}
              </button>
            </div>
          </div>
        )}
      </header>

      {!isAdmin && (
        <div className="bg-[#F1EFE8] border-b border-stone-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-600">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => go('/members')}
                className={`hover:text-[#14532D] transition-colors whitespace-nowrap ${
                  cleanPath === '/members' ? 'text-[#14532D] font-semibold' : ''
                }`}
              >
                {pick(lang, 'সদস্যবৃন্দ ও স্বেচ্ছাসেবক', 'Members & Volunteers')}
              </button>
              <span aria-hidden="true" className="text-stone-300">
                ·
              </span>
              <button
                type="button"
                onClick={() => go('/contact')}
                className={`hover:text-[#14532D] transition-colors whitespace-nowrap ${
                  cleanPath === '/contact' ? 'text-[#14532D] font-semibold' : ''
                }`}
              >
                {pick(lang, 'যোগাযোগ ও অনুদান', 'Contact & Support')}
              </button>
              <span aria-hidden="true" className="hidden sm:inline text-stone-300">
                ·
              </span>
              <span className="hidden sm:inline font-mono tabular-nums text-stone-700">
                {pick(lang, 'যোগাযোগ:', 'Contact:')}{' '}
                {lang === 'bn'
                  ? toBnDigits(contact?.emergencyPhone || '01516500274')
                  : contact?.emergencyPhone || '01516500274'}
              </span>
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={toggleLang}
                className="font-semibold text-[#14532D] hover:underline whitespace-nowrap"
              >
                {lang === 'bn' ? 'English' : 'বাংলা'}
              </button>
              <span aria-hidden="true" className="text-stone-300">
                |
              </span>
              <button
                type="button"
                onClick={() => go('/admin')}
                className="inline-flex items-center gap-1.5 text-stone-700 hover:text-[#14532D] font-medium whitespace-nowrap"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{pick(lang, 'অ্যাডমিন প্যানেল', 'Admin Portal')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1">{children}</main>

      <footer className="bg-[#0E2016] text-stone-200 border-t border-[#1D3B29]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
            {/* Brand & Social Column */}
            <div className="lg:col-span-4 space-y-5">
              <div className="flex items-center gap-3">
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt={pick(lang, 'আত-তাকওয়া ইসলামী সংগঠন লোগো', 'At-Taqwa Logo')}
                    className="w-11 h-11 rounded-full object-cover border-2 border-emerald-700/80 shrink-0 bg-white"
                  />
                ) : (
                  <BrandMark className="w-9 h-9 shrink-0" />
                )}
                <div>
                  <div className="font-bold text-white text-base sm:text-lg leading-snug">
                    {pick(lang, orgInfo?.nameBn || 'আত-তাকওয়া ইসলামী সংগঠন', orgInfo?.nameEn || 'At-Taqwa Islami Organization')}
                  </div>
                  <div className="text-xs text-emerald-300/90">
                    {pick(lang, 'উত্তর কুলকুড়ি, ডামুড্যা, শরীয়তপুর', 'Uttar Kulkuri, Damudya, Shariatpur')}
                  </div>
                </div>
              </div>
              <p className="text-sm text-stone-300 leading-relaxed max-w-sm">
                {pick(
                  lang,
                  orgInfo?.primaryObjectiveBn ||
                    'আল্লাহর সন্তুষ্টি অর্জনের লক্ষ্যে মানবসেবা করা এবং একটি সুন্দর, মানবিক, নৈতিক ও মাদকমুক্ত সমাজ গঠনে ভূমিকা রাখা।',
                  orgInfo?.primaryObjectiveEn ||
                    'Serving humanity for the sake of Allah (SWT) and contributing to an ethical, compassionate society.'
                )}
              </p>

              {/* Social & Quick Icon Actions */}
              <div className="flex items-center gap-2.5 pt-1">
                <a
                  href={contact?.facebookUrl || 'https://www.facebook.com'}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={pick(lang, 'ফেসবুক পেজ', 'Facebook Page')}
                  title="Facebook"
                  className="w-10 h-10 rounded-lg bg-[#163122] hover:bg-[#1877F2] border border-emerald-800/70 hover:border-[#1877F2] text-white flex items-center justify-center transition-colors duration-150"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4.5 h-4.5" aria-hidden="true">
                    <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                  </svg>
                </a>
                <a
                  href={`https://wa.me/88${(contact?.whatsappNumber || contact?.emergencyPhone || '01516500274').replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="WhatsApp"
                  title="WhatsApp"
                  className="w-10 h-10 rounded-lg bg-[#163122] hover:bg-[#25D366] border border-emerald-800/70 hover:border-[#25D366] text-white flex items-center justify-center transition-colors duration-150"
                >
                  <MessageCircle className="w-4.5 h-4.5" />
                </a>
                <a
                  href={`tel:${contact?.emergencyPhone || '01516500274'}`}
                  aria-label={pick(lang, 'জরুরি কল', 'Emergency Call')}
                  title={pick(lang, 'কল করুন', 'Call')}
                  className="w-10 h-10 rounded-lg bg-[#163122] hover:bg-amber-600 border border-emerald-800/70 hover:border-amber-600 text-white flex items-center justify-center transition-colors duration-150"
                >
                  <Phone className="w-4 h-4" />
                </a>
                <a
                  href={`mailto:${contact?.email || 'contact@attaqwa-welfare.org'}`}
                  aria-label={pick(lang, 'ইমেইল পাঠান', 'Send Email')}
                  title="Email"
                  className="w-10 h-10 rounded-lg bg-[#163122] hover:bg-[#14532D] border border-emerald-800/70 text-white flex items-center justify-center transition-colors duration-150"
                >
                  <Mail className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Quick Links Column */}
            <div className="lg:col-span-2">
              <h3 className="text-sm font-semibold text-white mb-4 pb-2 border-b border-emerald-900/70">
                {pick(lang, 'গুরুত্বপূর্ণ লিংক', 'Quick Links')}
              </h3>
              <ul className="space-y-2.5 text-sm text-stone-300">
                <li>
                  <button type="button" onClick={() => go('/about')} className="hover:text-amber-300 transition-colors">
                    {pick(lang, 'আমাদের সম্পর্কে', 'About Us')}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => go('/activities')} className="hover:text-amber-300 transition-colors">
                    {pick(lang, 'মানবিক কার্যক্রম', 'Our Activities')}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => go('/blood-donors')} className="hover:text-amber-300 transition-colors">
                    {pick(lang, 'রক্তদাতা ডিরেক্টরি', 'Blood Donor Directory')}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => go('/transparency')} className="hover:text-amber-300 transition-colors">
                    {pick(lang, 'আর্থিক স্বচ্ছতা প্রতিবেদন', 'Financial Transparency')}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => go('/members')} className="hover:text-amber-300 transition-colors">
                    {pick(lang, 'সদস্যবৃন্দ ও স্বেচ্ছাসেবক', 'Members & Volunteers')}
                  </button>
                </li>
              </ul>
            </div>

            {/* Contact & bKash Column */}
            <div className="lg:col-span-3 space-y-4">
              <h3 className="text-sm font-semibold text-white pb-2 border-b border-emerald-900/70">
                {pick(lang, 'যোগাযোগ ও অনুদান', 'Contact & Donations')}
              </h3>
              <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs sm:text-sm font-mono tabular-nums text-stone-300">
                {(contact?.contactPhones?.length
                  ? contact.contactPhones
                  : ['01516500274', '01881266498', '01873942012', '01681789311']
                ).map((phone) => (
                  <a
                    key={phone}
                    href={`tel:${phone}`}
                    className="inline-flex items-center gap-1.5 hover:text-amber-300 transition-colors"
                  >
                    <Phone className="w-3 h-3 text-emerald-400 shrink-0" />
                    <span>{lang === 'bn' ? toBnDigits(phone) : phone}</span>
                  </a>
                ))}
              </div>
              <div className="p-3.5 rounded-xl bg-[#163122] border border-emerald-800/70 space-y-2 text-xs">
                <div className="text-amber-300 font-medium">
                  {pick(lang, 'অনুদান মাধ্যম: বিকাশ (bKash)', 'Donation Method: bKash')}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-sm font-bold text-white tabular-nums">
                    {lang === 'bn' ? toBnDigits(contact?.bkashNumber || '01742287330') : contact?.bkashNumber || '01742287330'}
                  </span>
                  <CopyButton value={contact?.bkashNumber || '01742287330'} lang={lang} variant="dark" />
                </div>
              </div>
            </div>

            {/* Address & Direct Links Column */}
            <div className="lg:col-span-3 space-y-4">
              <h3 className="text-sm font-semibold text-white pb-2 border-b border-emerald-900/70">
                {pick(lang, 'ঠিকানা ও সামাজিক মাধ্যম', 'Office & Social')}
              </h3>
              <div className="space-y-2.5 text-sm text-stone-300">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <p className="leading-relaxed text-xs sm:text-sm">
                    {pick(
                      lang,
                      contact?.addressBn || 'উত্তর কুলকুড়ি, ডামুড্যা, শরীয়তপুর, বাংলাদেশ।',
                      contact?.addressEn || 'Uttar Kulkuri, Damudya, Shariatpur, Bangladesh.'
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                  <a
                    href={`mailto:${contact?.email || 'contact@attaqwa-welfare.org'}`}
                    className="text-xs font-mono text-stone-300 hover:text-white truncate"
                  >
                    {contact?.email || 'contact@attaqwa-welfare.org'}
                  </a>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <a
                  href={contact?.facebookUrl || 'https://www.facebook.com'}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#1877F2] hover:bg-[#1465D1] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
                    <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                  </svg>
                  <span>{pick(lang, 'ফেসবুক পেজ', 'Facebook Page')}</span>
                </a>
                <button
                  type="button"
                  onClick={() => go('/contact')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#163122] hover:bg-[#1D402D] border border-emerald-800/70 text-stone-100 text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  {pick(lang, 'বার্তা পাঠান', 'Send Message')}
                </button>
                <button
                  type="button"
                  onClick={() => go('/admin')}
                  className="text-xs text-stone-400 hover:text-white px-2 py-1.5"
                >
                  {pick(lang, 'অ্যাডমিন লগইন', 'Admin Login')}
                </button>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-[#1E3D2B] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-400">
            <p>
              © {lang === 'bn' ? toBnDigits(new Date().getFullYear()) : new Date().getFullYear()}{' '}
              {pick(lang, 'আত-তাকওয়া ইসলামী সংগঠন। সর্বস্বত্ব সংরক্ষিত।', 'At-Taqwa Islami Organization. All rights reserved.')}
            </p>
            <div className="flex items-center gap-4">
              <button type="button" onClick={toggleLang} className="hover:text-white transition-colors">
                {lang === 'bn' ? 'English Version' : 'বাংলা সংস্করণ'}
              </button>
              <span aria-hidden="true">·</span>
              <span>{pick(lang, 'মানবসেবায় আল্লাহর সন্তুষ্টি', 'Serving Humanity for Allah')}</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
