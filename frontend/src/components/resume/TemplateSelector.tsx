import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { cn } from '../../utils/cn';

const TEMPLATES = [
  {
    id: 'modern',
    name: 'Modern',
    desc: 'Clean sidebar layout with accent colors',
    preview: 'grid-cols-3',
    accentColor: 'bg-indigo-500',
  },
  {
    id: 'classic',
    name: 'Classic',
    desc: 'Traditional single-column format',
    preview: 'grid-cols-1',
    accentColor: 'bg-gray-700',
  },
  {
    id: 'minimal',
    name: 'Minimal',
    desc: 'Ultra-clean with generous white space',
    preview: 'grid-cols-1',
    accentColor: 'bg-slate-400',
  },
  {
    id: 'creative',
    name: 'Creative',
    desc: 'Bold header with vibrant styling',
    preview: 'grid-cols-1',
    accentColor: 'bg-violet-600',
  },
  {
    id: 'executive',
    name: 'Executive',
    desc: 'Elegant and professional for senior roles',
    preview: 'grid-cols-1',
    accentColor: 'bg-amber-700',
  },
] as const;

interface TemplateSelectorProps {
  value: string;
  onChange: (template: string) => void;
}

export default function TemplateSelector({ value, onChange }: TemplateSelectorProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {TEMPLATES.map((t, i) => {
        const isSelected = value === t.id;
        return (
          <motion.button
            key={t.id}
            type="button"
            onClick={() => onChange(t.id)}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={cn(
              'relative flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all duration-200',
              'hover:border-primary-500/50 hover:bg-white/5 cursor-pointer text-left',
              isSelected
                ? 'border-primary-500 bg-primary-500/10'
                : 'border-white/10 bg-white/3'
            )}
          >
            {/* Miniature preview */}
            <div className="w-full aspect-[3/4] rounded-lg overflow-hidden bg-white relative">
              {/* Accent bar */}
              <div className={cn('absolute top-0 left-0 right-0 h-4', t.accentColor)} />
              {/* Fake content lines */}
              <div className="absolute top-5 left-2 right-2 space-y-1">
                <div className="h-1.5 bg-gray-300 rounded w-3/4" />
                <div className="h-1 bg-gray-200 rounded w-1/2" />
                <div className="h-1 bg-gray-200 rounded w-2/3 mt-1" />
                <div className="h-1 bg-gray-100 rounded w-full" />
                <div className="h-1 bg-gray-100 rounded w-5/6" />
                <div className="h-1 bg-gray-100 rounded w-4/6" />
              </div>
            </div>

            {/* Label */}
            <div className="text-center">
              <p className={cn('text-xs font-semibold', isSelected ? 'text-primary-300' : 'text-white')}>
                {t.name}
              </p>
              <p className="text-[10px] text-gray-500 mt-0.5 leading-tight">{t.desc}</p>
            </div>

            {/* Selected check */}
            {isSelected && (
              <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary-500 flex items-center justify-center">
                <Check className="w-3 h-3 text-white" />
              </div>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
