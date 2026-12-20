import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, ShieldAlert, UserCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import NotificationBell from '../notifications/NotificationBell';

const Navbar = () => {
  const { user, isAuthenticated, logout, hasRole } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItemClass = ({ isActive }) =>
    `rounded-xl px-3.5 py-2 text-sm font-medium transition ${
      isActive
        ? 'bg-emerald-500/15 border border-emerald-500/50 text-emerald-400 font-semibold shadow-[0_0_16px_-4px_rgba(190,242,100,0.45)]'
        : 'border border-transparent text-slate-300 hover:text-white hover:bg-slate-800/70'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/90 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 gap-6">
        <Link to="/" className="text-white font-extrabold text-2xl sm:text-3xl tracking-tight shrink-0">
          Pitch<span className="text-emerald-400">Side</span>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3.5 flex-wrap">
          <NavLink to="/tournaments" className={navItemClass}>
            Tournaments
          </NavLink>
          <NavLink to="/matches" className={navItemClass}>
            Matches
          </NavLink>
          <NavLink to="/statistics" className={navItemClass}>
            Statistics
          </NavLink>
          <NavLink to="/teams" className={navItemClass}>
            Teams
          </NavLink>
          <NavLink to="/players" className={navItemClass}>
            Players
          </NavLink>
          <NavLink to="/sponsors" className={navItemClass}>
            Sponsors
          </NavLink>

          <div className="flex items-center gap-3 sm:gap-3.5 pl-1 sm:pl-3">
            {isAuthenticated ? (
              <>
                {hasRole('admin') && (
                  <NavLink
                    to="/admin"
                    className={({ isActive }) =>
                      `flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                        isActive
                          ? 'bg-amber-500 text-slate-950 border-amber-400'
                          : 'bg-amber-500/15 border-amber-500/35 text-amber-300 hover:bg-amber-500/25'
                      }`
                    }
                  >
                    <ShieldAlert className="h-3.5 w-3.5" /> Admin
                  </NavLink>
                )}
                <NotificationBell />
                <NavLink to="/profile" className={navItemClass}>
                  Profile
                </NavLink>
                <NavLink
                  to="/dashboard"
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition ${
                      isActive
                        ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-400 font-semibold'
                        : 'border-transparent text-slate-200 hover:bg-slate-800'
                    }`
                  }
                >
                  <UserCircle2 className="h-4 w-4 text-emerald-400" />
                  <span className="hidden md:inline">{user.name}</span>
                </NavLink>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-medium text-slate-200 hover:border-red-500/50 hover:text-red-300 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            ) : (
              <>
                <NavLink
                  to="/login"
                  className={({ isActive }) =>
                    `rounded-xl border px-4 py-2 text-sm font-medium transition ${
                      isActive
                        ? 'border-emerald-400 bg-emerald-500/15 text-emerald-400 font-semibold'
                        : 'border-slate-700 bg-slate-900 text-slate-200 hover:text-white'
                    }`
                  }
                >
                  Sign In
                </NavLink>
                <NavLink
                  to="/register"
                  className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-emerald-400"
                >
                  Get Started
                </NavLink>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
