import { useEffect, useRef, useState } from 'react'
import { AdjustDoseDialog } from './components/AdjustDoseDialog'
import { Header } from './components/Header'
import { MedicationCard } from './components/MedicationCard'
import { MedicationDialog } from './components/MedicationDialog'
import { UndoToast } from './components/UndoToast'
import { sortMedicationsByUrgency } from './domain/schedule'
import type { Medication } from './domain/types'
import { loadMedications, saveMedications } from './storage/medicationsStorage'

const REFRESH_MS = 30_000
const UNDO_MS = 5_000
/** A lista reordena após o registro; ignora o segundo toque de um toque duplo. */
const DOUBLE_TAP_MS = 700

type DialogState = { kind: 'edit'; med: Medication | null } | { kind: 'adjust'; med: Medication }

interface UndoState {
  kind: 'take' | 'adjust'
  medId: string
  name: string
  previousTakenAt: string | null
}

export function App() {
  const [meds, setMeds] = useState(loadMedications)
  const [now, setNow] = useState(() => new Date())
  const [dialog, setDialog] = useState<DialogState | null>(null)
  const [undo, setUndo] = useState<UndoState | null>(null)
  const [saveFailed, setSaveFailed] = useState(false)
  const lastTapRef = useRef(0)

  useEffect(() => {
    const refresh = () => setNow(new Date())
    const timer = setInterval(refresh, REFRESH_MS)
    // O celular pausa o timer em segundo plano: atualiza ao voltar para o app.
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  useEffect(() => {
    if (!undo) return
    const timer = setTimeout(() => setUndo(null), UNDO_MS)
    return () => clearTimeout(timer)
  }, [undo])

  function updateMeds(next: Medication[]) {
    setMeds(next)
    setNow(new Date())
    try {
      saveMedications(next)
      setSaveFailed(false)
    } catch {
      setSaveFailed(true)
    }
  }

  function setLastTaken(id: string, lastTakenAt: string | null) {
    updateMeds(meds.map((med) => (med.id === id ? { ...med, lastTakenAt } : med)))
  }

  function handleTake(med: Medication) {
    const takenAt = Date.now()
    if (takenAt - lastTapRef.current < DOUBLE_TAP_MS) return
    lastTapRef.current = takenAt

    setLastTaken(med.id, new Date(takenAt).toISOString())
    setUndo({
      kind: 'take',
      medId: med.id,
      name: med.name,
      // Toque repetido no mesmo remédio: desfazer volta à dose original.
      previousTakenAt:
        undo?.kind === 'take' && undo.medId === med.id ? undo.previousTakenAt : med.lastTakenAt,
    })
  }

  function handleAdjust(med: Medication, lastTakenAt: string) {
    setLastTaken(med.id, lastTakenAt)
    setUndo({
      kind: 'adjust',
      medId: med.id,
      name: med.name,
      previousTakenAt: med.lastTakenAt,
    })
    setDialog(null)
  }

  function handleUndo() {
    if (!undo) return
    setLastTaken(undo.medId, undo.previousTakenAt)
    setUndo(null)
  }

  function handleSave(values: Pick<Medication, 'name' | 'intervalHours'>) {
    const editing = dialog?.med
    updateMeds(
      editing
        ? meds.map((med) => (med.id === editing.id ? { ...med, ...values } : med))
        : [...meds, { id: Date.now().toString(36), lastTakenAt: null, ...values }],
    )
    setDialog(null)
  }

  function handleDelete() {
    const id = dialog?.med?.id
    updateMeds(meds.filter((med) => med.id !== id))
    if (undo?.medId === id) setUndo(null)
    setDialog(null)
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-5 bg-white p-4 pb-28 text-slate-950">
      <Header onAdd={() => setDialog({ kind: 'edit', med: null })} />

      {saveFailed && (
        <p role="alert" className="rounded-xl bg-red-700 p-4 text-lg font-bold text-white">
          Não foi possível salvar neste aparelho. A última alteração será perdida ao fechar o app.
        </p>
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

      {undo && (
        <UndoToast
          message={`${undo.name}: ${undo.kind === 'take' ? 'dose registrada' : 'horário ajustado'}`}
          onUndo={handleUndo}
        />
      )}

      {dialog?.kind === 'adjust' && (
        <AdjustDoseDialog
          med={dialog.med}
          now={now}
          onSave={(lastTakenAt) => handleAdjust(dialog.med, lastTakenAt)}
          onClose={() => setDialog(null)}
        />
      )}

      {dialog?.kind === 'edit' && (
        <MedicationDialog
          med={dialog.med}
          onSave={handleSave}
          onDelete={handleDelete}
          onClose={() => setDialog(null)}
        />
      )}
    </main>
  )
}
