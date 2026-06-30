import api from '@/lib/api';
import type { ApiResponse, Event, PaginationMeta, Venue } from '@/types';

interface EventQuery {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: number;
  maxPrice?: number;
  location?: string;
  sortBy?: string;
  sortOrder?: string;
  featured?: boolean;
}

export const eventApi = {
  getAll: async (query: EventQuery = {}) => {
    const { data } = await api.get<ApiResponse<Event[]> & { meta: PaginationMeta }>('/events', { params: query });
    return { events: data.data, meta: data.meta! };
  },

  getBySlug: async (slug: string) => {
    const { data } = await api.get<ApiResponse<Event>>(`/events/${slug}`);
    return data.data;
  },

  getById: async (id: string) => {
    const { data } = await api.get<ApiResponse<Event>>(`/events/detail/${id}`);
    return data.data;
  },

  create: async (formData: FormData) => {
    const { data } = await api.post<ApiResponse<Event>>('/events', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },

  update: async (id: string, input: Partial<Event>) => {
    const { data } = await api.patch<ApiResponse<Event>>(`/events/${id}`, input);
    return data.data;
  },

  delete: async (id: string) => {
    await api.delete(`/events/${id}`);
  },

  updateStatus: async (id: string, status: string) => {
    const { data } = await api.patch<ApiResponse<Event>>(`/events/${id}/status`, { status });
    return data.data;
  },

  duplicate: async (id: string) => {
    const { data } = await api.post<ApiResponse<Event>>(`/events/${id}/duplicate`);
    return data.data;
  },

  getFeatured: async () => {
    const { data } = await api.get<ApiResponse<Event[]>>('/events/featured');
    return data.data;
  },

  getUpcoming: async () => {
    const { data } = await api.get<ApiResponse<Event[]>>('/events/upcoming');
    return data.data;
  },

  getVenues: async () => {
    const { data } = await api.get<ApiResponse<Venue[]>>('/events/venues');
    return data.data;
  },

  createVenue: async (input: Partial<Venue>) => {
    const { data } = await api.post<ApiResponse<Venue>>('/events/venues', input);
    return data.data;
  },
};
