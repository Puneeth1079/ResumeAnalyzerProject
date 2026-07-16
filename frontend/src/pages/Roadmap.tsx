import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import {
  Map,
  Plus,
  Trash2,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Layers,
  ChevronDown,
  ChevronUp,
  Award,
  Video,
  FileText,
  Bookmark,
  Loader2
} from 'lucide-react';

interface SkillGapItem {
  skill: string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  reason: string;
  estimatedLearningTime: string;
}

interface RecommendedTech {
  technology: string;
  reason: string;
  learningResources: string[];
}

interface SkillGapData {
  uuid: string;
  targetRole: string;
  readinessPercentage: number;
  estimatedTimeToReady: string;
  missingSkills: SkillGapItem[];
  prioritizedLearningPath: string[];
  recommendedTechnologies: RecommendedTech[];
}

interface Resource {
  type: 'VIDEO' | 'ARTICLE' | 'DOCUMENTATION' | 'COURSE';
  title: string;
  url: string | null;
  estimatedTime: string;
}

interface DayPlan {
  day: number;
  topic: string;
  objectives: string[];
  resources: Resource[];
  practiceTask: string;
  checkpoint: string;
}

interface WeekPlan {
  weekNumber: number;
  theme: string;
  days: DayPlan[];
  weeklyProject: string;
  milestones: string[];
}

interface Certification {
  name: string;
  provider: string;
  timeline: string;
  url: string | null;
}

interface RoadmapData {
  uuid: string;
  roadmapTitle: string;
  targetRole: string;
  durationDays: number;
  weeks: WeekPlan[];
  certifications: Certification[];
  finalProject: string;
}

export const Roadmap: React.FC = () => {
  const [skillsInput, setSkillsInput] = useState('');
  const [skillsList, setSkillsList] = useState<string[]>([]);
  const [targetRole, setTargetRole] = useState('');
  const [durationDays, setDurationDays] = useState(30);

  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // States
  const [skillGap, setSkillGap] = useState<SkillGapData | null>(null);
  const [roadmap, setRoadmap] = useState<RoadmapData | null>(null);
  const [expandedWeek, setExpandedWeek] = useState<number | null>(null);

  const addSkill = () => {
    const val = skillsInput.trim();
    if (val && !skillsList.includes(val)) {
      setSkillsList([...skillsList, val]);
      setSkillsInput('');
    }
  };

  const removeSkill = (index: number) => {
    setSkillsList(skillsList.filter((_, i) => i !== index));
  };

  const handleSkillGap = async (e: React.FormEvent) => {
    e.preventDefault();
    if (skillsList.length === 0 || !targetRole.trim()) {
      setApiError('Please specify your current skills and target role.');
      return;
    }

    setLoading(true);
    setApiError(null);
    setSkillGap(null);
    setRoadmap(null);

    try {
      const response = await api.post('/api/v1/skill-gap/analyze', {
        currentSkills: skillsList,
        targetRole,
      });

      // Parse JSON from response
      setSkillGap(response.data);
    } catch (err: any) {
      console.error(err);
      setApiError(err.response?.data?.message || 'Failed to analyze skill gaps.');
    } finally {
      setLoading(false);
    }
  };

  const generateRoadmap = async () => {
    if (!skillGap) return;

    setLoading(true);
    setApiError(null);

    const missingSkillsTextList = skillGap.missingSkills?.map((item) => item.skill) || [];

    try {
      const response = await api.post('/api/v1/roadmap/generate', {
        targetRole: skillGap.targetRole,
        missingSkills: missingSkillsTextList.length > 0 ? missingSkillsTextList : ['General development'],
        durationDays,
      });

      // Parse roadmapData string from response
      const data = response.data;
      if (data.roadmapData) {
        setRoadmap(data.roadmapData);
      }
    } catch (err: any) {
      console.error(err);
      setApiError('Failed to generate full learning roadmap path.');
    } finally {
      setLoading(false);
    }
  };

  const resetAll = () => {
    setSkillsList([]);
    setSkillsInput('');
    setTargetRole('');
    setSkillGap(null);
    setRoadmap(null);
    setApiError(null);
  };

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-text-primary">Roadmap & Skill Gaps</h1>
        <p className="text-text-secondary text-sm mt-1">
          Perform a skill gap audit, calculate readiness status, and generate 30/60/90 day checklists.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {/* Form State */}
        {!skillGap && !roadmap && (
          <motion.form
            onSubmit={handleSkillGap}
            key="config-form"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
          >
            {/* Target Role configuration */}
            <div className="lg:col-span-1 bg-surface border border-surface-border rounded-2xl p-6 h-fit space-y-6">
              <h3 className="text-lg font-bold text-text-primary">Audit Config</h3>

              <div className="space-y-2">
                <label className="text-xs font-mono uppercase tracking-widest text-text-secondary">
                  Target Position
                </label>
                <input
                  type="text"
                  placeholder="e.g. DevOps Engineer"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  required
                  className="w-full px-4 py-3 bg-surface-raised border border-surface-border focus:border-primary rounded-xl text-text-primary outline-none transition-all text-sm"
                />
              </div>

              {apiError && (
                <div className="p-4 bg-danger/10 border border-danger/20 rounded-xl flex gap-3 items-start text-xs text-danger">
                  <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{apiError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || skillsList.length === 0 || !targetRole.trim()}
                className="w-full py-3.5 bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-all text-white font-semibold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-primary/25 disabled:opacity-50 text-sm"
              >
                <Sparkles className="w-5 h-5" />
                <span>Evaluate Skill Gaps</span>
              </button>
            </div>

            {/* Current Skills list builder */}
            <div className="lg:col-span-2 bg-surface border border-surface-border rounded-2xl p-6 space-y-6">
              <h3 className="text-lg font-bold text-text-primary">Your Current Skills</h3>
              
              <div className="flex gap-3">
                <input
                  type="text"
                  placeholder="e.g. Java, Docker, Git"
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                  className="flex-grow px-4 py-3 bg-surface-raised border border-surface-border focus:border-primary rounded-xl text-text-primary outline-none transition-all text-sm"
                />
                <button
                  type="button"
                  onClick={addSkill}
                  className="px-5 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 text-sm font-semibold transition-colors flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add</span>
                </button>
              </div>

              {skillsList.length === 0 ? (
                <div className="text-center py-10 border border-dashed border-surface-border rounded-xl">
                  <Layers className="mx-auto w-12 h-12 text-text-muted mb-3" />
                  <p className="text-text-secondary text-sm font-semibold">List is empty</p>
                  <p className="text-text-muted text-xs mt-1">Add details of your existing technologies above</p>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2.5 max-h-[250px] overflow-y-auto pr-2">
                  {skillsList.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-3.5 py-1.5 bg-white/5 border border-white/10 rounded-full text-xs font-semibold flex items-center gap-2 group hover:border-danger/40 transition-colors"
                    >
                      <span>{skill}</span>
                      <button
                        type="button"
                        onClick={() => removeSkill(idx)}
                        className="text-text-muted hover:text-danger"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </motion.form>
        )}

        {/* Loading audit / roadmap state */}
        {loading && (
          <motion.div
            key="loading"
            className="flex flex-col items-center justify-center p-20 bg-surface border border-surface-border rounded-2xl"
          >
            <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
            <p className="text-sm font-semibold">Gemini is compiling audits & paths...</p>
          </motion.div>
        )}

        {/* Skill Gap Results View */}
        {!loading && skillGap && !roadmap && (
          <motion.div
            key="skillgap-result"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-8"
          >
            {/* Header controls */}
            <div className="flex justify-between items-center bg-surface border border-surface-border rounded-xl p-4">
              <span className="text-sm text-text-secondary">
                Audit for role: <span className="text-text-primary font-bold">{skillGap.targetRole}</span>
              </span>
              <button
                onClick={resetAll}
                className="py-2 px-4 bg-surface-raised border border-surface-border rounded-lg text-xs font-semibold hover:bg-white/5"
              >
                Reset Setup
              </button>
            </div>

            {/* Overview cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-surface border border-surface-border rounded-2xl p-6 flex flex-col items-center justify-center text-center">
                <h4 className="text-xs font-mono uppercase tracking-widest text-text-secondary mb-4">
                  Profile Readiness
                </h4>
                <div className="text-5xl font-extrabold font-mono text-accent">
                  {skillGap.readinessPercentage || 0}%
                </div>
                <p className="text-xs text-text-muted mt-3">
                  Estimated readiness compared to standard vacancy requirements.
                </p>
              </div>

              <div className="bg-surface border border-surface-border rounded-2xl p-6 md:col-span-2 flex flex-col justify-between">
                <div>
                  <h4 className="text-xs font-mono uppercase tracking-widest text-text-secondary mb-4">
                    Estimate to Ready
                  </h4>
                  <div className="text-2xl font-bold text-text-primary flex items-center gap-2">
                    <Calendar className="w-6 h-6 text-primary" />
                    <span>{skillGap.estimatedTimeToReady || 'N/A'}</span>
                  </div>
                  <p className="text-xs text-text-secondary mt-4 leading-relaxed">
                    Based on missing criteria and priority pathways outlined by the AI coach.
                  </p>
                </div>

                {/* Generate Roadmap Configuration */}
                <div className="mt-6 pt-4 border-t border-surface-border flex flex-col sm:flex-row items-center gap-4">
                  <div className="w-full sm:w-auto">
                    <select
                      value={durationDays}
                      onChange={(e) => setDurationDays(Number(e.target.value))}
                      className="w-full px-4 py-2.5 bg-surface-raised border border-surface-border focus:border-primary rounded-xl text-text-primary outline-none text-xs"
                    >
                      <option value={30}>30 Days Roadmap</option>
                      <option value={60}>60 Days Roadmap</option>
                      <option value={90}>90 Days Roadmap</option>
                    </select>
                  </div>
                  <button
                    onClick={generateRoadmap}
                    className="w-full sm:w-auto py-2.5 px-5 bg-gradient-to-r from-primary to-secondary text-white font-semibold rounded-xl flex items-center justify-center gap-2 text-xs shadow-lg shadow-primary/25 hover:opacity-90 transition-all"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Generate Learning Roadmap</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Gaps Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Missing skills detail table */}
              <div className="lg:col-span-2 bg-surface border border-surface-border rounded-2xl p-6 space-y-4">
                <h4 className="text-sm font-mono uppercase tracking-widest text-text-secondary flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-warning" />
                  <span>Missing skills list</span>
                </h4>
                
                <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2">
                  {skillGap.missingSkills?.map((item, i) => (
                    <div key={i} className="p-4 bg-bg-primary rounded-xl border border-surface-border space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold font-mono text-accent uppercase">{item.skill}</span>
                        <span
                          className={`text-[9px] font-mono px-2 py-0.5 rounded font-bold ${
                            item.priority === 'CRITICAL' || item.priority === 'HIGH'
                              ? 'bg-danger/10 text-danger border border-danger/20'
                              : 'bg-primary/10 text-primary border border-primary/20'
                          }`}
                        >
                          {item.priority} PRIORITY
                        </span>
                      </div>
                      <p className="text-xs text-text-secondary leading-relaxed pt-1">{item.reason}</p>
                      <p className="text-[10px] text-text-muted font-mono pt-1">
                        Est. study time: {item.estimatedLearningTime}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Priorities path list */}
              <div className="bg-surface border border-surface-border rounded-2xl p-6 space-y-4">
                <h4 className="text-sm font-mono uppercase tracking-widest text-text-secondary flex items-center gap-2">
                  <Map className="w-4 h-4 text-accent" />
                  <span>Prioritized learning path</span>
                </h4>
                
                <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2">
                  {skillGap.prioritizedLearningPath?.map((path, i) => (
                    <div key={i} className="flex gap-3 items-start">
                      <div className="w-5 h-5 rounded-full bg-accent/15 border border-accent/30 flex items-center justify-center text-[10px] font-bold text-accent shrink-0 mt-0.5">
                        {i + 1}
                      </div>
                      <span className="text-xs text-text-secondary leading-relaxed">{path}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Roadmap Timeline View */}
        {!loading && roadmap && (
          <motion.div
            key="roadmap-timeline"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-8"
          >
            {/* Header toolbar */}
            <div className="flex justify-between items-center bg-surface border border-surface-border rounded-xl p-4">
              <div className="flex flex-col">
                <span className="text-sm font-bold text-text-primary">{roadmap.roadmapTitle}</span>
                <span className="text-[10px] text-text-muted mt-0.5 uppercase tracking-widest font-mono">
                  {roadmap.durationDays} Days Pathway
                </span>
              </div>
              <button
                onClick={resetAll}
                className="py-2 px-4 bg-surface-raised border border-surface-border rounded-lg text-xs font-semibold hover:bg-white/5"
              >
                Reset Audits
              </button>
            </div>

            {/* Weekly Accordion blocks */}
            <div className="space-y-4">
              {roadmap.weeks?.map((week) => {
                const isWeekExpanded = expandedWeek === week.weekNumber;
                return (
                  <div
                    key={week.weekNumber}
                    className="bg-surface border border-surface-border rounded-2xl overflow-hidden"
                  >
                    <button
                      onClick={() => setExpandedWeek(isWeekExpanded ? null : week.weekNumber)}
                      className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-white/5 transition-colors gap-4"
                    >
                      <div className="flex gap-4 items-center">
                        <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-sm font-extrabold text-primary shrink-0 border border-primary/20">
                          W{week.weekNumber}
                        </div>
                        <div>
                          <p className="text-sm font-extrabold text-text-primary">Week {week.weekNumber}: {week.theme}</p>
                          <p className="text-xs text-text-muted mt-0.5 font-medium">
                            Weekly Project: {week.weeklyProject}
                          </p>
                        </div>
                      </div>
                      {isWeekExpanded ? <ChevronUp className="w-5 h-5 text-text-secondary" /> : <ChevronDown className="w-5 h-5 text-text-secondary" />}
                    </button>

                    <AnimatePresence>
                      {isWeekExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="border-t border-surface-border bg-bg-primary/30 p-6 space-y-6"
                        >
                          {/* Daily Schedule topics list */}
                          <div className="space-y-4">
                            <h4 className="text-xs font-mono uppercase tracking-widest text-accent flex items-center gap-1.5">
                              <Calendar className="w-4 h-4" />
                              <span>Daily Topics</span>
                            </h4>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {week.days?.map((dayPlan) => (
                                <div
                                  key={dayPlan.day}
                                  className="p-4 bg-surface rounded-xl border border-surface-border space-y-3 flex flex-col justify-between"
                                >
                                  <div>
                                    <div className="flex justify-between items-center mb-1">
                                      <span className="text-[10px] font-mono text-accent font-bold">DAY {dayPlan.day}</span>
                                    </div>
                                    <h5 className="text-xs font-bold text-text-primary">{dayPlan.topic}</h5>
                                    
                                    {/* Objectives list */}
                                    <ul className="list-disc list-inside text-[11px] text-text-secondary mt-2 space-y-0.5 pl-2 leading-relaxed">
                                      {dayPlan.objectives?.map((obj, oIdx) => <li key={oIdx}>{obj}</li>)}
                                    </ul>
                                  </div>

                                  {/* Resources & practice checklist */}
                                  {dayPlan.resources?.length > 0 && (
                                    <div className="pt-3 border-t border-surface-border/50 space-y-2">
                                      <span className="text-[9px] font-mono uppercase text-text-muted block">Resources</span>
                                      <div className="flex flex-wrap gap-2">
                                        {dayPlan.resources.map((res, rIdx) => (
                                          <a
                                            key={rIdx}
                                            href={res.url || '#'}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="px-2 py-0.5 bg-bg-tertiary border border-surface-border rounded text-[10px] text-text-secondary flex items-center gap-1 hover:border-primary transition-colors"
                                          >
                                            {res.type === 'VIDEO' ? <Video className="w-3 h-3 text-red-500" /> : <FileText className="w-3 h-3 text-blue-500" />}
                                            <span className="truncate max-w-[120px]">{res.title}</span>
                                          </a>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Milestone trackers */}
                          {week.milestones?.length > 0 && (
                            <div className="p-4 bg-white/5 border border-white/10 rounded-xl space-y-2">
                              <h5 className="text-xs font-mono uppercase tracking-widest text-primary flex items-center gap-1.5">
                                <CheckCircle2 className="w-4 h-4 text-primary" />
                                <span>Milestones checklist</span>
                              </h5>
                              <ul className="list-disc list-inside text-xs text-text-secondary pl-5 space-y-1">
                                {week.milestones.map((m, idx) => (
                                  <li key={idx} className="leading-relaxed">{m}</li>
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

            {/* Certifications and capstone project ideas */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Certifications */}
              {roadmap.certifications?.length > 0 && (
                <div className="bg-surface border border-surface-border rounded-2xl p-6 space-y-4">
                  <h4 className="text-sm font-mono uppercase tracking-widest text-text-secondary flex items-center gap-2">
                    <Award className="w-4 h-4 text-accent" />
                    <span>Target Certifications</span>
                  </h4>
                  <div className="space-y-3">
                    {roadmap.certifications.map((cert, i) => (
                      <div key={i} className="p-4 bg-bg-primary rounded-xl border border-surface-border space-y-1">
                        <h5 className="text-xs font-bold text-text-primary">{cert.name}</h5>
                        <p className="text-[10px] text-text-secondary">Provider: {cert.provider} | Timeline: {cert.timeline}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Capstone project */}
              {roadmap.finalProject && (
                <div className="bg-surface border border-surface-border rounded-2xl p-6 flex flex-col justify-between">
                  <div>
                    <h4 className="text-sm font-mono uppercase tracking-widest text-text-secondary mb-4 flex items-center gap-2">
                      <Bookmark className="w-4 h-4 text-primary" />
                      <span>Final Capstone Showcase Project</span>
                    </h4>
                    <p className="text-xs text-text-secondary leading-relaxed bg-bg-primary/50 border border-surface-border p-4 rounded-xl">
                      {roadmap.finalProject}
                    </p>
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
export default Roadmap;
