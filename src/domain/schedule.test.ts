import { describe, expect, it } from 'vitest'
import { getDoseStatus, getNextDoseAt, sortMedicationsByUrgency } from './schedule'
import type { Medication } from './types'

function makeMed(overrides: Partial<Medication> = {}): Medication {
  return {
    id: 'med',
    name: 'Remédio',
    intervalHours: 8,
    lastTakenAt: '2026-01-10T08:00:00.000Z',
    ...overrides,
  }
}

describe('getNextDoseAt', () => {
  it('soma o intervalo à última dose', () => {
    expect(getNextDoseAt('2026-01-10T08:00:00.000Z', 8)).toEqual(
      new Date('2026-01-10T16:00:00.000Z'),
    )
  })

  it('atravessa a meia-noite no fuso local', () => {
    const lastTaken = new Date(2026, 0, 10, 22, 30)
    const next = getNextDoseAt(lastTaken.toISOString(), 8)
    expect(next).toEqual(new Date(2026, 0, 11, 6, 30))
  })

  it.each([
    ['cai exatamente à meia-noite', '2026-01-10T16:00:00.000Z', 8, '2026-01-11T00:00:00.000Z'],
    ['virada de mês', '2026-04-30T20:00:00.000Z', 6, '2026-05-01T02:00:00.000Z'],
    ['virada de ano', '2026-12-31T20:00:00.000Z', 6, '2027-01-01T02:00:00.000Z'],
    ['29 de fevereiro', '2028-02-28T20:00:00.000Z', 6, '2028-02-29T02:00:00.000Z'],
    ['mais de um dia', '2026-01-10T08:00:00.000Z', 72, '2026-01-13T08:00:00.000Z'],
  ])('%s', (_case, last, hours, expected) => {
    expect(getNextDoseAt(last, hours).toISOString()).toBe(expected)
  })

  it.each([
    [0.5, '2026-01-10T08:30:00.000Z'],
    [1.5, '2026-01-10T09:30:00.000Z'],
    [2.25, '2026-01-10T10:15:00.000Z'],
    [1 / 3, '2026-01-10T08:20:00.000Z'],
    [1.1, '2026-01-10T09:06:00.000Z'],
  ])('aceita intervalo quebrado de %s h', (hours, expected) => {
    expect(getNextDoseAt('2026-01-10T08:00:00.000Z', hours).toISOString()).toBe(expected)
  })

  it('respeita o offset informado na data', () => {
    expect(getNextDoseAt('2026-01-10T22:00:00-03:00', 8).toISOString()).toBe(
      '2026-01-11T09:00:00.000Z',
    )
  })

  it.each(['', 'ontem'])('rejeita data inválida "%s"', (last) => {
    expect(() => getNextDoseAt(last, 8)).toThrow(RangeError)
  })

  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])('rejeita intervalo %s', (hours) => {
    expect(() => getNextDoseAt('2026-01-10T08:00:00.000Z', hours)).toThrow(RangeError)
  })
})

describe('getDoseStatus', () => {
  it('retorna pending quando nunca foi tomado', () => {
    expect(getDoseStatus(makeMed({ lastTakenAt: null }), new Date())).toEqual({
      status: 'pending',
      label: 'sem registro',
      nextDoseAt: null,
    })
  })

  // Próxima dose: 16:00:00.000Z
  it.each([
    ['08:00:00.000', 'scheduled', 'em 8h'],
    ['13:45:00.000', 'scheduled', 'em 2h 15min'],
    ['15:00:00.000', 'scheduled', 'em 1h'],
    ['15:29:00.000', 'scheduled', 'em 31min'],
    ['15:29:59.999', 'scheduled', 'em 31min'],
    ['15:30:00.000', 'due_soon', 'em 30min'],
    ['15:59:30.000', 'due_soon', 'em 1min'],
    ['16:00:00.000', 'due_soon', 'agora'],
    ['16:00:00.001', 'overdue', 'atrasado há menos de 1min'],
    ['16:01:00.000', 'overdue', 'atrasado há 1min'],
    ['16:20:59.000', 'overdue', 'atrasado há 20min'],
    ['17:00:00.000', 'overdue', 'atrasado há 1h'],
    ['18:05:00.000', 'overdue', 'atrasado há 2h 5min'],
  ])('às %s retorna %s, "%s"', (time, status, label) => {
    expect(getDoseStatus(makeMed(), new Date(`2026-01-10T${time}Z`))).toEqual({
      status,
      label,
      nextDoseAt: new Date('2026-01-10T16:00:00.000Z'),
    })
  })

  it.each([
    [new Date(2026, 0, 10, 23, 50), 'due_soon', 'em 20min'],
    [new Date(2026, 0, 11, 0, 30), 'overdue', 'atrasado há 20min'],
  ])('calcula o status em volta da meia-noite local (%s)', (now, status, label) => {
    // Próxima dose: 00:10 do dia 11
    const med = makeMed({ lastTakenAt: new Date(2026, 0, 10, 16, 10).toISOString() })
    expect(getDoseStatus(med, now)).toMatchObject({ status, label })
  })

  it('funciona com intervalo quebrado', () => {
    const med = makeMed({ intervalHours: 1.5 })
    expect(getDoseStatus(med, new Date('2026-01-10T08:15:00.000Z'))).toMatchObject({
      status: 'scheduled',
      label: 'em 1h 15min',
    })
  })

  it('mostra atrasos de mais de um dia em horas', () => {
    expect(getDoseStatus(makeMed(), new Date('2026-01-11T18:10:00.000Z')).label).toBe(
      'atrasado há 26h 10min',
    )
  })
})

describe('sortMedicationsByUrgency', () => {
  const now = new Date('2026-01-10T12:00:00.000Z')
  const never = makeMed({ id: 'never', lastTakenAt: null })
  const later = makeMed({ id: 'later', lastTakenAt: '2026-01-10T11:00:00.000Z' })
  const soon = makeMed({ id: 'soon', lastTakenAt: '2026-01-10T04:20:00.000Z' })
  const late = makeMed({ id: 'late', lastTakenAt: '2026-01-10T03:50:00.000Z' })
  const veryLate = makeMed({ id: 'veryLate', lastTakenAt: '2026-01-09T20:00:00.000Z' })

  const sortedIds = (meds: Medication[]) => sortMedicationsByUrgency(meds, now).map((m) => m.id)

  it('ordena atrasados, próximos e sem registro', () => {
    expect(sortedIds([never, later, late, soon, veryLate])).toEqual([
      'veryLate',
      'late',
      'soon',
      'later',
      'never',
    ])
  })

  it('compara a próxima dose, não a última tomada', () => {
    const shortInterval = makeMed({
      id: 'short',
      intervalHours: 1.5,
      lastTakenAt: '2026-01-10T11:30:00.000Z',
    })
    expect(sortedIds([later, shortInterval])).toEqual(['short', 'later'])
  })

  it('preserva a ordem original em empates', () => {
    const never2 = { ...never, id: 'never2' }
    const soon2 = { ...soon, id: 'soon2' }
    expect(sortedIds([never2, soon2, never, soon])).toEqual(['soon2', 'soon', 'never2', 'never'])
  })

  it('não altera a lista recebida', () => {
    const meds = [never, late]
    sortMedicationsByUrgency(meds, now)
    expect(meds).toEqual([never, late])
  })

  it('aceita lista vazia', () => {
    expect(sortMedicationsByUrgency([], now)).toEqual([])
  })
})
