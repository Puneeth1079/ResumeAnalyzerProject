import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileUploadZone } from '../components/shared/FileUploadZone';
import { ProgressRing } from '../components/shared/ProgressRing';
import api from '../services/api';
import {
  FileText,
  AlertTriangle,
  Lightbulb,
  CheckCircle2,
  TrendingUp,
  Brain,
  Search,
  Sparkles,
  Info
} from 'lucide-react';

interface RecruiterInsight {
  insight: string;
  type: 'POSITIVE' | 'CONCERN' | 'SUGGESTION';
}

interface SuggestedImprovement {
  section: string;
  suggestion: string;
}

interface JobMatchResult {
  matchPercentage: number;
  missingKeywords: string[];
  missingSkills: string[];
  recruiterInsights: RecruiterInsight[];
  suggestedImprovements: SuggestedImprovement[];
  hiringLikelihood: 'HIGH' | 'MEDIUM' | 'LOW';
  hiringRationale: string;
  jobTitle: string;
}

export const JobMatcher: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [apiError, setApiError] = useState<string | null>(null);
  const [result, setResult] = useState<JobMatchResult | null>(null);

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    setApiError(null);
  };

  const handleMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !jobDescription.trim()) {
      setApiError('Please upload your resume PDF and enter the target job description.');
      return;
    }

    setLoading(true);
    setApiError(null);
    setUploadProgress(10); // start loading

    const formData = new FormData();
    formData.append('resumeFile', file);
    formData.append('jobDescription', jobDescription);
    if (jobTitle.trim()) {
      formData.append('jobTitle', jobTitle);
    }

    try {
      const response = await api.post('/api/v1/matcher/analyze', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const progress = progressEvent.total
            ? Math.round((progressEvent.loaded * 100) / progressEvent.total)
            : 0;
          setUploadProgress(progress);
        },
      });

      setResult(response.data);
    } catch (err: any) {
      console.error(err);
      setApiError(err.response?.data?.message || 'Failed to compare resume with job description.');
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

  const resetMatcher = () => {
    setFile(null);
    setJobTitle('');
    setJobDescription('');
    setResult(null);
    setApiError(null);
  };

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-text-primary">Job Description Matcher</h1>
        <p className="text-text-secondary text-sm mt-1">
          Upload a resume and copy the target job details to evaluate hiring likelihood.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {!result ? (
          <motion.form
            onSubmit={handleMatch}
            key="matcher-form"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
          >
            {/* Options Panel */}
            <div className="lg:col-span-1 bg-surface border border-surface-border rounded-2xl p-6 h-fit space-y-6">
              <h3 className="text-lg font-bold text-text-primary">Match Settings</h3>

              <div className="space-y-2">
                <label className="text-xs font-mono uppercase tracking-widest text-text-secondary">
                  Target Job Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Lead Engineer"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="w-full px-4 py-3 bg-surface-raised border border-surface-border focus:border-primary rounded-xl text-text-primary outline-none transition-all text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-mono uppercase tracking-widest text-text-secondary">
                  Job Description / Requirements
                </label>
                <textarea
                  placeholder="Paste the full job requirements, skills, and experience details here..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  rows={8}
                  className="w-full px-4 py-3 bg-surface-raised border border-surface-border focus:border-primary rounded-xl text-text-primary outline-none transition-all text-sm resize-none"
                />
              </div>

              {loading && (
                <div className="p-4 bg-primary/10 border border-primary/20 rounded-xl flex gap-3 items-center">
                  <Brain className="w-5 h-5 text-accent animate-spin shrink-0" />
                  <div className="text-xs">
                    <p className="font-semibold text-text-primary">Calculating Match...</p>
                    <p className="text-text-muted mt-0.5">Please wait, analyzing credentials.</p>
                  </div>
                </div>
              )}

              {apiError && (
                <div className="p-4 bg-danger/10 border border-danger/20 rounded-xl flex gap-3 items-start text-xs text-danger">
                  <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{apiError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !file || !jobDescription.trim()}
                className="w-full py-3.5 bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-all text-white font-semibold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-primary/25 disabled:opacity-50"
              >
                <Sparkles className="w-5 h-5" />
                <span>Calculate Match %</span>
              </button>
            </div>

            {/* Resume Upload Box */}
            <div className="lg:col-span-2">
              <FileUploadZone
                onFileSelect={handleFileSelect}
                uploadProgress={uploadProgress}
                error={null}
                success={loading}
              />
            </div>
          </motion.form>
        ) : (
          <motion.div
            key="match-result"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="space-y-8"
          >
            {/* Reset Toolbar */}
            <div className="flex justify-between items-center bg-surface border border-surface-border rounded-xl p-4">
              <span className="text-sm font-semibold text-text-secondary">
                Matched against position:{' '}
                <span className="text-text-primary font-bold">{result.jobTitle}</span>
              </span>
              <button
                onClick={resetMatcher}
                className="py-2 px-4 bg-surface-raised border border-surface-border rounded-lg text-xs font-semibold hover:bg-white/5 text-text-primary"
              >
                Compare Another Job
              </button>
            </div>

            {/* Circular Gauge Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Progress Gauge */}
              <div className="bg-surface border border-surface-border rounded-2xl p-6 flex flex-col items-center justify-center text-center">
                <h4 className="text-sm font-mono uppercase tracking-widest text-text-secondary mb-4">
                  Job Match Score
                </h4>
                <ProgressRing score={result.matchPercentage} size={150} strokeWidth={12} />
                <p className="text-xs text-text-muted mt-4 max-w-[200px]">
                  Comparison of skills, context details, and credentials.
                </p>
              </div>

              {/* Rationale & Likelihood */}
              <div className="bg-surface border border-surface-border rounded-2xl p-6 md:col-span-2 flex flex-col justify-between">
                <div>
                  <h4 className="text-sm font-mono uppercase tracking-widest text-text-secondary mb-3">
                    Hiring Likelihood
                  </h4>
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-4 py-1.5 rounded-full text-sm font-mono font-bold border ${
                        result.hiringLikelihood === 'HIGH'
                          ? 'bg-success/15 border-success/30 text-success'
                          : result.hiringLikelihood === 'MEDIUM'
                          ? 'bg-warning/15 border-warning/30 text-warning'
                          : 'bg-danger/15 border-danger/30 text-danger'
                      }`}
                    >
                      {result.hiringLikelihood} LIKELIHOOD
                    </span>
                  </div>

                  {result.hiringRationale && (
                    <div className="mt-6 space-y-2">
                      <h5 className="text-xs font-mono uppercase text-text-secondary">AI Recruiter Rationale</h5>
                      <p className="text-sm text-text-secondary leading-relaxed bg-bg-primary/50 border border-surface-border/50 p-4 rounded-xl">
                        {result.hiringRationale}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Keyword Comparison */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Missing Keywords */}
              <div className="bg-surface border border-surface-border rounded-2xl p-6">
                <h4 className="text-sm font-mono uppercase tracking-widest text-text-secondary mb-4 flex items-center gap-2">
                  <Search className="w-4 h-4 text-warning" />
                  <span>Missing Job Keywords ({result.missingKeywords?.length || 0})</span>
                </h4>
                {result.missingKeywords?.length === 0 ? (
                  <p className="text-xs text-text-muted italic">All job keywords present on resume!</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {result.missingKeywords?.map((keyword) => (
                      <span
                        key={keyword}
                        className="px-3 py-1 bg-warning/15 border border-warning/30 text-warning rounded-full text-xs font-semibold"
                      >
                        {keyword}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Missing Skills */}
              <div className="bg-surface border border-surface-border rounded-2xl p-6">
                <h4 className="text-sm font-mono uppercase tracking-widest text-text-secondary mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-danger" />
                  <span>Missing Role Skills ({result.missingSkills?.length || 0})</span>
                </h4>
                {result.missingSkills?.length === 0 ? (
                  <p className="text-xs text-text-muted italic">No missing skills detected.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {result.missingSkills?.map((skill) => (
                      <span
                        key={skill}
                        className="px-3 py-1 bg-danger/15 border border-danger/30 text-danger rounded-full text-xs font-semibold"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Recruiter Insights & Recommendations */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Insights */}
              <div className="lg:col-span-2 bg-surface border border-surface-border rounded-2xl p-6 space-y-4">
                <h4 className="text-sm font-mono uppercase tracking-widest text-text-secondary mb-2 flex items-center gap-2">
                  <Info className="w-4 h-4 text-accent" />
                  <span>AI Recruiter Insights</span>
                </h4>

                {result.recruiterInsights?.length === 0 ? (
                  <p className="text-xs text-text-muted italic">No insights generated.</p>
                ) : (
                  <div className="space-y-3">
                    {result.recruiterInsights?.map((insight, i) => (
                      <div
                        key={i}
                        className={`p-4 rounded-xl border flex gap-3 items-start text-xs ${
                          insight.type === 'POSITIVE'
                            ? 'bg-success/5 border-success/20 text-success'
                            : insight.type === 'CONCERN'
                            ? 'bg-danger/5 border-danger/20 text-danger'
                            : 'bg-primary/5 border-primary/20 text-primary'
                        }`}
                      >
                        {insight.type === 'POSITIVE' && <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />}
                        {insight.type === 'CONCERN' && <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />}
                        {insight.type === 'SUGGESTION' && <Lightbulb className="w-4 h-4 mt-0.5 shrink-0" />}
                        
                        <div>
                          <span className="font-bold uppercase tracking-wider block mb-1">
                            {insight.type}
                          </span>
                          <span className="text-text-secondary leading-relaxed font-medium">
                            {insight.insight}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Suggested Improvements */}
              <div className="bg-surface border border-surface-border rounded-2xl p-6 space-y-4">
                <h4 className="text-sm font-mono uppercase tracking-widest text-text-secondary mb-2 flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-accent" />
                  <span>Resume Text Changes</span>
                </h4>

                {result.suggestedImprovements?.length === 0 ? (
                  <p className="text-xs text-text-muted italic">Resume matches perfectly without edits.</p>
                ) : (
                  <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                    {result.suggestedImprovements?.map((imp, i) => (
                      <div key={i} className="space-y-1 pb-3 border-b border-surface-border last:border-none last:pb-0">
                        <span className="text-[10px] font-bold font-mono text-accent uppercase tracking-wider block">
                          {imp.section}
                        </span>
                        <p className="text-xs text-text-primary leading-relaxed font-semibold">
                          {imp.suggestion}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
export default JobMatcher;
