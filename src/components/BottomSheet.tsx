import { useEffect, useRef, type FormEvent, type ReactNode } from 'react'

export const FIELD_CLASS =
  'min-h-14 w-full rounded-xl border-2 border-slate-500 bg-white px-4 text-lg'
export const SECONDARY_CLASS = 'min-h-14 rounded-xl border-2 px-4 text-lg font-bold'

interface BottomSheetProps {
  title: string
  onSubmit: () => void
  onClose: () => void
  children: ReactNode
  /** Ações extras, exibidas depois de "Cancelar". */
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
      className="mx-auto mt-auto mb-0 w-full max-w-md rounded-t-2xl bg-white p-5 text-slate-950 backdrop:bg-black/60 sm:mb-auto sm:rounded-2xl"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <h2 id="dialog-title" className="text-2xl font-bold break-words">
          {title}
        </h2>
        {children}
        <button
          type="submit"
          className="min-h-16 rounded-xl bg-emerald-800 text-xl font-bold text-white active:bg-emerald-950"
        >
          Salvar
        </button>
        <button type="button" onClick={onClose} className={`${SECONDARY_CLASS} border-slate-500`}>
          Cancelar
        </button>
        {footer}
      </form>
    </dialog>
  )
}
