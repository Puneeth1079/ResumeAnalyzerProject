import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import {
  Sparkles,
  HelpCircle,
  AlertTriangle,
  Lightbulb,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Brain,
  Timer,
  Play
} from 'lucide-react';

interface QuestionItem {
  questionText: string;
  questionType: string;
  difficulty: string;
  expectedAnswer: string;
  idealStructure: string;
  commonMistakes: string[];
  followUpQuestions: string[];
  evaluationCriteria: string;
  timeToAnswer: string;
}

interface SessionData {
  uuid: string;
  role: string;
  experienceLevel: string;
  companyType: string;
  questions: QuestionItem[];
}

export const InterviewPrep: React.FC = () => {
  const navigate = useNavigate();
  const [role, setRole] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('MID');
  const [companyType, setCompanyType] = useState('PRODUCT');
  const [questionCount, setQuestionCount] = useState(10);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [session, setSession] = useState<SessionData | null>(null);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const handleStudyGuide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!role.trim()) {
      setApiError('Please specify the target role.');
      return;
    }

    setLoading(true);
    setApiError(null);
    setSession(null);

    try {
      const response = await api.post('/api/v1/interview/generate', {
        role,
        experienceLevel,
        companyType,
        questionCount,
      });
      setSession(response.data);
    } catch (err: any) {
      console.error(err);
      setApiError(err.response?.data?.message || 'Failed to generate study guide questions.');
    } finally {
      setLoading(false);
    }
  };

  const startMockInterview = () => {
    if (!role.trim()) {
      setApiError('Please specify the target role.');
      return;
    }
    // Navigate to active mock interview page passing query parameters
    navigate(`/mock-interview?role=${encodeURIComponent(role)}&level=${encodeURIComponent(experienceLevel)}`);
  };

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-text-primary">AI Interview Coach</h1>
        <p className="text-text-secondary text-sm mt-1">
          Prepare for role-specific interview study sets or execute real-time mock evaluation sessions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Setup Config Form */}
        <div className="lg:col-span-1 bg-surface border border-surface-border rounded-2xl p-6 h-fit space-y-6">
          <h3 className="text-lg font-bold text-text-primary">Coach Configuration</h3>

          <form onSubmit={handleStudyGuide} className="space-y-5">
            {/* Target Role */}
            <div className="space-y-2">
              <label className="text-xs font-mono uppercase tracking-widest text-text-secondary">
                Job Profile / Role
              </label>
              <input
                type="text"
                placeholder="e.g. React Frontend Architect"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
                className="w-full px-4 py-3 bg-surface-raised border border-surface-border focus:border-primary rounded-xl text-text-primary outline-none transition-all text-sm"
              />
            </div>

            {/* Experience Level */}
            <div className="space-y-2">
              <label className="text-xs font-mono uppercase tracking-widest text-text-secondary">
                Experience Seniority
              </label>
              <select
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
                className="w-full px-4 py-3 bg-surface-raised border border-surface-border focus:border-primary rounded-xl text-text-primary outline-none transition-all text-sm"
              >
                <option value="FRESHER">Fresher (0 years)</option>
                <option value="JUNIOR">Junior Developer (1-2 years)</option>
                <option value="MID">Mid-Level Developer (3-5 years)</option>
                <option value="SENIOR">Senior Developer (5-8 years)</option>
                <option value="LEAD">Lead / Manager (8+ years)</option>
              </select>
            </div>

            {/* Company type */}
            <div className="space-y-2">
              <label className="text-xs font-mono uppercase tracking-widest text-text-secondary">
                Target Employer Category
              </label>
              <select
                value={companyType}
                onChange={(e) => setCompanyType(e.target.value)}
                className="w-full px-4 py-3 bg-surface-raised border border-surface-border focus:border-primary rounded-xl text-text-primary outline-none transition-all text-sm"
              >
                <option value="PRODUCT">Product Companies (Mid-Market)</option>
                <option value="STARTUP">High-Growth Tech Startups</option>
                <option value="FAANG">FAANG / Tier-1 Tech Giants</option>
                <option value="SERVICE">Consultancies & Agencies</option>
                <option value="MNC">Financial / Corporate MNCs</option>
              </select>
            </div>

            {/* Question Count */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-text-secondary">
                <span className="font-mono uppercase tracking-widest">Question Count</span>
                <span className="font-bold text-accent">{questionCount} Questions</span>
              </div>
              <input
                type="range"
                min="5"
                max="15"
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                className="w-full accent-primary bg-bg-tertiary rounded-lg h-2"
              />
            </div>

            {apiError && (
              <div className="p-4 bg-danger/10 border border-danger/20 rounded-xl flex gap-3 items-start text-xs text-danger">
                <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{apiError}</span>
              </div>
            )}

            {/* Action buttons */}
            <div className="space-y-3 pt-2">
              <button
                type="submit"
                disabled={loading || !role.trim()}
                className="w-full py-3 bg-surface-raised border border-surface-border hover:bg-white/5 text-text-primary font-semibold rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 text-sm"
              >
                <HelpCircle className="w-5 h-5 text-accent" />
                {loading ? 'Generating Set...' : 'Study Questions Guide'}
              </button>

              <button
                type="button"
                onClick={startMockInterview}
                disabled={loading || !role.trim()}
                className="w-full py-3.5 bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-all text-white font-semibold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-primary/25 disabled:opacity-50 text-sm"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Launch Mock Interview</span>
              </button>
            </div>
          </form>
        </div>

        {/* Output Panel */}
        <div className="lg:col-span-2 space-y-6">
          {loading && (
            <div className="flex flex-col items-center justify-center p-20 bg-surface border border-surface-border rounded-2xl">
              <Brain className="w-12 h-12 text-primary animate-bounce mb-4" />
              <p className="text-sm font-semibold">Gemini is compiling questions...</p>
              <p className="text-xs text-text-muted mt-1">Estimating topic metrics.</p>
            </div>
          )}

          {!loading && !session && (
            <div className="flex flex-col items-center justify-center text-center p-20 bg-surface/30 border border-dashed border-surface-border rounded-2xl">
              <HelpCircle className="w-12 h-12 text-text-muted mb-4" />
              <p className="text-text-secondary text-sm font-semibold">Generate Study Set</p>
              <p className="text-text-muted text-xs mt-1">Setup options on the left to review question formats.</p>
            </div>
          )}

          {!loading && session && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              <h3 className="text-lg font-bold text-text-primary flex items-center justify-between">
                <span>Generated Study Guide ({session.questions.length})</span>
                <span className="text-xs font-mono text-accent">ROLE: {session.role}</span>
              </h3>

              <div className="space-y-3">
                {session.questions.map((q, idx) => {
                  const isExpanded = expandedIndex === idx;
                  return (
                    <div
                      key={idx}
                      className="bg-surface border border-surface-border rounded-2xl overflow-hidden transition-all"
                    >
                      <button
                        onClick={() => setExpandedIndex(isExpanded ? null : idx)}
                        className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-white/5 transition-colors gap-4"
                      >
                        <div className="flex items-center gap-4">
                          <span className="font-mono text-xs font-bold text-text-secondary">
                            #{idx + 1}
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-text-primary">
                              {q.questionText}
                            </p>
                            <div className="flex gap-2 items-center mt-1.5">
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 border border-white/10 text-text-secondary uppercase">
                                {q.questionType}
                              </span>
                              <span
                                className={`text-[10px] font-mono px-2 py-0.5 rounded border font-semibold ${
                                  q.difficulty === 'HARD'
                                    ? 'bg-danger/10 border-danger/20 text-danger'
                                    : q.difficulty === 'MEDIUM'
                                    ? 'bg-warning/10 border-warning/20 text-warning'
                                    : 'bg-success/10 border-success/20 text-success'
                                }`}
                              >
                                {q.difficulty}
                              </span>
                              <span className="text-[10px] text-text-muted flex items-center gap-1">
                                <Timer className="w-3 h-3" />
                                {q.timeToAnswer}
                              </span>
                            </div>
                          </div>
                        </div>
                        {isExpanded ? <ChevronUp className="w-4 h-4 shrink-0 text-text-secondary" /> : <ChevronDown className="w-4 h-4 shrink-0 text-text-secondary" />}
                      </button>

                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="border-t border-surface-border bg-bg-primary/30 p-6 space-y-6"
                          >
                            {/* Expected Answer */}
                            <div className="space-y-1">
                              <h4 className="text-xs font-mono uppercase text-accent tracking-widest flex items-center gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Expected Response Outline</span>
                              </h4>
                              <p className="text-xs text-text-secondary leading-relaxed pl-5 bg-white/5 p-3.5 rounded-xl border border-white/5">
                                {q.expectedAnswer}
                              </p>
                            </div>

                            {/* Ideal STAR Structure */}
                            {q.idealStructure && (
                              <div className="space-y-1">
                                <h4 className="text-xs font-mono uppercase text-primary tracking-widest flex items-center gap-1.5">
                                  <Brain className="w-3.5 h-3.5" />
                                  <span>Ideal Structure (STAR Framework)</span>
                                </h4>
                                <p className="text-xs text-text-secondary leading-relaxed pl-5">
                                  {q.idealStructure}
                                </p>
                              </div>
                            )}

                            {/* Common Mistakes */}
                            {q.commonMistakes?.length > 0 && (
                              <div className="space-y-2">
                                <h4 className="text-xs font-mono uppercase text-danger tracking-widest flex items-center gap-1.5">
                                  <AlertTriangle className="w-3.5 h-3.5" />
                                  <span>Pitfalls & Typical Pitfalls</span>
                                </h4>
                                <ul className="list-disc list-inside text-xs text-text-secondary pl-5 space-y-1 leading-relaxed">
                                  {q.commonMistakes.map((m, mIdx) => (
                                    <li key={mIdx}>{m}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};
export default InterviewPrep;
