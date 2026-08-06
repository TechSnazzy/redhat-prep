import { useState } from 'react'
import { markLabAcknowledged, getLessonProgress } from '../lib/progress.js'

export default function LabTask({ lessonId, labTask }) {
  const [pasted, setPasted] = useState('')
  const [result, setResult] = useState(null) // null | 'match' | 'nomatch'
  const acknowledged = getLessonProgress(lessonId).labAcknowledged

  function verify() {
    const ok = new RegExp(labTask.expectedPattern).test(pasted.trim())
    setResult(ok ? 'match' : 'nomatch')
    if (ok) markLabAcknowledged(lessonId, true)
  }

  return (
    <div className="rounded-2xl bg-amber-50 p-6 shadow-sm shadow-amber-100 dark:bg-amber-950/20 dark:shadow-none">
      <div className="mb-3 flex items-center gap-2">
        <span className="rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-white dark:bg-amber-600">
          🖥️ Do this on your own VM
        </span>
        {acknowledged && (
          <span className="rounded-full bg-emerald-500 px-3 py-1 text-xs font-bold text-white">✓ Verified</span>
        )}
      </div>
      <p className="mb-4 whitespace-pre-line text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">{labTask.instructions}</p>

      <label className="mb-1.5 block text-sm font-semibold text-slate-500 dark:text-slate-400">
        Paste the output of{' '}
        <code className="rounded-lg bg-white px-2 py-1 text-amber-700 dark:bg-slate-900 dark:text-amber-400">
          {labTask.verifyCommand}
        </code>{' '}
        below:
      </label>
      <textarea
        value={pasted}
        onChange={(e) => setPasted(e.target.value)}
        rows={3}
        className="mb-3 w-full rounded-xl border-2 border-amber-200 bg-white p-3 font-mono text-sm text-slate-700 outline-none focus:border-amber-400 dark:border-amber-900 dark:bg-slate-900 dark:text-slate-200 dark:focus:border-amber-600"
        placeholder="Paste command output here..."
      />
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={verify}
          className="rounded-full bg-amber-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-amber-400"
        >
          Check my output
        </button>
        {result === 'match' && <span className="text-sm font-semibold text-emerald-600">That's it — looks great! 🎉</span>}
        {result === 'nomatch' && (
          <span className="text-sm font-semibold text-rose-500">
            Not quite yet. Expected: {labTask.expectedPatternDesc}
          </span>
        )}
      </div>
    </div>
  )
}
