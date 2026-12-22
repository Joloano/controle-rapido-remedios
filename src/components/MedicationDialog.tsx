import { useState } from 'react'
import type { Medication } from '../domain/types'
import { BottomSheet } from './BottomSheet'
import { FIELD, SEGMENT, SEGMENT_GROUP, SEGMENT_IDLE } from './styles'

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
            className={`min-h-14 w-full rounded-md px-4 text-lg font-semibold ${
              confirmingDelete
                ? 'bg-danger text-white'
                : 'text-danger underline underline-offset-4 hover:bg-bg'
            }`}
          >
            {confirmingDelete ? 'Toque de novo para excluir' : 'Excluir remédio'}
          </button>
        )
      }
    >
      <label className="flex flex-col gap-2 text-lg font-semibold">
        Nome do remédio
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          pattern=".*\S.*"
          title="Informe o nome do remédio"
          maxLength={80}
          autoComplete="off"
          className={FIELD}
        />
      </label>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-lg font-semibold">Tomar a cada</legend>
        <div className={SEGMENT_GROUP}>
          {QUICK_INTERVALS.map((quick) => {
            const selected = Number(hours) === quick
            return (
              <button
                key={quick}
                type="button"
                aria-pressed={selected}
                onClick={() => setHours(String(quick))}
                className={`${SEGMENT} text-lg ${selected ? 'bg-text text-white' : SEGMENT_IDLE}`}
              >
                {quick}h
              </button>
            )
          })}
        </div>
        <label className="mt-1 grid grid-cols-[1fr_8rem] items-center gap-4 text-lg">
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
            className={FIELD}
          />
        </label>
      </fieldset>
    </BottomSheet>
  )
}
