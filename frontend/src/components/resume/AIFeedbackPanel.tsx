import { Star, CheckCircle, AlertCircle, Lightbulb, Target } from 'lucide-react';
import ScoreRing from '../ui/ScoreRing';
import type { AIFeedback } from '../../types';
import { format } from 'date-fns';

interface AIFeedbackPanelProps {
  feedback: AIFeedback;
}

export default function AIFeedbackPanel({ feedback }: AIFeedbackPanelProps) {
  return (
    <div className="space-y-5">
      {/* Score + Overall */}
      <div className="glass-card flex flex-col sm:flex-row gap-6 items-center">
        <ScoreRing score={feedback.score} size={120} label="Resume Score" sublabel="AI evaluation" />
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Star className="w-4 h-4 text-yellow-400" />
            <h3 className="font-bold text-white">Overall Assessment</h3>
          </div>
          <p className="text-gray-300 text-sm leading-relaxed">{feedback.overall}</p>
          {feedback.generatedAt && (
            <p className="text-gray-600 text-xs mt-2">
              Generated {format(new Date(feedback.generatedAt), 'MMM d, yyyy')}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Strengths */}
        <div className="glass-card">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle className="w-4 h-4 text-green-400" />
            <h4 className="font-semibold text-white text-sm">Strengths</h4>
          </div>
          <ul className="space-y-2">
            {feedback.strengths.map((item, i) => (
              <li key={i} className="flex gap-2.5 text-sm text-gray-300">
                <span className="text-green-400 mt-0.5 flex-shrink-0">✓</span>
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Improvements */}
        <div className="glass-card">
          <div className="flex items-center gap-2 mb-3">
            <AlertCircle className="w-4 h-4 text-yellow-400" />
            <h4 className="font-semibold text-white text-sm">Areas to Improve</h4>
          </div>
          <ul className="space-y-2">
            {feedback.improvements.map((item, i) => (
              <li key={i} className="flex gap-2.5 text-sm text-gray-300">
                <span className="text-yellow-400 mt-0.5 flex-shrink-0">→</span>
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Actionable suggestions */}
      {feedback.suggestions?.length > 0 && (
        <div className="glass-card">
          <div className="flex items-center gap-2 mb-4">
            <Lightbulb className="w-4 h-4 text-primary-400" />
            <h4 className="font-semibold text-white text-sm">Actionable Suggestions</h4>
          </div>
          <div className="space-y-3">
            {feedback.suggestions.map((s, i) => (
              <div key={i} className="flex gap-3 p-3 rounded-xl bg-white/3 border border-white/5">
                <div className="w-6 h-6 rounded-lg bg-primary-500/20 border border-primary-500/20
                  flex items-center justify-center text-xs font-bold text-primary-400 flex-shrink-0">
                  {i + 1}
                </div>
                <p className="text-gray-300 text-sm leading-relaxed">{s}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
