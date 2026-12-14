export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="rounded-2xl border border-navy-700/80 bg-navy-900/60 p-10 text-center">
    {Icon && (
      <div className="w-12 h-12 rounded-xl bg-navy-800 border border-navy-700 flex items-center justify-center mx-auto mb-4 text-teal-400">
        <Icon className="w-6 h-6" />
      </div>
    )}
    <h3 className="text-lg font-semibold text-slate-100">{title}</h3>
    {description && <p className="text-sm text-slate-400 mt-1.5 max-w-md mx-auto">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);
