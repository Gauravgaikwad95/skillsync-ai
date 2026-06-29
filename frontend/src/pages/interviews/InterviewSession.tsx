import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, ChevronRight, ChevronLeft, Send, CheckCircle2,
  Lightbulb, Award, Brain, Loader2, Trophy
} from 'lucide-react';
import { interviewApi } from '../../services/api';
import AILoader from '../../components/ui/AILoader';
import ScoreRing from '../../components/ui/ScoreRing';
import TimerBadge from '../../components/interview/TimerBadge';
import ProgressRing from '../../components/interview/ProgressRing';
import { StatusBadge } from '../../components/ui/Badge';
import { formatDate, difficultyLabel, interviewTypeLabel } from '../../utils/formatters';
import toast from 'react-hot-toast';
import type { Interview, InterviewQuestion } from '../../types';

export default function InterviewSession() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);
  const [pendingFeedback, setPendingFeedback] = useState<InterviewQuestion['aiFeedback'] | null>(null);
  const [showTip, setShowTip] = useState(false);

  const { data: interview, isLoading } = useQuery<Interview>({
    queryKey: ['interview', id],
    queryFn:  () => interviewApi.getById(id!).then(r => r.data.data.interview),
    enabled:  !!id,
  });

  const answerMutation = useMutation({
    mutationFn: ({ questionId, ans }: { questionId: string; ans: string }) =>
      interviewApi.submitAnswer(id!, questionId, ans),
    onSuccess: (res) => {
      setPendingFeedback(res.data.data.feedback);
      setShowFeedback(true);
      qc.invalidateQueries({ queryKey: ['interview', id] });
    },
    onError: () => toast.error('Failed to evaluate answer. Please try again.'),
  });

  const completeMutation = useMutation({
    mutationFn: () => interviewApi.complete(id!),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['interview', id] });
      qc.invalidateQueries({ queryKey: ['interviews'] });
      toast.success('Interview complete! Results are in 🎉');
    },
    onError: () => toast.error('Failed to complete interview.'),
  });

  if (isLoading) return (
    <div className="flex items-center justify-center py-32">
      <AILoader message="Loading your interview session..." />
    </div>
  );
  if (!interview) return (
    <div className="glass-card text-center py-12 text-gray-400">Interview not found.</div>
  );

  const questions     = interview.questions ?? [];
  const current       = questions[currentIdx];
  const answeredCount = questions.filter(q => q.userAnswer).length;
  const progress      = questions.length > 0 ? (answeredCount / questions.length) * 100 : 0;
  const isCompleted   = interview.status === 'completed';
  const alreadyAnswered = !!current?.userAnswer;
  const activeFeedback  = pendingFeedback ?? current?.aiFeedback;

  function handleNext() {
    setShowFeedback(false);
    setPendingFeedback(null);
    setAnswer('');
    setShowTip(false);
    if (currentIdx < questions.length - 1) setCurrentIdx(currentIdx + 1);
  }

  function handlePrev() {
    setShowFeedback(false);
    setPendingFeedback(null);
    setAnswer('');
    setShowTip(false);
    if (currentIdx > 0) setCurrentIdx(currentIdx - 1);
  }

  // ── Completed results view ────────────────────────────────────────────────
  if (isCompleted) {
    return (
      <div className="space-y-6 max-w-3xl mx-auto">
        <Link to="/interviews" className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm">
          <ArrowLeft className="w-4 h-4" /> Back to Interviews
        </Link>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="glass-card text-center py-10">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-yellow-500 to-orange-500
            flex items-center justify-center mx-auto mb-5 shadow-xl shadow-yellow-500/25">
            <Trophy className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-1">Interview Complete!</h1>
          <p className="text-gray-400 text-sm mb-6">{interview.title}</p>
          <ScoreRing score={interview.overallScore ?? 0} size={140}
            label="Overall Score" sublabel={`${answeredCount}/${questions.length} answered`} />
          <div className="flex justify-center gap-6 mt-6 text-sm">
            {[
              ['Role',       interview.jobTitle],
              ['Type',       interviewTypeLabel(interview.type)],
              ['Duration',   `${interview.duration ?? 0}m`],
            ].map(([label, val]) => (
              <div key={label} className="text-center">
                <p className="text-gray-500 text-xs">{label}</p>
                <p className="text-white font-semibold mt-0.5">{val}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Per-question breakdown */}
        <div className="space-y-3">
          {questions.map((q, i) => (
            <motion.div key={q.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }} className="glass-card">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex items-start gap-2 flex-1">
                  <span className="w-6 h-6 rounded-lg bg-white/5 flex items-center justify-center
                    text-xs font-bold text-gray-400 flex-shrink-0 mt-0.5">{i + 1}</span>
                  <p className="text-sm font-semibold text-white leading-snug">{q.question}</p>
                </div>
                {q.aiFeedback && (
                  <span className={`flex-shrink-0 text-xs font-bold px-2 py-1 rounded-lg border
                    ${q.aiFeedback.score >= 75 ? 'bg-green-500/20 text-green-400 border-green-500/25' :
                      q.aiFeedback.score >= 50 ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/25' :
                      'bg-red-500/20 text-red-400 border-red-500/25'}`}>
                    {q.aiFeedback.score}/100
                  </span>
                )}
              </div>
              {q.userAnswer && (
                <p className="text-gray-400 text-xs leading-relaxed mb-2 border-l-2 border-white/10 pl-3 italic">
                  "{q.userAnswer}"
                </p>
              )}
              {q.aiFeedback && (
                <div className="bg-white/3 rounded-xl p-3 text-xs space-y-1">
                  {q.aiFeedback.strengths?.map((s, j) => (
                    <p key={j} className="text-green-400 flex gap-1.5"><span className="flex-shrink-0">✓</span>{s}</p>
                  ))}
                  {q.aiFeedback.improvements?.map((s, j) => (
                    <p key={j} className="text-yellow-400 flex gap-1.5"><span className="flex-shrink-0">→</span>{s}</p>
                  ))}
                </div>
              )}
            </motion.div>
          ))}
        </div>

        <div className="flex gap-3">
          <Link to="/interviews" className="btn-secondary flex-1 text-center text-sm py-3">
            Back to Interviews
          </Link>
          <Link to="/analytics" className="btn-primary flex-1 text-center text-sm py-3">
            View Analytics
          </Link>
        </div>
      </div>
    );
  }

  // ── Active session view ───────────────────────────────────────────────────
  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3 flex-wrap">
        <Link to="/interviews" className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-all">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="font-bold text-white text-lg truncate">{interview.title}</h1>
          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
            <span className="text-gray-500 text-xs">{interviewTypeLabel(interview.type)}</span>
            <span className="text-gray-600">·</span>
            <span className="text-gray-500 text-xs">{difficultyLabel(interview.difficulty)}</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ProgressRing completed={answeredCount} total={questions.length} size={52} label="Done" />
          <TimerBadge startedAt={interview.startedAt} warningMinutes={50} />
        </div>
      </div>

      {/* Progress bar */}
      <div className="progress-bar">
        <motion.div className="progress-fill bg-gradient-to-r from-primary-500 to-accent-500"
          animate={{ width: `${progress}%` }} transition={{ duration: 0.5 }} />
      </div>

      {/* Question card */}
      <AnimatePresence mode="wait">
        <motion.div key={currentIdx}
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }}
          className="glass-card space-y-4">

          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-primary-500/20 border border-primary-500/20
              flex items-center justify-center text-sm font-bold text-primary-400 flex-shrink-0">
              {currentIdx + 1}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <span className="badge-primary text-xs capitalize">{current?.category}</span>
                <span className="text-xs text-gray-600 capitalize">{current?.difficulty}</span>
              </div>
              <p className="text-white font-medium leading-relaxed">{current?.question}</p>
            </div>
          </div>

          {/* Hint */}
          {current?.tips?.length > 0 && !alreadyAnswered && (
            <button onClick={() => setShowTip(!showTip)}
              className="flex items-center gap-1.5 text-yellow-400 text-xs hover:text-yellow-300 transition-colors">
              <Lightbulb className="w-3.5 h-3.5" />
              {showTip ? 'Hide hint' : 'Show hint'}
            </button>
          )}
          <AnimatePresence>
            {showTip && current?.tips?.[0] && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="text-xs text-yellow-300 bg-yellow-500/10 border border-yellow-500/20 rounded-xl px-4 py-3">
                💡 {current.tips[0]}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Answer area */}
          {alreadyAnswered ? (
            <div className="bg-white/3 rounded-xl p-4 border border-white/5">
              <p className="text-xs text-gray-500 mb-2 font-medium uppercase tracking-wide">Your answer</p>
              <p className="text-gray-300 text-sm leading-relaxed">{current.userAnswer}</p>
            </div>
          ) : (
            <div>
              <textarea value={answer} onChange={e => setAnswer(e.target.value)}
                placeholder="Type your answer here...&#10;&#10;For behavioral questions, use the STAR method:&#10;• Situation — Set the scene&#10;• Task — What was your role?&#10;• Action — What did you do?&#10;• Result — What was the outcome?"
                className="input-field text-sm resize-none w-full"
                rows={7}
                disabled={answerMutation.isPending} />
              <button onClick={() => {
                if (!answer.trim()) { toast.error('Please write an answer first.'); return; }
                answerMutation.mutate({ questionId: current.id, ans: answer });
              }}
                disabled={!answer.trim() || answerMutation.isPending}
                className="btn-primary w-full mt-3 flex items-center justify-center gap-2 disabled:opacity-50">
                {answerMutation.isPending
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Evaluating...</>
                  : <><Send className="w-4 h-4" /> Submit Answer</>}
              </button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* AI Feedback */}
      <AnimatePresence>
        {(showFeedback || alreadyAnswered) && activeFeedback && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }} className="glass-card space-y-4 border border-primary-500/20">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white flex items-center gap-2">
                <Brain className="w-4 h-4 text-primary-400" /> AI Feedback
              </h3>
              <div className="flex items-center gap-2">
                {activeFeedback.passed != null && (
                  <span className={`text-xs font-semibold px-2 py-1 rounded-lg border ${
                    activeFeedback.passed
                      ? 'bg-green-500/15 text-green-400 border-green-500/25'
                      : 'bg-red-500/15 text-red-400 border-red-500/25'}`}>
                    {activeFeedback.passed ? '✓ Pass' : '✗ Needs work'}
                  </span>
                )}
                <span className={`text-sm font-bold px-3 py-1 rounded-xl border ${
                  (activeFeedback.score ?? 0) >= 75 ? 'bg-green-500/20 text-green-400 border-green-500/25' :
                  (activeFeedback.score ?? 0) >= 50 ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/25' :
                  'bg-red-500/20 text-red-400 border-red-500/25'}`}>
                  {activeFeedback.score}/100
                </span>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <p className="text-xs font-semibold text-green-400 mb-2 uppercase tracking-wide">Strengths</p>
                {activeFeedback.strengths?.map((s, i) => (
                  <p key={i} className="text-xs text-gray-300 flex gap-1.5 mb-1.5">
                    <span className="text-green-400 flex-shrink-0">✓</span>{s}
                  </p>
                ))}
              </div>
              <div>
                <p className="text-xs font-semibold text-yellow-400 mb-2 uppercase tracking-wide">Improvements</p>
                {activeFeedback.improvements?.map((s, i) => (
                  <p key={i} className="text-xs text-gray-300 flex gap-1.5 mb-1.5">
                    <span className="text-yellow-400 flex-shrink-0">→</span>{s}
                  </p>
                ))}
              </div>
            </div>
            {activeFeedback.betterAnswer && (
              <details>
                <summary className="text-xs text-primary-400 cursor-pointer hover:text-primary-300 font-medium select-none">
                  View sample answer ▾
                </summary>
                <div className="mt-2 text-xs text-gray-300 leading-relaxed bg-primary-500/5
                  border border-primary-500/15 rounded-xl p-3">
                  {activeFeedback.betterAnswer}
                </div>
              </details>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button onClick={handlePrev} disabled={currentIdx === 0}
          className="btn-ghost flex items-center gap-1.5 text-sm disabled:opacity-30">
          <ChevronLeft className="w-4 h-4" /> Previous
        </button>

        {/* Dot nav */}
        <div className="flex gap-1.5">
          {questions.map((q, i) => (
            <button key={i}
              onClick={() => { setCurrentIdx(i); setShowFeedback(false); setAnswer(''); setShowTip(false); }}
              title={`Question ${i + 1}`}
              className={`w-2.5 h-2.5 rounded-full transition-all ${
                i === currentIdx ? 'bg-primary-500 scale-125' :
                q.userAnswer ? 'bg-green-500' : 'bg-gray-600 hover:bg-gray-500'}`} />
          ))}
        </div>

        {currentIdx < questions.length - 1 ? (
          <button onClick={handleNext}
            disabled={!alreadyAnswered && !showFeedback}
            className="flex items-center gap-1.5 text-sm font-medium text-primary-400
              hover:text-primary-300 disabled:opacity-30 transition-colors">
            Next <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button onClick={() => completeMutation.mutate()}
            disabled={completeMutation.isPending || answeredCount < Math.ceil(questions.length * 0.5)}
            className="btn-primary text-sm py-2.5 flex items-center gap-2 disabled:opacity-50">
            {completeMutation.isPending
              ? <Loader2 className="w-4 h-4 animate-spin" />
              : <Award className="w-4 h-4" />}
            Finish Interview
          </button>
        )}
      </div>
    </div>
  );
}
