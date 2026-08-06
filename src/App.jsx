import { useState } from 'react'
import Sidebar from './components/Sidebar.jsx'
import Dashboard from './components/Dashboard.jsx'
import LessonView from './components/LessonView.jsx'

export default function App() {
  const [view, setView] = useState({ type: 'dashboard' })

  return (
    <div className="flex h-screen bg-gradient-to-br from-violet-50 via-white to-fuchsia-50 text-slate-800 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900 dark:text-slate-200">
      <Sidebar
        view={view}
        onSelectDashboard={() => setView({ type: 'dashboard' })}
        onSelectLesson={(lessonId) => setView({ type: 'lesson', lessonId })}
      />
      <main className="flex-1 overflow-y-auto">
        {view.type === 'dashboard' && <Dashboard />}
        {view.type === 'lesson' && (
          <LessonView
            key={view.lessonId}
            lessonId={view.lessonId}
            onGoToLesson={(lessonId) => setView({ type: 'lesson', lessonId })}
            onGoToDashboard={() => setView({ type: 'dashboard' })}
          />
        )}
      </main>
    </div>
  )
}
