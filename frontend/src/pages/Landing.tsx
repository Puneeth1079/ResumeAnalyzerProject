import Hero from '../components/landing/Hero';
import Navbar from '../components/layout/Navbar';
import { motion } from 'framer-motion';

export default function Landing() {
  return (
    <div className="min-h-screen bg-bg-primary text-text-primary">
      <Navbar />
      <Hero />
      
      {/* Animated Stats Section */}
      <section className="py-20 border-y border-white/5 bg-bg-secondary/50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <div className="text-4xl font-bold text-gradient mb-2">50,000+</div>
              <div className="text-text-secondary font-medium">Resumes Analyzed</div>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}>
              <div className="text-4xl font-bold text-gradient mb-2">200K+</div>
              <div className="text-text-secondary font-medium">Questions Generated</div>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }}>
              <div className="text-4xl font-bold text-gradient mb-2">89%</div>
              <div className="text-text-secondary font-medium">Avg ATS Score Improvement</div>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
