import React, { useState } from 'react';
import { NavLink, useNavigate, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  ShoppingCart,
  FileText,
  RotateCcw,
  User,
  LogOut,
  Menu,
  X,
  Bell,
  Package,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../features/auth/authSlice';
import ThemeToggle from '../components/ThemeToggle';
import { Logo } from '../components/common/Logo';
import { APP_NAME } from '../utils/constants';

const customerMenuItems = [
  { name: 'Dashboard',  path: '/customer/dashboard', icon: LayoutDashboard },
  { name: 'Catalogue',  path: '/customer/catalogue',  icon: ShoppingBag },
  { name: 'My Cart',    path: '/customer/cart',       icon: ShoppingCart },
  { name: 'My Orders',  path: '/customer/orders',     icon: Package },
  { name: 'Invoices',   path: '/customer/invoices',   icon: FileText },
  { name: 'Returns',    path: '/customer/returns',    icon: RotateCcw },
  { name: 'Profile',    path: '/customer/profile',    icon: User },
];

const CustomerLayout = () => {
  const [isCollapsed, setIsCollapsed]       = useState(false);
  const [isMobileMenuOpen, setIsMobileOpen] = useState(false);
  const dispatch   = useDispatch();
  const navigate   = useNavigate();
  const { user }   = useSelector(state => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-background text-text-primary overflow-hidden">
      {/* ── Sidebar (desktop) ── */}
      <aside
        className={`${isCollapsed ? 'w-20' : 'w-64'} hidden md:flex flex-col bg-sidebar text-white
          transition-all duration-300 ease-in-out relative z-30 shadow-xl`}
      >
        <div className="p-6 flex items-center justify-between">
          {!isCollapsed && <Logo />}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
          >
            <Menu size={20} />
          </button>
        </div>

        {!isCollapsed && (
          <div className="px-6 pb-4">
            <span className="text-xs font-semibold uppercase tracking-widest text-white/40">
              Customer Portal
            </span>
          </div>
        )}

        <nav className="flex-1 px-4 space-y-1 mt-2">
          {customerMenuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `sidebar-item ${isActive ? 'sidebar-item-active' : ''} ${isCollapsed ? 'justify-center px-0' : ''}`
              }
            >
              <item.icon size={20} className={isCollapsed ? 'mx-auto' : ''} />
              {!isCollapsed && <span className="font-medium">{item.name}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10 mt-auto">
          <button
            onClick={handleLogout}
            className={`sidebar-item w-full text-danger hover:bg-danger/10 hover:text-danger
              ${isCollapsed ? 'justify-center px-0' : ''}`}
          >
            <LogOut size={20} className={isCollapsed ? 'mx-auto' : ''} />
            {!isCollapsed && <span className="font-medium">Logout</span>}
          </button>
        </div>
      </aside>

      {/* ── Main content ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Topbar */}
        <header className="h-16 bg-surface border-b border-border flex items-center justify-between px-4 md:px-8 z-20">
          <div className="flex items-center gap-4">
            <button
              className="md:hidden p-2 rounded-lg hover:bg-gray-100 text-text-primary"
              onClick={() => setIsMobileOpen(true)}
            >
              <Menu size={24} />
            </button>
            <span className="hidden md:block text-sm text-text-secondary font-medium">
              Customer Portal
            </span>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <button className="p-2 rounded-xl text-text-secondary hover:bg-background transition-colors relative">
              <Bell size={20} />
            </button>
            <div className="flex items-center gap-3 pl-4 border-l border-border">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-text-primary capitalize">{user?.name || 'Customer'}</p>
                <p className="text-xs text-text-secondary">Customer</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20">
                <User size={20} />
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto bg-background p-4 md:p-8">
          <Outlet />
        </main>
      </div>

      {/* ── Mobile menu overlay ── */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden animate-in fade-in duration-200">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setIsMobileOpen(false)}
          />
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-sidebar text-white shadow-2xl animate-in slide-in-from-left duration-300">
            <div className="p-6 flex items-center justify-between border-b border-white/5">
              <h1 className="text-2xl font-bold">{APP_NAME}</h1>
              <button onClick={() => setIsMobileOpen(false)} className="p-2 rounded-lg bg-white/10">
                <X size={20} />
              </button>
            </div>
            <div className="px-6 py-3">
              <span className="text-xs font-semibold uppercase tracking-widest text-white/40">
                Customer Portal
              </span>
            </div>
            <nav className="px-4 space-y-1">
              {customerMenuItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMobileOpen(false)}
                  className={({ isActive }) => `sidebar-item ${isActive ? 'sidebar-item-active' : ''}`}
                >
                  <item.icon size={20} />
                  <span className="font-medium">{item.name}</span>
                </NavLink>
              ))}
              <button
                onClick={handleLogout}
                className="sidebar-item w-full text-danger hover:bg-danger/10 hover:text-danger mt-8"
              >
                <LogOut size={20} />
                <span className="font-medium">Logout</span>
              </button>
            </nav>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerLayout;
