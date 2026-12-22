import type { Medication } from '../domain/types'

export const STORAGE_KEY = 'meds_tracker_v1'
/** Lista (JSON) com os conteúdos originais que não puderam ser lidos por inteiro. */
export const BACKUP_KEY = 'meds_tracker_v1_backup'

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

export interface StoredMedications {
  /**
   * `[]` quando não há chave (inclusive após `localStorage.clear()` em outra
   * aba). `null` quando não é possível ler, para que quem chama use a memória
   * em vez de tratar a falha como "lista vazia".
   */
  meds: Medication[] | null
  /** Há conteúdo salvo que foi ignorado: JSON corrompido ou registros inválidos. */
  damaged: boolean
}

function parseStored(raw: string | null): StoredMedications {
  if (raw === null) return { meds: [], damaged: false }
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return { meds: null, damaged: true }
    const meds = parsed.filter(isMedication)
    return { meds, damaged: meds.length < parsed.length }
  } catch {
    return { meds: null, damaged: true }
  }
}

/** Lê a lista salva. Registros inválidos são ignorados sem afetar os demais. */
export function readStored(): StoredMedications {
  try {
    return parseStored(localStorage.getItem(STORAGE_KEY))
  } catch {
    // localStorage bloqueado: não há como saber se o conteúdo está danificado.
    return { meds: null, damaged: false }
  }
}

/** Lista salva para a carga inicial: `[]` também quando a leitura falha. */
export function loadMedications(): Medication[] {
  return readStored().meds ?? []
}

/** Acrescenta o conteúdo original ao backup, sem repetir nem apagar os anteriores. */
function backUp(raw: string): void {
  const previous = localStorage.getItem(BACKUP_KEY)
  let backups: unknown[] = []
  if (previous !== null) {
    try {
      const parsed: unknown = JSON.parse(previous)
      backups = Array.isArray(parsed) ? parsed : [previous]
    } catch {
      backups = [previous]
    }
  }
  if (backups.includes(raw)) return
  localStorage.setItem(BACKUP_KEY, JSON.stringify([...backups, raw]))
}

/**
 * Grava a lista completa. Se o conteúdo atual estiver danificado, copia o
 * original para o backup antes de substituí-lo. Propaga o erro do navegador
 * (ex.: armazenamento cheio) para que a tela possa avisar que a dose não foi
 * salva; se o backup falhar, o conteúdo original não é substituído.
 */
export function saveMedications(meds: readonly Medication[]): void {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw !== null && parseStored(raw).damaged) backUp(raw)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(meds))
}
