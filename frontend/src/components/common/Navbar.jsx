import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Sun, Moon, LogOut, LayoutDashboard, User, ShieldCheck, Bookmark } from 'lucide-react';

const Navbar = () => {
  const { user, logout, watchlistCount } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-6 md:gap-10">
          <Link to="/" className="flex items-center space-x-2">
            <span className="inline-block font-bold text-xl tracking-tight text-primary">STOX.</span>
          </Link>
          {user && (
            <div className="hidden md:flex gap-6">
              <Link to="/dashboard" className="flex items-center text-sm font-medium transition-colors hover:text-primary">
                Dashboard
              </Link>
              <Link to="/user-panel" className="flex items-center text-sm font-medium transition-colors hover:text-primary">
                Trading
              </Link>
              {user.role === 'admin' && (
                <Link to="/admin-panel" className="flex items-center text-sm font-medium transition-colors hover:text-primary">
                  Admin
                </Link>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={toggleTheme}
            className="rounded-md p-2 hover:bg-accent transition-colors"
            aria-label="Toggle theme"
          >
            {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
          </button>

          {user ? (
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-3 mr-2">
                <div className="flex items-center gap-1 text-sm bg-accent/50 px-2 py-1 rounded-full">
                  <Bookmark className="h-4 w-4" />
                  <span className="font-semibold">{watchlistCount}</span>
                </div>
                <div className="flex items-center gap-2 text-sm font-medium">
                  {user.username}
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-bold uppercase tracking-wide ${user.role === 'admin'
                      ? 'bg-amber-500/20 text-amber-500 border border-amber-500/30'
                      : 'bg-primary/20 text-primary border border-primary/30'
                      }`}
                  >
                    {user.role}
                  </span>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-md bg-secondary px-3 py-2 text-sm font-medium text-secondary-foreground hover:bg-secondary/80 transition-colors"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent transition-colors"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
