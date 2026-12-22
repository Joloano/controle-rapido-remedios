import { formatDoseTime, formatInterval } from '../domain/format'
import { getDoseStatus } from '../domain/schedule'
import type { DoseStatus, Medication } from '../domain/types'

const STATUS_STYLES: Record<DoseStatus, { card: string; next: string }> = {
  overdue: { card: 'border-red-700', next: 'bg-red-100 text-red-900' },
  due_soon: { card: 'border-amber-600', next: 'bg-amber-100 text-amber-950' },
  scheduled: { card: 'border-slate-400', next: 'bg-slate-100 text-slate-950' },
  pending: { card: 'border-slate-400', next: 'bg-slate-100 text-slate-950' },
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
  const styles = STATUS_STYLES[status]

  return (
    <li className={`flex flex-col gap-3 rounded-2xl border-2 bg-white p-4 ${styles.card}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-2xl font-bold break-words">{med.name}</h2>
          <p className="text-lg text-slate-700">{formatInterval(med.intervalHours)}</p>
        </div>
        <button
          type="button"
          onClick={onEdit}
          aria-label={`Editar ${med.name}`}
          className="min-h-12 shrink-0 rounded-xl border-2 border-slate-500 px-4 font-semibold active:bg-slate-100"
        >
          Editar
        </button>
      </div>

      <p className="text-lg text-slate-700">
        Última dose:{' '}
        {med.lastTakenAt === null ? label : formatDoseTime(new Date(med.lastTakenAt), now)}
      </p>

      <p className={`rounded-xl p-3 text-xl font-bold ${styles.next}`}>
        {nextDoseAt === null
          ? 'Próxima: registre a primeira dose'
          : `Próxima: ${formatDoseTime(nextDoseAt, now)} — ${label}`}
      </p>

      <button
        type="button"
        onClick={onTake}
        aria-label={`Tomei ${med.name} agora`}
        className="min-h-16 rounded-xl bg-emerald-800 px-5 text-xl font-bold text-white active:bg-emerald-950"
      >
        Tomei agora
      </button>
      <button
        type="button"
        onClick={onAdjust}
        aria-label={`Ajustar horário da última dose de ${med.name}`}
        className="min-h-12 rounded-xl text-lg font-semibold underline underline-offset-4 active:bg-slate-100"
      >
        Ajustar horário da última dose
      </button>
    </li>
  )
}
