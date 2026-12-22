import type { Medication } from '../domain/types'

export const STORAGE_KEY = 'meds_tracker_v1'

function isMedication(value: unknown): value is Medication {
  if (typeof value !== 'object' || value === null) return false
  const med = value as Record<string, unknown>
  return (
    typeof med.id === 'string' &&
    med.id !== '' &&
    typeof med.name === 'string' &&
    typeof med.intervalHours === 'number' &&
    Number.isFinite(med.intervalHours) &&
    med.intervalHours > 0 &&
    (med.lastTakenAt === null ||
      (typeof med.lastTakenAt === 'string' && !Number.isNaN(Date.parse(med.lastTakenAt))))
  )
}

/**
 * Lê a lista salva. Retorna lista vazia se não houver dados, se o JSON for
 * inválido ou se o localStorage estiver inacessível. Registros inválidos são
 * descartados sem afetar os demais.
 */
export function loadMedications(): Medication[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed.filter(isMedication) : []
  } catch {
    return []
  }
}

/**
 * Grava a lista completa. Propaga o erro do navegador (ex.: armazenamento
 * cheio) para que a tela possa avisar que a dose não foi salva.
 */
export function saveMedications(meds: readonly Medication[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(meds))
}
