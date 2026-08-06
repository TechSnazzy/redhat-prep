export default function StepProgress({ steps, currentIndex, furthestIndex, onJump }) {
  return (
    <div className="mb-10 flex items-center">
      {steps.map((step, i) => {
        const done = i < furthestIndex
        const active = i === currentIndex
        const reachable = i <= furthestIndex
        return (
          <div key={step.key} className="flex flex-1 items-center last:flex-none">
            <button
              disabled={!reachable}
              onClick={() => reachable && onJump(i)}
              className={`flex items-center gap-2 rounded-full px-3 py-2 text-sm font-bold transition-all ${
                active
                  ? 'bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white shadow-md shadow-violet-200 dark:shadow-none'
                  : done
                    ? 'bg-violet-100 text-violet-600 hover:bg-violet-200 dark:bg-violet-900/50 dark:text-violet-300 dark:hover:bg-violet-900'
                    : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-600'
              } ${reachable ? 'cursor-pointer' : 'cursor-default'}`}
            >
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                  active
                    ? 'bg-white text-violet-600'
                    : done
                      ? 'bg-violet-400 text-white'
                      : 'bg-slate-300 text-white dark:bg-slate-700'
                }`}
              >
                {done ? '✓' : i + 1}
              </span>
              <span className="hidden sm:inline">{step.emoji} {step.label}</span>
            </button>
            {i !== steps.length - 1 && (
              <div
                className={`mx-2 h-1 flex-1 rounded-full ${i < furthestIndex ? 'bg-violet-300 dark:bg-violet-800' : 'bg-slate-200 dark:bg-slate-800'}`}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
