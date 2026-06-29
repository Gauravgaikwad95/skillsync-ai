import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles, Target, Brain, BarChart3, Zap, Shield,
  ArrowRight, CheckCircle, Star, Users, FileText, Trophy,
  Github, Twitter, ChevronRight
} from 'lucide-react';

const FEATURES = [
  {
    icon: Target,
    title: 'ATS Resume Scanner',
    desc: 'Instantly analyze your resume against ATS systems with a detailed compatibility score and keyword analysis.',
    color: 'from-green-500 to-emerald-600',
    glow: 'shadow-green-500/20',
  },
  {
    icon: Star,
    title: 'AI Resume Feedback',
    desc: 'Get expert-level feedback powered by Gemini AI — strengths, improvements, and actionable rewrites.',
    color: 'from-primary-500 to-violet-600',
    glow: 'shadow-primary-500/20',
  },
  {
    icon: Brain,
    title: 'Mock Interview Generator',
    desc: 'Practice with AI-generated questions tailored to your target role, company, and experience level.',
    color: 'from-purple-500 to-pink-600',
    glow: 'shadow-purple-500/20',
  },
  {
    icon: BarChart3,
    title: 'Analytics Dashboard',
    desc: 'Track your progress over time with charts for ATS scores, interview performance, and activity.',
    color: 'from-blue-500 to-cyan-600',
    glow: 'shadow-blue-500/20',
  },
  {
    icon: Zap,
    title: 'Real-time Notifications',
    desc: 'Get instant alerts via Socket.io when your AI analysis is ready — no page refresh needed.',
    color: 'from-yellow-500 to-orange-600',
    glow: 'shadow-yellow-500/20',
  },
  {
    icon: Shield,
    title: 'Role-Based Access',
    desc: 'Secure JWT + refresh token auth with RBAC — free, pro, recruiter, and admin tiers.',
    color: 'from-red-500 to-rose-600',
    glow: 'shadow-red-500/20',
  },
];

const STATS = [
  { value: '50K+', label: 'Users Onboarded' },
  { value: '200K+', label: 'Resumes Analyzed' },
  { value: '94%', label: 'Interview Success Rate' },
  { value: '4.9★', label: 'Average Rating' },
];

const TESTIMONIALS = [
  { name: 'Priya S.', role: 'Software Engineer @ Google', text: 'SkillSync AI helped me boost my ATS score from 42 to 89. Landed my dream job in 3 weeks!', avatar: 'P' },
  { name: 'James K.', role: 'Product Manager @ Meta', text: 'The mock interviews are incredibly realistic. The AI feedback was more useful than my career coach.', avatar: 'J' },
  { name: 'Sara M.', role: 'Data Scientist @ Stripe', text: 'I used 5 other platforms and nothing came close to the quality of AI analysis here.', avatar: 'S' },
];

const TECH = ['React 19', 'Node.js', 'MongoDB', 'Redis', 'Socket.io', 'Gemini AI', 'Docker', 'Cloudinary', 'JWT', 'Render', 'Vercel'];

export default function Landing() {
  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="fixed top-0 inset-x-0 z-50 border-b border-white/5 bg-[#0a0a1a]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-lg shadow-primary-500/30">
                <Sparkles className="w-4.5 h-4.5 text-white" />
              </div>
              <span className="font-bold text-white text-lg">SkillSync AI</span>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/login" className="btn-ghost text-sm">Sign In</Link>
              <Link to="/register" className="btn-primary text-sm py-2">Get Started Free</Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Background effects */}
        <div className="absolute top-24 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary-500/8 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-48 left-1/4 w-64 h-64 bg-accent-500/8 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-4xl mx-auto text-center relative">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold
              bg-primary-500/15 text-primary-300 border border-primary-500/25 mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              Powered by Google Gemini AI
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.6 }}
            className="text-5xl sm:text-6xl lg:text-7xl font-black text-white leading-tight tracking-tight mb-6"
          >
            Land your
            <span className="block bg-gradient-to-r from-primary-400 via-accent-400 to-pink-400 bg-clip-text text-transparent">
              dream job faster
            </span>
            with AI
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="text-gray-400 text-lg sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            ATS resume scanning, AI-powered feedback, and personalized mock interviews —
            everything you need to stand out and get hired.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <Link to="/register"
              className="btn-primary text-base py-3.5 px-8 flex items-center gap-2 animate-glow">
              Get Started — It's Free <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/login" className="btn-secondary text-base py-3.5 px-8">
              Sign In
            </Link>
          </motion.div>

          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
            className="mt-5 text-gray-600 text-sm flex items-center justify-center gap-4">
            {['No credit card required', 'Free ATS scan included', 'Cancel anytime'].map(t => (
              <span key={t} className="flex items-center gap-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-green-500" /> {t}
              </span>
            ))}
          </motion.p>
        </div>
      </section>

      {/* Stats bar */}
      <section className="border-y border-white/5 py-10 bg-white/2">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {STATS.map(({ value, label }, i) => (
              <motion.div key={label} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="text-center">
                <p className="text-3xl font-black text-white mb-1 gradient-text">{value}</p>
                <p className="text-gray-500 text-sm">{label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features grid */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className="text-4xl font-black text-white mb-4">
              Everything you need to get hired
            </motion.h2>
            <p className="text-gray-400 text-lg max-w-xl mx-auto">
              A full-stack AI career platform with enterprise-grade features.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map(({ icon: Icon, title, desc, color, glow }, i) => (
              <motion.div key={title}
                initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                className={`glass-card group hover:shadow-xl ${glow} transition-all duration-300`}
              >
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-4
                  shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-bold text-white mb-2">{title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-6 bg-white/2 border-y border-white/5">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black text-white mb-3">Loved by job seekers</h2>
            <p className="text-gray-400">Thousands of professionals have landed jobs with SkillSync AI.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {TESTIMONIALS.map(({ name, role, text, avatar }, i) => (
              <motion.div key={name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="glass-card">
                <div className="flex items-center gap-1 mb-3">
                  {Array.from({ length: 5 }).map((_, j) => (
                    <Star key={j} className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-300 text-sm leading-relaxed mb-4">"{text}"</p>
                <div className="flex items-center gap-3 border-t border-white/5 pt-4">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-bold text-sm">
                    {avatar}
                  </div>
                  <div>
                    <p className="text-white text-xs font-semibold">{name}</p>
                    <p className="text-gray-500 text-xs">{role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech stack */}
      <section className="py-16 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-gray-500 text-sm font-medium uppercase tracking-wider mb-6">Built with</p>
          <div className="flex flex-wrap justify-center gap-2">
            {TECH.map(t => (
              <span key={t} className="px-3 py-1.5 rounded-full text-xs font-semibold glass border border-white/10 text-gray-300 hover:border-primary-500/30 hover:text-white transition-colors">
                {t}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <motion.div initial={{ opacity: 0, scale: 0.97 }} whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }} className="max-w-2xl mx-auto glass-card text-center
            bg-gradient-to-br from-primary-500/10 to-accent-500/10 border-primary-500/20">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center mx-auto mb-5 shadow-xl shadow-primary-500/30">
            <Trophy className="w-7 h-7 text-white" />
          </div>
          <h2 className="text-3xl font-black text-white mb-3">Ready to land your dream job?</h2>
          <p className="text-gray-400 mb-7">Join 50,000+ professionals who use SkillSync AI to accelerate their careers.</p>
          <Link to="/register" className="btn-primary text-base py-3.5 px-10 inline-flex items-center gap-2">
            Start For Free <ArrowRight className="w-4 h-4" />
          </Link>
          <p className="text-gray-600 text-xs mt-4">No credit card required · Free plan available</p>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-gray-400 text-sm font-medium">SkillSync AI</span>
          </div>
          <p className="text-gray-600 text-xs">© 2025 SkillSync AI. Built with React 19 + Node.js + Gemini AI.</p>
          <div className="flex items-center gap-4">
            <a href="https://github.com" target="_blank" rel="noopener noreferrer"
              className="text-gray-500 hover:text-white transition-colors">
              <Github className="w-4 h-4" />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer"
              className="text-gray-500 hover:text-white transition-colors">
              <Twitter className="w-4 h-4" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
