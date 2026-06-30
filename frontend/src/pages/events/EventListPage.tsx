import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { eventApi } from '@/services/event.service';
import { categoryApi } from '@/services';
import { formatDate, formatCurrency } from '@/lib/utils';

const categories = ['All', 'CONFERENCE', 'WORKSHOP', 'SEMINAR', 'CONCERT', 'FESTIVAL', 'TECHNOLOGY', 'BUSINESS', 'MUSIC', 'ART', 'HEALTH'];

export default function EventListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'date');
  const [page, setPage] = useState(parseInt(searchParams.get('page') || '1'));

  const { data, isLoading } = useQuery({
    queryKey: ['events', { search, category, sortBy, page }],
    queryFn: () => eventApi.getAll({ search, category: category || undefined, sortBy, page, limit: 12 }),
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-4xl font-heading font-bold mb-2">Discover Events</h1>
        <p className="text-white/40">Find and book amazing events near you</p>
      </motion.div>

      {/* Search & Filters */}
      <div className="glass-card p-4 mb-8 space-y-4">
        <div className="flex gap-4">
          <div className="flex-1">
            <input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="input-field" placeholder="Search events..." />
          </div>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="input-field w-auto">
            <option value="date">Date</option>
            <option value="popularity">Popularity</option>
            <option value="title">Name</option>
          </select>
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button key={cat} onClick={() => { setCategory(cat === 'All' ? '' : cat); setPage(1); }}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all border
                ${(category === cat || (cat === 'All' && !category))
                  ? 'bg-primary-500/20 text-primary-300 border-primary-500/30'
                  : 'bg-surface-light text-white/40 border-white/5 hover:border-white/20 hover:text-white'}`}>
              {cat === 'All' ? 'All Events' : cat.charAt(0) + cat.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="glass-card overflow-hidden animate-pulse">
              <div className="aspect-[16/9] bg-surface-lighter" />
              <div className="p-5 space-y-3">
                <div className="h-4 bg-surface-lighter rounded w-3/4" />
                <div className="h-3 bg-surface-lighter rounded w-full" />
                <div className="h-3 bg-surface-lighter rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data?.events.map((event, i) => (
              <motion.div key={event.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Link to={`/events/${event.slug}`} className="group block glass-card overflow-hidden">
                  <div className="aspect-[16/9] bg-surface-lighter overflow-hidden">
                    {event.banner ? (
                      <img src={event.banner} alt={event.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl text-white/10">🎪</div>
                    )}
                    <div className="absolute top-3 left-3">
                      <span className="chip bg-primary-500/20 text-primary-300 border-primary-500/30">{event.category}</span>
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="font-semibold text-lg mb-2 group-hover:text-primary-400 transition-colors line-clamp-1">{event.title}</h3>
                    <p className="text-sm text-white/40 mb-3 line-clamp-2">{event.shortDescription || event.description}</p>
                    <div className="flex items-center gap-3 text-sm text-white/40">
                      <span>📅 {formatDate(event.startDate)}</span>
                      {event.venue && <span>📍 {event.venue.city}</span>}
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-xs text-white/30">{event._count?.registrations || 0} attending</span>
                      <span className="text-sm font-semibold text-primary-400">
                        {event.tickets?.[0]?.price ? `From ${formatCurrency(event.tickets[0].price)}` : 'Free'}
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          {data?.meta && data.meta.totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-12">
              {[...Array(data.meta.totalPages)].map((_, i) => (
                <button key={i} onClick={() => setPage(i + 1)}
                  className={`w-10 h-10 rounded-lg text-sm font-medium transition-all border
                    ${page === i + 1 ? 'bg-primary-500/20 text-primary-300 border-primary-500/30' : 'bg-surface-light text-white/40 border-white/5 hover:border-white/20'}`}>
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
