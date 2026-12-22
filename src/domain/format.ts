import { formatMinutes } from './schedule'

const timeFormat = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' })
const dayFormat = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' })

/** Ex.: 8 → "a cada 8h"; 1.5 → "a cada 1h 30min". */
export function formatInterval(intervalHours: number): string {
  return `a cada ${formatMinutes(Math.round(intervalHours * 60))}`
}

/** Horário no fuso local; inclui o dia quando não é hoje. */
export function formatDoseTime(date: Date, now: Date): string {
  const time = timeFormat.format(date)
  const isDayOffset = (offset: number) =>
    date.toDateString() ===
    new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset).toDateString()

  if (isDayOffset(0)) return time
  if (isDayOffset(1)) return `amanhã, ${time}`
  if (isDayOffset(-1)) return `ontem, ${time}`
  return `${dayFormat.format(date)}, ${time}`
}

/** Valor para `<input type="datetime-local">`, no fuso local e sem segundos. */
export function toDateTimeInputValue(date: Date): string {
  const pad = (value: number, length = 2) => String(value).padStart(length, '0')
  const day = `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
  return `${day}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}
