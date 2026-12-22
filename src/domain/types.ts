export interface Medication {
  id: string
  name: string
  /** Intervalo entre doses, em horas. Aceita frações (ex.: 1.5 = 1h 30min). */
  intervalHours: number
  /** Última dose em ISO 8601 (UTC), ou `null` se nunca foi tomado. */
  lastTakenAt: string | null
}

export type DoseStatus = 'pending' | 'scheduled' | 'due_soon' | 'overdue'

export interface DoseStatusInfo {
  status: DoseStatus
  /** Texto pronto para exibição, ex.: "em 2h 15min" ou "atrasado há 20min". */
  label: string
  /** `null` somente quando o status é `pending`. */
  nextDoseAt: Date | null
}
