import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/', label: 'Dashboard', icon: DashboardIcon, end: true },
  { to: '/clients', label: 'Clients', icon: ClientsIcon },
  { to: '/caregivers', label: 'Caregivers', icon: CaregiversIcon },
  { to: '/scheduling', label: 'Scheduling', icon: ScheduleIcon },
  { to: '/care-notes', label: 'AI Care Notes', icon: NotesIcon },
  { to: '/billing', label: 'Billing', icon: BillingIcon },
  { to: '/reports', label: 'Reports', icon: ReportsIcon },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: 'var(--color-bg)' }}>
      <aside
        className="w-64 shrink-0 flex flex-col justify-between py-6 px-4"
        style={{ backgroundColor: 'var(--color-primary-dark)' }}
      >
        <div>
          <div className="flex items-center gap-2 px-2 mb-8">
            <span className="pulse-dot" style={{ backgroundColor: '#EADFC8' }} />
            <span className="font-display text-xl text-white tracking-tight">CareFlow AI</span>
          </div>
          <nav className="flex flex-col gap-1">
            {navItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-white/10 text-white'
                      : 'text-white/60 hover:text-white hover:bg-white/5'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="px-2">
          <div className="text-white/40 text-xs uppercase tracking-wide mb-1">{user?.agencyName}</div>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-white text-sm font-medium">{user?.name}</div>
              <div className="text-white/40 text-xs capitalize">{user?.role?.replace('_', ' ')}</div>
            </div>
            <button
              onClick={handleLogout}
              className="text-white/50 hover:text-white text-xs underline underline-offset-2"
            >
              Sign out
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 min-w-0">
        <Outlet />
      </main>
    </div>
  );
}

function DashboardIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </svg>
  );
}
function ClientsIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 21c0-3.87 3.13-7 7-7s7 3.13 7 7" />
    </svg>
  );
}
function CaregiversIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <circle cx="8.5" cy="8" r="3" />
      <circle cx="16" cy="9" r="2.5" />
      <path d="M2.5 21c0-3.31 2.69-6 6-6s6 2.69 6 6" />
      <path d="M14.5 15.5c2.76.34 4.5 2.58 4.5 5.5" />
    </svg>
  );
}
function ScheduleIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <rect x="3" y="4.5" width="18" height="16" rx="2" />
      <path d="M3 9.5h18M8 2.5v4M16 2.5v4" />
    </svg>
  );
}
function NotesIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" />
      <path d="M14 3v5h5M9 13h6M9 17h4" />
    </svg>
  );
}
function BillingIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <rect x="2.5" y="5" width="19" height="14" rx="2" />
      <path d="M2.5 10h19M6 15h4" />
    </svg>
  );
}
function ReportsIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <path d="M4 20V10M12 20V4M20 20v-7" />
    </svg>
  );
}
