interface HeaderProps {
  onAdd: () => void
}

export function Header({ onAdd }: HeaderProps) {
  return (
    <header className="flex flex-col gap-4">
      <h1 className="text-3xl font-bold">Meus remédios</h1>
      <button
        type="button"
        onClick={onAdd}
        className="min-h-14 rounded-xl bg-slate-950 px-5 text-lg font-bold text-white active:bg-slate-700"
      >
        + Adicionar remédio
      </button>
    </header>
  )
}
