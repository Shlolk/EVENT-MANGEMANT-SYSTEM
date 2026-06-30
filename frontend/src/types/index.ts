export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  phone?: string;
  avatar?: string;
  bio?: string;
  gender?: string;
  dateOfBirth?: string;
  isVerified: boolean;
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
  organizer?: Organizer;
}

export type UserRole = 'ADMINISTRATOR' | 'ORGANIZER' | 'ATTENDEE' | 'VOLUNTEER' | 'SPEAKER';

export type EventStatus = 'DRAFT' | 'PUBLISHED' | 'CANCELLED' | 'COMPLETED' | 'POSTPONED';
export type EventCategory =
  | 'CONFERENCE' | 'WORKSHOP' | 'SEMINAR' | 'WEBINAR' | 'CONCERT'
  | 'FESTIVAL' | 'EXHIBITION' | 'NETWORKING' | 'CHARITY' | 'SPORTS'
  | 'FOOD' | 'ART' | 'MUSIC' | 'TECHNOLOGY' | 'BUSINESS' | 'EDUCATION'
  | 'HEALTH' | 'OTHER';
export type TicketType = 'VIP' | 'PREMIUM' | 'GENERAL' | 'STUDENT' | 'EARLY_BIRD' | 'FREE';
export type RegistrationStatus = 'CONFIRMED' | 'CANCELLED' | 'CHECKED_IN' | 'NO_SHOW' | 'WAITLISTED';
export type PaymentStatus = 'PENDING' | 'SUCCESSFUL' | 'FAILED' | 'REFUNDED' | 'PARTIALLY_REFUNDED';
export type PaymentProvider = 'STRIPE' | 'RAZORPAY' | 'FREE';

export interface Organizer {
  id: string;
  userId: string;
  companyName?: string;
  website?: string;
  description?: string;
  logo?: string;
  isVerified: boolean;
}

export interface Event {
  id: string;
  title: string;
  slug: string;
  description: string;
  shortDescription?: string;
  category: EventCategory;
  status: EventStatus;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  timezone: string;
  venue?: Venue;
  venueId?: string;
  organizerId: string;
  organizer?: Organizer & { user?: Pick<User, 'firstName' | 'lastName' | 'email'> };
  banner?: string;
  gallery: string[];
  maxAttendees?: number;
  isPublic: boolean;
  isFeatured: boolean;
  videoUrl?: string;
  tags: string[];
  faqs?: FAQ[];
  agenda?: AgendaItem[];
  documents: string[];
  socialLinks?: SocialLinks;
  viewCount: number;
  tickets: Ticket[];
  speakers: Speaker[];
  sponsors: Sponsor[];
  reviews: Review[];
  attachments: Attachment[];
  _count?: { registrations: number; reviews: number };
  createdAt: string;
}

export interface Venue {
  id: string;
  name: string;
  address: string;
  city: string;
  state?: string;
  country: string;
  zipCode?: string;
  latitude?: number;
  longitude?: number;
  capacity?: number;
  phone?: string;
  website?: string;
  mapUrl?: string;
  amenities: string[];
  images: string[];
}

export interface Ticket {
  id: string;
  eventId: string;
  type: TicketType;
  name: string;
  description?: string;
  price: number;
  quantity: number;
  available: number;
  sold: number;
  minPerOrder: number;
  maxPerOrder: number;
  isActive: boolean;
  salesStart?: string;
  salesEnd?: string;
  benefits: string[];
  sortOrder: number;
}

export interface Speaker {
  id: string;
  eventId: string;
  userId?: string;
  name: string;
  email?: string;
  photo?: string;
  bio?: string;
  company?: string;
  designation?: string;
  linkedIn?: string;
  twitter?: string;
  website?: string;
  topic: string;
  sessionTime?: string;
  order: number;
  isKeynote: boolean;
}

export interface Sponsor {
  id: string;
  eventId: string;
  name: string;
  logo?: string;
  website?: string;
  description?: string;
  tier: string;
  order: number;
}

export interface Registration {
  id: string;
  userId: string;
  eventId: string;
  ticketId: string;
  couponId?: string;
  status: RegistrationStatus;
  quantity: number;
  totalAmount: number;
  discountAmount: number;
  finalAmount: number;
  currency: string;
  qrCode?: string;
  qrCodeData?: string;
  checkInTime?: string;
  isLateEntry: boolean;
  attended: boolean;
  cancelledAt?: string;
  refundAmount?: number;
  event?: Pick<Event, 'id' | 'title' | 'slug' | 'startDate' | 'endDate' | 'banner'>;
  ticket?: Pick<Ticket, 'name' | 'type' | 'price'>;
  payment?: Payment;
  checkIn?: CheckIn;
  user?: Pick<User, 'id' | 'firstName' | 'lastName' | 'email' | 'avatar'>;
  createdAt: string;
}

export interface Payment {
  id: string;
  registrationId: string;
  userId: string;
  provider: PaymentProvider;
  status: PaymentStatus;
  amount: number;
  currency: string;
  transactionId?: string;
  providerPaymentId?: string;
  receiptUrl?: string;
  invoiceUrl?: string;
  paidAt?: string;
}

export interface CheckIn {
  id: string;
  registrationId: string;
  eventId: string;
  userId: string;
  checkInTime: string;
  method: string;
  isLateEntry: boolean;
  isDuplicate: boolean;
}

export interface Review {
  id: string;
  userId: string;
  eventId: string;
  rating: number;
  comment?: string;
  user?: Pick<User, 'firstName' | 'lastName' | 'avatar'>;
  createdAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  description?: string;
  discountType: 'PERCENTAGE' | 'FIXED';
  discountValue: number;
  minAmount?: number;
  maxDiscount?: number;
  maxUses?: number;
  usedCount: number;
  isActive: boolean;
  isPublic: boolean;
  validFrom?: string;
  validUntil?: string;
  applicableTicketTypes?: TicketType[];
}

export interface Notification {
  id: string;
  userId: string;
  type: 'EMAIL' | 'SMS' | 'PUSH' | 'IN_APP';
  title: string;
  message: string;
  data?: any;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
}

export interface FAQ {
  question: string;
  answer: string;
}

export interface AgendaItem {
  time: string;
  title: string;
  description?: string;
  speaker?: string;
}

export interface SocialLinks {
  facebook?: string;
  twitter?: string;
  instagram?: string;
  linkedin?: string;
}

export interface Attachment {
  id: string;
  eventId: string;
  name: string;
  fileUrl: string;
  fileType: string;
  fileSize?: number;
  isPublic: boolean;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginationMeta;
}

export interface DashboardStats {
  stats: {
    totalEvents: number;
    publishedEvents: number;
    totalRegistrations: number;
    totalRevenue: number;
    totalSales: number;
  };
  revenueByEvent: { id: string; title: string; revenue: number; registrations: number }[];
  recentRegistrations: Registration[];
  events: Event[];
}

export interface ChartDataPoint {
  date: string;
  amount?: number;
  count?: number;
}
