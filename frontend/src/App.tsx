import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import MainLayout from '@/layouts/MainLayout';
import DashboardLayout from '@/layouts/DashboardLayout';
import LandingPage from '@/pages/LandingPage';
import LoginPage from '@/pages/auth/LoginPage';
import RegisterPage from '@/pages/auth/RegisterPage';
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage';
import ResetPasswordPage from '@/pages/auth/ResetPasswordPage';
import EventListPage from '@/pages/events/EventListPage';
import EventDetailPage from '@/pages/events/EventDetailPage';
import OrganizerDashboard from '@/pages/dashboard/OrganizerDashboard';
import CreateEventPage from '@/pages/events/CreateEventPage';
import EditEventPage from '@/pages/events/EditEventPage';
import BookingPage from '@/pages/booking/BookingPage';
import CheckoutPage from '@/pages/booking/CheckoutPage';
import BookingSuccessPage from '@/pages/booking/BookingSuccessPage';
import MyRegistrationsPage from '@/pages/booking/MyRegistrationsPage';
import AttendeeListPage from '@/pages/event-management/AttendeeListPage';
import CheckInPage from '@/pages/event-management/CheckInPage';
import AdminDashboard from '@/pages/admin/AdminDashboard';
import ProfilePage from '@/pages/profile/ProfilePage';
import SettingsPage from '@/pages/profile/SettingsPage';
import SpeakerManagement from '@/pages/event-management/SpeakerManagement';
import TicketManagement from '@/pages/event-management/TicketManagement';
import CouponManagement from '@/pages/event-management/CouponManagement';

function ProtectedRoute({ children, roles }: { children: React.ReactNode; roles?: string[] }) {
  const { isAuthenticated, user, isLoading } = useAuth();
  if (isLoading) return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles && user && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/events" element={<EventListPage />} />
        <Route path="/events/:slug" element={<EventDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
      </Route>

      {/* Protected routes */}
      <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
        <Route path="/book/:eventId" element={<BookingPage />} />
        <Route path="/checkout/:registrationId" element={<CheckoutPage />} />
        <Route path="/booking-success/:registrationId" element={<BookingSuccessPage />} />
        <Route path="/my-registrations" element={<MyRegistrationsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/profile/settings" element={<SettingsPage />} />
      </Route>

      {/* Organizer routes */}
      <Route element={<ProtectedRoute roles={['ORGANIZER', 'ADMINISTRATOR']}><DashboardLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<OrganizerDashboard />} />
        <Route path="/dashboard/events/new" element={<CreateEventPage />} />
        <Route path="/dashboard/events/:id/edit" element={<EditEventPage />} />
        <Route path="/dashboard/events/:id/attendees" element={<AttendeeListPage />} />
        <Route path="/dashboard/events/:id/checkin" element={<CheckInPage />} />
        <Route path="/dashboard/events/:id/speakers" element={<SpeakerManagement />} />
        <Route path="/dashboard/events/:id/tickets" element={<TicketManagement />} />
        <Route path="/dashboard/coupons" element={<CouponManagement />} />
      </Route>

      {/* Admin routes */}
      <Route element={<ProtectedRoute roles={['ADMINISTRATOR']}><DashboardLayout /></ProtectedRoute>}>
        <Route path="/admin" element={<AdminDashboard />} />
      </Route>
    </Routes>
  );
}
