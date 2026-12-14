import { Shield } from 'lucide-react';

export const LoadingSpinner = ({ label = 'Loading...' }) => (
  <div className="flex flex-col items-center justify-center py-16 text-slate-400">
    <div className="relative flex items-center justify-center w-12 h-12 mb-3">
      <div className="absolute inset-0 rounded-full border-2 border-teal-500/20 border-t-teal-400 animate-spin" />
      <Shield className="w-5 h-5 text-teal-400" />
    </div>
    <p className="text-sm">{label}</p>
  </div>
);
