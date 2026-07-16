import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bot, FileText, Target, Compass, Code, LayoutDashboard } from 'lucide-react';

export default function Hero() {
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' as any } }
  };

  return (
    <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
      {/* Background gradients */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-secondary/20 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
        <motion.div
          initial="hidden"
          animate="show"
          variants={containerVariants}
          className="flex flex-col items-center"
        >
          <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card text-accent font-medium mb-8">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-accent"></span>
            </span>
            Gemini AI Powered Resume Analysis
          </motion.div>

          <motion.h1 variants={itemVariants} className="text-5xl lg:text-7xl font-bold tracking-tight mb-8">
            Transform Your Resume Into <br className="hidden lg:block" />
            <span className="text-gradient">Job Offers With AI</span>
          </motion.h1>

          <motion.p variants={itemVariants} className="text-xl text-text-secondary max-w-2xl mx-auto mb-12">
            Analyze your resume against real ATS systems, master technical interviews, and get a personalized roadmap — powered by Gemini AI.
          </motion.p>

          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 justify-center w-full sm:w-auto">
            <Link to="/analyze" className="px-8 py-4 rounded-xl bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-all font-semibold shadow-lg shadow-primary/25 flex items-center justify-center gap-2 group">
              Analyze My Resume
              <Bot className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/interview-prep" className="px-8 py-4 rounded-xl glass-card hover:bg-white/10 transition-all font-semibold flex items-center justify-center gap-2">
              Try Interview Prep
            </Link>
          </motion.div>

          <motion.div variants={itemVariants} className="mt-20 pt-10 border-t border-white/10 w-full">
            <p className="text-text-muted text-sm font-semibold uppercase tracking-wider mb-8">Trusted by candidates landing jobs at top tech companies</p>
            <div className="flex flex-wrap justify-center gap-8 md:gap-16 opacity-50 grayscale">
              <div className="flex items-center gap-2 text-2xl font-bold font-mono"><Code /> FAANG</div>
              <div className="flex items-center gap-2 text-2xl font-bold font-mono"><LayoutDashboard /> STARTUPS</div>
              <div className="flex items-center gap-2 text-2xl font-bold font-mono"><Target /> FORTUNE 500</div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
