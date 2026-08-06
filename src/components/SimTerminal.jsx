import { useState, useEffect } from 'react'

const NICE_CORRECT = ["Nice, that's right!", 'Got it — exactly right.', "Yep, that's it!", 'Correct!']
const GENTLE_WRONG = ['Not quite — give it another shot.', "Close, but not quite. Try again.", "Hmm, not the one — try again."]

function pick(list) {
  return list[Math.floor(Math.random() * list.length)]
}

// Lightweight simulated terminal: matches typed input against a list of regex
// patterns per check. Not a general-purpose shell — only knows the specific
// scenario(s) defined on the lesson.
export default function SimTerminal({ simDrill, onComplete }) {
  const [history, setHistory] = useState([]) // { input, correct, feedback }[]
  const [input, setInput] = useState('')
  const [checkIndex, setCheckIndex] = useState(0)
  const [showHint, setShowHint] = useState(false)

  const check = simDrill.checks[checkIndex]
  const allDone = checkIndex >= simDrill.checks.length

  useEffect(() => {
    if (allDone) onComplete?.()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allDone])

  function submit(e) {
    e.preventDefault()
    if (!input.trim() || allDone) return
    const trimmed = input.trim()
    const correct = check.expected.some((pattern) => new RegExp(pattern).test(trimmed))
    setHistory((h) => [...h, { input: trimmed, correct, feedback: correct ? pick(NICE_CORRECT) : pick(GENTLE_WRONG) }])
    if (correct) {
      setCheckIndex((i) => i + 1)
      setShowHint(false)
    }
    setInput('')
  }

  return (
    <div className="overflow-hidden rounded-2xl shadow-sm shadow-violet-100">
      <div className="flex items-center gap-1.5 bg-slate-800 px-4 py-3">
        <span className="h-3 w-3 rounded-full bg-red-500/80" />
        <span className="h-3 w-3 rounded-full bg-yellow-500/80" />
        <span className="h-3 w-3 rounded-full bg-green-500/80" />
        <span className="ml-2 text-xs text-slate-400">your terminal</span>
      </div>

      <div className="max-h-80 overflow-y-auto bg-slate-950 p-4 font-mono text-sm">
        <p className="mb-3 whitespace-pre-line text-slate-400">{simDrill.scenario}</p>

        {history.map((h, i) => (
          <div key={i} className="mb-2">
            <div className="break-words text-emerald-400">
              <span className="text-slate-600">$ </span>
              {h.input}
            </div>
            <div className={h.correct ? 'text-emerald-500' : 'text-amber-400'}>
              {h.correct ? '✓' : '✗'} {h.feedback}
            </div>
          </div>
        ))}

        {allDone ? (
          <p className="text-emerald-400">✓ Nice work — you've got this one down.</p>
        ) : (
          <>
            <p className="mb-1 text-slate-300">{check.prompt}</p>
            <form onSubmit={submit} className="flex items-center gap-2">
              <span className="text-slate-600">$</span>
              <input
                autoFocus
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 bg-transparent text-emerald-300 outline-none"
                spellCheck={false}
                autoComplete="off"
              />
            </form>
            <button
              type="button"
              onClick={() => setShowHint((s) => !s)}
              className="mt-2 text-xs text-slate-500 underline hover:text-slate-300"
            >
              {showHint ? 'Hide hint' : 'Stuck? Show a hint'}
            </button>
            {showHint && <p className="mt-1 text-xs text-amber-400">{check.hint}</p>}
          </>
        )}
      </div>
    </div>
  )
}
