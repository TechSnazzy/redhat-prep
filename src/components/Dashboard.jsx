import { useRef, useState } from 'react'
import { TRACKS } from '../data/curriculum.js'
import {
  useProgress,
  trackProgressPct,
  categoryProgressPct,
  overallProgressPct,
  resetAllProgress,
  exportProgress,
  importProgress,
} from '../lib/progress.js'
import ProgressBar from './ProgressBar.jsx'

const TRACK_ACCENT = {
  rhcsa: { bar: 'from-violet-500 to-fuchsia-500', chip: 'bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300' },
  rhce: { bar: 'from-teal-500 to-emerald-500', chip: 'bg-teal-100 text-teal-700 dark:bg-teal-900/50 dark:text-teal-300' },
}

export default function Dashboard() {
  useProgress()
  const fileInputRef = useRef(null)
  const [importMessage, setImportMessage] = useState(null) // { ok: boolean, text: string }

  function handleReset() {
    if (confirm('Reset all progress? This cannot be undone.')) {
      resetAllProgress()
    }
  }

  function handleExport() {
    const json = exportProgress()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    const date = new Date().toISOString().slice(0, 10)
    a.href = url
    a.download = `rhcsa-rhce-progress-${date}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  function handleImportClick() {
    fileInputRef.current?.click()
  }

  function handleFileSelected(e) {
    const file = e.target.files?.[0]
    e.target.value = '' // allow re-selecting the same file later
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const result = importProgress(String(reader.result))
      setImportMessage(
        result.ok ? { ok: true, text: 'Progress imported!' } : { ok: false, text: result.error }
      )
      setTimeout(() => setImportMessage(null), 4000)
    }
    reader.readAsText(file)
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-8 sm:py-10">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 sm:text-3xl">👋 RHCSA / RHCE Prep</h1>
          <p className="mt-1 text-slate-500 dark:text-slate-400">Let's get you certified.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {importMessage && (
            <span className={`text-xs font-bold ${importMessage.ok ? 'text-emerald-500' : 'text-rose-500'}`}>
              {importMessage.text}
            </span>
          )}
          <button
            onClick={handleExport}
            className="rounded-full border-2 border-violet-200 px-4 py-2 text-xs font-bold text-violet-500 transition-colors hover:bg-violet-50 dark:border-violet-800 dark:text-violet-400 dark:hover:bg-violet-950/40"
          >
            ⬇ Backup
          </button>
          <button
            onClick={handleImportClick}
            className="rounded-full border-2 border-violet-200 px-4 py-2 text-xs font-bold text-violet-500 transition-colors hover:bg-violet-50 dark:border-violet-800 dark:text-violet-400 dark:hover:bg-violet-950/40"
          >
            ⬆ Restore
          </button>
          <input ref={fileInputRef} type="file" accept="application/json" onChange={handleFileSelected} className="hidden" />
          <button
            onClick={handleReset}
            className="rounded-full border-2 border-rose-200 px-4 py-2 text-xs font-bold text-rose-500 transition-colors hover:bg-rose-50 dark:border-rose-900 dark:text-rose-400 dark:hover:bg-rose-950/40"
          >
            Reset progress
          </button>
        </div>
      </div>

      <div className="mb-10 rounded-3xl bg-white p-6 shadow-sm shadow-violet-100 dark:bg-slate-800 dark:shadow-none">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-lg font-bold text-slate-700 dark:text-slate-200">Overall progress</span>
          <span className="text-lg font-extrabold text-violet-600 dark:text-violet-400">{overallProgressPct()}%</span>
        </div>
        <ProgressBar pct={overallProgressPct()} className="h-3" />
      </div>

      {TRACKS.map((track) => {
        const accent = TRACK_ACCENT[track.id] ?? TRACK_ACCENT.rhcsa
        return (
          <div key={track.id} className="mb-8">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xl font-extrabold text-slate-800 dark:text-slate-100">
                {track.title}{' '}
                <span className="text-sm font-medium text-slate-400 dark:text-slate-500">— {track.fullName}</span>
              </span>
              <span className="text-sm font-bold text-slate-500 dark:text-slate-400">{trackProgressPct(track)}%</span>
            </div>
            <ProgressBar pct={trackProgressPct(track)} gradient={accent.bar} className="mb-4" />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {track.categories.map((category) => {
                const isStub = category.lessons.length === 0
                return (
                  <div
                    key={category.id}
                    className={`rounded-2xl p-4 ${
                      isStub
                        ? 'bg-slate-100/60 dark:bg-slate-800/40'
                        : 'bg-white shadow-sm shadow-violet-100 dark:bg-slate-800 dark:shadow-none'
                    }`}
                  >
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span
                        className={isStub ? 'text-slate-400 dark:text-slate-600' : 'font-semibold text-slate-700 dark:text-slate-200'}
                      >
                        {category.title}
                      </span>
                      {isStub ? (
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${accent.chip}`}>soon</span>
                      ) : (
                        <span className="font-bold text-slate-500 dark:text-slate-400">{categoryProgressPct(category)}%</span>
                      )}
                    </div>
                    {!isStub && <ProgressBar pct={categoryProgressPct(category)} gradient={accent.bar} />}
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
