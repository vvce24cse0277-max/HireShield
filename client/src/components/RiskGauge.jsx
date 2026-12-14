import { useEffect, useState } from 'react';

/**
 * Animated SVG circular risk score gauge + horizontal risk meter.
 */
export const RiskGauge = ({ score = 0, riskLevel = 'Low Risk' }) => {
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedScore(score), 80);
    return () => clearTimeout(timer);
  }, [score]);

  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, animatedScore));
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  const palette =
    riskLevel === 'High Risk'
      ? {
          stroke: '#f43f5e',
          text: 'text-rose-400',
          bar: 'from-emerald-400 via-amber-400 to-rose-500',
          glow: 'shadow-rose-500/20',
        }
      : riskLevel === 'Medium Risk'
      ? {
          stroke: '#f59e0b',
          text: 'text-amber-400',
          bar: 'from-emerald-400 to-amber-400',
          glow: 'shadow-amber-500/20',
        }
      : {
          stroke: '#10b981',
          text: 'text-emerald-400',
          bar: 'from-teal-400 to-emerald-400',
          glow: 'shadow-emerald-500/20',
        };

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-44 h-44 flex items-center justify-center">
        <svg className="w-44 h-44 -rotate-90" viewBox="0 0 160 160">
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke="#13244b"
            strokeWidth="12"
          />
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke={palette.stroke}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className={`text-4xl font-extrabold font-mono ${palette.text}`}>
            {score}
          </span>
          <span className="text-xs uppercase tracking-widest text-slate-400 mt-1">
            Risk Score
          </span>
        </div>
      </div>

      {/* Linear Risk Meter */}
      <div className="w-full max-w-xs mt-3">
        <div className="flex justify-between text-[11px] text-slate-400 mb-1.5 font-mono">
          <span>0 Low</span>
          <span>30 Med</span>
          <span>60 High</span>
          <span>100</span>
        </div>
        <div className="h-2.5 w-full rounded-full bg-navy-800 border border-navy-700 overflow-hidden">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${palette.bar} transition-all duration-1000 ease-out`}
            style={{ width: `${clamped}%` }}
          />
        </div>
      </div>
    </div>
  );
};
