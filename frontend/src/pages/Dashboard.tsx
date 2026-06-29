import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FileText, Brain, BarChart3, Zap, ArrowRight, Plus,
  TrendingUp, Star, Clock, Target
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { analyticsApi, resumeApi, interviewApi } from '../services/api';
import StatCard from '../components/ui/StatCard';
import { StatCardSkeleton } from '../components/ui/SkeletonLoader';
import ScoreRing from '../components/ui/ScoreRing';
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis,
  Tooltip, CartesianGrid
} from 'recharts';
import { format, parseISO } from 'date-fns';

export default function Dashboard() {
  const { user } = useAuth();

  const { data: analytics, isLoading } = useQuery({
    queryKey: ['analytics'],
    queryFn: () => analyticsApi.getMyAnalytics().then(r => r.data.data),
  });

  const { data: resumesData } = useQuery({
    queryKey: ['resumes', 'dashboard'],
    queryFn: () => resumeApi.getAll({ limit: '3', status: 'active' }).then(r => r.data.data),
  });

  const { data: interviewsData } = useQuery({
    queryKey: ['interviews', 'dashboard'],
    queryFn: () => interviewApi.getAll({ limit: '3' }).then(r => r.data.data),
  });

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const chartData = analytics?.activityByDay?.map((d: any) => ({
    date: format(parseISO(d._id), 'MMM d'),
    activity: d.count,
  })) ?? [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-white">
          {greeting()}, <span className="gradient-text">{user?.name?.split(' ')[0]}</span> 👋
        </h1>
        <p className="text-gray-400 mt-1">Here's an overview of your career progress.</p>
      </motion.div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
        ) : (
          <>
            <StatCard title="Resumes Created" value={analytics?.overview?.stats?.resumesCreated ?? 0}
              icon={FileText} iconColor="text-blue-400" iconBg="bg-blue-500/10" delay={0} />
            <StatCard title="Interviews Done" value={analytics?.overview?.stats?.interviewsCompleted ?? 0}
              icon={Brain} iconColor="text-purple-400" iconBg="bg-purple-500/10" delay={0.1} />
            <StatCard title="ATS Scans" value={analytics?.overview?.stats?.atsScans ?? 0}
              icon={Target} iconColor="text-green-400" iconBg="bg-green-500/10" delay={0.2} />
            <StatCard title="Profile Views" value={analytics?.overview?.stats?.profileViews ?? 0}
              icon={TrendingUp} iconColor="text-pink-400" iconBg="bg-pink-500/10" delay={0.3} />
          </>
        )}
      </div>

      {/* Middle row: chart + scores */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Activity chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="glass-card lg:col-span-2"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-white">Activity (Last 30 Days)</h3>
              <p className="text-gray-500 text-xs mt-0.5">Daily platform interactions</p>
            </div>
            <BarChart3 className="w-5 h-5 text-primary-400" />
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="actGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} width={24} />
              <Tooltip
                contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }}
                labelStyle={{ color: '#e5e7eb' }}
                itemStyle={{ color: '#818cf8' }}
              />
              <Area type="monotone" dataKey="activity" stroke="#6366f1" strokeWidth={2}
                fill="url(#actGrad)" dot={false} activeDot={{ r: 4, fill: '#6366f1' }} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Score summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="glass-card flex flex-col items-center justify-center gap-4"
        >
          <h3 className="font-bold text-white self-start">Best Scores</h3>
          <div className="flex gap-6">
            <ScoreRing
              score={analytics?.resumeStats?.bestScore ?? 0}
              size={100} label="ATS" sublabel="Best resume"
            />
            <ScoreRing
              score={analytics?.interviewStats?.bestScore ?? 0}
              size={100} label="Interview" sublabel="Best session"
              colorThresholds={{ good: 80, warning: 60 }}
            />
          </div>
          <Link to="/analytics" className="text-primary-400 hover:text-primary-300 text-xs font-medium flex items-center gap-1 transition-colors">
            View full analytics <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </motion.div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Recent Resumes */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="glass-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-400" /> Recent Resumes
            </h3>
            <Link to="/resumes" className="text-xs text-primary-400 hover:text-primary-300 flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-2">
            {resumesData?.resumes?.length > 0 ? resumesData.resumes.map((resume: any) => (
              <Link key={resume._id} to={`/resumes/${resume._id}`}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors group">
                <div>
                  <p className="text-sm font-medium text-white group-hover:text-primary-300 transition-colors">{resume.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {format(new Date(resume.updatedAt), 'MMM d, yyyy')}
                  </p>
                </div>
                {resume.atsScore?.score != null && (
                  <span className={`text-xs font-bold px-2 py-1 rounded-lg ${
                    resume.atsScore.score >= 75 ? 'bg-green-500/20 text-green-400' :
                    resume.atsScore.score >= 50 ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-red-500/20 text-red-400'}`}>
                    {resume.atsScore.score}/100
                  </span>
                )}
              </Link>
            )) : (
              <div className="text-center py-6">
                <FileText className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                <p className="text-gray-500 text-sm">No resumes yet</p>
                <Link to="/resumes/new" className="text-primary-400 text-xs mt-1 inline-flex items-center gap-1 hover:text-primary-300">
                  <Plus className="w-3 h-3" /> Create your first resume
                </Link>
              </div>
            )}
          </div>
        </motion.div>

        {/* Recent Interviews */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-white flex items-center gap-2">
              <Brain className="w-4 h-4 text-purple-400" /> Recent Interviews
            </h3>
            <Link to="/interviews" className="text-xs text-primary-400 hover:text-primary-300 flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-2">
            {interviewsData?.interviews?.length > 0 ? interviewsData.interviews.map((iv: any) => (
              <Link key={iv._id} to={`/interviews/${iv._id}`}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors group">
                <div>
                  <p className="text-sm font-medium text-white group-hover:text-primary-300 transition-colors">{iv.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{iv.jobTitle} · {iv.type}</p>
                </div>
                <span className={`text-xs font-semibold px-2 py-1 rounded-full border ${
                  iv.status === 'completed' ? 'bg-green-500/15 text-green-400 border-green-500/25' :
                  iv.status === 'in_progress' ? 'bg-yellow-500/15 text-yellow-400 border-yellow-500/25' :
                  'bg-gray-500/15 text-gray-400 border-gray-500/25'}`}>
                  {iv.status.replace('_', ' ')}
                </span>
              </Link>
            )) : (
              <div className="text-center py-6">
                <Brain className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                <p className="text-gray-500 text-sm">No interviews yet</p>
                <Link to="/interviews" className="text-primary-400 text-xs mt-1 inline-flex items-center gap-1 hover:text-primary-300">
                  <Plus className="w-3 h-3" /> Start a mock interview
                </Link>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Quick start CTA if new user */}
      {analytics?.overview?.stats?.resumesCreated === 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
          className="glass-card bg-gradient-to-r from-primary-500/10 to-accent-500/10 border-primary-500/20">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-white">Get started in 2 minutes</h3>
                <p className="text-gray-400 text-sm">Create your resume and let AI analyze it for free.</p>
              </div>
            </div>
            <Link to="/resumes/new" className="btn-primary flex items-center gap-2 text-sm py-2.5">
              <Plus className="w-4 h-4" /> Build My Resume
            </Link>
          </div>
        </motion.div>
      )}
    </div>
  );
}
