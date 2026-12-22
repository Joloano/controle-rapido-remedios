import { describe, expect, it } from 'vitest'
import type { Medication } from '../domain/types'
import {
  addMedication,
  editMedication,
  findMedication,
  registerDose,
  removeMedication,
  undoDose,
} from './medicationChanges'

const T0 = '2026-01-10T08:00:00.000Z'
const T1 = '2026-01-10T09:00:00.000Z'
const T2 = '2026-01-10T09:30:00.000Z'
const FUTURO = '2026-01-10T23:00:00.000Z'

const remedioA: Medication = { id: 'a', name: 'Dipirona', intervalHours: 6, lastTakenAt: null }
const remedioB: Medication = { id: 'b', name: 'Vitamina D', intervalHours: 24, lastTakenAt: T0 }
const lista = [remedioA, remedioB]

describe('registerDose', () => {
  it('registra a dose só no remédio indicado', () => {
    expect(registerDose(lista, 'a', T1, null)).toEqual([{ ...remedioA, lastTakenAt: T1 }, remedioB])
  })

  it('grava horário anterior à dose salva quando ela não mudou desde a leitura', () => {
    const salva = [{ ...remedioB, lastTakenAt: T2 }]
    expect(registerDose(salva, 'b', T1, T2)[0].lastTakenAt).toBe(T1)
  })

  it('grava horário quando a dose salva é futura e não mudou desde a leitura', () => {
    const salva = [{ ...remedioB, lastTakenAt: FUTURO }]
    expect(registerDose(salva, 'b', T1, FUTURO)[0].lastTakenAt).toBe(T1)
  })

  it('preserva a dose mais nova que outra aba registrou depois da leitura', () => {
    const outraAba = [{ ...remedioB, lastTakenAt: T2 }]
    expect(registerDose(outraAba, 'b', T1, T0)[0].lastTakenAt).toBe(T2)
  })

  it('devolve a mesma lista quando o remédio não existe', () => {
    expect(registerDose(lista, 'x', T1, null)).toBe(lista)
  })
})

describe('undoDose', () => {
  it('restaura a dose anterior quando a salva ainda é a registrada', () => {
    expect(undoDose(lista, 'b', T0, null)[1].lastTakenAt).toBe(null)
  })

  it('não mexe quando outra dose mais nova está salva', () => {
    const outraAba = [remedioA, { ...remedioB, lastTakenAt: T2 }]
    expect(undoDose(outraAba, 'b', T1, T0)).toBe(outraAba)
  })

  it('devolve a mesma lista quando o remédio não existe', () => {
    expect(undoDose(lista, 'x', T0, null)).toBe(lista)
  })
})

describe('editMedication', () => {
  it('altera nome e intervalo e preserva a última dose salva', () => {
    const editado = editMedication(lista, 'b', { name: 'Vit. D', intervalHours: 12 })
    expect(editado[1]).toEqual({ ...remedioB, name: 'Vit. D', intervalHours: 12 })
  })

  it('devolve a mesma lista quando o remédio não existe', () => {
    expect(editMedication(lista, 'x', { name: 'X', intervalHours: 2 })).toBe(lista)
  })
})

describe('addMedication', () => {
  it('adiciona o remédio no fim da lista', () => {
    expect(addMedication(lista, { ...remedioA, id: 'c' })).toEqual([...lista, { ...remedioA, id: 'c' }])
  })
})

describe('removeMedication', () => {
  it('remove somente o remédio indicado', () => {
    expect(removeMedication(lista, 'a')).toEqual([remedioB])
  })

  it('devolve a mesma lista quando o remédio não existe', () => {
    expect(removeMedication(lista, 'x')).toBe(lista)
  })
})

describe('findMedication', () => {
  it('encontra pelo id e devolve undefined quando não existe', () => {
    expect(findMedication(lista, 'b')).toBe(remedioB)
    expect(findMedication(lista, 'x')).toBeUndefined()
  })
})
