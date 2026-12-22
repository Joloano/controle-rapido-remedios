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
 * Lê a lista salva. Retorna `[]` quando não há chave (inclusive após
 * `localStorage.clear()` em outra aba). Retorna `null` quando não é possível
 * ler (localStorage bloqueado ou conteúdo corrompido), para que quem chama use
 * a memória em vez de tratar a falha como "lista vazia". Registros inválidos
 * são descartados sem afetar os demais.
 */
export function readMedications(): Medication[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === null) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter(isMedication) : null
  } catch {
    return null
  }
}

/** Lista salva para a carga inicial: `[]` também quando a leitura falha. */
export function loadMedications(): Medication[] {
  return readMedications() ?? []
}

/**
 * Grava a lista completa. Propaga o erro do navegador (ex.: armazenamento
 * cheio) para que a tela possa avisar que a dose não foi salva.
 */
export function saveMedications(meds: readonly Medication[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(meds))
}
