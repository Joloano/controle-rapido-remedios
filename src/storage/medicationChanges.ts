import type { Medication } from '../domain/types'

/** Campos editáveis pelo formulário; a última dose nunca vem do formulário. */
export type MedicationPatch = Pick<Medication, 'name' | 'intervalHours'>

/**
 * Alteração pura sobre a lista. Quando o remédio não existe mais (excluído em
 * outra aba), devolve a mesma referência, para que nada seja recriado.
 */
export type Change = (meds: readonly Medication[]) => readonly Medication[]

export function findMedication(meds: readonly Medication[], id: string): Medication | undefined {
  return meds.find((med) => med.id === id)
}

function updateMedication(
  meds: readonly Medication[],
  id: string,
  update: (med: Medication) => Medication,
): readonly Medication[] {
  if (!findMedication(meds, id)) return meds
  return meds.map((med) => (med.id === id ? update(med) : med))
}

/**
 * Registra uma dose (tomada ou ajustada). `seen` é a dose salva no momento em
 * que o usuário agiu. Se ela mudou desde então e a salva é mais nova que
 * `takenAt`, veio de outra aba e é preservada (issue #2: uma alteração pendente
 * reaplicada não pode apagar dose mais recente). Sem mudança, grava sempre,
 * inclusive horário anterior ou futuro à dose salva.
 */
export function registerDose(
  meds: readonly Medication[],
  id: string,
  takenAt: string,
  seen: string | null,
): readonly Medication[] {
  return updateMedication(meds, id, (med) =>
    med.lastTakenAt !== seen && isNewerThan(med.lastTakenAt, takenAt)
      ? med
      : { ...med, lastTakenAt: takenAt },
  )
}

function isNewerThan(current: string | null, candidate: string): boolean {
  return current !== null && Date.parse(current) > Date.parse(candidate)
}

/**
 * Desfaz um registro só se a dose salva ainda é a que ele gravou. Se outra aba
 * registrou uma dose depois, ela é preservada (issue #2).
 */
export function undoDose(
  meds: readonly Medication[],
  id: string,
  registeredAt: string,
  previousTakenAt: string | null,
): readonly Medication[] {
  if (findMedication(meds, id)?.lastTakenAt !== registeredAt) return meds
  return updateMedication(meds, id, (med) => ({ ...med, lastTakenAt: previousTakenAt }))
}

/** Altera só nome e intervalo, sobre o registro atual (preserva a última dose salva). */
export function editMedication(
  meds: readonly Medication[],
  id: string,
  patch: MedicationPatch,
): readonly Medication[] {
  return updateMedication(meds, id, (med) => ({
    ...med,
    name: patch.name,
    intervalHours: patch.intervalHours,
  }))
}

export function addMedication(meds: readonly Medication[], med: Medication): readonly Medication[] {
  return [...meds, med]
}

export function removeMedication(meds: readonly Medication[], id: string): readonly Medication[] {
  if (!findMedication(meds, id)) return meds
  return meds.filter((med) => med.id !== id)
}
