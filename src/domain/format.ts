import { formatMinutes } from './schedule'

const timeFormat = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' })
const dayFormat = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' })

/** Ex.: 8 → "a cada 8h"; 1.5 → "a cada 1h 30min". */
export function formatInterval(intervalHours: number): string {
  return `a cada ${formatMinutes(Math.round(intervalHours * 60))}`
}

/** Horário no fuso local, ex.: "16:30". */
export function formatClock(date: Date): string {
  return timeFormat.format(date)
}

/** Dia no fuso local: "amanhã", "ontem" ou "02/01"; `null` quando é hoje. */
export function formatDoseDay(date: Date, now: Date): string | null {
  const isDayOffset = (offset: number) =>
    date.toDateString() ===
    new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset).toDateString()

  if (isDayOffset(0)) return null
  if (isDayOffset(1)) return 'amanhã'
  if (isDayOffset(-1)) return 'ontem'
  return dayFormat.format(date)
}

/** Dia (quando não é hoje) e horário, ex.: "ontem, 20:25". */
export function formatDoseTime(date: Date, now: Date): string {
  const day = formatDoseDay(date, now)
  return day === null ? formatClock(date) : `${day}, ${formatClock(date)}`
}

/** Valor para `<input type="datetime-local">`, no fuso local e sem segundos. */
export function toDateTimeInputValue(date: Date): string {
  const pad = (value: number, length = 2) => String(value).padStart(length, '0')
  const day = `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
  return `${day}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}
