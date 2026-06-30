import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 bg-surface/80 backdrop-blur-glass border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
              <span className="text-white font-bold text-sm">E</span>
            </div>
            <span className="text-lg font-heading font-bold gradient-text">EventHub</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8">
            <Link to="/events" className="text-sm text-white/60 hover:text-white transition-colors">Events</Link>
            {isAuthenticated && (
              <>
                <Link to="/my-registrations" className="text-sm text-white/60 hover:text-white transition-colors">My Tickets</Link>
                {(user?.role === 'ORGANIZER' || user?.role === 'ADMINISTRATOR') && (
                  <Link to="/dashboard" className="text-sm text-white/60 hover:text-white transition-colors">Dashboard</Link>
                )}
                {user?.role === 'ADMINISTRATOR' && (
                  <Link to="/admin" className="text-sm text-white/60 hover:text-white transition-colors">Admin</Link>
                )}
              </>
            )}
          </div>

          <div className="hidden md:flex items-center gap-4">
            {isAuthenticated ? (
              <div className="flex items-center gap-4">
                <Link to="/profile" className="flex items-center gap-2 glass-card px-3 py-2 rounded-full">
                  <div className="w-6 h-6 rounded-full bg-primary-500/20 flex items-center justify-center text-xs font-medium">
                    {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
                  </div>
                  <span className="text-sm text-white/80">{user?.firstName}</span>
                </Link>
                <button onClick={handleLogout} className="btn-ghost text-sm py-2 px-4">Sign out</button>
              </div>
            ) : (
              <>
                <Link to="/login" className="btn-ghost text-sm py-2 px-4">Sign in</Link>
                <Link to="/register" className="btn-primary text-sm py-2 px-4">Get Started</Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button onClick={() => setIsOpen(!isOpen)} className="md:hidden text-white/60 hover:text-white">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {isOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div className={cn("md:hidden border-t border-white/5", isOpen ? "block" : "hidden")}>
        <div className="px-4 py-4 space-y-2">
          <Link to="/events" className="block px-4 py-2 text-sm text-white/60 hover:text-white rounded-lg hover:bg-white/5"
            onClick={() => setIsOpen(false)}>Events</Link>
          {isAuthenticated ? (
            <>
              <Link to="/my-registrations" className="block px-4 py-2 text-sm text-white/60 hover:text-white rounded-lg hover:bg-white/5"
                onClick={() => setIsOpen(false)}>My Tickets</Link>
              <Link to="/profile" className="block px-4 py-2 text-sm text-white/60 hover:text-white rounded-lg hover:bg-white/5"
                onClick={() => setIsOpen(false)}>Profile</Link>
              <Link to="/dashboard" className="block px-4 py-2 text-sm text-white/60 hover:text-white rounded-lg hover:bg-white/5"
                onClick={() => setIsOpen(false)}>Dashboard</Link>
              <button onClick={() => { handleLogout(); setIsOpen(false); }}
                className="block w-full text-left px-4 py-2 text-sm text-danger-400 rounded-lg hover:bg-danger-500/10">Sign out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="block px-4 py-2 text-sm text-white/60 hover:text-white rounded-lg hover:bg-white/5"
                onClick={() => setIsOpen(false)}>Sign in</Link>
              <Link to="/register" className="block px-4 py-2 text-sm text-primary-400 rounded-lg hover:bg-primary-500/10"
                onClick={() => setIsOpen(false)}>Get Started</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
