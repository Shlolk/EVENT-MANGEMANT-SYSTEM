import { PrismaClient, UserRole, EventStatus, TicketType, EventCategory } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing data
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.checkIn.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.registration.deleteMany();
  await prisma.review.deleteMany();
  await prisma.attachment.deleteMany();
  await prisma.sponsor.deleteMany();
  await prisma.speaker.deleteMany();
  await prisma.ticket.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.event.deleteMany();
  await prisma.venue.deleteMany();
  await prisma.organizer.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  const password = await bcrypt.hash('Password123!', 12);

  // Create users
  const admin = await prisma.user.create({
    data: {
      email: 'admin@eventhub.com',
      password,
      firstName: 'System',
      lastName: 'Admin',
      role: 'ADMINISTRATOR',
      isVerified: true,
    },
  });

  const organizers = await Promise.all([
    prisma.user.create({
      data: { email: 'sarah@techconf.com', password, firstName: 'Sarah', lastName: 'Chen', role: 'ORGANIZER', isVerified: true },
    }),
    prisma.user.create({
      data: { email: 'marcus@events.com', password, firstName: 'Marcus', lastName: 'Williams', role: 'ORGANIZER', isVerified: true },
    }),
    prisma.user.create({
      data: { email: 'emma@creativestudio.com', password, firstName: 'Emma', lastName: 'Rodriguez', role: 'ORGANIZER', isVerified: true },
    }),
    prisma.user.create({
      data: { email: 'raj@musical.com', password, firstName: 'Raj', lastName: 'Patel', role: 'ORGANIZER', isVerified: true },
    }),
    prisma.user.create({
      data: { email: 'alex@summit.com', password, firstName: 'Alex', lastName: 'Thompson', role: 'ORGANIZER', isVerified: true },
    }),
  ]);

  // Create organizer profiles
  const orgProfiles = await Promise.all([
    prisma.organizer.create({ data: { userId: organizers[0].id, companyName: 'TechConf Inc.', description: 'Leading technology conference organizer', isVerified: true } }),
    prisma.organizer.create({ data: { userId: organizers[1].id, companyName: 'Marcus Events', description: 'Premium event management company', isVerified: true } }),
    prisma.organizer.create({ data: { userId: organizers[2].id, companyName: 'Creative Studio', description: 'Art and design event curator', isVerified: true } }),
    prisma.organizer.create({ data: { userId: organizers[3].id, companyName: 'Musical India', description: 'Music festival organizer', isVerified: true } }),
    prisma.organizer.create({ data: { userId: organizers[4].id, companyName: 'Global Summit Group', description: 'International business summit organizer', isVerified: true } }),
  ]);

  // Create attendees
  const attendeeData = [
    { firstName: 'John', lastName: 'Doe', email: 'john@example.com' },
    { firstName: 'Jane', lastName: 'Smith', email: 'jane@example.com' },
    { firstName: 'Michael', lastName: 'Johnson', email: 'michael@example.com' },
    { firstName: 'Emily', lastName: 'Brown', email: 'emily@example.com' },
    { firstName: 'David', lastName: 'Wilson', email: 'david@example.com' },
    { firstName: 'Sophia', lastName: 'Martinez', email: 'sophia@example.com' },
    { firstName: 'James', lastName: 'Anderson', email: 'james@example.com' },
    { firstName: 'Olivia', lastName: 'Taylor', email: 'olivia@example.com' },
    { firstName: 'Robert', lastName: 'Thomas', email: 'robert@example.com' },
    { firstName: 'Ava', lastName: 'Jackson', email: 'ava@example.com' },
  ];

  const attendees = await Promise.all(
    attendeeData.map((a) =>
      prisma.user.create({
        data: { ...a, password, role: 'ATTENDEE', isVerified: true },
      })
    )
  );

  // Create categories
  const categories = await Promise.all([
    prisma.category.create({ data: { name: 'Technology', slug: 'technology', icon: '💻', color: '#5B5CEB', sortOrder: 1 } }),
    prisma.category.create({ data: { name: 'Business', slug: 'business', icon: '💼', color: '#7C3AED', sortOrder: 2 } }),
    prisma.category.create({ data: { name: 'Music', slug: 'music', icon: '🎵', color: '#22C55E', sortOrder: 3 } }),
    prisma.category.create({ data: { name: 'Art', slug: 'art', icon: '🎨', color: '#F59E0B', sortOrder: 4 } }),
    prisma.category.create({ data: { name: 'Health', slug: 'health', icon: '🏥', color: '#EF4444', sortOrder: 5 } }),
    prisma.category.create({ data: { name: 'Education', slug: 'education', icon: '📚', color: '#EC4899', sortOrder: 6 } }),
  ]);

  // Create venues
  const venues = await Promise.all([
    prisma.venue.create({ data: { name: 'San Francisco Convention Center', address: '747 Howard St', city: 'San Francisco', state: 'CA', country: 'USA', capacity: 5000, amenities: ['WiFi', 'Parking', 'Catering'] } }),
    prisma.venue.create({ data: { name: 'Madison Square Garden', address: '4 Pennsylvania Plaza', city: 'New York', state: 'NY', country: 'USA', capacity: 20000, amenities: ['WiFi', 'Parking', 'AC'] } }),
    prisma.venue.create({ data: { name: 'The O2 Arena', address: 'Peninsula Square', city: 'London', country: 'UK', capacity: 20000, amenities: ['WiFi', 'Public Transport'] } }),
    prisma.venue.create({ data: { name: 'Mumbai Exhibition Centre', address: 'Goregaon East', city: 'Mumbai', state: 'Maharashtra', country: 'India', capacity: 10000, amenities: ['Parking', 'Catering', 'WiFi'] } }),
    prisma.venue.create({ data: { name: 'Berlin Congress Center', address: 'Alexanderplatz', city: 'Berlin', country: 'Germany', capacity: 8000, amenities: ['WiFi', 'Translation', 'Catering'] } }),
  ]);

  // Create events with tickets
  const eventConfigs = [
    { title: 'TechConf 2025', desc: 'The largest technology conference bringing together innovators, developers, and tech leaders from around the globe. Featuring keynotes from industry giants, hands-on workshops, and networking opportunities.', category: 'TECHNOLOGY' as EventCategory, orgIdx: 0, venueIdx: 0, date: new Date('2025-09-15'), isFeatured: true, tickets: [
      { type: 'VIP' as TicketType, name: 'VIP Pass', price: 999, qty: 100 },
      { type: 'PREMIUM' as TicketType, name: 'Premium Pass', price: 599, qty: 300 },
      { type: 'GENERAL' as TicketType, name: 'General Admission', price: 299, qty: 1000 },
      { type: 'STUDENT' as TicketType, name: 'Student Pass', price: 149, qty: 200 },
    ]},
    { title: 'AI & Machine Learning Summit', desc: 'Deep dive into artificial intelligence, machine learning, and data science. Learn from top researchers and practitioners about the latest advancements in AI technology.', category: 'TECHNOLOGY' as EventCategory, orgIdx: 0, venueIdx: 0, date: new Date('2025-10-20'), isFeatured: true, tickets: [
      { type: 'VIP' as TicketType, name: 'VIP Access', price: 799, qty: 50 },
      { type: 'GENERAL' as TicketType, name: 'Standard', price: 399, qty: 500 },
      { type: 'EARLY_BIRD' as TicketType, name: 'Early Bird', price: 249, qty: 200 },
    ]},
    { title: 'Startup Founders Meetup', desc: 'Connect with fellow entrepreneurs, investors, and mentors. Pitch your ideas, get feedback, and find your next co-founder at this exclusive networking event.', category: 'BUSINESS' as EventCategory, orgIdx: 1, venueIdx: 1, date: new Date('2025-08-12'), tickets: [
      { type: 'GENERAL' as TicketType, name: 'General Entry', price: 49, qty: 200 },
      { type: 'VIP' as TicketType, name: 'VIP Networking', price: 149, qty: 50 },
    ]},
    { title: 'Global Business Forum', desc: 'Annual gathering of business leaders, policymakers, and industry experts discussing global economic trends, trade, and innovation.', category: 'BUSINESS' as EventCategory, orgIdx: 4, venueIdx: 4, date: new Date('2025-11-05'), isFeatured: true, tickets: [
      { type: 'VIP' as TicketType, name: 'Executive Pass', price: 1500, qty: 100 },
      { type: 'PREMIUM' as TicketType, name: 'Business Pass', price: 800, qty: 300 },
      { type: 'GENERAL' as TicketType, name: 'Standard', price: 400, qty: 600 },
    ]},
    { title: 'Neon Nights Music Festival', desc: 'A spectacular fusion of electronic music, light shows, and immersive art installations. Featuring world-renowned DJs and producers across multiple stages.', category: 'MUSIC' as EventCategory, orgIdx: 3, venueIdx: 3, date: new Date('2025-12-20'), isFeatured: true, tickets: [
      { type: 'VIP' as TicketType, name: 'VIP Experience', price: 299, qty: 200 },
      { type: 'GENERAL' as TicketType, name: 'General Admission', price: 99, qty: 2000 },
      { type: 'STUDENT' as TicketType, name: 'Student', price: 59, qty: 500 },
    ]},
    { title: 'Classical Music Evening', desc: 'An enchanting evening of classical masterpieces performed by the City Philharmonic Orchestra. Experience Mozart, Beethoven, and Tchaikovsky in a stunning venue.', category: 'MUSIC' as EventCategory, orgIdx: 3, venueIdx: 2, date: new Date('2025-07-18'), tickets: [
      { type: 'VIP' as TicketType, name: 'Premium Seating', price: 199, qty: 100 },
      { type: 'GENERAL' as TicketType, name: 'Standard', price: 79, qty: 500 },
    ]},
    { title: 'Modern Art Exhibition', desc: 'Curated collection of contemporary art from emerging and established artists. Paintings, sculptures, digital art, and immersive installations.', category: 'ART' as EventCategory, orgIdx: 2, venueIdx: 1, date: new Date('2025-06-10'), isFeatured: true, tickets: [
      { type: 'VIP' as TicketType, name: 'VIP Preview', price: 89, qty: 100 },
      { type: 'GENERAL' as TicketType, name: 'General Entry', price: 29, qty: 1000 },
      { type: 'FREE' as TicketType, name: 'Free Entry (Students)', price: 0, qty: 200 },
    ]},
    { title: 'Design Thinking Workshop', desc: 'Hands-on workshop on design thinking methodologies. Learn user research, ideation, prototyping, and testing in this interactive session.', category: 'WORKSHOP' as EventCategory, orgIdx: 2, venueIdx: 0, date: new Date('2025-05-22'), tickets: [
      { type: 'GENERAL' as TicketType, name: 'Workshop Fee', price: 199, qty: 50 },
      { type: 'EARLY_BIRD' as TicketType, name: 'Early Bird', price: 149, qty: 25 },
    ]},
    { title: 'Health & Wellness Retreat', desc: 'A weekend retreat focused on mental health, yoga, meditation, and holistic wellness. Recharge and reconnect with yourself.', category: 'HEALTH' as EventCategory, orgIdx: 1, venueIdx: 1, date: new Date('2025-08-25'), tickets: [
      { type: 'VIP' as TicketType, name: 'All-Inclusive', price: 599, qty: 50 },
      { type: 'GENERAL' as TicketType, name: 'Day Pass', price: 149, qty: 200 },
    ]},
    { title: 'Web Development Bootcamp', desc: 'Intensive 3-day bootcamp covering modern web development with React, Node.js, TypeScript, and cloud deployment. Build a full-stack application from scratch.', category: 'EDUCATION' as EventCategory, orgIdx: 0, venueIdx: 0, date: new Date('2025-07-08'), tickets: [
      { type: 'GENERAL' as TicketType, name: 'Bootcamp Pass', price: 499, qty: 100 },
      { type: 'STUDENT' as TicketType, name: 'Student Discount', price: 299, qty: 50 },
    ]},
    { title: 'Photography Masterclass', desc: 'Learn professional photography techniques from award-winning photographers. Covers portrait, landscape, and commercial photography.', category: 'WORKSHOP' as EventCategory, orgIdx: 2, venueIdx: 2, date: new Date('2025-09-30'), tickets: [
      { type: 'GENERAL' as TicketType, name: 'Masterclass', price: 249, qty: 30 },
    ]},
    { title: 'Data Science Conference', desc: 'Comprehensive conference on data science, big data analytics, and business intelligence. Featuring case studies from leading companies.', category: 'CONFERENCE' as EventCategory, orgIdx: 0, venueIdx: 0, date: new Date('2026-01-15'), tickets: [
      { type: 'VIP' as TicketType, name: 'VIP', price: 699, qty: 80 },
      { type: 'GENERAL' as TicketType, name: 'Standard', price: 349, qty: 400 },
    ]},
    { title: 'Food & Wine Festival', desc: 'Gourmet food tasting, wine pairing sessions, cooking demonstrations by celebrity chefs, and live entertainment.', category: 'FOOD' as EventCategory, orgIdx: 1, venueIdx: 3, date: new Date('2025-10-05'), isFeatured: true, tickets: [
      { type: 'VIP' as TicketType, name: 'VIP Tasting', price: 199, qty: 100 },
      { type: 'GENERAL' as TicketType, name: 'General', price: 79, qty: 500 },
    ]},
    { title: 'Cybersecurity Summit', desc: 'Expert-led sessions on cybersecurity threats, defense strategies, compliance, and emerging technologies in security.', category: 'CONFERENCE' as EventCategory, orgIdx: 4, venueIdx: 4, date: new Date('2025-11-20'), tickets: [
      { type: 'GENERAL' as TicketType, name: 'Standard', price: 449, qty: 300 },
      { type: 'VIP' as TicketType, name: 'VIP', price: 899, qty: 50 },
    ]},
    { title: 'Yoga & Meditation Camp', desc: 'A 5-day immersive camp in nature with yoga sessions, meditation workshops, healthy meals, and wellness activities.', category: 'HEALTH' as EventCategory, orgIdx: 1, venueIdx: 2, date: new Date('2025-06-20'), tickets: [
      { type: 'GENERAL' as TicketType, name: 'Full Camp', price: 399, qty: 60 },
      { type: 'STUDENT' as TicketType, name: 'Student', price: 249, qty: 20 },
    ]},
    { title: 'Tech for Good Hackathon', desc: '48-hour hackathon to build technology solutions for social impact. Open to developers, designers, and innovators.', category: 'TECHNOLOGY' as EventCategory, orgIdx: 0, venueIdx: 0, date: new Date('2025-08-08'), tickets: [
      { type: 'FREE' as TicketType, name: 'Participant', price: 0, qty: 200 },
    ]},
    { title: 'International Film Festival', desc: 'Showcasing independent films from around the world. Includes director Q&A sessions, workshops, and award ceremony.', category: 'ART' as EventCategory, orgIdx: 2, venueIdx: 1, date: new Date('2025-12-01'), tickets: [
      { type: 'VIP' as TicketType, name: 'Festival Pass', price: 299, qty: 100 },
      { type: 'GENERAL' as TicketType, name: 'Day Pass', price: 49, qty: 1000 },
    ]},
    { title: 'Blockchain & Web3 Conference', desc: 'Explore the future of decentralized technology, blockchain applications, cryptocurrency, and Web3 development.', category: 'TECHNOLOGY' as EventCategory, orgIdx: 4, venueIdx: 4, date: new Date('2025-10-30'), tickets: [
      { type: 'GENERAL' as TicketType, name: 'Standard', price: 399, qty: 400 },
      { type: 'EARLY_BIRD' as TicketType, name: 'Early Bird', price: 249, qty: 100 },
    ]},
    { title: 'Wine Tasting Experience', desc: 'Curated wine tasting journey featuring wines from top vineyards. Includes sommelier guidance, food pairings, and tasting notes.', category: 'FOOD' as EventCategory, orgIdx: 1, venueIdx: 2, date: new Date('2025-07-25'), tickets: [
      { type: 'VIP' as TicketType, name: 'Premium Tasting', price: 149, qty: 30 },
      { type: 'GENERAL' as TicketType, name: 'Standard', price: 69, qty: 100 },
    ]},
    { title: 'Leadership Development Program', desc: 'Intensive 2-day program for aspiring leaders. Covering strategic thinking, team management, communication, and decision-making.', category: 'BUSINESS' as EventCategory, orgIdx: 4, venueIdx: 4, date: new Date('2026-02-10'), tickets: [
      { type: 'GENERAL' as TicketType, name: 'Program Fee', price: 599, qty: 40 },
    ]},
  ];

  const createdEvents = [];
  for (const cfg of eventConfigs) {
    const event = await prisma.event.create({
      data: {
        title: cfg.title,
        slug: cfg.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Math.random().toString(36).substring(2, 5),
        description: cfg.desc,
        shortDescription: cfg.desc.substring(0, 120) + '...',
        category: cfg.category,
        status: 'PUBLISHED',
        startDate: cfg.date,
        endDate: new Date(cfg.date.getTime() + 2 * 24 * 60 * 60 * 1000),
        startTime: '09:00',
        endTime: '18:00',
        timezone: 'UTC',
        venueId: venues[cfg.venueIdx].id,
        organizerId: orgProfiles[cfg.orgIdx].id,
        isFeatured: cfg.isFeatured || false,
        tags: [cfg.category.toLowerCase(), 'featured'],
        faqs: JSON.stringify([
          { question: 'What should I bring?', answer: 'Bring your laptop, notebook, and an open mind.' },
          { question: 'Is parking available?', answer: 'Yes, parking is available on-site.' },
        ]),
        agenda: JSON.stringify([
          { time: '09:00', title: 'Registration & Welcome Coffee', description: 'Check-in and networking' },
          { time: '10:00', title: 'Opening Keynote', description: 'Welcome address by organizers' },
          { time: '11:30', title: 'Breakout Sessions', description: 'Parallel sessions by track' },
          { time: '13:00', title: 'Lunch Break', description: 'Networking lunch' },
          { time: '14:00', title: 'Workshops', description: 'Hands-on workshops' },
          { time: '16:00', title: 'Panel Discussion', description: 'Industry expert panel' },
          { time: '17:00', title: 'Networking Reception', description: 'Closing networking' },
        ]),
        maxAttendees: cfg.tickets.reduce((s, t) => s + t.qty, 0),
      },
    });

    // Create tickets for this event
    for (const t of cfg.tickets) {
      await prisma.ticket.create({
        data: {
          eventId: event.id,
          type: t.type,
          name: t.name,
          price: t.price,
          quantity: t.qty,
          available: t.qty,
          sold: 0,
          benefits: t.type === 'VIP' ? ['Priority Access', 'Exclusive Merch', 'VIP Lounge'] : ['General Entry'],
        },
      });
    }

    createdEvents.push(event);
  }

  // Create speakers for some events
  const speakers = [
    { name: 'Dr. Sarah Johnson', topic: 'The Future of AI', company: 'Google AI', designation: 'Research Lead' },
    { name: 'James Chen', topic: 'Building Scalable Systems', company: 'Netflix', designation: 'Principal Engineer' },
    { name: 'Maria Garcia', topic: 'UX Design Principles', company: 'Apple', designation: 'Design Director' },
    { name: 'David Kim', topic: 'Quantum Computing', company: 'IBM', designation: 'Senior Researcher' },
    { name: 'Priya Sharma', topic: 'Cybersecurity Best Practices', company: 'Microsoft', designation: 'Security Architect' },
    { name: 'Alex Turner', topic: 'Product Strategy', company: 'Stripe', designation: 'VP Product' },
    { name: 'Lisa Wang', topic: 'Data-Driven Decision Making', company: 'Amazon', designation: 'Data Science Lead' },
    { name: 'Robert Miller', topic: 'Leadership in Tech', company: 'Meta', designation: 'Engineering Director' },
  ];

  for (let i = 0; i < Math.min(8, createdEvents.length); i++) {
    await prisma.speaker.create({
      data: {
        eventId: createdEvents[i].id,
        name: speakers[i].name,
        topic: speakers[i].topic,
        company: speakers[i].company,
        designation: speakers[i].designation,
        bio: `${speakers[i].name} is a renowned expert with years of experience in the field.`,
        order: i + 1,
        isKeynote: i < 3,
      },
    });
  }

  // Create registrations
  for (let i = 0; i < Math.min(createdEvents.length, 10); i++) {
    const event = createdEvents[i];
    const tickets = await prisma.ticket.findMany({ where: { eventId: event.id }, take: 2 });
    if (tickets.length === 0) continue;

    for (let j = 0; j < Math.min(attendees.length, 5); j++) {
      const ticket = tickets[j % tickets.length];
      const qty = Math.floor(Math.random() * 3) + 1;
      const totalAmount = ticket.price * qty;

      const registration = await prisma.registration.create({
        data: {
          userId: attendees[j].id,
          eventId: event.id,
          ticketId: ticket.id,
          quantity: qty,
          totalAmount,
          finalAmount: totalAmount,
          status: Math.random() > 0.2 ? 'CONFIRMED' : 'CANCELLED',
          qrCode: `data:image/png;base64,mock_qr_${uuidv4()}`,
        },
      });

      if (totalAmount > 0) {
        await prisma.payment.create({
          data: {
            registrationId: registration.id,
            userId: attendees[j].id,
            provider: 'STRIPE',
            status: registration.status === 'CANCELLED' ? 'REFUNDED' : 'SUCCESSFUL',
            amount: totalAmount,
            transactionId: `pi_mock_${uuidv4().substring(0, 8)}`,
            paidAt: new Date(),
          },
        });
      }

      // Create notifications
      await prisma.notification.create({
        data: {
          userId: attendees[j].id,
          type: 'IN_APP',
          channel: 'TICKET_CONFIRMATION',
          title: 'Registration Confirmed',
          message: `You're registered for ${event.title}!`,
        },
      });
    }
  }

  // Create reviews
  for (let i = 0; i < Math.min(createdEvents.length, 8); i++) {
    for (let j = 0; j < Math.min(attendees.length, 3); j++) {
      await prisma.review.create({
        data: {
          userId: attendees[j].id,
          eventId: createdEvents[i].id,
          rating: Math.floor(Math.random() * 3) + 3,
          comment: ['Amazing event! Highly recommended.', 'Great organization and speakers.', 'Well worth attending.', 'Good networking opportunities.'][Math.floor(Math.random() * 4)],
          isApproved: true,
        },
      }).catch(() => {}); // Ignore unique constraint violations
    }
  }

  // Create coupons
  await prisma.coupon.create({
    data: {
      organizerId: orgProfiles[0].id,
      code: 'SAVE20',
      discountType: 'PERCENTAGE',
      discountValue: 20,
      maxDiscount: 100,
      maxUses: 100,
      isPublic: true,
      validUntil: new Date('2026-12-31'),
    },
  });

  await prisma.coupon.create({
    data: {
      organizerId: orgProfiles[1].id,
      code: 'EARLY50',
      discountType: 'PERCENTAGE',
      discountValue: 50,
      maxDiscount: 200,
      maxUses: 50,
      isPublic: true,
      validUntil: new Date('2025-12-31'),
    },
  });

  console.log('✅ Database seeded successfully!');
  console.log(`   👤 ${1 + organizers.length + attendees.length} users`);
  console.log(`   📅 ${createdEvents.length} events`);
  console.log(`   🏛️  ${venues.length} venues`);
  console.log(`   🎫 ${await prisma.ticket.count()} tickets`);
  console.log(`   📋 ${await prisma.registration.count()} registrations`);
  console.log(`   💳 ${await prisma.payment.count()} payments`);
  console.log(`   ⭐ ${await prisma.review.count()} reviews`);
  console.log(`   🎤 ${await prisma.speaker.count()} speakers`);
  console.log(`   🏷️  ${await prisma.coupon.count()} coupons`);
  console.log('');
  console.log('   Test credentials:');
  console.log('   Admin: admin@eventhub.com / Password123!');
  console.log('   Organizer: sarah@techconf.com / Password123!');
  console.log('   Attendee: john@example.com / Password123!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
