import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Brain, Clock, CheckCircle2, PlayCircle,
  Trash2, ChevronRight, X, Loader2, Target, Star, BarChart3
} from 'lucide-react';
import { interviewApi } from '../../services/api';
import { InterviewCardSkeleton } from '../../components/ui/SkeletonLoader';
import ConfirmModal from '../../components/ui/ConfirmModal';
import AILoader from '../../components/ui/AILoader';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import type { Interview } from '../../types';

const TYPES = ['behavioral', 'technical', 'system-design', 'hr', 'mixed'];
const DIFFICULTIES = ['entry', 'mid', 'senior', 'staff'];

const STATUS_CONFIG: Record<string, { color: string; icon: any; label: string }> = {
  pending: { color: 'bg-gray-500/15 text-gray-400 border-gray-500/25', icon: Clock, label: 'Pending' },
  in_progress: { color: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/25', icon: PlayCircle, label: 'In Progress' },
  completed: { color: 'bg-green-500/15 text-green-400 border-green-500/25', icon: CheckCircle2, label: 'Completed' },
};

export default function Interviews() {
  const qc = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState({ jobTitle: '', company: '', type: 'mixed', difficulty: 'mid', skills: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['interviews'],
    queryFn: () => interviewApi.getAll().then(r => r.data.data),
  });

  const createMutation = useMutation({
    mutationFn: () => interviewApi.create({
      ...form,
      title: `${form.jobTitle} Interview`,
      skills: form.skills.split(',').map(s => s.trim()).filter(Boolean),
    }),
    onSuccess: (res) => {
      const iv = res.data.data.interview;
      qc.invalidateQueries({ queryKey: ['interviews'] });
      toast.success('Interview generated! Good luck 🎯');
      setShowCreate(false);
      window.location.href = `/interviews/${iv._id}`;
    },
    onError: () => toast.error('Failed to generate interview. Please try again.'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => interviewApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['interviews'] });
      toast.success('Interview deleted');
      setDeleteId(null);
    },
  });

  const interviews: Interview[] = data?.interviews ?? [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="section-title">Mock Interviews</h1>
          <p className="section-subtitle">AI-generated interview questions tailored to your target role</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> New Interview
        </button>
      </div>

      {/* Create Modal */}
      <AnimatePresence>
        {showCreate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => !createMutation.isPending && setShowCreate(false)}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }} transition={{ type: 'spring', damping: 25 }}
              className="relative glass rounded-2xl p-6 w-full max-w-md border border-white/10 z-10">

              {createMutation.isPending ? (
                <AILoader message="Generating interview..." submessage="Gemini AI is crafting your questions" />
              ) : (
                <>
                  <div className="flex items-center justify-between mb-5">
                    <h2 className="font-bold text-white text-lg">New Mock Interview</h2>
                    <button onClick={() => setShowCreate(false)} className="p-1.5 rounded-lg text-gray-500 hover:text-white hover:bg-white/5">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs text-gray-400 mb-1.5">Job Title *</label>
                      <input value={form.jobTitle} onChange={e => setForm({ ...form, jobTitle: e.target.value })}
                        placeholder="e.g. Senior React Developer" className="input-field text-sm py-2" />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-400 mb-1.5">Company (optional)</label>
                      <input value={form.company} onChange={e => setForm({ ...form, company: e.target.value })}
                        placeholder="e.g. Google, startup, etc." className="input-field text-sm py-2" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-gray-400 mb-1.5">Interview Type</label>
                        <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}
                          className="input-field text-sm py-2">
                          {TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1).replace('-', ' ')}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-400 mb-1.5">Difficulty</label>
                        <select value={form.difficulty} onChange={e => setForm({ ...form, difficulty: e.target.value })}
                          className="input-field text-sm py-2">
                          {DIFFICULTIES.map(d => <option key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</option>)}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-400 mb-1.5">Key Skills (comma-separated)</label>
                      <input value={form.skills} onChange={e => setForm({ ...form, skills: e.target.value })}
                        placeholder="e.g. React, TypeScript, Node.js" className="input-field text-sm py-2" />
                    </div>
                    <button
                      onClick={() => createMutation.mutate()}
                      disabled={!form.jobTitle.trim()}
                      className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      <Brain className="w-4 h-4" /> Generate Questions
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* List */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <InterviewCardSkeleton key={i} />)}
        </div>
      ) : interviews.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card text-center py-16">
          <Brain className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <h3 className="text-white font-semibold text-lg mb-2">No interviews yet</h3>
          <p className="text-gray-500 text-sm mb-6">Practice with AI-generated questions tailored to your dream role.</p>
          <button onClick={() => setShowCreate(true)} className="btn-primary inline-flex items-center gap-2 text-sm">
            <Plus className="w-4 h-4" /> Create First Interview
          </button>
        </motion.div>
      ) : (
        <div className="space-y-3">
          {interviews.map((iv, i) => {
            const status = STATUS_CONFIG[iv.status];
            const StatusIcon = status.icon;
            return (
              <motion.div key={iv._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="glass-card flex items-center gap-4 group">
                <div className="w-11 h-11 rounded-xl bg-purple-500/15 border border-purple-500/20 flex items-center justify-center flex-shrink-0">
                  <Brain className="w-5 h-5 text-purple-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-white text-sm truncate">{iv.title}</h3>
                    <span className={`badge text-xs border ${status.color}`}>
                      <StatusIcon className="w-3 h-3 mr-1 inline" />{status.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-xs text-gray-500 flex-wrap">
                    <span className="capitalize">{iv.type.replace('-', ' ')}</span>
                    <span>·</span>
                    <span className="capitalize">{iv.difficulty}</span>
                    <span>·</span>
                    <span>{iv.questions?.length ?? 0} questions</span>
                    {iv.overallScore != null && (
                      <><span>·</span><span className="text-primary-400 font-semibold">Score: {iv.overallScore}/100</span></>
                    )}
                    <span>·</span>
                    <span>{format(new Date(iv.createdAt), 'MMM d, yyyy')}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button onClick={() => setDeleteId(iv._id)}
                    className="p-2 rounded-lg text-gray-600 hover:text-red-400 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100">
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <Link to={`/interviews/${iv._id}`}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary-500/15 text-primary-400 
                      hover:bg-primary-500/25 text-xs font-medium transition-all">
                    {iv.status === 'completed' ? <><BarChart3 className="w-3.5 h-3.5" /> Review</> :
                     iv.status === 'in_progress' ? <><PlayCircle className="w-3.5 h-3.5" /> Continue</> :
                     <><PlayCircle className="w-3.5 h-3.5" /> Start</>}
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        isOpen={!!deleteId}
        title="Delete Interview"
        message="This will permanently delete this interview session and all answers. This cannot be undone."
        confirmLabel="Delete"
        isLoading={deleteMutation.isPending}
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
