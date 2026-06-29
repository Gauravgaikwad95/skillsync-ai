import { CheckCircle, XCircle, AlertCircle, TrendingUp } from 'lucide-react';
import ScoreRing from '../ui/ScoreRing';
import type { ATSScore } from '../../types';

interface ATSReportProps {
  atsScore: ATSScore;
}

export default function ATSReport({ atsScore }: ATSReportProps) {
  const breakdown = [
    { label: 'Formatting', score: atsScore.breakdown.formatting, color: 'bg-blue-500' },
    { label: 'Keywords', score: atsScore.breakdown.keywords, color: 'bg-purple-500' },
    { label: 'Experience', score: atsScore.breakdown.experience, color: 'bg-green-500' },
    { label: 'Education', score: atsScore.breakdown.education, color: 'bg-yellow-500' },
    { label: 'Skills', score: atsScore.breakdown.skills, color: 'bg-pink-500' },
  ];

  return (
    <div className="space-y-6">
      {/* Overall score */}
      <div className="glass-card flex flex-col sm:flex-row items-center gap-6">
        <ScoreRing score={atsScore.score} size={130} label="ATS Score" sublabel="Overall compatibility" />
        <div className="flex-1 space-y-3 w-full">
          <h3 className="font-bold text-white text-lg">ATS Compatibility Report</h3>
          <p className="text-gray-400 text-sm">
            {atsScore.score >= 80
              ? 'Excellent! Your resume is highly optimized for ATS systems.'
              : atsScore.score >= 60
              ? 'Good start. A few improvements can significantly boost your score.'
              : 'Your resume needs optimization to pass ATS filters effectively.'}
          </p>
          {/* Score breakdown bars */}
          <div className="space-y-2 pt-1">
            {breakdown.map(({ label, score, color }) => (
              <div key={label} className="flex items-center gap-3">
                <span className="text-xs text-gray-400 w-20 text-right flex-shrink-0">{label}</span>
                <div className="flex-1 progress-bar">
                  <div
                    className={`progress-fill ${color}`}
                    style={{ width: `${score}%` }}
                  />
                </div>
                <span className="text-xs font-semibold text-white w-8 text-right flex-shrink-0">{score}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Keywords found / missing */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass-card">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle className="w-4 h-4 text-green-400" />
            <h4 className="font-semibold text-white text-sm">Keywords Found ({atsScore.keywords.length})</h4>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {atsScore.keywords.slice(0, 15).map((kw) => (
              <span key={kw} className="badge-success text-xs px-2 py-0.5">{kw}</span>
            ))}
            {atsScore.keywords.length > 15 && (
              <span className="text-xs text-gray-500">+{atsScore.keywords.length - 15} more</span>
            )}
          </div>
        </div>

        <div className="glass-card">
          <div className="flex items-center gap-2 mb-3">
            <XCircle className="w-4 h-4 text-red-400" />
            <h4 className="font-semibold text-white text-sm">Missing Keywords ({atsScore.missingKeywords.length})</h4>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {atsScore.missingKeywords.slice(0, 15).map((kw) => (
              <span key={kw} className="badge-error text-xs px-2 py-0.5">{kw}</span>
            ))}
            {atsScore.missingKeywords.length === 0 && (
              <p className="text-gray-500 text-xs">No critical keywords missing 🎉</p>
            )}
          </div>
        </div>
      </div>

      {/* Suggestions */}
      {atsScore.suggestions.length > 0 && (
        <div className="glass-card">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-primary-400" />
            <h4 className="font-semibold text-white text-sm">Improvement Suggestions</h4>
          </div>
          <ul className="space-y-3">
            {atsScore.suggestions.map((suggestion, i) => (
              <li key={i} className="flex gap-3">
                <div className="w-5 h-5 rounded-full bg-primary-500/20 border border-primary-500/30
                  flex items-center justify-center text-[10px] font-bold text-primary-400 flex-shrink-0 mt-0.5">
                  {i + 1}
                </div>
                <p className="text-gray-300 text-sm leading-relaxed">{suggestion}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
