import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { BarChart3, FileText, Brain, Target, TrendingUp, Award, Activity } from 'lucide-react';
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  Tooltip, CartesianGrid, LineChart, Line, RadarChart, Radar,
  PolarGrid, PolarAngleAxis, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { analyticsApi } from '../services/api';
import StatCard from '../components/ui/StatCard';
import ScoreRing from '../components/ui/ScoreRing';
import ActivityHeatmap from '../components/charts/ActivityHeatmap';
import { StatCardSkeleton } from '../components/ui/SkeletonLoader';
import { format, parseISO } from 'date-fns';

const COLORS = ['#6366f1', '#d946ef', '#22c55e', '#eab308', '#f97316'];
const axisStyle = { fill: '#6b7280', fontSize: 11 };

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass rounded-xl px-3 py-2 border border-white/10 text-xs shadow-xl">
      <p className="text-gray-300 mb-1 font-medium">{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} style={{ color: p.color }}>{p.name}: <span className="font-bold">{p.value}</span></p>
      ))}
    </div>
  );
};

export default function Analytics() {
  const { data, isLoading } = useQuery({
    queryKey: ['analytics'],
    queryFn: () => analyticsApi.getMyAnalytics().then(r => r.data.data),
  });

  const activityData = (data?.activityByDay ?? []).map((d: any) => ({
    date: format(parseISO(d._id), 'MMM d'), activity: d.count,
  }));

  const atsHistory = (data?.atsHistory ?? []).map((d: any) => ({
    date: format(new Date(d.date), 'MMM d'), score: d.score,
  }));

  const interviewByType = Object.entries(data?.interviewStats?.byType ?? {}).map(
    ([name, value]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1).replace('-', ' '), value })
  );

  const radarData = [
    { subject: 'ATS Score', value: data?.resumeStats?.avgAtsScore ?? 0 },
    { subject: 'Interview', value: data?.interviewStats?.avgScore ?? 0 },
    { subject: 'Resumes',   value: Math.min((data?.resumeStats?.total ?? 0) * 20, 100) },
    { subject: 'Activity',  value: Math.min((activityData.reduce((s: number, d: any) => s + d.activity, 0) / 30) * 20, 100) },
    { subject: 'Profile',   value: Math.min((data?.overview?.stats?.profileViews ?? 0) * 5, 100) },
  ];

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="section-title">Analytics Dashboard</h1>
        <p className="section-subtitle">Track your career progress and AI-powered insights</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading ? Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />) : (<>
          <StatCard title="Total Resumes"      value={data?.resumeStats?.total ?? 0}              icon={FileText} iconColor="text-blue-400"   iconBg="bg-blue-500/10"   delay={0}   subtitle={`${data?.resumeStats?.active ?? 0} active`} />
          <StatCard title="Avg ATS Score"      value={`${data?.resumeStats?.avgAtsScore ?? 0}/100`} icon={Target}   iconColor="text-green-400"  iconBg="bg-green-500/10"  delay={0.1} subtitle={`Best: ${data?.resumeStats?.bestScore ?? 0}/100`} />
          <StatCard title="Interviews"          value={data?.interviewStats?.total ?? 0}             icon={Brain}    iconColor="text-purple-400" iconBg="bg-purple-500/10" delay={0.2} subtitle={`${data?.interviewStats?.completed ?? 0} completed`} />
          <StatCard title="Avg Interview Score" value={`${data?.interviewStats?.avgScore ?? 0}/100`} icon={Award}    iconColor="text-yellow-400" iconBg="bg-yellow-500/10" delay={0.3} subtitle={`Best: ${data?.interviewStats?.bestScore ?? 0}/100`} />
        </>)}
      </div>

      {/* Activity + Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="glass-card lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <div><h3 className="font-bold text-white">Activity Overview</h3><p className="text-gray-500 text-xs mt-0.5">Daily interactions — last 30 days</p></div>
            <Activity className="w-5 h-5 text-primary-400" />
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={activityData}>
              <defs><linearGradient id="actGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#6366f1" stopOpacity={0.35}/><stop offset="95%" stopColor="#6366f1" stopOpacity={0}/></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="date" tick={axisStyle} axisLine={false} tickLine={false} />
              <YAxis tick={axisStyle} axisLine={false} tickLine={false} width={24} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="activity" name="Activity" stroke="#6366f1" strokeWidth={2} fill="url(#actGrad)" dot={false} activeDot={{ r: 4, fill: '#6366f1' }} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card">
          <div className="flex items-center justify-between mb-4"><h3 className="font-bold text-white">Career Readiness</h3><BarChart3 className="w-5 h-5 text-accent-400" /></div>
          <ResponsiveContainer width="100%" height={200}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.06)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#6b7280', fontSize: 10 }} />
              <Radar name="Score" dataKey="value" stroke="#6366f1" fill="#6366f1" fillOpacity={0.2} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Heatmap */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="glass-card overflow-x-auto">
        <div className="flex items-center justify-between mb-5">
          <div><h3 className="font-bold text-white">Activity Heatmap</h3><p className="text-gray-500 text-xs mt-0.5">Platform usage — last 13 weeks</p></div>
          <Activity className="w-5 h-5 text-green-400" />
        </div>
        <ActivityHeatmap data={data?.activityByDay ?? []} days={91} />
      </motion.div>

      {/* ATS History + Interview Type */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <div><h3 className="font-bold text-white">ATS Score History</h3><p className="text-gray-500 text-xs mt-0.5">Resume scan results over time</p></div>
            <TrendingUp className="w-5 h-5 text-green-400" />
          </div>
          {atsHistory.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={atsHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="date" tick={axisStyle} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={axisStyle} axisLine={false} tickLine={false} width={28} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="score" name="ATS Score" stroke="#22c55e" strokeWidth={2.5} dot={{ fill: '#22c55e', r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-40 text-gray-600"><Target className="w-8 h-8 mb-2 opacity-40" /><p className="text-sm">Run ATS scans to see score history</p></div>
          )}
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="glass-card">
          <div className="flex items-center justify-between mb-4"><h3 className="font-bold text-white">Interview Types</h3><Brain className="w-5 h-5 text-purple-400" /></div>
          {interviewByType.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={interviewByType} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                  {interviewByType.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="transparent" />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, fontSize: 12 }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: '#9ca3af' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-40 text-gray-600"><Brain className="w-8 h-8 mb-2 opacity-40" /><p className="text-sm">Complete interviews to see breakdown</p></div>
          )}
        </motion.div>
      </div>

      {/* Score Rings */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card">
        <h3 className="font-bold text-white mb-6">Performance Summary</h3>
        <div className="flex flex-wrap justify-center gap-10">
          <ScoreRing score={data?.resumeStats?.avgAtsScore ?? 0}    size={110} label="Avg ATS"        sublabel="All resumes" />
          <ScoreRing score={data?.resumeStats?.bestScore ?? 0}       size={110} label="Best ATS"       sublabel="Top resume" />
          <ScoreRing score={data?.interviewStats?.avgScore ?? 0}     size={110} label="Avg Interview"  sublabel="All sessions" colorThresholds={{ good: 80, warning: 60 }} />
          <ScoreRing score={data?.interviewStats?.bestScore ?? 0}    size={110} label="Best Interview" sublabel="Top session"  colorThresholds={{ good: 80, warning: 60 }} />
        </div>
      </motion.div>
    </div>
  );
}
