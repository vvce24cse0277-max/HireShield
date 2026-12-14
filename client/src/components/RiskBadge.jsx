import { ShieldAlert, ShieldCheck, ShieldQuestion } from 'lucide-react';

export const RiskBadge = ({ level, score, size = 'sm' }) => {
  const config = {
    'Low Risk': {
      cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
      Icon: ShieldCheck,
    },
    'Medium Risk': {
      cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
      Icon: ShieldQuestion,
    },
    'High Risk': {
      cls: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
      Icon: ShieldAlert,
    },
  };

  const { cls, Icon } = config[level] || {
    cls: 'bg-slate-700/40 text-slate-300 border-slate-600/40',
    Icon: ShieldQuestion,
  };

  const sizeCls = size === 'lg' ? 'px-3.5 py-1.5 text-sm' : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${cls} ${sizeCls}`}
    >
      <Icon className={size === 'lg' ? 'w-4 h-4' : 'w-3.5 h-3.5'} />
      <span>{level || 'Unanalyzed'}</span>
      {score !== null && score !== undefined && (
        <span className="font-mono font-semibold opacity-90">({score})</span>
      )}
    </span>
  );
};
