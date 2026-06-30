import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { eventApi } from '@/services/event.service';
import { formatDate, formatCurrency } from '@/lib/utils';

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
};

const stagger = {
  animate: { transition: { staggerChildren: 0.1 } },
};

export default function LandingPage() {
  const { data: featuredEvents } = useQuery({
    queryKey: ['featured-events'],
    queryFn: eventApi.getFeatured,
  });

  const { data: upcomingEvents } = useQuery({
    queryKey: ['upcoming-events'],
    queryFn: () => eventApi.getUpcoming(),
  });

  return (
    <div>
      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-grid" />
        <div className="absolute inset-0 bg-glow" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <motion.div variants={stagger} initial="initial" animate="animate" className="max-w-3xl">
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-500/10 border border-primary-500/20 mb-8">
              <span className="w-2 h-2 rounded-full bg-primary-400 animate-pulse-soft" />
              <span className="text-sm text-primary-300">Trusted by 10,000+ event organizers</span>
            </motion.div>
            <motion.h1 variants={fadeUp} className="text-5xl md:text-7xl lg:text-8xl font-heading font-bold leading-tight mb-6">
              Create
              <br />
              <span className="gradient-text">Unforgettable</span>
              <br />
              Events
            </motion.h1>
            <motion.p variants={fadeUp} className="text-lg md:text-xl text-white/50 leading-relaxed mb-10 max-w-xl">
              The enterprise platform to create, manage, and scale events. 
              From ticketing to check-in, we handle everything.
            </motion.p>
            <motion.div variants={fadeUp} className="flex flex-wrap gap-4">
              <Link to="/register" className="btn-primary text-lg px-8 py-4">
                Start Free Trial
              </Link>
              <Link to="/events" className="btn-secondary text-lg px-8 py-4">
                Browse Events
              </Link>
            </motion.div>
          </motion.div>
        </div>
        {/* Decorative elements */}
        <div className="absolute top-1/4 right-0 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-secondary-500/10 rounded-full blur-3xl" />
      </section>

      {/* Stats */}
      <section className="relative py-20 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { label: 'Events Hosted', value: '10,000+' },
              { label: 'Active Users', value: '50,000+' },
              { label: 'Tickets Sold', value: '1M+' },
              { label: 'Countries', value: '150+' },
            ].map((stat, i) => (
              <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                className="text-center">
                <div className="text-3xl md:text-4xl font-heading font-bold gradient-text mb-2">{stat.value}</div>
                <div className="text-sm text-white/40">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Events */}
      <section className="relative py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="flex items-end justify-between mb-12">
            <div>
              <h2 className="section-heading">Featured Events</h2>
              <p className="text-white/40">Discover the most popular events</p>
            </div>
            <Link to="/events" className="btn-ghost text-sm hidden sm:inline-flex">View All →</Link>
          </motion.div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredEvents?.slice(0, 6).map((event, i) => (
              <motion.div key={event.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                <Link to={`/events/${event.slug}`} className="group block glass-card overflow-hidden">
                  <div className="aspect-[16/9] bg-surface-lighter relative overflow-hidden">
                    {event.banner ? (
                      <img src={event.banner} alt={event.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white/10 text-6xl">🎪</div>
                    )}
                    <div className="absolute top-3 left-3">
                      <span className="chip bg-primary-500/20 text-primary-300 border-primary-500/30">{event.category}</span>
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="font-semibold text-lg mb-2 group-hover:text-primary-400 transition-colors line-clamp-1">{event.title}</h3>
                    <p className="text-sm text-white/40 mb-4 line-clamp-2">{event.shortDescription || event.description}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm text-white/40">
                        <span>📅</span>
                        <span>{formatDate(event.startDate)}</span>
                      </div>
                      <div className="text-sm font-semibold text-primary-400">
                        {event.tickets?.[0]?.price ? `From ${formatCurrency(event.tickets[0].price)}` : 'Free'}
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="relative py-20 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <h2 className="section-heading">Everything you need</h2>
            <p className="text-white/40 max-w-xl mx-auto">Powerful tools to create, manage, and grow your events</p>
          </motion.div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { title: 'Smart Ticketing', desc: 'Dynamic pricing, coupons, and multi-tier tickets with real-time availability', icon: '🎟️' },
              { title: 'QR Check-in', desc: 'Fast contactless check-in with QR scanning and live attendance tracking', icon: '📱' },
              { title: 'Analytics', desc: 'Real-time dashboard with revenue, attendance, and engagement metrics', icon: '📊' },
              { title: 'Speaker Management', desc: 'Manage speakers, sessions, and agenda with ease', icon: '🎤' },
              { title: 'Email Notifications', desc: 'Automated confirmations, reminders, and updates', icon: '📧' },
              { title: 'Payment Processing', desc: 'Secure payments via Stripe and Razorpay', icon: '💳' },
            ].map((feature, i) => (
              <motion.div key={feature.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="glass-card p-6 group hover:border-primary-500/20">
                <div className="text-3xl mb-4">{feature.icon}</div>
                <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-sm text-white/40">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-20 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
            className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary-500/10 via-surface-light to-secondary-500/10 border border-white/5 p-12 text-center">
            <div className="absolute inset-0 bg-grid opacity-30" />
            <div className="relative">
              <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">Ready to get started?</h2>
              <p className="text-white/40 mb-8 max-w-md mx-auto">Join thousands of organizers and create your first event today.</p>
              <Link to="/register" className="btn-primary text-lg px-10 py-4">
                Create Free Account
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
