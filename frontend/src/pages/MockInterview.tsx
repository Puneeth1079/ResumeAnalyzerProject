import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import {
  Timer,
  AlertTriangle,
  Lightbulb,
  CheckCircle2,
  Brain,
  Play,
  ArrowRight,
  Send,
  Loader2,
  Award
} from 'lucide-react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer
} from 'recharts';

interface Question {
  questionText: string;
  questionType: string;
  difficulty: string;
}

interface Evaluation {
  score: number;
  communication: number;
  technicalAccuracy: number;
  completeness: number;
  strengths: string[];
  improvements: string[];
  betterAnswer: string;
  keyMissingPoints: string[];
  encouragement: string;
}

interface ScorecardData {
  uuid: string;
  role: string;
  status: string;
  communicationScore: number;
  technicalAccuracyScore: number;
  confidenceScore: number;
  completenessScore: number;
  overallScore: number;
  finalFeedback: string;
}

export const MockInterview: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const role = searchParams.get('role') || 'Software Engineer';
  const experienceLevel = searchParams.get('level') || 'MID';

  const [state, setState] = useState<'IDLE' | 'STARTING' | 'ANSWERING' | 'EVALUATING' | 'SCORECARD'>('IDLE');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [questionNumber, setQuestionNumber] = useState(1);
  const [timeLeft, setTimeLeft] = useState(120); // 2 minutes (120s)
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Results
  const [lastEvaluation, setLastEvaluation] = useState<Evaluation | null>(null);
  const [scorecard, setScorecard] = useState<ScorecardData | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-save draft interval
  useEffect(() => {
    if (state !== 'ANSWERING' || !sessionId) return;
    const interval = setInterval(() => {
      localStorage.setItem(`mock_draft_${sessionId}_${questionNumber}`, userAnswer);
    }, 5000);
    return () => clearInterval(interval);
  }, [userAnswer, state, sessionId, questionNumber]);

  // Timer countdown
  useEffect(() => {
    if (state !== 'ANSWERING') return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          // Auto-submit when time hits 0
          handleAnswerSubmit(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [state, questionNumber]);

  const startInterview = async () => {
    setState('STARTING');
    setApiError(null);

    try {
      const response = await api.post('/api/v1/mock-interview/start', {
        role,
        experienceLevel,
      });
      setSessionId(response.data.sessionId);
      setCurrentQuestion(response.data.firstQuestion);
      setQuestionNumber(1);
      setUserAnswer('');
      setTimeLeft(120);
      setState('ANSWERING');
    } catch (err: any) {
      console.error(err);
      setApiError('Failed to initialize mock interview session.');
      setState('IDLE');
    }
  };

  const handleAnswerSubmit = async (timeOut = false) => {
    if (!sessionId || !currentQuestion) return;

    // Clear active timer
    if (timerRef.current) clearInterval(timerRef.current);

    setLoading(true);
    setApiError(null);
    setState('EVALUATING');

    const answerPayload = {
      questionText: currentQuestion.questionText,
      questionType: currentQuestion.questionType,
      userAnswer: userAnswer.trim() || '(Candidate did not respond in time)',
    };

    try {
      const response = await api.post(`/api/v1/mock-interview/${sessionId}/answer`, answerPayload);
      const { evaluation, nextQuestion, isComplete } = response.data;

      setLastEvaluation(evaluation);
      // Remove local draft
      localStorage.removeItem(`mock_draft_${sessionId}_${questionNumber}`);

      if (isComplete) {
        // Fetch final scorecard
        const scorecardResponse = await api.get(`/api/v1/mock-interview/${sessionId}/scorecard`);
        setScorecard(scorecardResponse.data);
        setState('SCORECARD');
      } else {
        // Prepare for next question
        setCurrentQuestion(nextQuestion);
        setQuestionNumber((prev) => prev + 1);
        setUserAnswer('');
        setTimeLeft(120);
        setState('ANSWERING');
      }
    } catch (err: any) {
      console.error(err);
      setApiError('Failed to evaluate your answer.');
      setState('ANSWERING'); // Go back to allowing edits if submit failed
    } finally {
      setLoading(false);
    }
  };

  // Radar Chart Data formatting
  const chartData = scorecard
    ? [
        { subject: 'Communication', score: scorecard.communicationScore * 10 }, // Scale to 100
        { subject: 'Technical Accuracy', score: scorecard.technicalAccuracyScore * 10 },
        { subject: 'Confidence', score: scorecard.confidenceScore * 10 },
        { subject: 'Completeness', score: scorecard.completenessScore * 10 },
      ]
    : [];

  return (
    <div className="space-y-10 max-w-4xl mx-auto">
      {/* Title Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-text-primary">Mock Interview Simulation</h1>
        <p className="text-text-secondary text-sm mt-1">
          Simulating interview parameters for: <span className="text-accent font-semibold">{role} ({experienceLevel})</span>
        </p>
      </div>

      <AnimatePresence mode="wait">
        {/* State: IDLE */}
        {state === 'IDLE' && (
          <motion.div
            key="idle"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="bg-surface border border-surface-border rounded-2xl p-10 text-center space-y-6"
          >
            <div className="mx-auto w-16 h-16 bg-white/5 rounded-full flex items-center justify-center border border-white/10">
              <Brain className="w-8 h-8 text-primary animate-pulse" />
            </div>
            <h2 className="text-2xl font-bold">Launch Interactive Evaluation</h2>
            <div className="max-w-md mx-auto text-sm text-text-secondary leading-relaxed space-y-3">
              <p>You will be asked 5 questions sequentially matching your profile. Each question has a 2-minute timer.</p>
              <p>Your responses are evaluated in real-time by our AI Recruiter on 4 dimensions.</p>
            </div>

            {apiError && (
              <p className="text-sm text-danger font-medium">{apiError}</p>
            )}

            <button
              onClick={startInterview}
              className="py-3 px-8 bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-all text-white font-semibold rounded-xl inline-flex items-center gap-2 shadow-lg shadow-primary/20"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Start Simulator</span>
            </button>
          </motion.div>
        )}

        {/* State: STARTING */}
        {state === 'STARTING' && (
          <motion.div
            key="starting"
            className="flex flex-col items-center justify-center p-20 bg-surface border border-surface-border rounded-2xl"
          >
            <Loader2 className="w-12 h-12 text-accent animate-spin mb-4" />
            <p className="text-sm font-semibold">Generating simulator questions...</p>
          </motion.div>
        )}

        {/* State: ANSWERING / EVALUATING */}
        {(state === 'ANSWERING' || state === 'EVALUATING') && currentQuestion && (
          <motion.div
            key="question-box"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
          >
            {/* Status Info Bar */}
            <div className="flex justify-between items-center bg-surface border border-surface-border rounded-xl p-4">
              <span className="text-xs font-mono text-text-secondary">
                QUESTION <span className="font-bold text-accent">{questionNumber} / 5</span>
              </span>
              
              <div className="flex items-center gap-2 text-sm font-mono font-bold text-warning">
                <Timer className="w-4 h-4" />
                <span>
                  {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
                </span>
              </div>
            </div>

            {/* Question Text block */}
            <div className="bg-surface border border-surface-border rounded-2xl p-6 space-y-4">
              <div className="flex gap-2">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 border border-white/10 text-text-secondary uppercase">
                  {currentQuestion.questionType}
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-primary/10 border border-primary/20 text-primary uppercase font-bold">
                  {currentQuestion.difficulty}
                </span>
              </div>
              <h3 className="text-lg font-bold text-text-primary leading-relaxed">
                {currentQuestion.questionText}
              </h3>
            </div>

            {/* Answer Input textarea */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-text-secondary">
                <label className="font-mono uppercase tracking-widest" htmlFor="answer-input">
                  Your Answer Response
                </label>
                <span>Draft auto-saves every 5s</span>
              </div>
              <textarea
                id="answer-input"
                rows={8}
                disabled={state === 'EVALUATING'}
                placeholder="Type your structured answer here (Try to use the STAR framework: Situation, Task, Action, Result)..."
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                className="w-full px-4 py-4 bg-surface border border-surface-border focus:border-primary rounded-xl text-text-primary outline-none transition-all text-sm resize-none disabled:opacity-50"
              />
            </div>

            {/* Action Bar */}
            <div className="flex justify-end gap-4">
              <button
                onClick={() => handleAnswerSubmit(false)}
                disabled={loading || !userAnswer.trim()}
                className="py-3 px-6 bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-all text-white font-semibold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-primary/25 disabled:opacity-50"
              >
                {state === 'EVALUATING' ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Evaluating Response...</span>
                  </>
                ) : (
                  <>
                    <span>Submit Answer</span>
                    <Send className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}

        {/* State: SCORECARD */}
        {state === 'SCORECARD' && scorecard && (
          <motion.div
            key="scorecard"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-8"
          >
            {/* Completion Header */}
            <div className="bg-gradient-to-r from-success/15 to-accent/15 border border-success/30 rounded-2xl p-8 flex items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-success font-bold text-lg">
                  <Award className="w-6 h-6" />
                  <span>Interview Completed!</span>
                </div>
                <h3 className="text-2xl font-extrabold text-text-primary">
                  Overall Score: <span className="text-success">{scorecard.overallScore}/10</span>
                </h3>
                <p className="text-text-secondary text-xs leading-relaxed max-w-md">
                  {scorecard.finalFeedback}
                </p>
              </div>
              <button
                onClick={startInterview}
                className="py-3 px-6 bg-surface-raised hover:bg-white/5 border border-surface-border rounded-xl text-sm font-semibold text-text-primary text-center whitespace-nowrap shrink-0"
              >
                Simulate Again
              </button>
            </div>

            {/* Radar Chart Analysis */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Radar Chart */}
              <div className="bg-surface border border-surface-border rounded-2xl p-6 flex flex-col items-center">
                <h4 className="text-sm font-mono uppercase tracking-widest text-text-secondary mb-4 self-start">
                  Performance Dimensions
                </h4>
                <div className="w-full h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                      <PolarGrid stroke="#334155" />
                      <PolarAngleAxis dataKey="subject" stroke="#94A3B8" fontSize={11} />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#64748B" />
                      <Radar
                        name="Candidate"
                        dataKey="score"
                        stroke="#2563EB"
                        fill="#2563EB"
                        fillOpacity={0.2}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Insights */}
              {lastEvaluation && (
                <div className="bg-surface border border-surface-border rounded-2xl p-6 space-y-4">
                  <h4 className="text-sm font-mono uppercase tracking-widest text-text-secondary mb-2">
                    Evaluation Details
                  </h4>

                  <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-success font-mono uppercase">Key Strengths</p>
                      <ul className="list-disc list-inside text-xs text-text-secondary space-y-1">
                        {lastEvaluation.strengths?.map((s, i) => <li key={i}>{s}</li>)}
                      </ul>
                    </div>

                    <div className="space-y-1 pt-2 border-t border-surface-border">
                      <p className="text-xs font-bold text-danger font-mono uppercase">Missing Points</p>
                      <ul className="list-disc list-inside text-xs text-text-secondary space-y-1">
                        {lastEvaluation.keyMissingPoints?.map((p, i) => <li key={i}>{p}</li>)}
                      </ul>
                    </div>

                    <div className="space-y-1 pt-2 border-t border-surface-border">
                      <p className="text-xs font-bold text-accent font-mono uppercase">Coach Suggestion</p>
                      <p className="text-xs text-text-secondary italic">"{lastEvaluation.encouragement}"</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
export default MockInterview;
