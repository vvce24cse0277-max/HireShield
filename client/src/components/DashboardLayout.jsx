import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ShieldPlus,
  History,
  Briefcase,
  Bookmark,
  Flag,
  FileWarning,
  Bell,
  UserCircle,
  Users,
  Building2,
  BarChart3,
  ShieldAlert,
  Send,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const DashboardLayout = ({ children, title, subtitle, actions }) => {
  const { isAdmin, unreadNotifications } = useAuth();

  const studentLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/analyze', label: 'Analyze Opportunity', icon: ShieldPlus },
    { to: '/history', label: 'Analysis History', icon: History },
    { to: '/opportunities', label: 'Explore Jobs', icon: Briefcase },
    { to: '/saved', label: 'Saved Jobs', icon: Bookmark },
    { to: '/reports/new', label: 'Report Listing', icon: Flag },
    { to: '/my-reports', label: 'My Reports', icon: FileWarning },
    {
      to: '/notifications',
      label: 'Notifications',
      icon: Bell,
      badge: unreadNotifications,
    },
    { to: '/profile', label: 'Profile & Security', icon: UserCircle },
  ];

  const adminLinks = [
    { to: '/admin', label: 'Admin Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/users', label: 'Manage Users', icon: Users },
    { to: '/admin/jobs', label: 'Manage Jobs', icon: Briefcase },
    { to: '/admin/reports', label: 'Review Reports', icon: FileWarning },
    { to: '/admin/companies', label: 'Company Trust DB', icon: Building2 },
    { to: '/admin/flagged', label: 'Flagged Listings', icon: ShieldAlert },
    { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/admin/notifications', label: 'Send Alerts', icon: Send },
  ];

  const links = isAdmin ? adminLinks : studentLinks;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar */}
        <aside className="w-full lg:w-64 shrink-0">
          <div className="rounded-2xl border border-navy-700/80 bg-navy-900/70 p-3 sticky top-20">
            <div className="px-3 py-2 mb-2 border-b border-navy-800">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-400">
                {isAdmin ? 'Admin Security Console' : 'Student Workspace'}
              </p>
            </div>
            <nav className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1">
              {links.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                        isActive
                          ? 'bg-teal-500/15 text-teal-300 border border-teal-500/30'
                          : 'text-slate-300 hover:bg-navy-800 hover:text-white border border-transparent'
                      }`
                    }
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge > 0 && (
                      <span className="ml-2 px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-rose-500 text-white">
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0">
          {(title || actions) && (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div>
                {title && <h1 className="text-2xl font-bold text-white tracking-tight">{title}</h1>}
                {subtitle && <p className="text-sm text-slate-400 mt-1">{subtitle}</p>}
              </div>
              {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
};
