import { useState } from 'react'
import type { Medication } from '../domain/types'
import { BottomSheet, FIELD_CLASS, SECONDARY_CLASS } from './BottomSheet'

const QUICK_INTERVALS = [4, 6, 8, 12, 24]

interface MedicationDialogProps {
  /** `null` ao adicionar um novo remédio. */
  med: Medication | null
  onSave: (values: Pick<Medication, 'name' | 'intervalHours'>) => void
  onDelete: () => void
  onClose: () => void
}

export function MedicationDialog({ med, onSave, onDelete, onClose }: MedicationDialogProps) {
  const [name, setName] = useState(med?.name ?? '')
  const [hours, setHours] = useState(String(med?.intervalHours ?? 8))
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  return (
    <BottomSheet
      title={med ? 'Editar remédio' : 'Adicionar remédio'}
      onSubmit={() => onSave({ name: name.trim(), intervalHours: Number(hours) })}
      onClose={onClose}
      footer={
        med && (
          <button
            type="button"
            onClick={() => (confirmingDelete ? onDelete() : setConfirmingDelete(true))}
            className={`${SECONDARY_CLASS} border-red-700 ${
              confirmingDelete ? 'bg-red-700 text-white' : 'text-red-800'
            }`}
          >
            {confirmingDelete ? 'Toque de novo para excluir' : 'Excluir remédio'}
          </button>
        )
      }
    >
      <label className="flex flex-col gap-2 text-lg font-semibold">
        Nome
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          pattern=".*\S.*"
          title="Informe o nome do remédio"
          maxLength={80}
          autoComplete="off"
          className={FIELD_CLASS}
        />
      </label>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-lg font-semibold">Intervalo</legend>
        <div className="grid grid-cols-5 gap-2">
          {QUICK_INTERVALS.map((quick) => {
            const selected = Number(hours) === quick
            return (
              <button
                key={quick}
                type="button"
                aria-pressed={selected}
                onClick={() => setHours(String(quick))}
                className={`min-h-14 rounded-xl border-2 text-lg font-bold ${
                  selected
                    ? 'border-slate-950 bg-slate-950 text-white'
                    : 'border-slate-500 bg-white'
                }`}
              >
                {quick}h
              </button>
            )
          })}
        </div>
        <label className="flex flex-col gap-2 text-lg">
          Outro intervalo, em horas
          <input
            type="number"
            inputMode="decimal"
            value={hours}
            onChange={(event) => setHours(event.target.value)}
            required
            min={0.25}
            max={720}
            step={0.25}
            className={FIELD_CLASS}
          />
        </label>
      </fieldset>
    </BottomSheet>
  )
}
