import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FileUploadZone } from '../components/shared/FileUploadZone';
import { ProgressRing } from '../components/shared/ProgressRing';
import api from '../services/api';
import {
  FileText,
  AlertCircle,
  HelpCircle,
  AlertTriangle,
  Lightbulb,
  CheckCircle2,
  ChevronRight,
  TrendingUp,
  Brain
} from 'lucide-react';

interface GrammarSuggestion {
  issue: string;
  suggestion: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
}

interface FormattingSuggestion {
  issue: string;
  suggestion: string;
}

interface ImprovementRecommendation {
  area: string;
  recommendation: string;
  impact: 'HIGH' | 'MEDIUM' | 'LOW';
}

interface AnalysisResult {
  atsScore: number;
  qualityScore: number;
  industryReadinessScore: number;
  extractedSkills: string[];
  missingSkills: string[];
  rawAiResponse: string;
}

export const ResumeAnalyzer: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [file, setFile] = useState<File | null>(null);
  const [targetRole, setTargetRole] = useState('');
  const [resumeId, setResumeId] = useState<string | null>(searchParams.get('resumeId'));
  const [status, setStatus] = useState<'IDLE' | 'UPLOADING' | 'PROCESSING' | 'COMPLETED' | 'FAILED'>('IDLE');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [apiError, setApiError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);

  // Parsed subfields from rawAiResponse
  const [grammar, setGrammar] = useState<GrammarSuggestion[]>([]);
  const [formatting, setFormatting] = useState<FormattingSuggestion[]>([]);
  const [recommendations, setRecommendations] = useState<ImprovementRecommendation[]>([]);
  const [feedback, setFeedback] = useState('');

  // Handle URL resumeId queries (e.g. navigation from dashboard)
  useEffect(() => {
    const queryId = searchParams.get('resumeId');
    if (queryId) {
      setResumeId(queryId);
      setStatus('COMPLETED');
      fetchAnalysis(queryId);
    }
  }, [searchParams]);

  // Polling for processing status
  useEffect(() => {
    if (status !== 'PROCESSING' || !resumeId) return;

    const interval = setInterval(async () => {
      try {
        const response = await api.get(`/api/v1/resume/${resumeId}/status`);
        const currentStatus = response.data.status;

        if (currentStatus === 'COMPLETED') {
          setStatus('COMPLETED');
          clearInterval(interval);
          fetchAnalysis(resumeId);
        } else if (currentStatus === 'FAILED') {
          setStatus('FAILED');
          setApiError('Resume text extraction or analysis failed.');
          clearInterval(interval);
        }
      } catch (err) {
        console.error('Error polling status', err);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [status, resumeId]);

  const uploadFile = async (selectedFile: File) => {
    setFile(selectedFile);
    setStatus('UPLOADING');
    setApiError(null);

    const formData = new FormData();
    formData.append('file', selectedFile);
    if (targetRole.trim()) {
      formData.append('targetRole', targetRole);
    }

    try {
      const response = await api.post('/api/v1/resume/upload', formData, {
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

      const { resumeId: returnedId } = response.data;
      setResumeId(returnedId);
      setStatus('PROCESSING');
    } catch (err: any) {
      console.error(err);
      setStatus('FAILED');
      setApiError(err.response?.data?.message || 'Failed to upload PDF file.');
    }
  };

  const fetchAnalysis = async (id: string) => {
    try {
      const response = await api.get(`/api/v1/resume/${id}/analysis`);
      setAnalysis(response.data);

      // Parse nested objects from raw JSON response
      const rawText = response.data.rawAiResponse;
      if (rawText) {
        const parsed = JSON.parse(rawText);
        setGrammar(parsed.grammarSuggestions || []);
        setFormatting(parsed.formattingSuggestions || []);
        setRecommendations(parsed.improvementRecommendations || []);
        setFeedback(parsed.overallFeedback || '');
      }
    } catch (err: any) {
      console.error('Failed to load analysis details', err);
      setApiError('Failed to fetch detailed analysis findings.');
    }
  };

  const resetUploader = () => {
    setFile(null);
    setResumeId(null);
    setAnalysis(null);
    setStatus('IDLE');
    setUploadProgress(0);
    setApiError(null);
    setSearchParams({});
  };

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-text-primary">Resume ATS Analyzer</h1>
        <p className="text-text-secondary text-sm mt-1">
          Review your ATS score, industry readiness, and grammar suggestions instantly.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {status !== 'COMPLETED' ? (
          <motion.div
            key="upload-panel"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
          >
            {/* Options Side panel */}
            <div className="lg:col-span-1 bg-surface border border-surface-border rounded-2xl p-6 h-fit space-y-6">
              <h3 className="text-lg font-bold text-text-primary">Analyzer Settings</h3>
              
              <div className="space-y-2">
                <label className="text-xs font-mono uppercase tracking-widest text-text-secondary">
                  Target Role / Position (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Senior Java Developer"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  disabled={status !== 'IDLE'}
                  className="w-full px-4 py-3 bg-surface-raised border border-surface-border focus:border-primary rounded-xl text-text-primary outline-none transition-all text-sm disabled:opacity-50"
                />
                <p className="text-[10px] text-text-muted">
                  Gemini compares your CV against custom role criteria.
                </p>
              </div>

              {status === 'PROCESSING' && (
                <div className="p-4 bg-primary/10 border border-primary/20 rounded-xl flex gap-3 items-center">
                  <Brain className="w-5 h-5 text-accent animate-spin shrink-0" />
                  <div className="text-xs">
                    <p className="font-semibold text-text-primary">AI is analyzing resume...</p>
                    <p className="text-text-muted mt-0.5">Please wait, parsing structures.</p>
                  </div>
                </div>
              )}
            </div>

            {/* Uploader Box */}
            <div className="lg:col-span-2">
              <FileUploadZone
                onFileSelect={uploadFile}
                uploadProgress={uploadProgress}
                error={apiError}
                success={status === 'PROCESSING'}
                onReset={resetUploader}
              />
            </div>
          </motion.div>
        ) : (
          analysis && (
            <motion.div
              key="analysis-panel"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="space-y-8"
            >
              {/* Reset Control bar */}
              <div className="flex justify-end">
                <button
                  onClick={resetUploader}
                  className="py-2.5 px-5 bg-surface border border-surface-border rounded-xl text-sm font-semibold hover:bg-surface-raised text-text-primary"
                >
                  Analyze New Resume
                </button>
              </div>

              {/* Top Overview dashboard */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Score Circular gauge */}
                <div className="bg-surface border border-surface-border rounded-2xl p-6 flex flex-col items-center justify-center text-center">
                  <h4 className="text-sm font-mono uppercase tracking-widest text-text-secondary mb-4">
                    ATS Match Score
                  </h4>
                  <ProgressRing score={analysis.atsScore} size={150} strokeWidth={12} />
                  <p className="text-xs text-text-muted mt-4 max-w-[200px]">
                    Optimized for matching search filters in standard corporate tracking systems.
                  </p>
                </div>

                {/* Categories */}
                <div className="bg-surface border border-surface-border rounded-2xl p-6 md:col-span-2 flex flex-col justify-between">
                  <div>
                    <h4 className="text-sm font-mono uppercase tracking-widest text-text-secondary mb-4">
                      Sub-Score Breakdown
                    </h4>
                    <div className="space-y-4">
                      {/* Sub-score 1 */}
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-sm">
                          <span className="font-semibold">Content Quality Score</span>
                          <span className="font-mono text-accent font-bold">{analysis.qualityScore}%</span>
                        </div>
                        <div className="w-full bg-bg-tertiary h-2 rounded-full overflow-hidden border border-surface-border">
                          <div className="bg-accent h-full rounded-full" style={{ width: `${analysis.qualityScore}%` }} />
                        </div>
                      </div>

                      {/* Sub-score 2 */}
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-sm">
                          <span className="font-semibold">Industry Readiness Score</span>
                          <span className="font-mono text-primary font-bold">{analysis.industryReadinessScore}%</span>
                        </div>
                        <div className="w-full bg-bg-tertiary h-2 rounded-full overflow-hidden border border-surface-border">
                          <div className="bg-primary h-full rounded-full" style={{ width: `${analysis.industryReadinessScore}%` }} />
                        </div>
                      </div>
                    </div>
                  </div>

                  {feedback && (
                    <div className="mt-6 p-4 bg-white/5 border border-white/10 rounded-xl flex gap-3 items-start">
                      <Brain className="w-5 h-5 text-accent mt-0.5 shrink-0" />
                      <div className="text-xs text-text-secondary leading-relaxed">
                        <p className="font-semibold text-text-primary mb-1">Overall AI Assessment</p>
                        {feedback}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Skills section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Extracted Skills */}
                <div className="bg-surface border border-surface-border rounded-2xl p-6">
                  <h4 className="text-sm font-mono uppercase tracking-widest text-text-secondary mb-4 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-success" />
                    <span>Extracted Skills ({analysis.extractedSkills?.length || 0})</span>
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {analysis.extractedSkills?.map((skill) => (
                      <span
                        key={skill}
                        className="px-3 py-1 bg-success/15 border border-success/30 text-success rounded-full text-xs font-semibold"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Missing Skills */}
                <div className="bg-surface border border-surface-border rounded-2xl p-6">
                  <h4 className="text-sm font-mono uppercase tracking-widest text-text-secondary mb-4 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-warning" />
                    <span>Missing Industry Skills ({analysis.missingSkills?.length || 0})</span>
                  </h4>
                  {analysis.missingSkills?.length === 0 ? (
                    <p className="text-xs text-text-muted italic">No missing skills detected! Profile is fully compliant.</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {analysis.missingSkills?.map((skill) => (
                        <span
                          key={skill}
                          className="px-3 py-1 bg-warning/15 border border-warning/30 text-warning rounded-full text-xs font-semibold"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Recommendations & Grammar Suggestions */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recommendations */}
                <div className="lg:col-span-2 bg-surface border border-surface-border rounded-2xl p-6 space-y-4">
                  <h4 className="text-sm font-mono uppercase tracking-widest text-text-secondary mb-2 flex items-center gap-2">
                    <Lightbulb className="w-4 h-4 text-accent" />
                    <span>Key Improvements</span>
                  </h4>

                  {recommendations.length === 0 ? (
                    <p className="text-xs text-text-muted italic">No key improvements needed.</p>
                  ) : (
                    <div className="space-y-4">
                      {recommendations.map((rec, i) => (
                        <div key={i} className="p-4 bg-bg-primary rounded-xl border border-surface-border space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-bold font-mono text-accent uppercase">{rec.area}</span>
                            <span
                              className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                                rec.impact === 'HIGH'
                                  ? 'bg-danger/10 text-danger border border-danger/20'
                                  : rec.impact === 'MEDIUM'
                                  ? 'bg-warning/10 text-warning border border-warning/20'
                                  : 'bg-primary/10 text-primary border border-primary/20'
                              }`}
                            >
                              {rec.impact} IMPACT
                            </span>
                          </div>
                          <p className="text-sm text-text-primary font-semibold">{rec.recommendation}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Grammar & Formatting */}
                <div className="bg-surface border border-surface-border rounded-2xl p-6 space-y-6">
                  <h4 className="text-sm font-mono uppercase tracking-widest text-text-secondary mb-2 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-text-secondary" />
                    <span>Writing & Formatting</span>
                  </h4>

                  {grammar.length === 0 && formatting.length === 0 ? (
                    <p className="text-xs text-text-muted italic">Writing style is fully compliant!</p>
                  ) : (
                    <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2">
                      {/* Grammar Suggestions */}
                      {grammar.map((item, i) => (
                        <div key={`g-${i}`} className="space-y-1 border-b border-surface-border pb-3 last:border-0 last:pb-0">
                          <p className="text-xs text-danger font-mono font-semibold">WRITING CONCERN</p>
                          <p className="text-xs text-text-secondary line-through italic">"{item.issue}"</p>
                          <p className="text-xs text-text-primary font-semibold">→ Suggestion: "{item.suggestion}"</p>
                        </div>
                      ))}

                      {/* Formatting suggestions */}
                      {formatting.map((item, i) => (
                        <div key={`f-${i}`} className="space-y-1 border-b border-surface-border pb-3 last:border-0 last:pb-0">
                          <p className="text-xs text-accent font-mono font-semibold">FORMATTING SUGGESTION</p>
                          <p className="text-xs text-text-secondary italic">"{item.issue}"</p>
                          <p className="text-xs text-text-primary font-semibold">→ Suggestion: "{item.suggestion}"</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )
        )}
      </AnimatePresence>
    </div>
  );
};
export default ResumeAnalyzer;
