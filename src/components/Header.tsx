import { OUTLINE_BUTTON } from './styles'

interface HeaderProps {
  onAdd: () => void
}

export function Header({ onAdd }: HeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-text px-4 py-3">
      <h1 className="text-2xl font-extrabold tracking-tight">Remédios</h1>
      <button type="button" onClick={onAdd} className={`${OUTLINE_BUTTON} min-h-12`}>
        + Adicionar remédio
      </button>
    </header>
  )
}
