import { useState } from 'react'
import { findLesson, nextLessonId } from '../data/curriculum.js'
import { useProgress, isLessonComplete, getLessonProgress } from '../lib/progress.js'
import CommandReference from './CommandReference.jsx'
import SimTerminal from './SimTerminal.jsx'
import LabTask from './LabTask.jsx'
import Quiz from './Quiz.jsx'
import StepProgress from './StepProgress.jsx'

const STEPS = [
  { key: 'learn', label: 'Learn', emoji: '📘' },
  { key: 'cheatsheet', label: 'Cheat sheet', emoji: '📋' },
  { key: 'tryit', label: 'Try it', emoji: '⌨️' },
  { key: 'lab', label: 'Real practice', emoji: '🧪' },
  { key: 'quiz', label: 'Quick check', emoji: '🧠' },
]

function initialFurthest(lessonId) {
  const p = getLessonProgress(lessonId)
  if (p.quizPassed) return 4
  if (p.labAcknowledged) return 3
  return 0
}

export default function LessonView({ lessonId, onGoToLesson, onGoToDashboard }) {
  useProgress()
  const found = findLesson(lessonId)
  const [currentStep, setCurrentStep] = useState(0)
  const [furthestIndex, setFurthestIndex] = useState(() => initialFurthest(lessonId))
  const [drillDone, setDrillDone] = useState(() => initialFurthest(lessonId) >= 3)

  if (!found) return <p className="p-6 text-slate-400 dark:text-slate-500">Hmm, couldn't find that lesson.</p>
  const { track, category, lesson } = found
  const complete = isLessonComplete(lesson.id)
  const labDone = getLessonProgress(lesson.id).labAcknowledged
  const nextId = nextLessonId(lesson.id)

  function goTo(i) {
    setCurrentStep(i)
    setFurthestIndex((f) => Math.max(f, i))
  }
  function advance() {
    goTo(Math.min(currentStep + 1, STEPS.length - 1))
  }

  const canContinueFromCurrent =
    currentStep === 0 || currentStep === 1 || (currentStep === 2 && drillDone) || (currentStep === 3 && labDone)

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-8 sm:py-10">
      <p className="mb-1 text-sm font-bold uppercase tracking-wide text-violet-400 dark:text-violet-500">
        {track.title} · {category.title}
      </p>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 sm:text-3xl">{lesson.title}</h1>
        {complete && (
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-300">
            Done ✓
          </span>
        )}
      </div>

      <StepProgress steps={STEPS} currentIndex={currentStep} furthestIndex={furthestIndex} onJump={goTo} />

      {currentStep === 0 && (
        <section>
          <h2 className="mb-4 text-2xl font-extrabold text-slate-800 dark:text-slate-100">Let's dig in 📘</h2>
          <p className="whitespace-pre-line text-lg leading-relaxed text-slate-600 dark:text-slate-300">{lesson.explanation}</p>
          <p className="mt-8 text-xs text-slate-400 dark:text-slate-600">
            Objective: {lesson.objectiveRef} &middot; Target: {lesson.rhelVersion} &middot;{' '}
            <a href={lesson.source.url} target="_blank" rel="noreferrer" className="underline hover:text-slate-600 dark:hover:text-slate-400">
              Source: {lesson.source.label}
            </a>
          </p>
        </section>
      )}

      {currentStep === 1 && (
        <section>
          <h2 className="mb-1 text-2xl font-extrabold text-slate-800 dark:text-slate-100">Cheat sheet 📋</h2>
          <p className="mb-4 text-base text-slate-500 dark:text-slate-400">The commands from this lesson, all in one place.</p>
          <CommandReference commands={lesson.commandReference} />
        </section>
      )}

      {currentStep === 2 && (
        <section>
          <h2 className="mb-1 text-2xl font-extrabold text-slate-800 dark:text-slate-100">Try it yourself ⌨️</h2>
          <p className="mb-4 text-base text-slate-500 dark:text-slate-400">Type the command — this checks syntax, not a real system.</p>
          <SimTerminal simDrill={lesson.simDrill} onComplete={() => setDrillDone(true)} />
        </section>
      )}

      {currentStep === 3 && (
        <section>
          <h2 className="mb-1 text-2xl font-extrabold text-slate-800 dark:text-slate-100">Now for the real thing 🧪</h2>
          <p className="mb-4 text-base text-slate-500 dark:text-slate-400">Hop on your Rocky/AlmaLinux VM and run through this for real.</p>
          <LabTask lessonId={lesson.id} labTask={lesson.labTask} />
        </section>
      )}

      {currentStep === 4 && (
        <section>
          <Quiz lessonId={lesson.id} quiz={lesson.quiz} />

          {complete && (
            <div className="mt-6 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 p-6 text-center shadow-sm shadow-emerald-100 dark:from-emerald-950/30 dark:to-teal-950/30 dark:shadow-none">
              <p className="mb-4 text-xl font-extrabold text-emerald-600 dark:text-emerald-400">🎉 Lesson complete — nice work!</p>
              <div className="flex flex-wrap justify-center gap-3">
                {nextId && (
                  <button
                    onClick={() => onGoToLesson(nextId)}
                    className="rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:opacity-90"
                  >
                    Next lesson →
                  </button>
                )}
                <button
                  onClick={onGoToDashboard}
                  className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-slate-600 shadow-sm hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-300 dark:shadow-none dark:hover:bg-slate-700"
                >
                  Back to dashboard
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {currentStep < 4 && (
        <div className="mt-10 flex justify-end">
          <button
            onClick={advance}
            disabled={!canContinueFromCurrent}
            className="rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-6 py-3 text-base font-bold text-white shadow-sm transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:from-slate-200 disabled:to-slate-200 disabled:text-slate-400 dark:disabled:from-slate-700 dark:disabled:to-slate-700 dark:disabled:text-slate-500"
          >
            Continue →
          </button>
        </div>
      )}
    </div>
  )
}
