import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useUiStore } from '../../store/uiStore';
import {
  LayoutDashboard,
  FileSearch,
  GitCompare,
  MessageSquareCode,
  Map,
  ShieldCheck,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Bot
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { user, logout } = useAuthStore();
  const { sidebarOpen, toggleSidebar } = useUiStore();
  const location = useLocation();

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Resume Analyzer', path: '/resume-analyzer', icon: FileSearch },
    { name: 'Job Matcher', path: '/job-matcher', icon: GitCompare },
    { name: 'Interview Prep', path: '/interview-prep', icon: MessageSquareCode },
    { name: 'Roadmap & Skills', path: '/roadmap', icon: Map },
  ];

  const isAdmin = user?.role === 'ADMIN';

  const isActive = (path: string) => location.pathname === path;

  return (
    <aside
      className={`fixed top-0 left-0 h-screen z-40 bg-bg-secondary border-r border-surface-border transition-all duration-300 flex flex-col justify-between ${
        sidebarOpen ? 'w-64' : 'w-20'
      }`}
    >
      {/* Top Header */}
      <div>
        <div className="h-20 flex items-center justify-between px-6 border-b border-surface-border">
          <Link to="/dashboard" className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 shrink-0 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/20">
              <Bot className="text-white w-6 h-6" />
            </div>
            {sidebarOpen && (
              <span className="text-lg font-bold tracking-tight text-text-primary whitespace-nowrap">
                CareerPilot<span className="text-accent">.AI</span>
              </span>
            )}
          </Link>
          <button
            onClick={toggleSidebar}
            className="p-1.5 rounded-lg border border-surface-border bg-surface hover:bg-surface-raised text-text-secondary transition-colors"
          >
            {sidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>

        {/* User Profile Summary */}
        <div className="p-4 border-b border-surface-border flex items-center gap-3 overflow-hidden">
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-primary to-accent flex items-center justify-center font-bold text-white shrink-0">
            {user?.fullName?.charAt(0).toUpperCase() || 'U'}
          </div>
          {sidebarOpen && (
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-semibold text-text-primary truncate">
                {user?.fullName || 'User Account'}
              </span>
              <span className="text-[10px] font-mono uppercase text-accent tracking-widest">
                {user?.role || 'USER'}
              </span>
            </div>
          )}
        </div>

        {/* Navigation Items */}
        <nav className="p-4 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all font-medium text-sm ${
                  isActive(item.path)
                    ? 'bg-gradient-to-r from-primary to-secondary text-white shadow-lg shadow-primary/10'
                    : 'text-text-secondary hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                {sidebarOpen && <span>{item.name}</span>}
              </Link>
            );
          })}

          {/* Admin Dashboard */}
          {isAdmin && (
            <Link
              to="/admin"
              className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all font-medium text-sm border border-transparent ${
                isActive('/admin')
                  ? 'bg-accent/20 border-accent/30 text-accent'
                  : 'text-text-secondary hover:bg-white/5 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-5 h-5 shrink-0" />
              {sidebarOpen && <span>Admin Console</span>}
            </Link>
          )}
        </nav>
      </div>

      {/* Bottom Log Out */}
      <div className="p-4 border-t border-surface-border">
        <button
          onClick={logout}
          className="w-full flex items-center gap-4 px-4 py-3 rounded-xl hover:bg-danger/10 hover:text-danger text-text-secondary transition-all font-medium text-sm"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          {sidebarOpen && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  );
};
