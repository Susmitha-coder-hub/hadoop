import React, { useState } from 'react';
import { NavLink, useNavigate, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingCart,
  Truck,
  BarChart3,
  User,
  LogOut,
  Menu,
  X,
  Bell,
  ChevronRight,
  Package,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../features/auth/authSlice';
import ThemeToggle from '../components/ThemeToggle';
import { Logo } from '../components/common/Logo';

const supplierMenuItems = [
  { name: 'Dashboard',       path: '/supplier/dashboard',  icon: LayoutDashboard },
  { name: 'Purchase Orders', path: '/supplier/orders',     icon: ShoppingCart },
  { name: 'Shipments',       path: '/supplier/shipments',  icon: Truck },
  { name: 'Performance',     path: '/supplier/performance',icon: BarChart3 },
  { name: 'Profile',         path: '/supplier/profile',    icon: User },
];

const SupplierLayout = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const { user }  = useSelector(state => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const SidebarContent = ({ collapsed = false, onNavigate = () => {} }) => (
    <>
      <div className="p-6 flex items-center justify-between border-b border-white/10">
        {!collapsed && <Logo />}
        {!collapsed && (
          <span className="ml-2 text-xs font-semibold text-teal-300 bg-teal-900/40 px-2 py-0.5 rounded-full border border-teal-700/50">
            Supplier
          </span>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hidden md:flex p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
        >
          <Menu size={18} />
        </button>
      </div>

      <nav className="flex-1 px-3 pt-4 space-y-1">
        {supplierMenuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
               ${isActive
                 ? 'bg-primary text-white shadow-lg shadow-primary/30'
                 : 'text-white/70 hover:text-white hover:bg-white/10'
               }
               ${collapsed ? 'justify-center px-0' : ''}
              `
            }
          >
            <item.icon size={19} className={collapsed ? 'mx-auto' : ''} />
            {!collapsed && <span>{item.name}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10">
        {!collapsed && (
          <div className="flex items-center gap-3 mb-3 px-2">
            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center text-primary border border-primary/30">
              <Package size={15} />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">{user?.name || 'Supplier'}</p>
              <p className="text-xs text-white/40">Supplier Portal</p>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium
            text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all duration-200
            ${collapsed ? 'justify-center px-0' : ''}
          `}
        >
          <LogOut size={18} className={collapsed ? 'mx-auto' : ''} />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </>
  );

  return (
    <div className="flex h-screen bg-background text-text-primary overflow-hidden">
      {/* Desktop Sidebar */}
      <aside
        className={`${isCollapsed ? 'w-[72px]' : 'w-64'} hidden md:flex flex-col bg-sidebar text-white
          transition-all duration-300 ease-in-out relative z-30 shadow-xl`}
      >
        <SidebarContent collapsed={isCollapsed} />
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="h-16 bg-surface border-b border-border flex items-center justify-between px-4 md:px-6 z-20">
          <div className="flex items-center gap-3">
            <button
              className="md:hidden p-2 rounded-lg hover:bg-border/50 text-text-primary transition-colors"
              onClick={() => setIsMobileOpen(true)}
            >
              <Menu size={22} />
            </button>
            <div className="flex items-center gap-2">
              <span className="hidden sm:block text-xs font-semibold uppercase tracking-widest text-text-secondary">
                Supplier Portal
              </span>
              <ChevronRight size={14} className="hidden sm:block text-border" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <button className="p-2 rounded-xl text-text-secondary hover:bg-background transition-colors relative">
              <Bell size={19} />
            </button>
            <div className="flex items-center gap-2 pl-3 border-l border-border">
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20">
                <User size={17} />
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-semibold text-text-primary leading-tight">{user?.name || 'Supplier'}</p>
                <p className="text-xs text-text-secondary">Supplier</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto bg-background p-4 md:p-6">
          <Outlet />
        </main>
      </div>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setIsMobileOpen(false)}
          />
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-sidebar text-white shadow-2xl flex flex-col">
            <div className="flex items-center justify-between p-5 border-b border-white/10">
              <Logo />
              <button
                onClick={() => setIsMobileOpen(false)}
                className="p-2 rounded-lg bg-white/10"
              >
                <X size={18} />
              </button>
            </div>
            <SidebarContent onNavigate={() => setIsMobileOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
};

export default SupplierLayout;
