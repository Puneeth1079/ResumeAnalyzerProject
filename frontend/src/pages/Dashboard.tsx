import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileSearch, GitCompare, MessageSquareCode, Map, Plus, ChevronRight, FileText } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import api from '../services/api';

interface ResumeHistoryItem {
  uuid: string;
  originalFilename: string;
  status: string;
  uploadedAt: string;
}

export const Dashboard: React.FC = () => {
  const { user } = useAuthStore();
  const [resumes, setResumes] = useState<ResumeHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await api.get('/api/v1/resume/history?size=5');
        setResumes(response.data.content || []);
      } catch (err) {
        console.error('Failed to load resume history', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const features = [
    {
      title: 'Resume Analyzer',
      description: 'Check your ATS score and get instant AI recommendations for improvements.',
      path: '/resume-analyzer',
      icon: FileSearch,
      color: 'from-blue-500/20 to-cyan-500/20 text-cyan-400 border-cyan-500/30',
    },
    {
      title: 'Job Description Matcher',
      description: 'Upload job details and match them against your resume to check readiness.',
      path: '/job-matcher',
      icon: GitCompare,
      color: 'from-purple-500/20 to-indigo-500/20 text-indigo-400 border-indigo-500/30',
    },
    {
      title: 'AI Interview Coach',
      description: 'Master technical, HR, scenario, and system design interviews.',
      path: '/interview-prep',
      icon: MessageSquareCode,
      color: 'from-pink-500/20 to-rose-500/20 text-rose-400 border-rose-500/30',
    },
    {
      title: 'Roadmap Builder',
      description: 'Find your skill gaps and generate a 30/60/90-day learning path.',
      path: '/roadmap',
      icon: Map,
      color: 'from-amber-500/20 to-orange-500/20 text-orange-400 border-orange-500/30',
    },
  ];

  return (
    <div className="space-y-10">
      {/* Greeting Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-text-primary">
            Welcome, <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">{user?.fullName || 'Pilot'}</span>
          </h1>
          <p className="text-text-secondary text-sm mt-1">
            Let's pilot your career profile into top-tier tech companies.
          </p>
        </div>
        <Link
          to="/resume-analyzer"
          className="flex items-center justify-center gap-2 py-3 px-5 bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-all text-white font-semibold rounded-xl shadow-lg shadow-primary/20"
        >
          <Plus className="w-5 h-5" />
          <span>Upload Resume</span>
        </Link>
      </div>

      {/* Feature Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {features.map((feature, idx) => {
          const Icon = feature.icon;
          return (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="group relative rounded-2xl border border-surface-border bg-surface hover:bg-surface-raised transition-all overflow-hidden p-6"
            >
              {/* Colored Glow overlay */}
              <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-10 transition-opacity pointer-events-none`} />

              <div className="flex items-start gap-5">
                <div className={`p-3.5 rounded-xl border bg-bg-primary ${feature.color.split(' ').slice(2).join(' ')}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className="space-y-2 flex-grow">
                  <h3 className="text-lg font-bold text-text-primary group-hover:text-primary transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-text-secondary text-sm leading-relaxed">
                    {feature.description}
                  </p>
                  <Link
                    to={feature.path}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent group-hover:underline pt-2"
                  >
                    <span>Get Started</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Recent Activity List */}
      <div className="bg-surface border border-surface-border rounded-2xl p-6 shadow-xl backdrop-blur-sm">
        <h3 className="text-lg font-bold text-text-primary mb-6">Recent Resume Uploads</h3>

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="h-16 bg-surface-raised/40 animate-pulse rounded-xl" />
            ))}
          </div>
        ) : resumes.length === 0 ? (
          <div className="text-center py-10 border border-dashed border-surface-border rounded-xl">
            <FileText className="mx-auto w-12 h-12 text-text-muted mb-3" />
            <p className="text-text-secondary text-sm font-semibold">No resumes uploaded yet</p>
            <p className="text-text-muted text-xs mt-1">Upload a PDF to get started with ATS analysis</p>
          </div>
        ) : (
          <div className="divide-y divide-surface-border">
            {resumes.map((resume) => (
              <div
                key={resume.uuid}
                className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 shrink-0">
                    <FileText className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-text-primary truncate max-w-xs md:max-w-md">
                      {resume.originalFilename}
                    </p>
                    <p className="text-xs text-text-muted mt-0.5">
                      Uploaded on {new Date(resume.uploadedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-mono font-semibold ${
                      resume.status === 'COMPLETED'
                        ? 'bg-success/15 text-success'
                        : resume.status === 'PROCESSING'
                        ? 'bg-amber-500/15 text-amber-500 animate-pulse'
                        : 'bg-danger/15 text-danger'
                    }`}
                  >
                    {resume.status}
                  </span>
                  
                  {resume.status === 'COMPLETED' && (
                    <Link
                      to={`/resume-analyzer?resumeId=${resume.uuid}`}
                      className="text-xs text-accent hover:underline flex items-center gap-0.5"
                    >
                      <span>View</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
export default Dashboard;
