import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ActivityCard } from '../components/ActivityCard';
import { useAppContext } from '../context/AppContext';
import type { Activity } from '../types';
import { ACTIVITY_CATEGORIES, pick } from '../utils/format';

export function ActivitiesPage() {
  const { lang, navigate } = useAppContext();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        setLoading(true);
        const res = await fetch('/api/public/activities');
        if (!res.ok) throw new Error('Failed to load activities');
        const data = await res.json();
        if (active) setActivities(data.activities || []);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Error loading activities');
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  const filtered = activities.filter((act) => {
    if (selectedCategory !== 'all' && act.category !== selectedCategory) return false;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      return (
        act.titleBn.toLowerCase().includes(q) ||
        act.titleEn.toLowerCase().includes(q) ||
        act.summaryBn.toLowerCase().includes(q) ||
        act.location.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-wider text-[#B45309]">
            {pick(lang, 'মানবিক প্রকল্প ও কার্যক্রম', 'HUMANITARIAN PROJECTS')}
          </p>
          <h1 className="text-3xl font-bold text-[#1C1917]">
            {pick(lang, 'আমাদের সকল কার্যক্রম', 'Our Activities & Programs')}
          </h1>
          <p className="text-sm text-stone-600">
            {pick(
              lang,
              'রক্তদান, খাদ্য সহায়তা, ফজর ক্যাম্পেইন ও উন্নয়নমূলক প্রতিটি কাজের সবগুলো ছবি স্লাইড আকারে দেখুন।',
              'Swipe or browse through every program’s multi-photo slides across blood donation, relief, and community development.'
            )}
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={pick(lang, 'কার্যক্রম খুঁজুন...', 'Search activities...')}
            className="w-full pl-9 pr-3 py-2 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#14532D]"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
            selectedCategory === 'all'
              ? 'bg-[#14532D] text-white'
              : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
          }`}
        >
          {pick(lang, 'সকল বিভাগ', 'All Categories')}
        </button>
        {Object.entries(ACTIVITY_CATEGORIES)
          .filter(([key]) => activities.some((a) => a.category === key))
          .map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSelectedCategory(key)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                selectedCategory === key
                  ? 'bg-[#14532D] text-white'
                  : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
              }`}
            >
              {pick(lang, label.bn, label.en)}
            </button>
          ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-96 bg-stone-200 rounded-xl" />
          ))}
        </div>
      ) : error ? (
        <div className="p-8 bg-red-50 border border-red-200 rounded-xl text-sm text-red-800">{error}</div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center bg-white border border-stone-200 rounded-xl text-stone-500 text-sm">
          {pick(lang, 'এই বিভাগে কোনো কার্যক্রম পাওয়া যায়নি।', 'No activities matched your search.')}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((act) => (
            <ActivityCard
              key={act.id}
              activity={act}
              lang={lang}
              onOpen={(slug) => navigate(`/activities/${slug}`)}
              showFeaturedLabel={true}
              variant="white"
            />
          ))}
        </div>
      )}
    </div>
  );
}
