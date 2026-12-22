import { useState } from 'react'
import { formatDoseTime, toDateTimeInputValue } from '../domain/format'
import { formatMinutes, getNextDoseAt } from '../domain/schedule'
import type { Medication } from '../domain/types'
import { BottomSheet } from './BottomSheet'
import { FIELD, SEGMENT, SEGMENT_GROUP, SEGMENT_IDLE } from './styles'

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

  const takenAt = new Date(value)
  const isValid = !Number.isNaN(takenAt.getTime()) && takenAt <= now

  return (
    <BottomSheet
      title={`Quando tomou ${med.name}?`}
      onSubmit={() => onSave(takenAt.toISOString())}
      onClose={onClose}
    >
      <div className={SEGMENT_GROUP}>
        {QUICK_MINUTES_AGO.map((minutes) => (
          <button
            key={minutes}
            type="button"
            onClick={() => setValue(toDateTimeInputValue(new Date(Date.now() - minutes * 60_000)))}
            className={`${SEGMENT} ${SEGMENT_IDLE}`}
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
          className={`${FIELD} tabular-nums`}
        />
      </label>
      <p aria-live="polite" className="text-lg">
        {isValid ? (
          <>
            Próxima dose:{' '}
            <strong className="tabular-nums">
              {formatDoseTime(getNextDoseAt(takenAt.toISOString(), med.intervalHours), now)}
            </strong>
          </>
        ) : (
          'Informe um horário que já passou.'
        )}
      </p>
    </BottomSheet>
  )
}
