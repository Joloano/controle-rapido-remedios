import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Medication } from '../domain/types'
import {
  addMedication,
  editMedication,
  registerDose,
  removeMedication,
  undoDose,
} from './medicationChanges'
import { createMedicationList } from './medicationList'
import { BACKUP_KEY, STORAGE_KEY } from './medicationsStorage'

const T0 = '2026-01-10T08:00:00.000Z'
const T1 = '2026-01-10T09:00:00.000Z'
const T2 = '2026-01-10T09:30:00.000Z'

const remedioA: Medication = { id: 'a', name: 'Dipirona', intervalHours: 6, lastTakenAt: null }
const remedioB: Medication = { id: 'b', name: 'Vitamina D', intervalHours: 24, lastTakenAt: null }

// Armazenamento falso compartilhado pelas "abas" do teste: cada aba é uma
// instância de createMedicationList com o mesmo localStorage.
let store: Map<string, string>
let readsBlocked: boolean
let writesBlocked: boolean

beforeEach(() => {
  store = new Map()
  readsBlocked = false
  writesBlocked = false
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => {
      if (readsBlocked) throw new Error('SecurityError')
      return store.get(key) ?? null
    },
    setItem: (key: string, value: string) => {
      if (writesBlocked) throw new Error('QuotaExceededError')
      store.set(key, value)
    },
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

function seed(meds: Medication[]): void {
  store.set(STORAGE_KEY, JSON.stringify(meds))
}

function stored(): Medication[] {
  return JSON.parse(store.get(STORAGE_KEY) ?? '[]') as Medication[]
}

describe('duas abas', () => {
  it('mantém a dose do remédio A quando a aba 2, com estado antigo, registra o B', () => {
    seed([remedioA, remedioB])
    const aba1 = createMedicationList()
    const aba2 = createMedicationList()

    aba1.apply((meds) => registerDose(meds, 'a', T1, null))
    aba2.apply((meds) => registerDose(meds, 'b', T2, null))

    expect(stored()).toEqual([
      { ...remedioA, lastTakenAt: T1 },
      { ...remedioB, lastTakenAt: T2 },
    ])
  })

  it('a aba que não registrou vê a dose da outra ao reler', () => {
    seed([remedioA, remedioB])
    const aba1 = createMedicationList()
    const aba2 = createMedicationList()

    aba1.apply((meds) => registerDose(meds, 'a', T1, null))

    expect(aba2.read().meds[0]).toEqual({ ...remedioA, lastTakenAt: T1 })
  })

  it('ajustar um remédio em uma aba não altera o outro remédio gravado pela outra', () => {
    seed([remedioA, remedioB])
    const aba1 = createMedicationList()
    const aba2 = createMedicationList()

    aba1.apply((meds) => registerDose(meds, 'a', T1, null))
    aba2.apply((meds) => registerDose(meds, 'b', T0, null))

    expect(stored()).toEqual([
      { ...remedioA, lastTakenAt: T1 },
      { ...remedioB, lastTakenAt: T0 },
    ])
  })

  it('ler a lista não grava nada no armazenamento', () => {
    seed([remedioA])
    const antes = store.get(STORAGE_KEY)
    createMedicationList().read()
    expect(store.get(STORAGE_KEY)).toBe(antes)
  })
})

describe('casos de borda', () => {
  it('adicionar remédio em uma aba aparece na outra depois da leitura', () => {
    seed([remedioA])
    const aba1 = createMedicationList()
    const aba2 = createMedicationList()

    aba1.apply((meds) => addMedication(meds, { ...remedioB, lastTakenAt: null }))

    expect(aba2.read().meds).toEqual([remedioA, remedioB])
  })

  it('armazenamento sem chave (clear em outra aba) esvazia a lista', () => {
    seed([remedioA])
    const aba = createMedicationList()
    store.clear()
    expect(aba.read().meds).toEqual([])
  })
})

describe('falhas de leitura e gravação', () => {
  it('localStorage bloqueado: mantém os remédios em memória', () => {
    seed([remedioA])
    const aba = createMedicationList()
    readsBlocked = true
    expect(aba.read().meds).toEqual([remedioA])
  })

  it('conteúdo corrompido: não apaga os remédios em memória', () => {
    seed([remedioA])
    const aba = createMedicationList()
    store.set(STORAGE_KEY, '{')
    expect(aba.read().meds).toEqual([remedioA])
  })

  it('gravação que falha marca a lista como não salva', () => {
    seed([remedioA])
    const aba = createMedicationList()
    writesBlocked = true

    const view = aba.apply((meds) => registerDose(meds, 'a', T1, null))

    expect(view.unsaved).toBe(true)
    expect(view.meds[0].lastTakenAt).toBe(T1)
    expect(stored()[0].lastTakenAt).toBe(null)
  })

  it('alteração não gravada sobrevive quando outra aba grava antes e é salva na próxima alteração', () => {
    seed([remedioA, remedioB])
    const aba1 = createMedicationList()
    writesBlocked = true
    aba1.apply((meds) => registerDose(meds, 'a', T1, null))

    writesBlocked = false
    createMedicationList().apply((meds) => registerDose(meds, 'b', T2, null))
    const relida = aba1.read()
    expect(relida.meds).toEqual([
      { ...remedioA, lastTakenAt: T1 },
      { ...remedioB, lastTakenAt: T2 },
    ])
    expect(relida.unsaved).toBe(true)

    const salva = aba1.apply((meds) => editMedication(meds, 'b', { name: 'Vitamina D', intervalHours: 12 }))
    expect(salva.unsaved).toBe(false)
    expect(stored()).toEqual([
      { ...remedioA, lastTakenAt: T1 },
      { ...remedioB, lastTakenAt: T2, intervalHours: 12 },
    ])
  })

  it('pendência antiga não apaga a dose mais nova que outra aba já gravou', () => {
    seed([remedioA])
    const aba1 = createMedicationList()
    writesBlocked = true
    aba1.apply((meds) => registerDose(meds, 'a', T1, null))

    writesBlocked = false
    createMedicationList().apply((meds) => registerDose(meds, 'a', T2, null))

    expect(aba1.read().meds[0].lastTakenAt).toBe(T2)
    expect(stored()[0].lastTakenAt).toBe(T2)
  })

  it('ajuste pendente não apaga a dose mais nova que outra aba já gravou', () => {
    seed([remedioA, remedioB])
    const aba1 = createMedicationList()
    writesBlocked = true
    aba1.apply((meds) => registerDose(meds, 'a', T0, null))

    writesBlocked = false
    createMedicationList().apply((meds) => registerDose(meds, 'a', T2, null))

    expect(aba1.read().meds[0].lastTakenAt).toBe(T2)
    aba1.apply((meds) => editMedication(meds, 'b', { name: 'Vitamina D', intervalHours: 12 }))
    expect(stored()[0].lastTakenAt).toBe(T2)
  })
})

describe('desfazer', () => {
  it('restaura a dose anterior do remédio', () => {
    seed([{ ...remedioA, lastTakenAt: T0 }])
    const aba = createMedicationList()
    aba.apply((meds) => registerDose(meds, 'a', T1, T0))

    aba.apply((meds) => undoDose(meds, 'a', T1, T0))

    expect(stored()[0].lastTakenAt).toBe(T0)
  })

  it('não apaga a dose mais nova que outra aba registrou depois', () => {
    seed([{ ...remedioA, lastTakenAt: T0 }])
    const aba1 = createMedicationList()
    const aba2 = createMedicationList()
    aba1.apply((meds) => registerDose(meds, 'a', T1, T0))
    aba2.apply((meds) => registerDose(meds, 'a', T2, T0))

    aba1.apply((meds) => undoDose(meds, 'a', T1, T0))

    expect(stored()[0].lastTakenAt).toBe(T2)
  })
})

describe('regressão: remédio excluído em outra aba', () => {
  it('registrar, ajustar, editar e desfazer um remédio excluído não o recria', () => {
    seed([remedioA])
    const aba1 = createMedicationList()
    const aba2 = createMedicationList()
    aba2.apply((meds) => removeMedication(meds, 'a'))

    aba1.apply((meds) => registerDose(meds, 'a', T1, null))
    aba1.apply((meds) => registerDose(meds, 'a', T1, null))
    aba1.apply((meds) => editMedication(meds, 'a', { name: 'X', intervalHours: 2 }))
    const view = aba1.apply((meds) => undoDose(meds, 'a', T1, null))

    expect(view.meds).toEqual([])
    expect(view.unsaved).toBe(false)
    expect(stored()).toEqual([])
  })
})

describe('dados danificados', () => {
  it('mantém o aviso depois de gravar, com o original no backup', () => {
    const raw = JSON.stringify([{ ...remedioA, intervalHours: '6' }, remedioB])
    store.set(STORAGE_KEY, raw)
    const aba = createMedicationList()
    expect(aba.read()).toMatchObject({ meds: [remedioB], damaged: true })

    const view = aba.apply((meds) => registerDose(meds, 'b', T1, null))

    expect(view).toMatchObject({ damaged: true, unsaved: false })
    expect(JSON.parse(store.get(BACKUP_KEY)!)).toEqual([raw])
    expect(createMedicationList().read().damaged).toBe(false)
  })

  it('não avisa quando os dados estão íntegros', () => {
    seed([remedioA])
    expect(createMedicationList().read().damaged).toBe(false)
  })
})
