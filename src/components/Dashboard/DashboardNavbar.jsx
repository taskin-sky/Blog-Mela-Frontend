import CustomNavLink from '../Navbar/CustomNavLink';
import { navItems } from '../../lib/constants/nav-links.constants';
import Dropdown from '../Navbar/Dropdown';
import { Link, useNavigate } from 'react-router-dom';
import useAuthStore from '../../lib/stores/auth.store';
import { useState, useEffect } from 'react';
import {
  User,
  LogOut,
  Settings,
  ChevronDown,
  PenSquare,
  Bell,
  Home,
} from 'lucide-react';

function DashboardNavbar() {
  const navigate = useNavigate();
  const { token, isAuthenticated, clearToken } = useAuthStore();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [user, setUser] = useState(null);

  // Decode token to get user info
  useEffect(() => {
    if (token) {
      try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const payload = JSON.parse(window.atob(base64));
        setUser({
          name: payload.name || payload.username || 'User',
          email: payload.email,
          avatar: payload.avatar,
        });
      } catch (error) {
        console.error('Error decoding token:', error);
      }
    }
  }, [token]);

  const handleLogout = () => {
    clearToken();
    navigate('/login');
    setShowProfileMenu(false);
  };

  const navLinks = (
    <>
      {navItems.map((item, index) => (
        <CustomNavLink key={index} path={item.path} title={item.title} />
      ))}
    </>
  );

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-slate-800 bg-slate-900/95 backdrop-blur-md shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo Section */}
          <div className="flex items-center">
            {/* Mobile Dropdown */}
            <div className="lg:hidden mr-2">
              <div className="dropdown">
                <div
                  tabIndex={0}
                  role="button"
                  className="p-2 text-slate-300 hover:bg-slate-800 rounded-lg transition-colors"
                >
                  <Dropdown />
                </div>
                <div
                  tabIndex="-1"
                  className="menu menu-sm dropdown-content bg-slate-900 border border-slate-800 rounded-2xl z-50 mt-3 w-64 p-4 shadow-2xl space-y-2"
                >
                  <div className="flex flex-col gap-2 text-slate-300">
                    {navLinks}
                  </div>
                </div>
              </div>
            </div>

            {/* Logo */}
            <Link
              to="/dashboard"
              className="flex items-center gap-0 text-2xl font-black tracking-tighter group"
            >
              <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                Blogs
              </span>
              <span className="text-white group-hover:text-indigo-400 transition-colors duration-300">
                -Mela
              </span>
              <span className="ml-3 px-3 py-1 text-xs bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-full">
                Creator Hub
              </span>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center justify-center">
            <div className="flex gap-8 font-medium text-slate-300">
              <Link
                to="/dashboard"
                className="hover:text-indigo-400 transition-colors flex items-center gap-2"
              >
                <Home size={18} />
                Dashboard
              </Link>
              <Link
                to="/create-blog"
                className="hover:text-indigo-400 transition-colors flex items-center gap-2"
              >
                <PenSquare size={18} />
                Create Blog
              </Link>
              <Link
                to="/my-blogs"
                className="hover:text-indigo-400 transition-colors"
              >
                My Blogs
              </Link>
              <Link
                to="/analytics"
                className="hover:text-indigo-400 transition-colors"
              >
                Analytics
              </Link>
            </div>
          </div>

          {/* User Profile Section */}
          <div className="flex items-center gap-4">
            {/* Notification Bell */}
            <button className="text-slate-400 hover:text-white transition-colors relative">
              <Bell size={20} />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
            </button>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-800/50 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                    {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                  <div className="hidden md:block text-left">
                    <p className="text-sm font-semibold text-white">
                      {user?.name || 'User'}
                    </p>
                    <p className="text-xs text-slate-400">Creator</p>
                  </div>
                </div>
                <ChevronDown
                  size={18}
                  className={`text-slate-400 transition-transform duration-200 ${
                    showProfileMenu ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {/* Dropdown Menu */}
              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-64 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-50">
                  <div className="p-4 border-b border-slate-800">
                    <p className="text-sm font-medium text-white">
                      {user?.name || 'User'}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      {user?.email || 'user@blogsmela.com'}
                    </p>
                  </div>

                  <div className="p-2">
                    <Link
                      to="/profile"
                      className="flex items-center gap-3 px-4 py-3 text-slate-300 hover:bg-slate-800 rounded-xl transition-colors"
                      onClick={() => setShowProfileMenu(false)}
                    >
                      <User size={18} />
                      <span className="text-sm">Your Profile</span>
                    </Link>

                    <Link
                      to="/settings"
                      className="flex items-center gap-3 px-4 py-3 text-slate-300 hover:bg-slate-800 rounded-xl transition-colors"
                      onClick={() => setShowProfileMenu(false)}
                    >
                      <Settings size={18} />
                      <span className="text-sm">Settings</span>
                    </Link>

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
                    >
                      <LogOut size={18} />
                      <span className="text-sm">Logout</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default DashboardNavbar;
