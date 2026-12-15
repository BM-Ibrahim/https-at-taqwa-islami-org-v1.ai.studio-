import { CheckCircle2, Mail, MapPin, Phone, Send } from 'lucide-react';
import React, { useState } from 'react';
import { CopyButton } from '../components/CopyButton';
import { useAppContext } from '../context/AppContext';
import { pick, toBnDigits } from '../utils/format';

export function ContactPage() {
  const { lang, overview } = useAppContext();
  const contact = overview?.settings?.contact_info;

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const phones = contact?.contactPhones?.length
    ? contact.contactPhones
    : ['01516500274', '01881266498', '01873942012', '01681789311'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    try {
      setSubmitting(true);
      const res = await fetch('/api/public/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send message');
      setNotice({
        type: 'success',
        text: pick(
          lang,
          'আপনার বার্তাটি সফলভাবে পাঠানো হয়েছে। ইনশাআল্লাহ শীঘ্রই আমাদের প্রতিনিধি যোগাযোগ করবেন।',
          'Your message has been sent successfully. Our team will get back to you soon, InshaAllah.'
        ),
      });
      setName('');
      setPhone('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to send message',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="space-y-2 max-w-2xl">
        <p className="text-xs font-semibold tracking-wider text-[#B45309]">
          {pick(lang, 'যোগাযোগ ও সহায়তা', 'CONTACT & SUPPORT')}
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#1C1917]">
          {pick(lang, 'আমাদের সাথে যোগাযোগ করুন', 'Get in Touch With Us')}
        </h1>
        <p className="text-sm sm:text-base text-stone-600">
          {pick(
            lang,
            'জরুরি রক্তের প্রয়োজন, মানবিক সহায়তা আবেদন, স্বেচ্ছাসেবক হওয়া বা সাধারণ জিজ্ঞাসার জন্য যোগাযোগ করুন।',
            'Reach out for emergency blood support, humanitarian assistance requests, volunteering, or general inquiries.'
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#14532D] text-white p-6 rounded-2xl space-y-4">
            <div className="text-xs font-semibold text-amber-300">
              {pick(lang, 'জরুরি প্রয়োজনে যোগাযোগ করুন', 'EMERGENCY CONTACT')}
            </div>
            <div className="space-y-2">
              {phones.map((p) => (
                <a
                  key={p}
                  href={`tel:${p}`}
                  className="flex items-center gap-2.5 text-lg font-mono font-bold tabular-nums hover:text-amber-300"
                >
                  <Phone className="w-4 h-4 shrink-0" />
                  <span>{lang === 'bn' ? toBnDigits(p) : p}</span>
                </a>
              ))}
            </div>

            <div className="pt-3 border-t border-emerald-800/80 space-y-2">
              <div className="text-xs text-emerald-100">
                {pick(lang, 'অনুদান তথ্য · মাধ্যম: বিকাশ (bKash)', 'Donation Information · Payment Method: bKash')}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-lg font-mono font-bold text-white tabular-nums">
                  {lang === 'bn'
                    ? toBnDigits(contact?.bkashNumber || '01742287330')
                    : contact?.bkashNumber || '01742287330'}
                </div>
                <CopyButton value={contact?.bkashNumber || '01742287330'} lang={lang} variant="dark" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-stone-200 space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#14532D] shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-stone-900">{pick(lang, 'ঠিকানা', 'Address')}</div>
                <p className="text-stone-600 mt-0.5">
                  {pick(
                    lang,
                    contact?.addressBn || 'উত্তর কুলকুড়ি, ডামুড্যা, শরীয়তপুর, বাংলাদেশ।',
                    contact?.addressEn || 'Uttar Kulkuri, Damudya, Shariatpur, Bangladesh.'
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 pt-3 border-t border-stone-100">
              <Mail className="w-5 h-5 text-[#14532D] shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-stone-900">{pick(lang, 'ইমেইল', 'Email')}</div>
                <p className="text-stone-600 font-mono mt-0.5">{contact?.email || 'contact@attaqwa-welfare.org'}</p>
              </div>
            </div>

            {contact?.facebookUrl && (
              <div className="pt-3 border-t border-stone-100">
                <a
                  href={contact.facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-semibold text-[#14532D] hover:underline"
                >
                  {pick(lang, 'অফিশিয়াল ফেসবুক পেজ ভিজিট করুন →', 'Visit Official Facebook Page →')}
                </a>
              </div>
            )}
          </div>

          <div className="bg-[#F1EFE8] p-6 rounded-2xl border border-stone-200 space-y-2">
            <div className="text-xs font-semibold text-stone-500">
              {pick(lang, 'গুগল ম্যাপ লোকেশন', 'GOOGLE MAPS LOCATION')}
            </div>
            <p className="text-sm font-medium text-stone-800">
              {contact?.mapEmbedQuery || 'Uttar Kulkuri, Damudya, Shariatpur, Bangladesh'}
            </p>
            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(
                contact?.mapEmbedQuery || 'Uttar Kulkuri, Damudya, Shariatpur, Bangladesh'
              )}`}
              target="_blank"
              rel="noreferrer"
              className="inline-block text-xs font-semibold text-[#14532D] hover:underline pt-1"
            >
              {pick(lang, 'গুগল ম্যাপে দেখুন →', 'Open in Google Maps →')}
            </a>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-2xl border border-stone-200">
          <h2 className="text-xl font-bold text-[#1C1917] mb-5">{pick(lang, 'সরাসরি বার্তা পাঠান', 'Send Us a Message')}</h2>
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  {pick(lang, 'আপনার নাম *', 'Your Name *')}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  {pick(lang, 'মোবাইল নম্বর', 'Phone Number')}
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-stone-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  {pick(lang, 'ইমেইল (ঐচ্ছিক)', 'Email (Optional)')}
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  {pick(lang, 'বিষয় *', 'Subject *')}
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                {pick(lang, 'বার্তা *', 'Message *')}
              </label>
              <textarea
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#14532D]"
              />
            </div>

            {notice && (
              <div
                className={`p-4 rounded-xl text-sm flex items-start gap-2 ${
                  notice.type === 'success'
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                    : 'bg-red-50 border border-red-200 text-red-900'
                }`}
              >
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{notice.text}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#14532D] hover:bg-[#0F3F22] disabled:opacity-50 text-white text-sm font-semibold rounded-lg transition-colors"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? pick(lang, 'পাঠানো হচ্ছে...', 'Sending...') : pick(lang, 'বার্তা পাঠান', 'Send Message')}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
