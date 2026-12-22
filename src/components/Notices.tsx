import { OUTLINE_BUTTON } from './styles'

export function UnsavedNotice() {
  return (
    <p role="alert" className="bg-danger px-4 py-3 text-lg text-white">
      <strong>Não foi possível salvar neste aparelho.</strong> A última alteração será perdida ao
      fechar o app.
    </p>
  )
}

export function DamagedDataNotice({ onDismiss }: { onDismiss: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-warning bg-surface px-4 py-4"
    >
      <p className="max-w-prose">
        <strong className="text-warning">Parte dos dados salvos não pôde ser lida.</strong> Confira
        se falta algum remédio na lista. O conteúdo original continua guardado neste aparelho.
      </p>
      <button type="button" onClick={onDismiss} className={`${OUTLINE_BUTTON} min-h-12`}>
        Entendi
      </button>
    </div>
  )
}
