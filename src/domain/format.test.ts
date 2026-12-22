import { describe, expect, it } from 'vitest'
import { formatClock, formatDoseDay, formatDoseTime, formatInterval, toDateTimeInputValue } from './format'

describe('formatInterval', () => {
  it.each([
    [8, 'a cada 8h'],
    [1.5, 'a cada 1h 30min'],
    [0.25, 'a cada 15min'],
    [48, 'a cada 48h'],
  ])('formata %s h', (hours, expected) => {
    expect(formatInterval(hours)).toBe(expected)
  })
})

describe('formatDoseTime', () => {
  const now = new Date(2026, 11, 31, 23, 50)

  it.each([
    ['hoje', new Date(2026, 11, 31, 6, 5), '06:05'],
    ['amanhã, na virada do ano', new Date(2027, 0, 1, 0, 0), 'amanhã, 00:00'],
    ['ontem', new Date(2026, 11, 30, 23, 59), 'ontem, 23:59'],
    ['outro dia', new Date(2027, 0, 2, 8, 0), '02/01, 08:00'],
  ])('%s', (_case, date, expected) => {
    expect(formatDoseTime(date, now)).toBe(expected)
  })
})

describe('toDateTimeInputValue', () => {
  it('usa o fuso local, completa com zeros e descarta os segundos', () => {
    expect(toDateTimeInputValue(new Date(2026, 0, 5, 7, 3, 59))).toBe('2026-01-05T07:03')
  })

  it('volta ao mesmo minuto ao ser lido pelo navegador', () => {
    const date = new Date(2026, 11, 31, 23, 50)
    expect(new Date(toDateTimeInputValue(date))).toEqual(date)
  })
})

describe('formatClock e formatDoseDay', () => {
  const now = new Date(2026, 11, 31, 23, 50)

  it('separa o horário do dia', () => {
    const tomorrow = new Date(2027, 0, 1, 7, 5)
    expect(formatClock(tomorrow)).toBe('07:05')
    expect(formatDoseDay(tomorrow, now)).toBe('amanhã')
  })

  it('não informa o dia quando é hoje', () => {
    expect(formatDoseDay(new Date(2026, 11, 31, 0, 0), now)).toBeNull()
  })
})
