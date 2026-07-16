import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import api from '../../services/api';
import { useUiStore } from '../../store/uiStore';
import {
  Users,
  FileText,
  MessageSquareCode,
  ShieldCheck,
  Power,
  PowerOff,
  UserCheck,
  TrendingUp,
  Brain,
  Search,
  Sparkles
} from 'lucide-react';

interface UserDTO {
  uuid: string;
  email: string;
  fullName: string;
  role: string;
  isActive?: boolean;
}

interface RoleCount {
  role: string;
  count: number;
}

interface SkillCount {
  skill: string;
  count: number;
}

interface DashboardData {
  totalUsers: number;
  totalResumes: number;
  totalInterviews: number;
  totalMockSessions: number;
  recentUsers: UserDTO[];
  popularRoles: RoleCount[];
  topSkills: SkillCount[];
  dailyAnalytics: {
    dates: string[];
    resumes: number[];
    interviews: number[];
  };
}

export const AdminDashboard: React.FC = () => {
  const showNotification = useUiStore((state) => state.showNotification);
  const [data, setData] = useState<DashboardData | null>(null);
  const [userList, setUserList] = useState<UserDTO[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/api/v1/admin/dashboard');
      setData(response.data);

      const usersResponse = await api.get('/api/v1/admin/users?size=50');
      setUserList(usersResponse.data.content || []);
    } catch (err) {
      console.error(err);
      showNotification('Failed to load admin analytics.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const toggleUserStatus = async (uuid: string) => {
    try {
      const response = await api.put(`/api/v1/admin/users/${uuid}/toggle-active`);
      const updatedUser = response.data;

      // Update state
      setUserList((prev) =>
        prev.map((user) => (user.uuid === uuid ? { ...user, isActive: !user.isActive } : user))
      );
      showNotification(`Toggled status for user ${updatedUser.fullName}`, 'success');
    } catch (err) {
      console.error(err);
      showNotification('Failed to toggle user status.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-20 bg-surface border border-surface-border rounded-2xl">
        <Brain className="w-12 h-12 text-primary animate-bounce mb-4" />
        <p className="text-sm font-semibold">Loading Admin Console...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-6 text-center text-danger bg-danger/10 border border-danger/20 rounded-xl">
        Access Denied. Admin permissions required.
      </div>
    );
  }

  const metricCards = [
    { label: 'Total Users', value: data.totalUsers, icon: Users, color: 'text-cyan-400' },
    { label: 'Resumes Analyzed', value: data.totalResumes, icon: FileText, color: 'text-indigo-400' },
    { label: 'Study Interview Sets', value: data.totalInterviews, icon: MessageSquareCode, color: 'text-rose-400' },
    { label: 'Mock Sessions Run', value: data.totalMockSessions, icon: UserCheck, color: 'text-orange-400' },
  ];

  return (
    <div className="space-y-10">
      {/* Title */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-accent/20 border border-accent/30 flex items-center justify-center">
          <ShieldCheck className="w-6 h-6 text-accent" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-text-primary">Admin Management Console</h1>
          <p className="text-text-secondary text-sm mt-0.5">
            Monitor system-wide metrics, register states, and audit user activations.
          </p>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {metricCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-surface border border-surface-border rounded-2xl p-6 flex justify-between items-center"
            >
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono uppercase tracking-widest text-text-secondary">
                  {card.label}
                </span>
                <p className="text-3xl font-extrabold text-text-primary font-mono">
                  {card.value}
                </p>
              </div>
              <div className={`p-3 bg-bg-primary border border-surface-border rounded-xl ${card.color}`}>
                <Icon className="w-5 h-5" />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Analytics & Listings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* User Management List */}
        <div className="lg:col-span-2 bg-surface border border-surface-border rounded-2xl p-6 space-y-4">
          <h3 className="text-lg font-bold text-text-primary">System Users ({userList.length})</h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-surface-border text-text-secondary uppercase tracking-wider font-mono">
                  <th className="pb-3 font-semibold">User Details</th>
                  <th className="pb-3 font-semibold">Role</th>
                  <th className="pb-3 font-semibold text-center">Status</th>
                  <th className="pb-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {userList.map((user) => (
                  <tr key={user.uuid} className="hover:bg-white/5 transition-colors">
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary to-accent flex items-center justify-center font-bold text-white shrink-0 text-xs">
                          {user.fullName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-text-primary">{user.fullName}</p>
                          <p className="text-text-muted mt-0.5">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 font-mono font-semibold text-accent">{user.role}</td>
                    <td className="py-3 text-center">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-mono text-[9px] font-bold ${
                          user.isActive !== false
                            ? 'bg-success/15 text-success border border-success/20'
                            : 'bg-danger/15 text-danger border border-danger/20'
                        }`}
                      >
                        {user.isActive !== false ? 'ACTIVE' : 'SUSPENDED'}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => toggleUserStatus(user.uuid)}
                        className={`p-1.5 rounded-lg border transition-colors ${
                          user.isActive !== false
                            ? 'border-danger/20 bg-danger/5 hover:bg-danger/10 text-danger'
                            : 'border-success/20 bg-success/5 hover:bg-success/10 text-success'
                        }`}
                        title={user.isActive !== false ? 'Suspend User' : 'Activate User'}
                      >
                        {user.isActive !== false ? <PowerOff className="w-4 h-4" /> : <Power className="w-4 h-4" />}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Roles & Skill trends */}
        <div className="space-y-8">
          {/* Popular Roles */}
          <div className="bg-surface border border-surface-border rounded-2xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-accent" />
              <span>Trending Job Roles</span>
            </h3>
            
            <div className="space-y-3">
              {data.popularRoles?.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3 bg-bg-primary rounded-xl border border-surface-border"
                >
                  <span className="text-xs font-bold text-text-primary">{item.role}</span>
                  <span className="text-xs font-mono text-accent font-semibold">{item.count} searches</span>
                </div>
              ))}
            </div>
          </div>

          {/* Top Skills */}
          <div className="bg-surface border border-surface-border rounded-2xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <span>In-Demand Skills</span>
            </h3>

            <div className="flex flex-wrap gap-2">
              {data.topSkills?.map((item, i) => (
                <span
                  key={i}
                  className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-full text-xs font-semibold flex items-center gap-1.5"
                >
                  <span>{item.skill}</span>
                  <span className="text-[10px] font-mono text-accent font-bold">({item.count})</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default AdminDashboard;
