import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Edit3, Zap, Star, Target, FileText,
  Loader2, RefreshCw, ChevronRight, Briefcase
} from 'lucide-react';
import { resumeApi } from '../../services/api';
import ATSReport from '../../components/resume/ATSReport';
import AIFeedbackPanel from '../../components/resume/AIFeedbackPanel';
import AILoader from '../../components/ui/AILoader';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const TABS = [
  { id: 'overview', label: 'Overview', icon: FileText },
  { id: 'ats', label: 'ATS Report', icon: Target },
  { id: 'feedback', label: 'AI Feedback', icon: Star },
];

export default function ResumeDetail() {
  const { id } = useParams<{ id: string }>();
  const qc = useQueryClient();
  const [tab, setTab] = useState('overview');
  const [jobDesc, setJobDesc] = useState('');
  const [showJDInput, setShowJDInput] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['resume', id],
    queryFn: () => resumeApi.getById(id!).then(r => r.data.data.resume),
    enabled: !!id,
  });

  const atsMutation = useMutation({
    mutationFn: () => resumeApi.scanATS(id!, jobDesc || undefined),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['resume', id] });
      toast.success('ATS scan complete!');
      setTab('ats');
      setShowJDInput(false);
    },
    onError: () => toast.error('ATS scan failed. Please try again.'),
  });

  const feedbackMutation = useMutation({
    mutationFn: () => resumeApi.getAIFeedback(id!),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['resume', id] });
      toast.success('AI feedback ready!');
      setTab('feedback');
    },
    onError: () => toast.error('Failed to generate feedback. Please try again.'),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <AILoader message="Loading resume..." />
      </div>
    );
  }

  if (!data) return (
    <div className="glass-card text-center py-16">
      <p className="text-gray-400">Resume not found.</p>
      <Link to="/resumes" className="text-primary-400 mt-2 inline-block">← Back to resumes</Link>
    </div>
  );

  const resume = data;
  const isAtsLoading = atsMutation.isPending;
  const isFeedbackLoading = feedbackMutation.isPending;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4 flex-wrap">
        <Link to="/resumes" className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-all mt-0.5">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold text-white truncate">{resume.title}</h1>
          <p className="text-gray-500 text-sm mt-0.5 flex items-center gap-2">
            <span className="capitalize">{resume.template} template</span>
            <span>·</span>
            <span>Updated {format(new Date(resume.updatedAt), 'MMM d, yyyy')}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <Link to={`/resumes/${id}/edit`} className="btn-secondary flex items-center gap-2 text-sm py-2.5">
            <Edit3 className="w-4 h-4" /> Edit
          </Link>
        </div>
      </div>

      {/* Action cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* ATS Scan card */}
        <div className="glass-card">
          <div className="flex items-start gap-3 mb-3">
            <div className="w-9 h-9 rounded-xl bg-green-500/15 flex items-center justify-center flex-shrink-0">
              <Target className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <h3 className="font-semibold text-white text-sm">ATS Scanner</h3>
              <p className="text-gray-500 text-xs">Check ATS compatibility score</p>
            </div>
          </div>
          {resume.atsScore?.score != null && (
            <p className="text-xs text-gray-500 mb-2">
              Last scanned: {format(new Date(resume.atsScore.analyzedAt), 'MMM d, yyyy')} · Score: {resume.atsScore.score}/100
            </p>
          )}
          {showJDInput ? (
            <div className="space-y-2">
              <textarea
                value={jobDesc}
                onChange={e => setJobDesc(e.target.value)}
                placeholder="Paste job description here (optional)..."
                className="input-field text-xs resize-none h-24"
              />
              <div className="flex gap-2">
                <button onClick={() => setShowJDInput(false)} className="btn-ghost text-xs py-2">Cancel</button>
                <button
                  onClick={() => atsMutation.mutate()}
                  disabled={isAtsLoading}
                  className="btn-primary text-xs py-2 flex-1 flex items-center justify-center gap-1.5"
                >
                  {isAtsLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />}
                  {isAtsLoading ? 'Scanning...' : 'Run Scan'}
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowJDInput(true)}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium
                bg-green-500/15 text-green-400 hover:bg-green-500/25 border border-green-500/20 transition-all"
            >
              {resume.atsScore ? <RefreshCw className="w-4 h-4" /> : <Zap className="w-4 h-4" />}
              {resume.atsScore ? 'Re-scan' : 'Scan Now'}
            </button>
          )}
        </div>

        {/* AI Feedback card */}
        <div className="glass-card">
          <div className="flex items-start gap-3 mb-3">
            <div className="w-9 h-9 rounded-xl bg-primary-500/15 flex items-center justify-center flex-shrink-0">
              <Star className="w-5 h-5 text-primary-400" />
            </div>
            <div>
              <h3 className="font-semibold text-white text-sm">AI Feedback</h3>
              <p className="text-gray-500 text-xs">Get expert-level resume critique</p>
            </div>
          </div>
          {resume.aiFeedback?.score != null && (
            <p className="text-xs text-gray-500 mb-2">
              Last analyzed: {format(new Date(resume.aiFeedback.generatedAt), 'MMM d, yyyy')} · Score: {resume.aiFeedback.score}/100
            </p>
          )}
          <button
            onClick={() => feedbackMutation.mutate()}
            disabled={isFeedbackLoading}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium
              bg-primary-500/15 text-primary-400 hover:bg-primary-500/25 border border-primary-500/20 transition-all disabled:opacity-50"
          >
            {isFeedbackLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Star className="w-4 h-4" />}
            {isFeedbackLoading ? 'Analyzing...' : resume.aiFeedback ? 'Re-analyze' : 'Get AI Feedback'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 glass rounded-xl w-fit">
        {TABS.map(({ id: tid, label, icon: Icon }) => (
          <button key={tid} onClick={() => setTab(tid)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
              ${tab === tid ? 'bg-primary-500/20 text-primary-300 border border-primary-500/20' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          {isAtsLoading || isFeedbackLoading ? (
            <div className="glass-card">
              <AILoader
                message={isAtsLoading ? 'Running ATS analysis...' : 'Generating AI feedback...'}
                submessage="Gemini AI is reviewing your resume"
              />
            </div>
          ) : tab === 'overview' ? (
            <ResumeOverview resume={resume} />
          ) : tab === 'ats' ? (
            resume.atsScore
              ? <ATSReport atsScore={resume.atsScore} />
              : <EmptyState icon={Target} message="Run an ATS scan to see your compatibility score." action="Scan Now" onAction={() => setShowJDInput(true)} />
          ) : (
            resume.aiFeedback
              ? <AIFeedbackPanel feedback={resume.aiFeedback} />
              : <EmptyState icon={Star} message="Get AI feedback to receive expert career coaching." action="Get Feedback" onAction={() => feedbackMutation.mutate()} />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function ResumeOverview({ resume }: { resume: any }) {
  const info = resume.content?.personalInfo ?? {};
  const exp = resume.content?.experience ?? [];
  const edu = resume.content?.education ?? [];
  const skills = resume.content?.skills ?? {};

  return (
    <div className="space-y-4">
      <div className="glass-card">
        <h3 className="font-bold text-white mb-4 flex items-center gap-2"><FileText className="w-4 h-4 text-primary-400" /> Personal Info</h3>
        <div className="grid grid-cols-2 gap-3 text-sm">
          {[['Name', info.name], ['Email', info.email], ['Phone', info.phone], ['Location', info.location]].map(([label, val]) =>
            val ? <div key={label}><p className="text-gray-500 text-xs">{label}</p><p className="text-white">{val}</p></div> : null
          )}
        </div>
        {info.summary && <p className="text-gray-300 text-sm mt-4 leading-relaxed border-t border-white/5 pt-4">{info.summary}</p>}
      </div>

      {exp.length > 0 && (
        <div className="glass-card">
          <h3 className="font-bold text-white mb-4 flex items-center gap-2"><Briefcase className="w-4 h-4 text-blue-400" /> Experience ({exp.length})</h3>
          <div className="space-y-3">
            {exp.map((e: any, i: number) => (
              <div key={i} className="border-l-2 border-primary-500/30 pl-4">
                <p className="font-medium text-white text-sm">{e.title} <span className="text-gray-500">@ {e.company}</span></p>
                <p className="text-gray-500 text-xs mt-0.5">{e.startDate} – {e.current ? 'Present' : e.endDate}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {(skills.technical?.length > 0 || skills.soft?.length > 0) && (
        <div className="glass-card">
          <h3 className="font-bold text-white mb-3">Skills</h3>
          <div className="flex flex-wrap gap-1.5">
            {[...(skills.technical || []), ...(skills.soft || [])].map((s: string) => (
              <span key={s} className="badge-primary text-xs">{s}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function EmptyState({ icon: Icon, message, action, onAction }: { icon: any; message: string; action: string; onAction: () => void }) {
  return (
    <div className="glass-card text-center py-12">
      <Icon className="w-10 h-10 text-gray-600 mx-auto mb-3" />
      <p className="text-gray-400 text-sm mb-4">{message}</p>
      <button onClick={onAction} className="btn-primary text-sm py-2.5 inline-flex items-center gap-2">
        <Zap className="w-4 h-4" /> {action}
      </button>
    </div>
  );
}
