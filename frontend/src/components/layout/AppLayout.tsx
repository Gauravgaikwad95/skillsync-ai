import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import {
  LayoutDashboard, FileText, Brain, BarChart3, Bell, User,
  Settings, LogOut, Menu, X, Shield, Sparkles, ChevronRight,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { notificationApi } from '../../services/api';
import toast from 'react-hot-toast';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/resumes', icon: FileText, label: 'Resumes' },
  { to: '/interviews', icon: Brain, label: 'Mock Interviews' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/notifications', icon: Bell, label: 'Notifications', badge: true },
  { to: '/profile', icon: User, label: 'Profile' },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    fetchUnreadCount();
    const handler = () => fetchUnreadCount();
    window.addEventListener('new_notification', handler);
    return () => window.removeEventListener('new_notification', handler);
  }, []);

  async function fetchUnreadCount() {
    try {
      const { data } = await notificationApi.getAll({ unreadOnly: 'true' });
      setUnreadCount(data.data.unreadCount);
    } catch { /* silent */ }
  }

  async function handleLogout() {
    await logout();
    toast.success('Logged out successfully');
    navigate('/login');
  }

  const roleBadgeColors = {
    admin: 'bg-red-500/20 text-red-300 border-red-500/30',
    premium: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
    recruiter: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    user: 'bg-gray-500/20 text-gray-300 border-gray-500/30'
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`flex items-center gap-3 px-4 py-5 border-b border-white/5 ${isCollapsed ? 'justify-center' : ''}`}>
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center flex-shrink-0 shadow-lg shadow-primary-500/30">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        {!isCollapsed && (
          <div>
            <h1 className="font-bold text-white text-base leading-tight">SkillSync</h1>
            <p className="text-[10px] text-primary-400 font-medium tracking-wider uppercase">AI Platform</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label, badge }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `nav-item group relative ${isActive ? 'active' : ''} ${isCollapsed ? 'justify-center px-3' : ''}`
            }
          >
            <div className="relative">
              <Icon className="w-5 h-5 flex-shrink-0" />
              {badge && unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-primary-500 rounded-full text-[9px] font-bold flex items-center justify-center text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </div>
            {!isCollapsed && <span className="text-sm font-medium">{label}</span>}
            {!isCollapsed && (
              <ChevronRight className="w-3.5 h-3.5 ml-auto opacity-0 group-hover:opacity-40 transition-opacity" />
            )}
          </NavLink>
        ))}

        {user?.role === 'admin' && (
          <NavLink
            to="/admin"
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `nav-item group relative ${isActive ? 'active' : ''} ${isCollapsed ? 'justify-center px-3' : ''}`
            }
          >
            <Shield className="w-5 h-5 flex-shrink-0 text-red-400" />
            {!isCollapsed && <span className="text-sm font-medium">Admin Panel</span>}
          </NavLink>
        )}
      </nav>

      {/* Upgrade Banner */}
      {!isCollapsed && user?.subscription.plan === 'free' && (
        <div className="mx-3 mb-3 p-3 rounded-xl bg-gradient-to-br from-primary-500/20 to-accent-500/20 border border-primary-500/20">
          <div className="flex items-center gap-2 mb-1.5">
            <Zap className="w-4 h-4 text-yellow-400" />
            <span className="text-xs font-semibold text-white">Upgrade to Pro</span>
          </div>
          <p className="text-[11px] text-gray-400 mb-2 leading-relaxed">Unlock unlimited ATS scans & AI feedback</p>
          <button className="w-full text-xs font-semibold py-1.5 px-3 rounded-lg bg-primary-500 hover:bg-primary-400 text-white transition-colors">
            Upgrade Now
          </button>
        </div>
      )}

      {/* User profile */}
      <div className={`border-t border-white/5 p-3 ${isCollapsed ? '' : ''}`}>
        {!isCollapsed ? (
          <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 transition-colors cursor-pointer group">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
              {user?.avatar?.url
                ? <img src={user.avatar.url} alt={user.name} className="w-8 h-8 rounded-full object-cover" />
                : user?.name?.charAt(0).toUpperCase()
              }
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
              <div className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-semibold border ${roleBadgeColors[user?.role || 'user']}`}>
                {user?.role?.toUpperCase()}
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
              title="Logout"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={handleLogout}
            className="w-full flex justify-center p-2 rounded-xl text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
            title="Logout"
          >
            <LogOut className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-[#0a0a1a]">
      {/* Desktop sidebar */}
      <aside
        className={`hidden lg:flex flex-col transition-all duration-300 border-r border-white/5 bg-[#0d0d1f]/80 backdrop-blur-xl flex-shrink-0 ${isCollapsed ? 'w-16' : 'w-60'}`}
      >
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute left-0 top-20 z-50 hidden lg:flex items-center justify-center w-5 h-8 bg-primary-500/20 rounded-r-lg border border-primary-500/20 hover:bg-primary-500/30 transition-colors"
          style={{ left: isCollapsed ? '64px' : '240px' }}
        >
          <ChevronRight className={`w-3 h-3 text-primary-400 transition-transform duration-300 ${isCollapsed ? '' : 'rotate-180'}`} />
        </button>
        <SidebarContent />
      </aside>

      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-black/60 z-40 lg:hidden"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed left-0 top-0 h-full w-64 z-50 lg:hidden bg-[#0d0d1f] border-r border-white/5 flex flex-col"
            >
              <button
                onClick={() => setSidebarOpen(false)}
                className="absolute top-4 right-4 p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile top bar */}
        <header className="lg:hidden flex items-center gap-3 px-4 py-3 border-b border-white/5 bg-[#0d0d1f]/80 backdrop-blur-xl">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-white text-sm">SkillSync AI</span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-4 lg:p-8 max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
