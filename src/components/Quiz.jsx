import { useState } from 'react'
import { markQuizPassed, markShortAnswer, getLessonProgress } from '../lib/progress.js'

export default function Quiz({ lessonId, quiz }) {
  const [mcqAnswers, setMcqAnswers] = useState({}) // index -> selected option index
  const [mcqSubmitted, setMcqSubmitted] = useState(false)
  const progress = getLessonProgress(lessonId)
  const [shortAcks, setShortAcks] = useState(progress.shortAnswerAcks || {})
  const [revealed, setRevealed] = useState({})

  const mcqCorrectCount = quiz.mcq.filter((q, i) => mcqAnswers[i] === q.answerIndex).length
  const mcqAllCorrect = mcqCorrectCount === quiz.mcq.length
  const shortAllGood = quiz.shortAnswer.every((_, i) => shortAcks[i] === 'got-it')
  const passed = mcqSubmitted && mcqAllCorrect && shortAllGood

  function submitMcq() {
    setMcqSubmitted(true)
  }

  function retakeMcq() {
    setMcqAnswers({})
    setMcqSubmitted(false)
  }

  function ackShort(i, verdict) {
    setShortAcks((s) => ({ ...s, [i]: verdict }))
    markShortAnswer(lessonId, i, verdict)
  }

  function finishQuiz() {
    markQuizPassed(lessonId, true)
  }

  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm shadow-violet-100 dark:bg-slate-800 dark:shadow-none">
      <h3 className="mb-1 text-lg font-extrabold text-slate-800 dark:text-slate-100">🧠 Quick check</h3>
      <p className="mb-5 text-sm text-slate-400 dark:text-slate-500">A couple of questions to make sure it stuck.</p>

      {quiz.mcq.map((q, i) => (
        <div key={i} className="mb-6">
          <p className="mb-2.5 font-semibold text-slate-700 dark:text-slate-200">{q.question}</p>
          <div className="flex flex-col gap-2">
            {q.options.map((opt, oi) => {
              const selected = mcqAnswers[i] === oi
              const showFeedback = mcqSubmitted
              const isCorrect = oi === q.answerIndex
              return (
                <button
                  key={oi}
                  disabled={mcqSubmitted}
                  onClick={() => setMcqAnswers((a) => ({ ...a, [i]: oi }))}
                  className={`rounded-xl border-2 px-4 py-3 text-left text-[15px] font-medium transition-colors ${
                    showFeedback
                      ? isCorrect
                        ? 'border-emerald-400 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300'
                        : selected
                          ? 'border-rose-300 bg-rose-50 text-rose-600 dark:border-rose-800 dark:bg-rose-950/30 dark:text-rose-400'
                          : 'border-slate-100 text-slate-400 dark:border-slate-700 dark:text-slate-600'
                      : selected
                        ? 'border-violet-400 bg-violet-50 text-violet-700 dark:border-violet-600 dark:bg-violet-950/30 dark:text-violet-300'
                        : 'border-slate-200 text-slate-600 hover:border-violet-300 dark:border-slate-700 dark:text-slate-300 dark:hover:border-violet-600'
                  }`}
                >
                  {opt}
                </button>
              )
            })}
          </div>
          {mcqSubmitted && (
            <p className="mt-2 text-sm text-slate-400 dark:text-slate-500">{q.explanation}</p>
          )}
        </div>
      ))}

      {!mcqSubmitted && (
        <button
          onClick={submitMcq}
          disabled={Object.keys(mcqAnswers).length < quiz.mcq.length}
          className="mb-4 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:from-slate-200 disabled:to-slate-200 disabled:text-slate-400 dark:disabled:from-slate-700 dark:disabled:to-slate-700 dark:disabled:text-slate-500"
        >
          Check my answers
        </button>
      )}

      {mcqSubmitted && !mcqAllCorrect && (
        <div className="mb-2">
          <p className="mb-3 font-semibold text-rose-500 dark:text-rose-400">Not all correct yet — take another look above, then try again.</p>
          <button
            onClick={retakeMcq}
            className="rounded-full bg-slate-100 px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
          >
            Try again
          </button>
        </div>
      )}

      {mcqSubmitted && mcqAllCorrect && (
        <p className="mb-2 font-bold text-emerald-500 dark:text-emerald-400">Nice — all correct! 🎉</p>
      )}

      {mcqSubmitted && mcqAllCorrect && quiz.shortAnswer.map((q, i) => (
        <div key={i} className="mb-5 border-t-2 border-slate-100 pt-5 dark:border-slate-700">
          <p className="mb-2 font-semibold text-slate-700 dark:text-slate-200">{q.question}</p>
          {!revealed[i] ? (
            <button
              onClick={() => setRevealed((r) => ({ ...r, [i]: true }))}
              className="rounded-full bg-violet-100 px-4 py-2 text-sm font-bold text-violet-600 hover:bg-violet-200 dark:bg-violet-900/50 dark:text-violet-300 dark:hover:bg-violet-900"
            >
              Show the answer
            </button>
          ) : (
            <>
              <p className="mb-3 rounded-xl bg-slate-50 px-4 py-3 font-mono text-sm text-violet-700 dark:bg-slate-900 dark:text-violet-300">
                {q.modelAnswer}
              </p>
              <p className="mb-2 text-sm font-medium text-slate-400 dark:text-slate-500">How'd you do?</p>
              <div className="flex gap-2">
                <button
                  onClick={() => ackShort(i, 'got-it')}
                  className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                    shortAcks[i] === 'got-it'
                      ? 'bg-emerald-500 text-white'
                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600'
                  }`}
                >
                  Got it
                </button>
                <button
                  onClick={() => ackShort(i, 'review')}
                  className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                    shortAcks[i] === 'review'
                      ? 'bg-amber-500 text-white'
                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600'
                  }`}
                >
                  Need to review
                </button>
              </div>
            </>
          )}
        </div>
      ))}

      {mcqSubmitted && mcqAllCorrect && (
        <div className="border-t-2 border-slate-100 pt-5 dark:border-slate-700">
          {!shortAllGood && (
            <p className="text-sm font-medium text-amber-500 dark:text-amber-400">Mark each short-answer question "Got it" once you're confident with it.</p>
          )}
          {progress.quizPassed ? (
            <p className="font-bold text-emerald-500 dark:text-emerald-400">✓ You've got this one.</p>
          ) : (
            <button
              onClick={finishQuiz}
              disabled={!passed}
              className="rounded-full bg-emerald-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-slate-700 dark:disabled:text-slate-500"
            >
              I've got this — finish lesson
            </button>
          )}
        </div>
      )}
    </div>
  )
}
