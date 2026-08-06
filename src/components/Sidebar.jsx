import { TRACKS } from '../data/curriculum.js'
import {
  useProgress,
  isCategoryUnlocked,
  isLessonUnlocked,
  isLessonComplete,
  isTrackUnlocked,
  categoryProgressPct,
  trackProgressPct,
} from '../lib/progress.js'
import { useTheme, toggleTheme } from '../lib/theme.js'
import ProgressBar from './ProgressBar.jsx'

const TRACK_ACCENT = {
  rhcsa: {
    text: 'text-violet-600 dark:text-violet-400',
    bar: 'from-violet-500 to-fuchsia-500',
    chip: 'bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300',
  },
  rhce: {
    text: 'text-teal-600 dark:text-teal-400',
    bar: 'from-teal-500 to-emerald-500',
    chip: 'bg-teal-100 text-teal-700 dark:bg-teal-900/50 dark:text-teal-300',
  },
}

function LockIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0 fill-current">
      <path d="M5 8V6a5 5 0 0110 0v2h1a1 1 0 011 1v8a1 1 0 01-1 1H4a1 1 0 01-1-1V9a1 1 0 011-1h1zm2 0h6V6a3 3 0 00-6 0v2z" />
    </svg>
  )
}

export default function Sidebar({ view, onSelectLesson, onSelectDashboard }) {
  useProgress()
  const theme = useTheme()

  return (
    <nav className="flex h-full w-80 shrink-0 flex-col overflow-y-auto bg-white/70 p-4 text-sm backdrop-blur-sm dark:bg-slate-900/70">
      <div className="mb-5 flex items-center gap-2">
        <button
          onClick={onSelectDashboard}
          className={`flex-1 rounded-2xl px-4 py-3 text-left text-base font-bold transition-all ${
            view.type === 'dashboard'
              ? 'bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white shadow-md shadow-violet-200 dark:shadow-none'
              : 'text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          🏠 Home
        </button>
        <button
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-lg text-slate-500 shadow-sm hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </div>

      {TRACKS.map((track) => {
        const trackUnlocked = isTrackUnlocked(track)
        const accent = TRACK_ACCENT[track.id] ?? TRACK_ACCENT.rhcsa
        return (
          <div key={track.id} className="mb-6">
            <div className="mb-1.5 flex items-center justify-between px-1">
              <span
                className={`text-sm font-extrabold tracking-wide ${trackUnlocked ? accent.text : 'text-slate-400 dark:text-slate-600'}`}
              >
                {track.title}
              </span>
              {!trackUnlocked && <LockIcon />}
            </div>
            <ProgressBar pct={trackProgressPct(track)} gradient={accent.bar} className="mb-2" />

            {!trackUnlocked && (
              <p className="px-1 text-xs text-slate-400 dark:text-slate-600">Unlocks after RHCSA is all done 🔒</p>
            )}

            {trackUnlocked &&
              track.categories.map((category) => {
                const catUnlocked = isCategoryUnlocked(track, category)
                const isStub = category.lessons.length === 0
                return (
                  <div key={category.id} className="mb-3">
                    <div className="flex items-center gap-1.5 px-1 py-1">
                      {!catUnlocked && !isStub && <LockIcon />}
                      <span
                        className={`text-xs font-bold ${catUnlocked ? 'text-slate-600 dark:text-slate-300' : 'text-slate-400 dark:text-slate-600'}`}
                      >
                        {category.title}
                      </span>
                      {isStub && (
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${accent.chip}`}>soon</span>
                      )}
                    </div>

                    {catUnlocked &&
                      category.lessons.map((lesson) => {
                        const unlocked = isLessonUnlocked(track, category, lesson)
                        const complete = isLessonComplete(lesson.id)
                        const active = view.type === 'lesson' && view.lessonId === lesson.id
                        return (
                          <button
                            key={lesson.id}
                            disabled={!unlocked}
                            onClick={() => onSelectLesson(lesson.id)}
                            className={`mb-1 flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                              active
                                ? 'bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300'
                                : unlocked
                                  ? 'text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800'
                                  : 'cursor-not-allowed text-slate-300 dark:text-slate-700'
                            }`}
                          >
                            {complete ? (
                              <span className="text-emerald-500">✓</span>
                            ) : !unlocked ? (
                              <LockIcon />
                            ) : (
                              <span className="h-2 w-2 rounded-full bg-violet-300 dark:bg-violet-700" />
                            )}
                            <span className="truncate">{lesson.title}</span>
                          </button>
                        )
                      })}
                  </div>
                )
              })}
          </div>
        )
      })}
    </nav>
  )
}
