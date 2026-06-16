import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import {
  User,
  Warehouse,
  Package,
  Bell,
  Cpu,
  Brain,
  Lock,
  Users,
  FileText,
  Palette,
  Shield,
  Database,
  Webhook,
  BarChart,
  Settings,
  Search,
  Menu,
  X,
  ChevronRight,
  Save
} from 'lucide-react';

import { cn } from '../components/settings/SettingsComponents';
import { useTheme } from '../context/ThemeContext';

const menuItems = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'warehouse', label: 'Warehouse', icon: Warehouse },
  { id: 'ai', label: 'AI & Automation', icon: Brain },
];

const SettingsLayout = ({ children, activeTab, onTabChange }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const { theme } = useTheme();

  const activeItem = menuItems.find(item => item.id === activeTab);

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar Overlay for Mobile */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 bg-surface border-r border-border flex flex-col transition-all duration-300 lg:static",
          isCollapsed ? "w-20" : "w-64",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="p-6 flex flex-col h-full">
          <div className="flex items-center justify-between mb-8">
            {!isCollapsed && (
              <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-emerald-500 bg-clip-text text-transparent">
                Settings
              </h1>
            )}

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="hidden lg:flex p-1.5 rounded-lg hover:bg-background text-text-secondary transition-colors"
              >
                <Menu size={20} />
              </button>

              <button
                onClick={() => setIsSidebarOpen(false)}
                className="lg:hidden text-text-secondary"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          <div className="flex-1 space-y-1">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  onTabChange(item.id);
                  setIsSidebarOpen(false);
                }}
                className={cn(
                  "sidebar-item w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300",
                  activeTab === item.id
                    ? "sidebar-item-active"
                    : "text-text-secondary hover:bg-background hover:text-primary",
                  isCollapsed && "justify-center px-0"
                )}
                title={isCollapsed ? item.label : ""}
              >
                <item.icon
                  size={18}
                  className={activeTab === item.id ? "text-primary" : ""}
                />

                {!isCollapsed && (
                  <span className="text-sm font-medium">
                    {item.label}
                  </span>
                )}

                {!isCollapsed && activeTab === item.id && (
                  <motion.div
                    layoutId="active-pill"
                    className="ml-auto"
                  >
                    <ChevronRight
                      size={14}
                      className="text-primary"
                    />
                  </motion.div>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 min-w-0 flex flex-col h-full bg-background">
        <header className="sticky top-0 z-30 bg-surface/80 backdrop-blur-md border-b border-border px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 hover:bg-background rounded-lg text-text-primary"
            >
              <Menu size={20} />
            </button>

            <div>
              <div className="flex items-center gap-2 text-xs text-text-secondary mb-0.5">
                <span>WareIQ</span>

                <ChevronRight size={10} />

                <span className="text-primary font-medium">
                  Settings
                </span>
              </div>

              <h2 className="text-lg font-bold text-text-primary flex items-center gap-2">
                {activeItem?.icon && (
                  <activeItem.icon
                    size={18}
                    className="text-primary"
                  />
                )}

                {activeItem?.label}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="px-4 py-2 text-sm font-medium text-text-secondary hover:bg-background rounded-xl transition-all">
              Reset
            </button>

            <button className="flex items-center gap-2 px-6 py-2 bg-primary text-white text-sm font-bold rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all active:scale-95">
              <Save size={16} />
              Save Changes
            </button>
          </div>
        </header>

        <div className="p-6 overflow-y-auto h-full max-w-5xl mx-auto w-full">
          {children}
        </div>
      </main>
    </div>
  );
};

export default SettingsLayout;