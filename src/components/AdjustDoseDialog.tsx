import { useState } from 'react'
import { toDateTimeInputValue } from '../domain/format'
import { formatMinutes } from '../domain/schedule'
import type { Medication } from '../domain/types'
import { BottomSheet, FIELD_CLASS } from './BottomSheet'

const QUICK_MINUTES_AGO = [10, 20, 30, 60]

interface AdjustDoseDialogProps {
  med: Medication
  now: Date
  onSave: (lastTakenAt: string) => void
  onClose: () => void
}

export function AdjustDoseDialog({ med, now, onSave, onClose }: AdjustDoseDialogProps) {
  const [value, setValue] = useState(() =>
    toDateTimeInputValue(med.lastTakenAt === null ? now : new Date(med.lastTakenAt)),
  )

  return (
    <BottomSheet
      title={`Quando tomou ${med.name}?`}
      onSubmit={() => onSave(new Date(value).toISOString())}
      onClose={onClose}
    >
      <div className="grid grid-cols-4 gap-2">
        {QUICK_MINUTES_AGO.map((minutes) => (
          <button
            key={minutes}
            type="button"
            onClick={() => setValue(toDateTimeInputValue(new Date(Date.now() - minutes * 60_000)))}
            className="min-h-14 rounded-xl border-2 border-slate-500 font-bold active:bg-slate-200"
          >
            há {formatMinutes(minutes)}
          </button>
        ))}
      </div>
      <label className="flex flex-col gap-2 text-lg font-semibold">
        Dia e horário da última dose
        <input
          type="datetime-local"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          required
          max={toDateTimeInputValue(now)}
          className={FIELD_CLASS}
        />
      </label>
    </BottomSheet>
  )
}
