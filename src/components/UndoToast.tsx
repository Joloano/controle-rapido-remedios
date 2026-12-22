interface UndoToastProps {
  message: string
  onUndo: () => void
}

export function UndoToast({ message, onUndo }: UndoToastProps) {
  return (
    <div className="fixed inset-x-4 bottom-4 mx-auto flex max-w-md items-center justify-between gap-3 rounded-xl bg-slate-950 p-3 pl-4 text-white shadow-lg">
      <p role="status" className="min-w-0 text-lg break-words">
        {message}
      </p>
      <button
        type="button"
        onClick={onUndo}
        className="min-h-12 shrink-0 rounded-lg bg-white px-4 text-lg font-bold text-slate-950 active:bg-slate-200"
      >
        Desfazer
      </button>
    </div>
  )
}
