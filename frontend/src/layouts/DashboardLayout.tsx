import { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';

const sidebarItems = [
  { label: 'Dashboard', path: '/dashboard', icon: '📊' },
  { label: 'Create Event', path: '/dashboard/events/new', icon: '➕' },
  { label: 'My Events', path: '/dashboard', icon: '📅' },
  { label: 'Coupons', path: '/dashboard/coupons', icon: '🏷️' },
  { label: 'Profile', path: '/profile', icon: '👤' },
  { label: 'Settings', path: '/profile/settings', icon: '⚙️' },
];

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-surface flex">
      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-surface-light border-r border-white/5 transform transition-transform duration-200 lg:translate-x-0 lg:static lg:inset-auto",
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="h-full flex flex-col">
          <div className="p-6 border-b border-white/5">
            <Link to="/" className="text-xl font-heading font-bold gradient-text">EventHub</Link>
          </div>
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {sidebarItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200",
                  location.pathname === item.path
                    ? "bg-primary-500/10 text-primary-400 border border-primary-500/20"
                    : "text-white/60 hover:text-white hover:bg-white/5"
                )}
              >
                <span>{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="p-4 border-t border-white/5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-full bg-primary-500/20 flex items-center justify-center text-xs font-medium">
                {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{user?.firstName} {user?.lastName}</p>
                <p className="text-xs text-white/40 truncate">{user?.role}</p>
              </div>
            </div>
            <button onClick={handleLogout} className="btn-ghost w-full text-sm text-left">
              Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main content */}
      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-30 bg-surface/80 backdrop-blur-glass border-b border-white/5">
          <div className="flex items-center justify-between px-6 h-16">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-white/60 hover:text-white">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div className="flex items-center gap-4 ml-auto">
              <Link to="/" className="text-sm text-white/40 hover:text-white transition-colors">View Site</Link>
              <Link to="/profile" className="w-8 h-8 rounded-full bg-primary-500/20 flex items-center justify-center text-xs font-medium hover:bg-primary-500/30 transition-colors">
                {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
              </Link>
            </div>
          </div>
        </header>
        <div className="p-6">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
