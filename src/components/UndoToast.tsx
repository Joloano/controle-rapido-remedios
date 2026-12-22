interface UndoToastProps {
  message: string
  onUndo: () => void
}

export function UndoToast({ message, onUndo }: UndoToastProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 bg-text pb-[env(safe-area-inset-bottom)] text-white motion-safe:animate-rise">
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-4 py-3 pr-3 pl-4">
        <p role="status" className="min-w-0 text-lg break-words">
          {message}
        </p>
        <button
          type="button"
          onClick={onUndo}
          className="min-h-12 shrink-0 rounded-md bg-white px-4 text-lg font-bold text-text outline-offset-2 hover:bg-border focus-visible:outline-white"
        >
          Desfazer
        </button>
      </div>
    </div>
  )
}
