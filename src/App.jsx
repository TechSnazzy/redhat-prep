import { useState } from 'react'
import Sidebar from './components/Sidebar.jsx'
import Dashboard from './components/Dashboard.jsx'
import LessonView from './components/LessonView.jsx'

export default function App() {
  const [view, setView] = useState({ type: 'dashboard' })
  const [sidebarOpen, setSidebarOpen] = useState(false)

  function selectDashboard() {
    setView({ type: 'dashboard' })
    setSidebarOpen(false)
  }
  function selectLesson(lessonId) {
    setView({ type: 'lesson', lessonId })
    setSidebarOpen(false)
  }

  return (
    <div className="relative flex h-screen overflow-hidden bg-gradient-to-br from-violet-50 via-white to-fuchsia-50 text-slate-800 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900 dark:text-slate-200">
      {sidebarOpen && (
        <button
          aria-label="Close menu"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
        />
      )}

      <div
        className={`fixed inset-y-0 left-0 z-40 transition-transform duration-200 md:static md:z-auto md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <Sidebar view={view} onSelectDashboard={selectDashboard} onSelectLesson={selectLesson} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-slate-200/70 bg-white/70 px-4 py-3 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/70 md:hidden">
          <button
            aria-label="Open menu"
            onClick={() => setSidebarOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100 text-violet-600 dark:bg-violet-900/50 dark:text-violet-300"
          >
            <svg viewBox="0 0 20 20" className="h-5 w-5 fill-current">
              <path d="M3 5h14a1 1 0 010 2H3a1 1 0 010-2zm0 4h14a1 1 0 010 2H3a1 1 0 010-2zm0 4h14a1 1 0 010 2H3a1 1 0 010-2z" />
            </svg>
          </button>
          <span className="font-bold text-slate-800 dark:text-slate-100">RHCSA / RHCE Prep</span>
        </header>

        <main className="flex-1 overflow-y-auto">
          {view.type === 'dashboard' && <Dashboard />}
          {view.type === 'lesson' && (
            <LessonView
              key={view.lessonId}
              lessonId={view.lessonId}
              onGoToLesson={(lessonId) => setView({ type: 'lesson', lessonId })}
              onGoToDashboard={selectDashboard}
            />
          )}
        </main>
      </div>
    </div>
  )
}
