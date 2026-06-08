import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 

  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  BarChart3, 
  ScanBarcode,
  Settings, 
  LogOut, 
  Menu,
  X,
  Bell,
  User,
  ScanLine,
  ClipboardCheck,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../features/auth/authSlice';
import { wareiqApi } from '../services/wareiqApi';
import ThemeToggle from '../components/ThemeToggle';
import SearchInput from '../components/ui/SearchInput';
import useKeyboardShortcuts from '../hooks/useKeyboardShortcuts';
import { APP_NAME } from '../utils/constants';
import { Logo } from '../components/common/Logo';

const normalizeRole = (role) => {
  if (!role) return [];
  if (role === 'Admin/Manager') return ['Admin', 'Manager', 'Admin/Manager'];
  if (role === 'Staff') return ['Staff'];
  return [role];
};

const DashboardLayout = ({ children }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, role } = useSelector(state => state.auth);
  const searchInputRef = React.useRef(null);

  useKeyboardShortcuts({
    'ctrl+k': () => searchInputRef.current?.focus(),
    '/': () => searchInputRef.current?.focus(),
  });

  const userRoles = normalizeRole(role);

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['Admin', 'Manager', 'Staff', 'Admin/Manager'] },
    { name: 'Inventory', path: '/inventory', icon: Package, roles: ['Admin', 'Manager', 'Staff', 'Admin/Manager'] },
    { name: 'Scanner', path: '/scanner', icon: ScanLine, roles: ['Admin', 'Manager', 'Staff', 'Admin/Manager'] },
    { name: 'Orders', path: '/orders', icon: ShoppingCart, roles: ['Admin', 'Manager', 'Staff', 'Admin/Manager'] },
    { name: 'Reports', path: '/reports', icon: BarChart3, roles: ['Admin', 'Manager', 'Admin/Manager'] },
    { name: 'Audit Trail', path: '/audit-trail', icon: ClipboardCheck, roles: ['Admin', 'Admin/Manager'] },
    { name: 'Settings', path: '/settings', icon: Settings, roles: ['Admin', 'Admin/Manager'] },
  ];

  const filteredMenuItems = menuItems.filter(item =>
    item.roles.some(r => userRoles.includes(r))
  );

  const handleLogout = async () => {
    try { await wareiqApi.revokeActiveScannerSessions(); } catch {}
    dispatch(logout());
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-background text-text-primary overflow-hidden">
      <aside className={`${isCollapsed ? 'w-20' : 'w-64'} hidden md:flex flex-col bg-sidebar text-white transition-all duration-300 ease-in-out relative z-30 shadow-xl`}>
        <div className="p-6 flex items-center justify-between">
          {!isCollapsed && <Logo />}
          <button onClick={() => setIsCollapsed(!isCollapsed)} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors">
            <Menu size={20} />
          </button>
        </div>
        <nav className="flex-1 px-4 space-y-2 mt-4">
          {filteredMenuItems.map((item) => (
            <NavLink key={item.path} to={item.path}
              className={({ isActive }) => `sidebar-item ${isActive ? 'sidebar-item-active' : ''} ${isCollapsed ? 'justify-center px-0' : ''}`}>
              <item.icon size={20} className={isCollapsed ? 'mx-auto' : ''} />
              {!isCollapsed && <span className="font-medium">{item.name}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-white/10 mt-auto">
          <button onClick={handleLogout} className={`sidebar-item w-full text-danger hover:bg-danger/10 hover:text-danger ${isCollapsed ? 'justify-center px-0' : ''}`}>
            <LogOut size={20} className={isCollapsed ? 'mx-auto' : ''} />
            {!isCollapsed && <span className="font-medium">Logout</span>}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <header className="h-16 bg-surface border-b border-border flex items-center justify-between px-4 md:px-8 z-20">
          <div className="flex items-center gap-4">
            <button className="md:hidden p-2 rounded-lg hover:bg-gray-100 text-text-primary" onClick={() => setIsMobileMenuOpen(true)}>
              <Menu size={24} />
            </button>
            <div className="relative hidden sm:block w-64 text-text-primary">
              <SearchInput ref={searchInputRef} placeholder="Search... (Ctrl+K)" />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <button className="p-2 rounded-xl text-text-secondary hover:bg-background transition-colors relative">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-danger rounded-full border-2 border-surface"></span>
            </button>
            <div className="flex items-center gap-3 pl-4 border-l border-border">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-text-primary capitalize">{user?.name || 'User'}</p>
                <p className="text-xs text-text-secondary">{role}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20">
                <User size={20} />
              </div>
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto bg-background p-4 md:p-8">{children}</main>
      </div>

      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden animate-in fade-in duration-200">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)}></div>
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-sidebar text-white shadow-2xl animate-in slide-in-from-left duration-300">
            <div className="p-6 flex items-center justify-between border-b border-white/5">
              <h1 className="text-2xl font-bold">{APP_NAME}</h1>
              <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 rounded-lg bg-white/10"><X size={20} /></button>
            </div>
            <nav className="p-4 space-y-2">
              {filteredMenuItems.map((item) => (
                <NavLink key={item.path} to={item.path} onClick={() => setIsMobileMenuOpen(false)}
                  className={({ isActive }) => `sidebar-item ${isActive ? 'sidebar-item-active' : ''}`}>
                  <item.icon size={20} />
                  <span className="font-medium">{item.name}</span>
                </NavLink>
              ))}
              <button onClick={handleLogout} className="sidebar-item w-full text-danger hover:bg-danger/10 hover:text-danger mt-8">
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

export default DashboardLayout;