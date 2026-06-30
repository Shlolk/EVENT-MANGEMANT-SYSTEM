import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { eventApi } from '@/services/event.service';
import { reviewApi } from '@/services';
import { formatDate, formatCurrency, getStatusColor } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import toast from 'react-hot-toast';

export default function EventDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const { data: event, isLoading } = useQuery({
    queryKey: ['event', slug],
    queryFn: () => eventApi.getBySlug(slug!),
    enabled: !!slug,
  });

  const { data: reviewData } = useQuery({
    queryKey: ['reviews', event?.id],
    queryFn: () => reviewApi.getByEvent(event!.id),
    enabled: !!event?.id,
  });

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="animate-pulse space-y-6">
          <div className="h-64 bg-surface-lighter rounded-2xl" />
          <div className="h-8 bg-surface-lighter rounded w-1/2" />
          <div className="h-4 bg-surface-lighter rounded w-3/4" />
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold mb-4">Event not found</h1>
        <Link to="/events" className="btn-primary">Browse Events</Link>
      </div>
    );
  }

  const handleBook = () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to book tickets');
      navigate(`/login?redirect=/events/${slug}`);
      return;
    }
    navigate(`/book/${event.id}`);
  };

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative h-[50vh] md:h-[60vh] overflow-hidden">
        {event.banner ? (
          <img src={event.banner} alt={event.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary-500/20 to-secondary-500/20 flex items-center justify-center text-8xl">
            🎪
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/50 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-wrap gap-2 mb-4">
              <span className={`chip ${getStatusColor(event.status)}`}>{event.status}</span>
              <span className="chip bg-primary-500/20 text-primary-300 border-primary-500/30">{event.category}</span>
            </div>
            <h1 className="text-3xl md:text-5xl font-heading font-bold mb-2">{event.title}</h1>
            <p className="text-lg text-white/60">{formatDate(event.startDate)} • {event.venue?.city || 'Online'}</p>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-8">
            {/* About */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <h2 className="text-2xl font-heading font-bold mb-4">About this event</h2>
              <p className="text-white/60 leading-relaxed whitespace-pre-line">{event.description}</p>
            </motion.div>

            {/* Agenda */}
            {event.agenda && event.agenda.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                <h2 className="text-2xl font-heading font-bold mb-4">Agenda</h2>
                <div className="space-y-3">
                  {(event.agenda as any[]).map((item, i) => (
                    <div key={i} className="glass-card p-4 flex gap-4">
                      <div className="text-sm font-semibold text-primary-400 min-w-[60px]">{item.time}</div>
                      <div>
                        <h4 className="font-medium mb-1">{item.title}</h4>
                        {item.description && <p className="text-sm text-white/40">{item.description}</p>}
                        {item.speaker && <p className="text-xs text-white/30 mt-1">by {item.speaker}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Speakers */}
            {event.speakers && event.speakers.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <h2 className="text-2xl font-heading font-bold mb-4">Speakers</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  {event.speakers.map((speaker) => (
                    <div key={speaker.id} className="glass-card p-5 flex items-start gap-4">
                      <div className="w-14 h-14 rounded-full bg-primary-500/20 flex-shrink-0 flex items-center justify-center overflow-hidden">
                        {speaker.photo ? (
                          <img src={speaker.photo} alt={speaker.name} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-lg font-semibold text-primary-300">{speaker.name.charAt(0)}</span>
                        )}
                      </div>
                      <div>
                        <h4 className="font-semibold">{speaker.name}</h4>
                        {speaker.designation && <p className="text-sm text-white/40">{speaker.designation}</p>}
                        {speaker.company && <p className="text-xs text-white/30">{speaker.company}</p>}
                        <p className="text-sm text-primary-400 mt-1">{speaker.topic}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Venue */}
            {event.venue && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                <h2 className="text-2xl font-heading font-bold mb-4">Venue</h2>
                <div className="glass-card p-6">
                  <h3 className="font-semibold text-lg mb-2">{event.venue.name}</h3>
                  <p className="text-white/40">{event.venue.address}, {event.venue.city}, {event.venue.country}</p>
                  {event.venue.capacity && <p className="text-sm text-white/30 mt-2">Capacity: {event.venue.capacity} people</p>}
                  {event.venue.mapUrl && (
                    <a href={event.venue.mapUrl} target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm text-primary-400 hover:text-primary-300 mt-3">
                      View on map →
                    </a>
                  )}
                </div>
              </motion.div>
            )}

            {/* FAQ */}
            {event.faqs && (event.faqs as any[]).length > 0 && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                <h2 className="text-2xl font-heading font-bold mb-4">FAQs</h2>
                <div className="space-y-3">
                  {(event.faqs as any[]).map((faq, i) => (
                    <details key={i} className="glass-card group">
                      <summary className="p-4 cursor-pointer font-medium flex items-center justify-between">
                        {faq.question}
                        <svg className="w-4 h-4 text-white/40 group-open:rotate-180 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </summary>
                      <p className="px-4 pb-4 text-sm text-white/40">{faq.answer}</p>
                    </details>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Reviews */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
              <h2 className="text-2xl font-heading font-bold mb-4">
                Reviews {reviewData?.stats?.total ? `(${reviewData.stats.total})` : ''}
              </h2>
              {reviewData?.reviews?.length > 0 ? (
                <div className="space-y-4">
                  {reviewData.reviews.map((review: any) => (
                    <div key={review.id} className="glass-card p-4">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 rounded-full bg-primary-500/20 flex items-center justify-center text-xs font-medium">
                          {review.user?.firstName?.charAt(0)}{review.user?.lastName?.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-medium">{review.user?.firstName} {review.user?.lastName}</p>
                          <div className="flex text-yellow-400 text-xs">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</div>
                        </div>
                      </div>
                      {review.comment && <p className="text-sm text-white/40">{review.comment}</p>}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-white/40 text-sm">No reviews yet</p>
              )}
            </motion.div>
          </div>

          {/* Sidebar - Tickets */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-4">
              <div className="glass-card p-6">
                <h3 className="font-semibold text-lg mb-4">Tickets</h3>
                <div className="space-y-3">
                  {event.tickets?.filter(t => t.isActive).map((ticket) => (
                    <div key={ticket.id} className="flex items-center justify-between p-3 rounded-lg bg-surface border border-white/5">
                      <div>
                        <p className="font-medium text-sm">{ticket.name}</p>
                        <p className="text-xs text-white/40">{ticket.available} left</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-primary-400">
                          {ticket.type === 'FREE' ? 'Free' : formatCurrency(ticket.price)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {event.status === 'PUBLISHED' ? (
                  <button onClick={handleBook} className="btn-primary w-full mt-4">
                    Get Tickets
                  </button>
                ) : (
                  <button disabled className="btn-primary w-full mt-4 opacity-50 cursor-not-allowed">
                    {event.status === 'CANCELLED' ? 'Cancelled' : 'Coming Soon'}
                  </button>
                )}

                <div className="mt-4 space-y-2 text-sm text-white/30">
                  <div className="flex items-center gap-2">📅 {formatDate(event.startDate)} - {formatDate(event.endDate)}</div>
                  <div className="flex items-center gap-2">⏰ {event.startTime} - {event.endTime} {event.timezone}</div>
                  {event.venue && <div className="flex items-center gap-2">📍 {event.venue.name}, {event.venue.city}</div>}
                  <div className="flex items-center gap-2">👥 {event._count?.registrations || 0} attending</div>
                </div>
              </div>

              {/* Organizer info */}
              <div className="glass-card p-4">
                <p className="text-xs text-white/30 mb-2">Organized by</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-secondary-500/20 flex items-center justify-center">
                    {event.organizer?.logo ? (
                      <img src={event.organizer.logo} alt="" className="w-full h-full object-cover rounded-full" />
                    ) : (
                      <span className="text-sm font-semibold text-secondary-300">
                        {event.organizer?.user?.firstName?.charAt(0)}{event.organizer?.user?.lastName?.charAt(0)}
                      </span>
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{event.organizer?.companyName || `${event.organizer?.user?.firstName} ${event.organizer?.user?.lastName}`}</p>
                    <p className="text-xs text-white/40">{event.organizer?.isVerified ? '✓ Verified' : 'Organizer'}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
