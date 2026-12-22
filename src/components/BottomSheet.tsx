import { useEffect, useRef, type FormEvent, type ReactNode } from 'react'
import { OUTLINE_BUTTON, PRIMARY_BUTTON } from './styles'

interface BottomSheetProps {
  title: string
  onSubmit: () => void
  onClose: () => void
  children: ReactNode
  /** Ação secundária, separada de Cancelar e Salvar. */
  footer?: ReactNode
}

export function BottomSheet({ title, onSubmit, onClose, children, footer }: BottomSheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    onSubmit()
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="dialog-title"
      className="mx-auto mt-auto mb-0 w-full max-w-lg border-t border-text bg-surface text-text backdrop:bg-black/60 motion-safe:animate-rise sm:mb-auto sm:rounded-md sm:border"
    >
      <form onSubmit={handleSubmit}>
        <h2
          id="dialog-title"
          className="border-b border-border px-4 py-4 text-xl font-bold break-words"
        >
          {title}
        </h2>
        <div className="flex flex-col gap-6 px-4 py-5">{children}</div>
        <div className="grid grid-cols-[2fr_3fr] gap-3 px-4 pb-5">
          <button type="button" onClick={onClose} className={`${OUTLINE_BUTTON} min-h-14 text-lg`}>
            Cancelar
          </button>
          <button type="submit" className={`${PRIMARY_BUTTON} min-h-14 text-lg`}>
            Salvar
          </button>
        </div>
        {footer && <div className="border-t border-border px-4 py-2">{footer}</div>}
      </form>
    </dialog>
  )
}
