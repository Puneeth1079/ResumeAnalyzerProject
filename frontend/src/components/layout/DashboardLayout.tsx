import React, { useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { useAuthStore } from '../../store/authStore';
import { useUiStore } from '../../store/uiStore';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

export const DashboardLayout: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  const { sidebarOpen, notification, clearNotification } = useUiStore();
  const navigate = useNavigate();

  // If not authenticated, redirect to login page immediately
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  // Clear notification automatically after 5 seconds
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        clearNotification();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [notification, clearNotification]);

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary flex">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Area */}
      <div
        className={`flex-1 min-h-screen transition-all duration-300 flex flex-col ${
          sidebarOpen ? 'pl-64' : 'pl-20'
        }`}
      >
        {/* Main Content Render */}
        <main className="flex-grow p-8 max-w-7xl mx-auto w-full">
          <Outlet />
        </main>
      </div>

      {/* Global Notifications Toast */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce">
          <div className="bg-surface border border-surface-border text-text-primary px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 backdrop-blur-xl bg-white/5">
            {notification.type === 'success' && <CheckCircle className="w-5 h-5 text-success" />}
            {notification.type === 'error' && <AlertCircle className="w-5 h-5 text-danger" />}
            {notification.type === 'info' && <Info className="w-5 h-5 text-accent" />}
            
            <span className="text-sm font-medium">{notification.message}</span>
            
            <button
              onClick={clearNotification}
              className="text-text-muted hover:text-text-primary p-0.5 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
export default DashboardLayout;
