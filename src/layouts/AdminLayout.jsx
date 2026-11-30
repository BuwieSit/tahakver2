import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { supabase } from '../supaBaseClient';
import '../admin.css';
import { 
  LayoutDashboard, 
  Package, 
  Activity, 
  CalendarCheck, 
  Users, 
  Settings, 
  LogOut,
  Menu,
  X,
  Bell,
  Search,
  User,
  CheckCircle2,
  AlertCircle,
  Info
} from 'lucide-react';

const AdminLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => !window.matchMedia('(max-width: 60rem)').matches);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, title: 'New Booking', message: 'Juan Dela Cruz booked Ugnayan Experience', time: '2 mins ago', type: 'success', read: false },
    { id: 2, title: 'New User', message: 'Maria Clara registered an account', time: '1 hour ago', type: 'info', read: false },
    { id: 3, title: 'System Update', message: 'Server maintenance scheduled for midnight', time: '3 hours ago', type: 'warning', read: true },
  ]);
  
  const notificationRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  const unreadCount = notifications.filter(n => !n.read).length;

  // SEC-14: Redirect immediately if the session expires while on an admin page
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT' || !session) {
        navigate('/access', { replace: true });
      }
    });
    return () => subscription.unsubscribe();
  }, [navigate]);

  // Close notifications when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const menuItems = [
    { icon: <LayoutDashboard size={20} />, label: 'Dashboard', path: '/admin' },
    { icon: <Package size={20} />, label: 'Manage Packages', path: '/admin/packages' },
    { icon: <Activity size={20} />, label: 'Manage Activities', path: '/admin/activities' },
    { icon: <CalendarCheck size={20} />, label: 'Bookings', path: '/admin/bookings' },
    { icon: <Users size={20} />, label: 'Users', path: '/admin/users' },
    { icon: <Settings size={20} />, label: 'Settings', path: '/admin/settings' },
  ];
  const currentPage = location.pathname === '/admin'
    ? 'Dashboard'
    : menuItems.find(item => item.path === location.pathname)?.label || 'Admin';

  // SEC-03: Properly invalidate the Supabase session on logout
  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/access', { replace: true });
  };

  return (
    <div className="admin-shell flex min-h-screen bg-gray-950 text-gray-100" data-sidebar-open={isSidebarOpen}>
      <button
        type="button"
        aria-label="Close navigation"
        className="admin-sidebar-scrim"
        onClick={() => setIsSidebarOpen(false)}
      />
      {/* Sidebar */}
      <aside 
        className={`${
          isSidebarOpen ? 'admin-sidebar-expanded' : 'admin-sidebar-collapsed'
        } admin-sidebar bg-gray-900 border-r border-gray-800 flex flex-col fixed h-full z-50`}
      >
        <div className="p-6 flex items-center justify-between">
          {isSidebarOpen && <span className="text-lg font-semibold tracking-tight text-gray-100">TAHAK <span className="text-emerald-400">Admin</span></span>}
          <button 
            type="button"
            aria-label={isSidebarOpen ? 'Collapse navigation' : 'Expand navigation'}
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="admin-icon-button"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-2">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              aria-current={location.pathname === item.path ? 'page' : undefined}
              aria-label={!isSidebarOpen ? item.label : undefined}
              onClick={() => {
                if (window.matchMedia('(max-width: 60rem)').matches) setIsSidebarOpen(false);
              }}
              title={!isSidebarOpen ? item.label : undefined}
              className={`admin-nav-link flex items-center gap-4 px-3 py-3 transition-colors group ${
                location.pathname === item.path 
                  ? 'admin-nav-link-active text-white' 
                  : 'hover:bg-gray-800 text-gray-400 hover:text-white'
              }`}
            >
              <div className="shrink-0">{item.icon}</div>
              {isSidebarOpen && <span className="font-medium">{item.label}</span>}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-800">
          <button 
            type="button"
            onClick={handleLogout}
            className="admin-nav-link flex items-center gap-4 px-3 py-3 w-full text-gray-400 hover:text-red-400 hover:bg-red-400/10 transition-colors"
          >
            <LogOut size={20} />
            {isSidebarOpen && <span className="font-medium">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="admin-content flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="admin-topbar bg-gray-950/95 border-b border-gray-800 px-7 flex items-center justify-between sticky top-0 z-40">
          <div className="flex min-w-0 items-center gap-4">
            <button type="button" aria-label="Open navigation" onClick={() => setIsSidebarOpen(true)} className="admin-icon-button admin-mobile-menu">
              <Menu size={19} />
            </button>
            <h1 className="truncate text-sm font-medium text-gray-300">{currentPage}</h1>
          </div>
          <div className="relative w-80 hidden lg:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
            <input 
              type="text" 
              placeholder="Search data, users, bookings..." 
              className="admin-search-input admin-global-search"
            />
          </div>

          <div className="flex items-center gap-4">
            {/* Notifications */}
            <div className="relative" ref={notificationRef}>
              <button 
                type="button"
                aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
                aria-expanded={showNotifications}
                onClick={() => setShowNotifications(!showNotifications)}
                className="admin-icon-button relative"
              >
                <Bell size={20} className="text-gray-400 group-hover:text-white" />
                {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full border-2 border-gray-950 bg-red-600 px-0.5 text-[10px] font-bold">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Dropdown */}
              {showNotifications && (
                <div className="absolute right-0 mt-3 w-80 max-w-[calc(100vw-2rem)] bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
                  <div className="p-4 border-b border-gray-800 flex justify-between items-center">
                    <h3 className="font-bold">Notifications</h3>
                    <button onClick={markAllAsRead} className="text-xs text-emerald-400 hover:underline">Mark all as read</button>
                  </div>
                  <div className="max-h-[400px] overflow-y-auto">
                    {notifications.length > 0 ? (
                      notifications.map(n => (
                        <div key={n.id} className={`p-4 border-b border-gray-800/50 hover:bg-gray-800/30 transition-colors cursor-pointer ${!n.read ? 'bg-emerald-500/5' : ''}`}>
                          <div className="flex gap-3">
                            <div className={`mt-1 w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                              n.type === 'success' ? 'bg-emerald-500/10 text-emerald-500' : 
                              n.type === 'warning' ? 'bg-amber-500/10 text-amber-500' : 'bg-blue-500/10 text-blue-500'
                            }`}>
                              {n.type === 'success' ? <CheckCircle2 size={16} /> : 
                               n.type === 'warning' ? <AlertCircle size={16} /> : <Info size={16} />}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-gray-200">{n.title}</p>
                              <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{n.message}</p>
                              <p className="text-[10px] text-gray-600 mt-2 font-medium">{n.time}</p>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-8 text-center text-gray-500 text-sm">No new notifications</div>
                    )}
                  </div>
                  <button className="w-full p-3 text-xs text-gray-400 hover:text-white hover:bg-gray-800 transition-colors font-medium border-t border-gray-800">
                    See All Notifications
                  </button>
                </div>
              )}
            </div>

            <div className="h-8 w-px bg-gray-800 mx-2" />

            {/* Profile */}
            <div className="flex items-center gap-3 pl-2">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium text-gray-200">Admin Buwie</p>
                <p className="text-xs text-gray-500">Super Admin</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center font-bold text-white shadow-lg shadow-emerald-900/20">
                BS
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="admin-main p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
