import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Plus, FileText, Eye, Edit3, Trash2, Zap,
  Clock, MoreVertical, Search, RefreshCw
} from 'lucide-react';
import { resumeApi } from '../../services/api';
import { ResumeCardSkeleton } from '../../components/ui/SkeletonLoader';
import ConfirmModal from '../../components/ui/ConfirmModal';
import EmptyState from '../../components/ui/EmptyState';
import { StatusBadge } from '../../components/ui/Badge';
import Pagination from '../../components/ui/Pagination';
import { formatDate, scoreBgColor } from '../../utils/formatters';
import toast from 'react-hot-toast';
import type { Resume } from '../../types';

export default function Resumes() {
  const qc = useQueryClient();
  const [search, setSearch]       = useState('');
  const [statusFilter, setStatus] = useState('');
  const [deleteId, setDeleteId]   = useState<string | null>(null);
  const [openMenu, setOpenMenu]   = useState<string | null>(null);
  const [page, setPage]           = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['resumes', statusFilter, page],
    queryFn:  () => resumeApi.getAll(
      Object.fromEntries(Object.entries({ status: statusFilter, page: String(page), limit: '9' }).filter(([, v]) => v))
    ).then(r => r.data.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => resumeApi.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['resumes'] }); toast.success('Resume deleted'); setDeleteId(null); },
    onError: () => toast.error('Failed to delete resume'),
  });

  const resumes: Resume[] = data?.resumes ?? [];
  const pagination        = data?.pagination;

  const filtered = search
    ? resumes.filter(r => r.title.toLowerCase().includes(search.toLowerCase()))
    : resumes;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="section-title">My Resumes</h1>
          <p className="section-subtitle">Manage and optimize your resumes with AI</p>
        </div>
        <Link to="/resumes/new" className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> New Resume
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search resumes..." className="input-field pl-10 py-2.5 text-sm" />
        </div>
        <select value={statusFilter}
          onChange={e => { setStatus(e.target.value); setPage(1); }}
          className="input-field py-2.5 text-sm max-w-[150px]">
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <ResumeCardSkeleton key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card">
          <EmptyState
            icon={FileText}
            title={search ? 'No resumes found' : 'No resumes yet'}
            description={search ? 'Try a different search term.' : 'Create your first AI-powered resume and get an instant ATS score.'}
            action={!search ? { label: 'Create Resume', onClick: () => {}, icon: Plus } : undefined}
          />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((resume, i) => (
              <motion.div key={resume._id}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="glass-card group relative flex flex-col gap-3">

                {/* Dropdown menu */}
                <div className="absolute top-4 right-4 z-10">
                  <button onClick={() => setOpenMenu(openMenu === resume._id ? null : resume._id)}
                    className="p-1.5 rounded-lg text-gray-500 hover:text-white hover:bg-white/5 transition-all">
                    <MoreVertical className="w-4 h-4" />
                  </button>
                  {openMenu === resume._id && (
                    <div className="absolute right-0 top-8 w-44 glass rounded-xl border border-white/10 shadow-xl z-20 overflow-hidden">
                      <Link to={`/resumes/${resume._id}`} onClick={() => setOpenMenu(null)}
                        className="flex items-center gap-2.5 px-3 py-2.5 text-sm text-gray-300 hover:bg-white/5 hover:text-white transition-colors">
                        <Eye className="w-3.5 h-3.5" /> View
                      </Link>
                      <Link to={`/resumes/${resume._id}/edit`} onClick={() => setOpenMenu(null)}
                        className="flex items-center gap-2.5 px-3 py-2.5 text-sm text-gray-300 hover:bg-white/5 hover:text-white transition-colors">
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </Link>
                      <button onClick={() => { setDeleteId(resume._id); setOpenMenu(null); }}
                        className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors">
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  )}
                </div>

                {/* Card content */}
                <div className="flex items-start gap-3 pr-8">
                  <div className="w-10 h-10 rounded-xl bg-primary-500/15 border border-primary-500/20
                    flex items-center justify-center flex-shrink-0">
                    <FileText className="w-5 h-5 text-primary-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-white text-sm truncate">{resume.title}</h3>
                    <p className="text-gray-500 text-xs mt-0.5 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatDate(resume.updatedAt)}
                    </p>
                  </div>
                </div>

                {/* Badges */}
                <div className="flex items-center gap-2 flex-wrap">
                  <StatusBadge status={resume.status} />
                  {resume.atsScore?.score != null && (
                    <span className={`badge text-xs border ${scoreBgColor(resume.atsScore.score)}`}>
                      ATS {resume.atsScore.score}/100
                    </span>
                  )}
                  <span className="text-gray-600 text-xs flex items-center gap-1">
                    <Eye className="w-3 h-3" /> {resume.views}
                  </span>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-1 border-t border-white/5">
                  <Link to={`/resumes/${resume._id}`}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs
                      font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-all">
                    <Eye className="w-3.5 h-3.5" /> View
                  </Link>
                  <Link to={`/resumes/${resume._id}`}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs
                      font-medium text-primary-400 hover:text-primary-300 hover:bg-primary-500/10 transition-all">
                    <Zap className="w-3.5 h-3.5" /> Analyze
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Pagination */}
          {pagination && pagination.pages > 1 && (
            <Pagination
              page={pagination.page}
              pages={pagination.pages}
              total={pagination.total}
              limit={9}
              onPageChange={setPage}
            />
          )}
        </>
      )}

      <ConfirmModal
        isOpen={!!deleteId}
        title="Delete Resume"
        message="This will permanently delete this resume and all its AI analysis data. This cannot be undone."
        confirmLabel="Delete Resume"
        isLoading={deleteMutation.isPending}
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
