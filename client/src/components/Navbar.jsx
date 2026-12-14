import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Menu,
  X,
  Bell,
  LogOut,
  LayoutDashboard,
  ShieldAlert,
  Search,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Navbar = () => {
  const { isAuthenticated, isAdmin, user, unreadNotifications, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkCls = ({ isActive }) =>
    `text-sm font-medium transition ${
      isActive ? 'text-teal-400' : 'text-slate-300 hover:text-teal-300'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-navy-700/80 bg-navy-950/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center shadow-lg shadow-teal-500/20">
            <ShieldCheck className="w-5 h-5 text-navy-950" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-white">HireShield</span>
            <span className="hidden sm:inline-block ml-2 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-teal-500/15 text-teal-300 border border-teal-500/30">
              Fraud Guard
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden md:flex items-center gap-6">
          <NavLink to="/opportunities" className={navLinkCls}>
            Explore Opportunities
          </NavLink>
          <NavLink to="/how-it-works" className={navLinkCls}>
            How It Works
          </NavLink>
          <NavLink to="/safety-guidelines" className={navLinkCls}>
            Safety Guidelines
          </NavLink>
          <NavLink to="/about" className={navLinkCls}>
            About
          </NavLink>
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <Link
                to="/analyze"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-500 hover:bg-teal-400 text-navy-950 font-semibold text-sm transition"
              >
                <Search className="w-4 h-4" />
                Analyze Job
              </Link>
              <Link
                to="/notifications"
                className="relative p-2 rounded-lg border border-navy-700 bg-navy-900 hover:border-teal-500/50 text-slate-300 hover:text-white transition"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-[10px] font-bold text-white flex items-center justify-center">
                    {unreadNotifications > 9 ? '9+' : unreadNotifications}
                  </span>
                )}
              </Link>
              <Link
                to={isAdmin ? '/admin' : '/dashboard'}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-navy-700 bg-navy-900 hover:border-teal-500/50 text-sm text-slate-200 transition"
              >
                {isAdmin ? (
                  <ShieldAlert className="w-4 h-4 text-cyan-400" />
                ) : (
                  <LayoutDashboard className="w-4 h-4 text-teal-400" />
                )}
                <span>{user?.name?.split(' ')[0]}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="p-2 rounded-lg border border-navy-700 bg-navy-900 hover:border-rose-500/40 text-slate-400 hover:text-rose-300 transition"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 rounded-lg text-sm font-medium text-slate-200 hover:text-teal-300 transition"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-navy-950 font-semibold text-sm transition shadow-lg shadow-teal-500/15"
              >
                Get Protected
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 rounded-lg border border-navy-700 text-slate-200"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-navy-800 bg-navy-900 px-4 py-4 space-y-3">
          <NavLink
            to="/opportunities"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-sm text-slate-200"
          >
            Explore Opportunities
          </NavLink>
          <NavLink
            to="/how-it-works"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-sm text-slate-200"
          >
            How It Works
          </NavLink>
          <NavLink
            to="/safety-guidelines"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-sm text-slate-200"
          >
            Safety Guidelines
          </NavLink>
          <NavLink
            to="/about"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-sm text-slate-200"
          >
            About
          </NavLink>
          <div className="pt-3 border-t border-navy-800 flex flex-col gap-2">
            {isAuthenticated ? (
              <>
                <Link
                  to={isAdmin ? '/admin' : '/dashboard'}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 py-2 text-sm text-teal-300 font-medium"
                >
                  <User className="w-4 h-4" />
                  {isAdmin ? 'Admin Dashboard' : 'Student Dashboard'}
                </Link>
                <Link
                  to="/analyze"
                  onClick={() => setMobileOpen(false)}
                  className="py-2.5 px-4 rounded-lg bg-teal-500 text-navy-950 font-semibold text-sm text-center"
                >
                  Analyze Opportunity
                </Link>
                <button
                  onClick={handleLogout}
                  className="py-2 px-4 rounded-lg border border-rose-500/40 text-rose-300 text-sm"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="py-2 px-4 rounded-lg border border-navy-700 text-center text-sm text-slate-200"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="py-2 px-4 rounded-lg bg-teal-500 text-navy-950 font-semibold text-center text-sm"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
