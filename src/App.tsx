import { useEffect, useRef, useState } from 'react'
import { AdjustDoseDialog } from './components/AdjustDoseDialog'
import { Header } from './components/Header'
import { MedicationCard } from './components/MedicationCard'
import { MedicationDialog } from './components/MedicationDialog'
import { UndoToast } from './components/UndoToast'
import { sortMedicationsByUrgency } from './domain/schedule'
import type { Medication } from './domain/types'
import {
  type Change,
  type MedicationPatch,
  addMedication,
  editMedication,
  findMedication,
  registerDose,
  removeMedication,
  undoDose,
} from './storage/medicationChanges'
import { createMedicationList, type ListView } from './storage/medicationList'
import { STORAGE_KEY } from './storage/medicationsStorage'

const REFRESH_MS = 30_000
const UNDO_MS = 5_000
/** A lista reordena após o registro; ignora o segundo toque de um toque duplo. */
const DOUBLE_TAP_MS = 700

type DialogState = { kind: 'edit'; med: Medication | null } | { kind: 'adjust'; med: Medication }

interface UndoState {
  kind: 'take' | 'adjust'
  medId: string
  name: string
  /** Dose que este registro gravou; o desfazer só age se ela ainda estiver salva. */
  registeredAt: string
  previousTakenAt: string | null
}

/** O diálogo some se o remédio que ele edita/ajusta foi excluído em outra aba. */
function isDialogCurrent(dialog: DialogState, meds: readonly Medication[]): boolean {
  return dialog.med === null || findMedication(meds, dialog.med.id) !== undefined
}

/** Desfazer só vale enquanto a dose registrada ainda é a salva (issue #2). */
function isUndoCurrent(undo: UndoState, meds: readonly Medication[]): boolean {
  return findMedication(meds, undo.medId)?.lastTakenAt === undo.registeredAt
}

export function App() {
  const [list] = useState(createMedicationList)
  const [view, setView] = useState<ListView>(() => list.read())
  const [now, setNow] = useState(() => new Date())
  const [dialog, setDialog] = useState<DialogState | null>(null)
  const [undo, setUndo] = useState<UndoState | null>(null)
  const [damageDismissed, setDamageDismissed] = useState(false)
  const lastTapRef = useRef(0)
  const meds = view.meds

  useEffect(() => {
    const refresh = () => setNow(new Date())
    const syncFromStorage = () => {
      setView(list.read())
      refresh()
    }
    // Evento `storage` chega em outras abas; `key === null` indica localStorage.clear().
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === STORAGE_KEY) syncFromStorage()
    }
    const onVisibility = () => {
      refresh()
      if (document.visibilityState === 'visible') syncFromStorage()
    }
    const timer = setInterval(refresh, REFRESH_MS)
    // O celular pausa o timer em segundo plano: atualiza ao voltar para o app.
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('storage', onStorage)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('storage', onStorage)
    }
  }, [list])

  useEffect(() => {
    if (!undo) return
    const timer = setTimeout(() => setUndo(null), UNDO_MS)
    return () => clearTimeout(timer)
  }, [undo])

  function syncView(): ListView {
    const next = list.read()
    setView(next)
    return next
  }

  function commit(change: Change): ListView {
    const next = list.apply(change)
    setView(next)
    setNow(new Date())
    return next
  }

  function handleTake(med: Medication) {
    const takenAt = Date.now()
    if (takenAt - lastTapRef.current < DOUBLE_TAP_MS) return
    lastTapRef.current = takenAt

    const current = findMedication(syncView().meds, med.id)
    if (!current) return
    const iso = new Date(takenAt).toISOString()
    commit((items) => registerDose(items, med.id, iso, current.lastTakenAt))
    setUndo({
      kind: 'take',
      medId: med.id,
      name: current.name,
      registeredAt: iso,
      // Toque repetido no mesmo remédio: desfazer volta à dose anterior ao primeiro toque,
      // desde que a dose salva ainda seja a deste registro.
      previousTakenAt:
        undo?.kind === 'take' && undo.medId === med.id && current.lastTakenAt === undo.registeredAt
          ? undo.previousTakenAt
          : current.lastTakenAt,
    })
  }

  function handleAdjust(med: Medication, lastTakenAt: string) {
    const current = findMedication(syncView().meds, med.id)
    setDialog(null)
    if (!current) return
    commit((items) => registerDose(items, med.id, lastTakenAt, current.lastTakenAt))
    setUndo({
      kind: 'adjust',
      medId: med.id,
      name: current.name,
      registeredAt: lastTakenAt,
      previousTakenAt: current.lastTakenAt,
    })
  }

  function handleUndo() {
    if (!undo) return
    commit((items) => undoDose(items, undo.medId, undo.registeredAt, undo.previousTakenAt))
    setUndo(null)
  }

  function handleSave(values: MedicationPatch) {
    const editing = dialog?.med
    if (editing) {
      commit((items) => editMedication(items, editing.id, values))
    } else {
      const id = Date.now().toString(36)
      commit((items) => addMedication(items, { id, lastTakenAt: null, ...values }))
    }
    setDialog(null)
  }

  function handleDelete() {
    const id = dialog?.med?.id
    if (id !== undefined) commit((items) => removeMedication(items, id))
    if (undo?.medId === id) setUndo(null)
    setDialog(null)
  }

  const openDialog = dialog && isDialogCurrent(dialog, meds) ? dialog : null
  const visibleUndo = undo && isUndoCurrent(undo, meds) ? undo : null

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-5 bg-white p-4 pb-28 text-slate-950">
      <Header onAdd={() => setDialog({ kind: 'edit', med: null })} />

      {view.unsaved && (
        <p role="alert" className="rounded-xl bg-red-700 p-4 text-lg font-bold text-white">
          Não foi possível salvar neste aparelho. A última alteração será perdida ao fechar o app.
        </p>
      )}

      {view.damaged && !damageDismissed && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border-2 border-amber-600 bg-amber-100 p-4 text-lg text-amber-950"
        >
          <p>
            <strong>Parte dos dados salvos não pôde ser lida.</strong> Confira se falta algum
            remédio na lista. O conteúdo original continua guardado neste aparelho.
          </p>
          <button
            type="button"
            onClick={() => setDamageDismissed(true)}
            className="min-h-12 rounded-xl border-2 border-amber-950 font-bold active:bg-amber-200"
          >
            Entendi
          </button>
        </div>
      )}

      {meds.length === 0 ? (
        <p className="py-10 text-center text-xl text-slate-700">Nenhum remédio cadastrado.</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {sortMedicationsByUrgency(meds, now).map((med) => (
            <MedicationCard
              key={med.id}
              med={med}
              now={now}
              onTake={() => handleTake(med)}
              onAdjust={() => setDialog({ kind: 'adjust', med })}
              onEdit={() => setDialog({ kind: 'edit', med })}
            />
          ))}
        </ul>
      )}

      {visibleUndo && (
        <UndoToast
          message={`${visibleUndo.name}: ${visibleUndo.kind === 'take' ? 'dose registrada' : 'horário ajustado'}`}
          onUndo={handleUndo}
        />
      )}

      {openDialog?.kind === 'adjust' && (
        <AdjustDoseDialog
          med={openDialog.med}
          now={now}
          onSave={(lastTakenAt) => handleAdjust(openDialog.med, lastTakenAt)}
          onClose={() => setDialog(null)}
        />
      )}

      {openDialog?.kind === 'edit' && (
        <MedicationDialog
          med={openDialog.med}
          onSave={handleSave}
          onDelete={handleDelete}
          onClose={() => setDialog(null)}
        />
      )}
    </main>
  )
}
