import { Link } from 'react-router-dom';
import { Bot, LogIn } from 'lucide-react';

export default function Navbar() {
  return (
    <nav className="fixed top-0 w-full z-50 border-b border-white/10 bg-background/50 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/20">
            <Bot className="text-white w-6 h-6" />
          </div>
          <span className="text-xl font-bold tracking-tight">CareerPilot<span className="text-accent">.AI</span></span>
        </Link>
        
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-text-secondary">
          <Link to="#features" className="hover:text-white transition-colors">Features</Link>
          <Link to="#pricing" className="hover:text-white transition-colors">Pricing</Link>
          <Link to="#testimonials" className="hover:text-white transition-colors">Testimonials</Link>
        </div>

        <div className="flex items-center gap-4">
          <Link to="/login" className="hidden md:flex items-center gap-2 text-sm font-medium hover:text-white transition-colors">
            Sign in
          </Link>
          <Link to="/register" className="px-5 py-2.5 rounded-lg bg-primary hover:bg-primary-hover transition-colors text-sm font-medium flex items-center gap-2 shadow-lg shadow-primary/20">
            Get Started <LogIn className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </nav>
  );
}
