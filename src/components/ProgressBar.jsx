export default function ProgressBar({ pct, gradient = 'from-violet-500 to-fuchsia-500', className = '' }) {
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-slate-200/70 dark:bg-slate-700/60 ${className}`}>
      <div
        className={`h-full rounded-full bg-gradient-to-r transition-all ${gradient}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}
