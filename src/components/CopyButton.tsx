import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import type { Language } from '../types';
import { pick } from '../utils/format';

interface CopyButtonProps {
  value: string;
  lang: Language;
  variant?: 'light' | 'dark';
}

export function CopyButton({ value, lang, variant = 'light' }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const styles =
    variant === 'dark'
      ? 'bg-emerald-900/70 hover:bg-emerald-800 text-emerald-100 border-emerald-700/80'
      : 'bg-[#F9F8F4] hover:bg-stone-200 text-[#14532D] border-stone-200';

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${styles}`}
    >
      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
      <span>{copied ? pick(lang, 'কপি হয়েছে', 'Copied') : pick(lang, 'কপি করুন', 'Copy')}</span>
    </button>
  );
}
