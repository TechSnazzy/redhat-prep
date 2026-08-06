export default function CommandReference({ commands }) {
  return (
    <div className="overflow-x-auto rounded-2xl bg-white shadow-sm shadow-violet-100 dark:bg-slate-800 dark:shadow-none">
      <table className="w-full text-sm">
        <tbody>
          {commands.map((c, i) => (
            <tr key={i} className={i !== commands.length - 1 ? 'border-b border-slate-100 dark:border-slate-700' : ''}>
              <td className="px-4 py-3.5 align-top">
                <code className="whitespace-pre-line break-words rounded-lg bg-violet-50 px-2.5 py-1 font-mono text-violet-700 dark:bg-violet-950/40 dark:text-violet-300">
                  {c.cmd}
                </code>
              </td>
              <td className="px-4 py-3.5 text-slate-500 dark:text-slate-400">{c.desc}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
