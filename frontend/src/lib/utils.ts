import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date, options?: Intl.DateTimeFormatOptions) {
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...options,
  });
}

export function formatTime(date: string | Date) {
  const d = new Date(date);
  return d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatCurrency(amount: number, currency: string = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
}

export function formatNumber(num: number) {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toString();
}

export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function truncate(str: string, length: number = 100) {
  if (str.length <= length) return str;
  return str.substring(0, length) + '...';
}

export function getInitials(firstName: string, lastName: string) {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

export function getTimeRemaining(endDate: string | Date) {
  const total = new Date(endDate).getTime() - Date.now();
  if (total <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };

  const seconds = Math.floor((total / 1000) % 60);
  const minutes = Math.floor((total / 1000 / 60) % 60);
  const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
  const days = Math.floor(total / (1000 * 60 * 60 * 24));

  return { days, hours, minutes, seconds, expired: false };
}

export function getStatusColor(status: string) {
  const colors: Record<string, string> = {
    DRAFT: 'bg-gray-500/20 text-gray-300 border-gray-500/30',
    PUBLISHED: 'bg-primary-500/20 text-primary-300 border-primary-500/30',
    CANCELLED: 'bg-danger-500/20 text-danger-300 border-danger-500/30',
    COMPLETED: 'bg-success-500/20 text-success-300 border-success-500/30',
    POSTPONED: 'bg-warning-500/20 text-warning-300 border-warning-500/30',
    CONFIRMED: 'bg-success-500/20 text-success-300',
    CHECKED_IN: 'bg-primary-500/20 text-primary-300',
    NO_SHOW: 'bg-gray-500/20 text-gray-300',
    WAITLISTED: 'bg-warning-500/20 text-warning-300',
    PENDING: 'bg-warning-500/20 text-warning-300',
    SUCCESSFUL: 'bg-success-500/20 text-success-300',
    FAILED: 'bg-danger-500/20 text-danger-300',
    REFUNDED: 'bg-gray-500/20 text-gray-300',
  };
  return colors[status] || 'bg-gray-500/20 text-gray-300';
}
