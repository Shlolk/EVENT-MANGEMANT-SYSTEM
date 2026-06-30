import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-surface-light/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
                <span className="text-white font-bold text-sm">E</span>
              </div>
              <span className="text-lg font-heading font-bold gradient-text">EventHub</span>
            </Link>
            <p className="text-sm text-white/40 leading-relaxed">
              Enterprise-grade event management platform for modern teams.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Platform</h3>
            <ul className="space-y-3">
              <li><Link to="/events" className="text-sm text-white/40 hover:text-white transition-colors">Browse Events</Link></li>
              <li><Link to="/events" className="text-sm text-white/40 hover:text-white transition-colors">Categories</Link></li>
              <li><Link to="/" className="text-sm text-white/40 hover:text-white transition-colors">Pricing</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Company</h3>
            <ul className="space-y-3">
              <li><span className="text-sm text-white/40 hover:text-white transition-colors cursor-pointer">About</span></li>
              <li><span className="text-sm text-white/40 hover:text-white transition-colors cursor-pointer">Blog</span></li>
              <li><span className="text-sm text-white/40 hover:text-white transition-colors cursor-pointer">Contact</span></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Legal</h3>
            <ul className="space-y-3">
              <li><span className="text-sm text-white/40 hover:text-white transition-colors cursor-pointer">Privacy</span></li>
              <li><span className="text-sm text-white/40 hover:text-white transition-colors cursor-pointer">Terms</span></li>
              <li><span className="text-sm text-white/40 hover:text-white transition-colors cursor-pointer">Cookies</span></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-white/30">
            &copy; {new Date().getFullYear()} EventHub. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            {['Twitter', 'LinkedIn', 'GitHub'].map((social) => (
              <span key={social} className="text-sm text-white/30 hover:text-white/60 transition-colors cursor-pointer">
                {social}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
