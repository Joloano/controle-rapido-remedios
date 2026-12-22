import type { Medication } from '../domain/types'
import type { Change } from './medicationChanges'
import { loadMedications, readStored, saveMedications } from './medicationsStorage'

/** O que a tela mostra: a lista atual e se há alterações que não foram gravadas. */
export interface ListView {
  readonly meds: readonly Medication[]
  readonly unsaved: boolean
  /** Algum conteúdo salvo não pôde ser lido desde que a aba foi aberta. */
  readonly damaged: boolean
}

/**
 * Lista de uma aba. Cada alteração parte da lista mais recente do armazenamento
 * (issue #2), não do estado antigo desta aba.
 */
export interface MedicationList {
  /** Relê o armazenamento (se legível) e devolve a visão atual. Não grava. */
  read(): ListView
  /** Aplica a alteração sobre a lista mais recente e tenta gravar. */
  apply(change: Change): ListView
}

/** Cria a lista sem efeitos colaterais: não grava nem registra listeners. */
export function createMedicationList(): MedicationList {
  let meds: readonly Medication[] = loadMedications()
  let pending: Change[] = []
  let damaged = false

  function refresh(): void {
    const { meds: stored, damaged: storedDamaged } = readStored()
    damaged ||= storedDamaged
    // Leitura falhou: mantém a memória, para não apagar da tela o que só existe aqui.
    if (stored === null) return
    meds = pending.reduce<readonly Medication[]>((current, change) => change(current), stored)
  }

  function view(): ListView {
    return { meds, unsaved: pending.length > 0, damaged }
  }

  function save(): void {
    try {
      saveMedications(meds)
      pending = []
    } catch {
      // Gravação falhou (ex.: armazenamento cheio): a alteração fica pendente e é
      // reaplicada sobre a lista salva na próxima leitura, sem ser descartada.
    }
  }

  return {
    read() {
      refresh()
      return view()
    },
    apply(change) {
      refresh()
      const next = change(meds)
      if (next === meds && pending.length === 0) return view()
      meds = next
      pending = [...pending, change]
      save()
      return view()
    },
  }
}
