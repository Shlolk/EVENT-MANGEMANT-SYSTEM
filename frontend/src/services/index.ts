import api from '@/lib/api';
import type { ApiResponse, Registration, Ticket, Coupon, DashboardStats, ChartDataPoint, User, Notification, Review, Speaker, PaginationMeta } from '@/types';

export const ticketApi = {
  getByEvent: async (eventId: string) => {
    const { data } = await api.get<ApiResponse<Ticket[]>>(`/tickets/event/${eventId}`);
    return data.data;
  },
  create: async (input: Partial<Ticket>) => {
    const { data } = await api.post<ApiResponse<Ticket>>('/tickets', input);
    return data.data;
  },
  update: async (id: string, input: Partial<Ticket>) => {
    const { data } = await api.patch<ApiResponse<Ticket>>(`/tickets/${id}`, input);
    return data.data;
  },
  delete: async (id: string) => {
    await api.delete(`/tickets/${id}`);
  },
};

export const registrationApi = {
  create: async (input: { eventId: string; ticketId: string; quantity: number; couponCode?: string }) => {
    const { data } = await api.post<ApiResponse<Registration>>('/registrations', input);
    return data.data;
  },
  getMyRegistrations: async (page = 1, limit = 10) => {
    const { data } = await api.get<ApiResponse<Registration[]> & { meta: PaginationMeta }>('/registrations/my', { params: { page, limit } });
    return { registrations: data.data, meta: data.meta! };
  },
  getByEvent: async (eventId: string, page = 1, limit = 50) => {
    const { data } = await api.get<ApiResponse<Registration[]> & { meta: PaginationMeta }>(`/registrations/event/${eventId}`, { params: { page, limit } });
    return { registrations: data.data, meta: data.meta! };
  },
  cancel: async (id: string) => {
    const { data } = await api.post<ApiResponse<Registration>>(`/registrations/${id}/cancel`);
    return data.data;
  },
  getById: async (id: string) => {
    const { data } = await api.get<ApiResponse<Registration>>(`/registrations/${id}`);
    return data.data;
  },
};

export const paymentApi = {
  processStripe: async (registrationId: string, paymentMethodId: string) => {
    const { data } = await api.post('/payments/stripe', { registrationId, paymentMethodId });
    return data.data;
  },
  processRazorpay: async (registrationId: string, paymentId: string, orderId: string) => {
    const { data } = await api.post('/payments/razorpay', { registrationId, paymentId, orderId });
    return data.data;
  },
  createRazorpayOrder: async (registrationId: string) => {
    const { data } = await api.post('/payments/razorpay/order', { registrationId });
    return data.data;
  },
  refund: async (registrationId: string, reason?: string) => {
    const { data } = await api.post(`/payments/${registrationId}/refund`, { reason });
    return data.data;
  },
};

export const checkInApi = {
  verifyQR: async (qrData: string) => {
    const { data } = await api.post('/checkin/verify', { qrData });
    return data.data;
  },
  checkIn: async (registrationId: string, options?: { isLateEntry?: boolean; notes?: string }) => {
    const { data } = await api.post(`/checkin/${registrationId}`, options);
    return data.data;
  },
  getEventCheckIns: async (eventId: string, page = 1, limit = 50) => {
    const { data } = await api.get(`/checkin/event/${eventId}`, { params: { page, limit } });
    return data;
  },
  getAttendanceStats: async (eventId: string) => {
    const { data } = await api.get(`/checkin/event/${eventId}/stats`);
    return data.data;
  },
};

export const dashboardApi = {
  getOrganizerDashboard: async () => {
    const { data } = await api.get<ApiResponse<DashboardStats>>('/dashboard/organizer');
    return data.data;
  },
  getAdminDashboard: async () => {
    const { data } = await api.get('/dashboard/admin');
    return data.data;
  },
  getRevenueChart: async (period = 'month') => {
    const { data } = await api.get<ApiResponse<ChartDataPoint[]>>('/dashboard/revenue-chart', { params: { period } });
    return data.data;
  },
  getTicketSalesChart: async () => {
    const { data } = await api.get('/dashboard/ticket-sales');
    return data.data;
  },
  getRegistrationTrend: async () => {
    const { data } = await api.get('/dashboard/registration-trend');
    return data.data;
  },
};

export const userApi = {
  getAll: async (params?: { page?: number; limit?: number; search?: string; role?: string }) => {
    const { data } = await api.get('/users', { params });
    return data;
  },
  getById: async (id: string) => {
    const { data } = await api.get<ApiResponse<User>>(`/users/${id}`);
    return data.data;
  },
  updateStatus: async (id: string, isActive: boolean) => {
    const { data } = await api.patch(`/users/${id}/status`, { isActive });
    return data.data;
  },
  updateRole: async (id: string, role: string) => {
    const { data } = await api.patch(`/users/${id}/role`, { role });
    return data.data;
  },
};

export const notificationApi = {
  getAll: async (page = 1, limit = 20) => {
    const { data } = await api.get('/notifications', { params: { page, limit } });
    return data;
  },
  markAsRead: async (id: string) => {
    await api.patch(`/notifications/${id}/read`);
  },
  markAllAsRead: async () => {
    await api.patch('/notifications/read-all');
  },
  getUnreadCount: async () => {
    const { data } = await api.get('/notifications/unread-count');
    return data.data.count;
  },
};

export const reviewApi = {
  getByEvent: async (eventId: string) => {
    const { data } = await api.get(`/reviews/event/${eventId}`);
    return data.data;
  },
  create: async (input: { eventId: string; rating: number; comment?: string }) => {
    const { data } = await api.post('/reviews', input);
    return data.data;
  },
  delete: async (id: string) => {
    await api.delete(`/reviews/${id}`);
  },
};

export const speakerApi = {
  getByEvent: async (eventId: string) => {
    const { data } = await api.get<ApiResponse<Speaker[]>>(`/speakers/event/${eventId}`);
    return data.data;
  },
  create: async (input: Partial<Speaker>) => {
    const { data } = await api.post('/speakers', input);
    return data.data;
  },
  update: async (id: string, input: Partial<Speaker>) => {
    const { data } = await api.patch(`/speakers/${id}`, input);
    return data.data;
  },
  delete: async (id: string) => {
    await api.delete(`/speakers/${id}`);
  },
};

export const organizerApi = {
  getProfile: async () => {
    const { data } = await api.get('/organizers/profile');
    return data.data;
  },
  updateProfile: async (input: any) => {
    const { data } = await api.patch('/organizers/profile', input);
    return data.data;
  },
  getEvents: async () => {
    const { data } = await api.get('/organizers/events');
    return data.data;
  },
};

export const couponApi = {
  create: async (input: Partial<Coupon>) => {
    const { data } = await api.post('/coupons', input);
    return data.data;
  },
  getAll: async () => {
    const { data } = await api.get('/coupons');
    return data.data;
  },
  validate: async (code: string) => {
    const { data } = await api.get(`/coupons/validate/${code}`);
    return data.data;
  },
  delete: async (id: string) => {
    await api.delete(`/coupons/${id}`);
  },
};

export const categoryApi = {
  getAll: async () => {
    const { data } = await api.get('/categories');
    return data.data;
  },
};

export const uploadApi = {
  uploadFile: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await api.post('/upload/single', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },
};
