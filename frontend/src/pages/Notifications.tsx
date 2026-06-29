import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell, CheckCheck, Trash2, Target, Star, Brain,
  Trophy, Info, AlertCircle, Sparkles
} from 'lucide-react';
import { notificationApi } from '../services/api';
import { NotificationSkeleton } from '../components/ui/SkeletonLoader';
import EmptyState from '../components/ui/EmptyState';
import Pagination from '../components/ui/Pagination';
import { formatRelative } from '../utils/formatters';
import toast from 'react-hot-toast';
import type { Notification } from '../types';

const TYPE_CONFIG: Record<string, { icon: any; color: string; bg: string }> = {
  ats_score_ready:       { icon: Target,      color: 'text-green-400',   bg: 'bg-green-500/15'   },
  ai_feedback_ready:     { icon: Star,        color: 'text-primary-400', bg: 'bg-primary-500/15' },
  interview_completed:   { icon: Brain,       color: 'text-purple-400',  bg: 'bg-purple-500/15'  },
  resume_analyzed:       { icon: Sparkles,    color: 'text-blue-400',    bg: 'bg-blue-500/15'    },
  achievement_unlocked:  { icon: Trophy,      color: 'text-yellow-400',  bg: 'bg-yellow-500/15'  },
  welcome:               { icon: Sparkles,    color: 'text-accent-400',  bg: 'bg-accent-500/15'  },
  subscription_expiring: { icon: AlertCircle, color: 'text-red-400',     bg: 'bg-red-500/15'     },
  system_update:         { icon: Info,        color: 'text-gray-400',    bg: 'bg-gray-500/15'    },
  profile_view:          { icon: Bell,        color: 'text-cyan-400',    bg: 'bg-cyan-500/15'    },
};

export default function Notifications() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [page, setPage]     = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['notifications', filter, page],
    queryFn:  () => notificationApi.getAll(
      filter === 'unread' ? { unreadOnly: 'true', page: String(page) } : { page: String(page) }
    ).then(r => r.data.data),
    refetchInterval: 30000,
  });

  // Real-time new notifications
  useEffect(() => {
    const handler = () => qc.invalidateQueries({ queryKey: ['notifications'] });
    window.addEventListener('new_notification', handler);
    return () => window.removeEventListener('new_notification', handler);
  }, [qc]);

  const markReadMutation = useMutation({
    mutationFn: (id: string) => notificationApi.markRead(id),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const markAllMutation = useMutation({
    mutationFn: () => notificationApi.markAllRead(),
    onSuccess:  () => { qc.invalidateQueries({ queryKey: ['notifications'] }); toast.success('All marked as read'); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => notificationApi.delete(id),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const notifications: Notification[] = data?.notifications ?? [];
  const unreadCount: number           = data?.unreadCount ?? 0;
  const pagination                    = data?.pagination;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="section-title flex items-center gap-2">
            Notifications
            {unreadCount > 0 && (
              <span className="text-sm font-semibold px-2.5 py-1 rounded-full
                bg-primary-500/20 text-primary-300 border border-primary-500/25">
                {unreadCount} new
              </span>
            )}
          </h1>
          <p className="section-subtitle">Real-time updates from your AI analyses</p>
        </div>
        {unreadCount > 0 && (
          <button onClick={() => markAllMutation.mutate()} disabled={markAllMutation.isPending}
            className="btn-secondary text-sm py-2 flex items-center gap-2">
            <CheckCheck className="w-4 h-4" /> Mark all read
          </button>
        )}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 p-1 glass rounded-xl w-fit">
        {(['all', 'unread'] as const).map(f => (
          <button key={f} onClick={() => { setFilter(f); setPage(1); }}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all
              ${filter === f
                ? 'bg-primary-500/20 text-primary-300 border border-primary-500/20'
                : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
            {f}
            {f === 'unread' && unreadCount > 0 && (
              <span className="ml-1.5 text-xs bg-primary-500 text-white rounded-full px-1.5 py-0.5">
                {unreadCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="glass-card p-0 overflow-hidden divide-y divide-white/5">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => <NotificationSkeleton key={i} />)
        ) : notifications.length === 0 ? (
          <EmptyState
            icon={Bell}
            title={filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
            description={filter === 'unread' ? "You're all caught up!" : 'Notifications will appear here as you use SkillSync AI.'}
            size="sm"
            className="py-12"
          />
        ) : (
          <AnimatePresence initial={false}>
            {notifications.map((n, i) => {
              const cfg  = TYPE_CONFIG[n.type] ?? TYPE_CONFIG.system_update;
              const Icon = cfg.icon;
              return (
                <motion.div key={n._id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
                  transition={{ delay: i * 0.03 }}
                  onClick={() => !n.isRead && markReadMutation.mutate(n._id)}
                  className={`flex items-start gap-4 p-4 transition-all duration-200 cursor-pointer group
                    hover:bg-white/3 ${!n.isRead ? 'bg-primary-500/5' : ''}`}>
                  <div className={`w-10 h-10 rounded-xl ${cfg.bg} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                    <Icon className={`w-5 h-5 ${cfg.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-sm font-semibold ${n.isRead ? 'text-gray-300' : 'text-white'}`}>
                        {n.title}
                      </p>
                      {!n.isRead && <div className="w-2 h-2 rounded-full bg-primary-500 flex-shrink-0 mt-1.5" />}
                    </div>
                    <p className="text-gray-400 text-xs mt-0.5 leading-relaxed">{n.message}</p>
                    <p className="text-gray-600 text-xs mt-1.5">{formatRelative(n.createdAt)}</p>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); deleteMutation.mutate(n._id); }}
                    className="p-1.5 rounded-lg text-gray-600 hover:text-red-400 hover:bg-red-500/10
                      transition-all opacity-0 group-hover:opacity-100 flex-shrink-0">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>

      {/* Pagination */}
      {pagination && pagination.pages > 1 && (
        <Pagination
          page={pagination.page}
          pages={pagination.pages}
          total={pagination.total}
          limit={20}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
