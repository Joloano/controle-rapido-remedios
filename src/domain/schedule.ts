import type { DoseStatusInfo, Medication } from './types'

const MS_PER_MINUTE = 60_000
const MS_PER_HOUR = 60 * MS_PER_MINUTE
const DUE_SOON_MS = 30 * MS_PER_MINUTE

/** Soma o intervalo, em horas corridas, à última dose (ISO 8601). */
export function getNextDoseAt(lastTakenAt: string, intervalHours: number): Date {
  const lastTaken = Date.parse(lastTakenAt)
  if (Number.isNaN(lastTaken)) {
    throw new RangeError('Data da última dose inválida')
  }
  if (!Number.isFinite(intervalHours) || intervalHours <= 0) {
    throw new RangeError('O intervalo deve ser maior que zero')
  }
  return new Date(lastTaken + Math.round(intervalHours * MS_PER_HOUR))
}

export function formatMinutes(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  if (hours === 0) return `${minutes}min`
  if (minutes === 0) return `${hours}h`
  return `${hours}h ${minutes}min`
}

export function getDoseStatus(med: Medication, now: Date): DoseStatusInfo {
  if (med.lastTakenAt === null) {
    return { status: 'pending', label: 'sem registro', nextDoseAt: null }
  }

  const nextDoseAt = getNextDoseAt(med.lastTakenAt, med.intervalHours)
  const remainingMs = nextDoseAt.getTime() - now.getTime()

  if (remainingMs < 0) {
    const lateMinutes = Math.floor(-remainingMs / MS_PER_MINUTE)
    const late = lateMinutes === 0 ? 'menos de 1min' : formatMinutes(lateMinutes)
    return { status: 'overdue', label: `atrasado há ${late}`, nextDoseAt }
  }

  // Arredonda para cima: nunca indica que falta menos tempo do que o real.
  const remainingMinutes = Math.ceil(remainingMs / MS_PER_MINUTE)
  return {
    status: remainingMs <= DUE_SOON_MS ? 'due_soon' : 'scheduled',
    label: remainingMinutes === 0 ? 'agora' : `em ${formatMinutes(remainingMinutes)}`,
    nextDoseAt,
  }
}

/**
 * Retorna uma nova lista: atrasados (maior atraso primeiro), depois os mais
 * próximos da próxima dose e, por último, os sem registro.
 */
export function sortMedicationsByUrgency(meds: readonly Medication[], now: Date): Medication[] {
  // Um horário atrasado é sempre anterior a um futuro, então basta a ordem crescente.
  return meds
    .map((med) => ({ med, time: getDoseStatus(med, now).nextDoseAt?.getTime() ?? null }))
    .sort((a, b) => {
      if (a.time === null || b.time === null) {
        return Number(a.time === null) - Number(b.time === null)
      }
      return a.time - b.time
    })
    .map(({ med }) => med)
}
