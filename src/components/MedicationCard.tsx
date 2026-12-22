import { formatClock, formatDoseDay, formatDoseTime, formatInterval } from '../domain/format'
import { getDoseStatus } from '../domain/schedule'
import type { DoseStatus, Medication } from '../domain/types'
import { OUTLINE_BUTTON, PRIMARY_BUTTON, TEXT_BUTTON } from './styles'

const STATUS_COLOR: Record<DoseStatus, string> = {
  overdue: 'text-danger',
  due_soon: 'text-warning',
  scheduled: 'text-text',
  pending: 'text-muted',
}

interface MedicationCardProps {
  med: Medication
  now: Date
  onTake: () => void
  onAdjust: () => void
  onEdit: () => void
}

export function MedicationCard({ med, now, onTake, onAdjust, onEdit }: MedicationCardProps) {
  const { status, label, nextDoseAt } = getDoseStatus(med, now)
  // Doses que pedem ação ganham horário maior e botão cheio; as demais ficam
  // discretas, o que também desencoraja registrar uma dose antes da hora.
  const isUrgent = status === 'overdue' || status === 'due_soon'
  const nextDay = nextDoseAt && formatDoseDay(nextDoseAt, now)
  const adjustText = med.lastTakenAt === null ? 'Informar' : 'Ajustar'

  return (
    <li
      className={`grid gap-x-8 gap-y-2 border-b border-border px-4 pt-3 pb-5 sm:grid-cols-[1fr_13rem] sm:items-end ${
        isUrgent ? 'bg-surface' : ''
      }`}
    >
      <div className="min-w-0">
        <div className="flex items-start justify-between gap-4 sm:justify-start">
          <h2 className="min-w-0 pt-2.5 text-xl leading-7 font-bold break-words">{med.name}</h2>
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Editar ${med.name}`}
            className={`${TEXT_BUTTON} shrink-0`}
          >
            Editar
          </button>
        </div>
        <p className="-mt-2 text-muted">{formatInterval(med.intervalHours)}</p>

        {nextDoseAt && (
          <>
            <p className="mt-3 font-semibold">Próxima dose{nextDay && ` ${nextDay}`}</p>
            <p className={`flex flex-wrap items-baseline gap-x-3 ${STATUS_COLOR[status]}`}>
              <time
                dateTime={nextDoseAt.toISOString()}
                className={`font-mono font-bold tracking-tighter tabular-nums ${
                  isUrgent ? 'text-6xl' : 'text-4xl'
                }`}
              >
                {formatClock(nextDoseAt)}
              </time>
              <span className="text-lg font-semibold">{label}</span>
            </p>
          </>
        )}

        <p className="flex flex-wrap items-center gap-x-4 text-muted tabular-nums">
          Última dose:{' '}
          {med.lastTakenAt === null ? label : formatDoseTime(new Date(med.lastTakenAt), now)}
          <button
            type="button"
            onClick={onAdjust}
            aria-label={`${adjustText} horário da última dose de ${med.name}`}
            className={`${TEXT_BUTTON} text-text`}
          >
            {adjustText}
          </button>
        </p>
      </div>

      <button
        type="button"
        onClick={onTake}
        aria-label={`Tomei agora: ${med.name}`}
        className={isUrgent ? `${PRIMARY_BUTTON} min-h-16 text-xl` : `${OUTLINE_BUTTON} min-h-14 text-lg`}
      >
        Tomei agora
      </button>
    </li>
  )
}
