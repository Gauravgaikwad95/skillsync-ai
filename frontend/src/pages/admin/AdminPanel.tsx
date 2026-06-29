import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Shield, Users, FileText, Brain, TrendingUp, Search,
  ToggleLeft, ToggleRight
} from 'lucide-react';
import { adminApi, analyticsApi } from '../../services/api';
import { StatCardSkeleton, TableRowSkeleton } from '../../components/ui/SkeletonLoader';
import StatCard from '../../components/ui/StatCard';
import { RoleBadge, PlanBadge, StatusBadge } from '../../components/ui/Badge';
import Pagination from '../../components/ui/Pagination';
import EmptyState from '../../components/ui/EmptyState';
import { formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid
} from 'recharts';

const ROLES = ['user', 'premium', 'recruiter', 'admin'];

export default function AdminPanel() {
  const qc = useQueryClient();
  const [search, setSearch]         = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage]             = useState(1);
  const [activeTab, setActiveTab]   = useState<'users' | 'analytics'>('users');

  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: ['admin-users', search, roleFilter, page],
    queryFn:  () => adminApi.getUsers({ search, role: roleFilter, page: String(page), limit: '15' }).then(r => r.data.data),
  });

  const { data: adminAnalytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn:  () => analyticsApi.getAdminAnalytics().then(r => r.data.data),
  });

  const roleMutation = useMutation({
    mutationFn: ({ id, role }: { id: string; role: string }) => adminApi.updateRole(id, role),
    onSuccess:  () => { qc.invalidateQueries({ queryKey: ['admin-users'] }); toast.success('Role updated'); },
    onError:    () => toast.error('Failed to update role'),
  });

  const statusMutation = useMutation({
    mutationFn: (id: string) => adminApi.toggleStatus(id),
    onSuccess:  () => { qc.invalidateQueries({ queryKey: ['admin-users'] }); toast.success('Status updated'); },
    onError:    () => toast.error('Failed to update status'),
  });

  const growthData = (adminAnalytics?.userGrowth ?? []).map((d: any) => ({
    month: d._id, users: d.count,
  }));

  const pagination = usersData?.pagination;

  return (
    <div className="space-y-7">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-red-500/15 border border-red-500/20 flex items-center justify-center">
          <Shield className="w-5 h-5 text-red-400" />
        </div>
        <div>
          <h1 className="section-title">Admin Panel</h1>
          <p className="section-subtitle">Manage users, roles, and platform analytics</p>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {analyticsLoading ? Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />) : (<>
          <StatCard title="Total Users"    value={adminAnalytics?.overview?.totalUsers    ?? 0} icon={Users}      iconColor="text-blue-400"   iconBg="bg-blue-500/10"   delay={0}   />
          <StatCard title="Active (7d)"    value={adminAnalytics?.overview?.activeUsers    ?? 0} icon={TrendingUp} iconColor="text-green-400"  iconBg="bg-green-500/10"  delay={0.1} />
          <StatCard title="Total Resumes"  value={adminAnalytics?.overview?.totalResumes   ?? 0} icon={FileText}   iconColor="text-purple-400" iconBg="bg-purple-500/10" delay={0.2} />
          <StatCard title="Interviews"     value={adminAnalytics?.overview?.totalInterviews ?? 0} icon={Brain}      iconColor="text-yellow-400" iconBg="bg-yellow-500/10" delay={0.3} />
        </>)}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 glass rounded-xl w-fit">
        {(['users', 'analytics'] as const).map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all
              ${activeTab === t ? 'bg-primary-500/20 text-primary-300 border border-primary-500/20' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
            {t}
          </button>
        ))}
      </div>

      {/* Users tab */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          {/* Filters + role pills */}
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
                placeholder="Search name or email..." className="input-field pl-10 py-2.5 text-sm" />
            </div>
            <select value={roleFilter} onChange={e => { setRoleFilter(e.target.value); setPage(1); }}
              className="input-field py-2.5 text-sm max-w-[140px]">
              <option value="">All Roles</option>
              {ROLES.map(r => <option key={r} value={r} className="capitalize">{r}</option>)}
            </select>
          </div>

          {/* Role breakdown */}
          {adminAnalytics?.usersByRole && (
            <div className="flex flex-wrap gap-2">
              {Object.entries(adminAnalytics.usersByRole).map(([role, count]) => (
                <button key={role}
                  onClick={() => setRoleFilter(roleFilter === role ? '' : role)}
                  className={`transition-all ${roleFilter === role ? 'ring-2 ring-white/20 rounded-full' : ''}`}>
                  <RoleBadge role={role} />
                  <span className="ml-1 text-xs text-gray-500">{String(count)}</span>
                </button>
              ))}
            </div>
          )}

          {/* Table */}
          <div className="glass-card p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/5">
                    {['User', 'Role', 'Plan', 'Status', 'Joined', 'Actions'].map(h => (
                      <th key={h} className="px-4 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {usersLoading
                    ? Array.from({ length: 8 }).map((_, i) => <TableRowSkeleton key={i} cols={6} />)
                    : usersData?.users?.length === 0 ? (
                      <tr><td colSpan={6} className="px-4 py-12 text-center text-gray-500 text-sm">No users found</td></tr>
                    ) : usersData?.users?.map((u: any) => (
                      <tr key={u._id} className="hover:bg-white/3 transition-colors group">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500
                              flex items-center justify-center text-white font-bold text-sm overflow-hidden flex-shrink-0">
                              {u.avatar?.url
                                ? <img src={u.avatar.url} alt={u.name} className="w-full h-full object-cover" />
                                : u.name?.charAt(0)?.toUpperCase()}
                            </div>
                            <div>
                              <p className="font-medium text-white text-sm">{u.name}</p>
                              <p className="text-gray-500 text-xs">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <select value={u.role}
                            onChange={e => roleMutation.mutate({ id: u._id, role: e.target.value })}
                            className="bg-transparent text-xs font-semibold cursor-pointer focus:outline-none">
                            {ROLES.map(r => <option key={r} value={r} className="bg-gray-900 capitalize">{r}</option>)}
                          </select>
                        </td>
                        <td className="px-4 py-3"><PlanBadge plan={u.subscription?.plan ?? 'free'} /></td>
                        <td className="px-4 py-3"><StatusBadge status={u.isActive ? 'active' : 'archived'} /></td>
                        <td className="px-4 py-3 text-gray-500 text-xs">{formatDate(u.createdAt)}</td>
                        <td className="px-4 py-3">
                          <button onClick={() => statusMutation.mutate(u._id)}
                            title={u.isActive ? 'Suspend user' : 'Activate user'}
                            className={`p-1.5 rounded-lg transition-all ${u.isActive
                              ? 'text-gray-500 hover:text-red-400 hover:bg-red-500/10'
                              : 'text-gray-500 hover:text-green-400 hover:bg-green-500/10'}`}>
                            {u.isActive ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            {/* Pagination inside card */}
            {pagination && pagination.pages > 1 && (
              <div className="px-4 py-3 border-t border-white/5">
                <Pagination
                  page={pagination.page}
                  pages={pagination.pages}
                  total={pagination.total}
                  limit={15}
                  onPageChange={setPage}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Analytics tab */}
      {activeTab === 'analytics' && (
        <div className="glass-card">
          <h3 className="font-bold text-white mb-5">User Growth (Last 12 Months)</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={growthData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="month" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} width={32} />
              <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, fontSize: 12 }} />
              <Bar dataKey="users" fill="#6366f1" radius={[4, 4, 0, 0]} name="New Users" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
