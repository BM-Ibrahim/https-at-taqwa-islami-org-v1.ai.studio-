import type { Language } from '../types';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBnDigits(value: string | number): string {
  return String(value).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

export function formatNum(value: number, lang: Language): string {
  const formatted = new Intl.NumberFormat('en-IN').format(value);
  return lang === 'bn' ? toBnDigits(formatted) : formatted;
}

export function formatBDT(value: number, lang: Language): string {
  return `৳${formatNum(value, lang)}`;
}

export function pick(lang: Language, bn: string, en: string): string {
  return lang === 'bn' ? bn : en;
}

export const ACTIVITY_CATEGORIES: Record<string, { bn: string; en: string }> = {
  'Food Distribution': { bn: 'খাদ্য সহায়তা', en: 'Food Distribution' },
  'Medical Assistance': { bn: 'চিকিৎসা সহায়তা', en: 'Medical Assistance' },
  'Education Support': { bn: 'শিক্ষা সহায়তা', en: 'Education Support' },
  'Blood Donation': { bn: 'রক্তদান কর্মসূচি', en: 'Blood Donation' },
  'Disaster Relief': { bn: 'দুর্যোগ ত্রাণ', en: 'Disaster Relief' },
  'Community Development': { bn: 'সামাজিক উন্নয়ন', en: 'Community Development' },
  'Islamic Awareness': { bn: 'ইসলামী সচেতনতা', en: 'Islamic Awareness' },
  'Other Humanitarian Activities': { bn: 'অন্যান্য মানবিক কার্যক্রম', en: 'Other Humanitarian Activities' },
};

export const EXPENSE_CATEGORIES: Record<string, { bn: string; en: string }> = {
  'Food Assistance': { bn: 'খাদ্য সহায়তা', en: 'Food Assistance' },
  'Medical Assistance': { bn: 'চিকিৎসা সহায়তা', en: 'Medical Assistance' },
  'Education Support': { bn: 'শিক্ষা সহায়তা', en: 'Education Support' },
  'Disaster Relief': { bn: 'দুর্যোগ ত্রাণ', en: 'Disaster Relief' },
  'Blood Donation Campaign': { bn: 'রক্তদান ক্যাম্পেইন', en: 'Blood Donation Campaign' },
  'Organizational Expenses': { bn: 'সাংগঠনিক ব্যয়', en: 'Organizational Expenses' },
  'Member Monthly Savings': { bn: 'সদস্য মাসিক সঞ্চয়', en: 'Member Monthly Savings' },
  'General Donation': { bn: 'সাধারণ অনুদান', en: 'General Donation' },
  'Other Humanitarian Activities': { bn: 'অন্যান্য মানবিক কার্যক্রম', en: 'Other Humanitarian Activities' },
};

export const MONTHS_LIST = [
  { num: 1, bn: 'জানুয়ারি', en: 'Jan' },
  { num: 2, bn: 'ফেব্রুয়ারি', en: 'Feb' },
  { num: 3, bn: 'মার্চ', en: 'Mar' },
  { num: 4, bn: 'এপ্রিল', en: 'Apr' },
  { num: 5, bn: 'মে', en: 'May' },
  { num: 6, bn: 'জুন', en: 'Jun' },
  { num: 7, bn: 'জুলাই', en: 'Jul' },
  { num: 8, bn: 'আগস্ট', en: 'Aug' },
  { num: 9, bn: 'সেপ্টেম্বর', en: 'Sep' },
  { num: 10, bn: 'অক্টোবর', en: 'Oct' },
  { num: 11, bn: 'নভেম্বর', en: 'Nov' },
  { num: 12, bn: 'ডিসেম্বর', en: 'Dec' },
];

export const CORE_OBJECTIVES = [
  {
    bn: 'জরুরি রক্তদান কর্মসূচি পরিচালনা এবং মুমূর্ষু রোগীদের পাশে দাঁড়ানো।',
    en: 'Operating emergency blood donation drives and supporting patients in critical need.',
  },
  {
    bn: 'দরিদ্র ও অসহায় মানুষের মাঝে নিয়মিত খাদ্য সহায়তা প্রদান।',
    en: 'Providing essential food assistance to underprivileged and vulnerable families.',
  },
  {
    bn: 'অসহায় ও অসুস্থ মানুষের চিকিৎসা ও ওষুধ সহায়তা প্রদান।',
    en: 'Extending medical treatment and medicine support to sick and needy individuals.',
  },
  {
    bn: 'স্বেচ্ছাশ্রমে গ্রামীণ রাস্তাঘাট, মসজিদ ও সামাজিক অবকাঠামো উন্নয়নমূলক কাজ পরিচালনা।',
    en: 'Conducting volunteer-led community pathway paving, mosque, and social infrastructure repairs.',
  },
  {
    bn: 'বন্যা, ঘূর্ণিঝড়সহ বিভিন্ন প্রাকৃতিক দুর্যোগে ক্ষতিগ্রস্ত মানুষের পাশে দাঁড়ানো।',
    en: 'Standing beside families affected by floods, cyclones, and natural disasters.',
  },
  {
    bn: 'সমাজে ভ্রাতৃত্ব, নৈতিকতা ও ইসলামী মূল্যবোধ প্রতিষ্ঠা।',
    en: 'Fostering brotherhood, moral integrity, and Islamic values in the community.',
  },
  {
    bn: 'যুবসমাজকে মাদক ও সামাজিক অপরাধ থেকে দূরে রাখতে সচেতনতা তৈরি।',
    en: 'Raising awareness to protect youth from drugs and social vices.',
  },
  {
    bn: 'মানবিক ও সামাজিক উন্নয়নমূলক দীর্ঘমেয়াদী কার্যক্রম পরিচালনা।',
    en: 'Conducting sustainable humanitarian and community development initiatives.',
  },
];

export const CORE_VALUES = [
  {
    titleBn: 'আমানত ও স্বচ্ছতা',
    titleEn: 'Trust & Transparency',
    descBn: 'প্রতিটি সদস্য সঞ্চয় ও মানবিক অনুদানের হিসাব সর্বসাধারণের জন্য উন্মুক্ত রাখা হয়।',
    descEn: 'Monthly member contributions and every expenditure are maintained openly for accountability.',
  },
  {
    titleBn: 'অরাজনৈতিক ও অলাভজনক',
    titleEn: 'Non-Political & Non-Profit',
    descBn: 'দল-মত নির্বিশেষে কেবল মানবিক প্রয়োজন ও নৈতিক দায়িত্ববোধ থেকে সেবা প্রদান।',
    descEn: 'Serving people strictly based on humanitarian need without political affiliation.',
  },
  {
    titleBn: 'সম্মান ও গোপনীয়তা',
    titleEn: 'Dignity & Privacy',
    descBn: 'সহায়তাগ্রহীতা ও দাতাদের আত্মসম্মান এবং ব্যক্তিগত তথ্যের গোপনীয়তা সর্বোচ্চ গুরুত্ব পায়।',
    descEn: 'Preserving the dignity of recipients and privacy of donors at every step.',
  },
  {
    titleBn: 'ভ্রাতৃত্ব ও ঐক্য',
    titleEn: 'Brotherhood & Unity',
    descBn: 'যুবসমাজ ও প্রবাসীদের ঐক্যবদ্ধ প্রচেষ্টায় সমাজের কল্যাণে নিরলসভাবে কাজ করা।',
    descEn: 'Uniting local youth and expatriates in continuous community welfare service.',
  },
];

const DESIGNATIONS: Record<string, { bn: string; en: string }> = {
  সভাপতি: { bn: 'সভাপতি', en: 'President' },
  ক্যাশিয়ার: { bn: 'ক্যাশিয়ার', en: 'Cashier' },
  'হিসাবরক্ষক ও প্রযুক্তি বিষয়ক দায়িত্বপ্রাপ্ত': {
    bn: 'হিসাবরক্ষক ও প্রযুক্তি বিষয়ক দায়িত্বপ্রাপ্ত',
    en: 'Accountant & Technical Coordinator',
  },
  'কার্যক্রম সমন্বয়কারী': {
    bn: 'কার্যক্রম সমন্বয়কারী (কার্যক্রম পরিচালনা ও সমন্বয়ের দায়িত্বে)',
    en: 'Activity Coordinator (managing & coordinating organizational activities)',
  },
};

export function formatDesignation(raw: string, lang: Language): string {
  const trimmed = raw.trim();
  const match = DESIGNATIONS[trimmed];
  if (!match) return trimmed;
  return lang === 'bn' ? match.bn : match.en;
}

export const ACTIVE_ADVISORY_DESIGNATION = 'সক্রিয় ও উপদেষ্টা সদস্য';
