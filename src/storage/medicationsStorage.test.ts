import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Medication } from '../domain/types'
import { loadMedications, readMedications, saveMedications } from './medicationsStorage'

const KEY = 'meds_tracker_v1'

const taken: Medication = {
  id: '1',
  name: 'Dipirona',
  intervalHours: 6,
  lastTakenAt: '2026-01-10T08:00:00.000Z',
}
const never: Medication = { id: '2', name: 'Vitamina D', intervalHours: 1.5, lastTakenAt: null }

let store: Map<string, string>

beforeEach(() => {
  store = new Map()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value)
    },
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('saveMedications', () => {
  it('grava a lista em JSON sob a chave meds_tracker_v1', () => {
    saveMedications([taken, never])
    expect([...store.keys()]).toEqual([KEY])
    expect(JSON.parse(store.get(KEY)!)).toEqual([taken, never])
  })

  it('substitui a lista anterior', () => {
    saveMedications([taken, never])
    saveMedications([never])
    expect(loadMedications()).toEqual([never])
  })

  it('propaga o erro quando não consegue gravar', () => {
    vi.stubGlobal('localStorage', {
      setItem: () => {
        throw new Error('QuotaExceededError')
      },
    })
    expect(() => saveMedications([taken])).toThrow('QuotaExceededError')
  })
})

describe('loadMedications', () => {
  it('retorna lista vazia quando não há nada salvo', () => {
    expect(loadMedications()).toEqual([])
  })

  it('lê uma lista já existente na chave', () => {
    store.set(KEY, JSON.stringify([taken]))
    expect(loadMedications()).toEqual([taken])
  })

  it('devolve o que foi gravado, na mesma ordem', () => {
    saveMedications([never, taken])
    expect(loadMedications()).toEqual([never, taken])
  })

  it.each(['', '{', 'undefined', '[{"id":"1"', 'null', '42', '"texto"', '{"id":"1"}'])(
    'retorna lista vazia para conteúdo corrompido: %s',
    (raw) => {
      store.set(KEY, raw)
      expect(loadMedications()).toEqual([])
    },
  )

  it.each([
    ['null', null],
    ['texto solto', 'Dipirona'],
    ['id ausente', { ...taken, id: undefined }],
    ['id vazio', { ...taken, id: '' }],
    ['nome não textual', { ...taken, name: 10 }],
    ['intervalo em texto', { ...taken, intervalHours: '6' }],
    ['intervalo zero', { ...taken, intervalHours: 0 }],
    ['intervalo negativo', { ...taken, intervalHours: -6 }],
    ['última dose ausente', { ...taken, lastTakenAt: undefined }],
    ['última dose numérica', { ...taken, lastTakenAt: 1768032000000 }],
    ['última dose inválida', { ...taken, lastTakenAt: 'ontem' }],
  ])('descarta só o registro inválido: %s', (_case, invalid) => {
    store.set(KEY, JSON.stringify([invalid, never]))
    expect(loadMedications()).toEqual([never])
  })

  it('descarta intervalo que estoura para infinito', () => {
    store.set(KEY, '[{"id":"1","name":"X","intervalHours":1e999,"lastTakenAt":null}]')
    expect(loadMedications()).toEqual([])
  })

  it('retorna lista vazia quando o localStorage está bloqueado', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('SecurityError')
      },
    })
    expect(loadMedications()).toEqual([])
  })
})

describe('readMedications', () => {
  it('retorna lista vazia quando a chave não existe (ex.: localStorage.clear em outra aba)', () => {
    expect(readMedications()).toEqual([])
  })

  it('retorna a lista salva', () => {
    store.set(KEY, JSON.stringify([taken]))
    expect(readMedications()).toEqual([taken])
  })

  it.each(['{', 'null', '42', '{"id":"1"}'])('retorna null para conteúdo corrompido: %s', (raw) => {
    store.set(KEY, raw)
    expect(readMedications()).toBeNull()
  })

  it('retorna null quando o localStorage está bloqueado', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('SecurityError')
      },
    })
    expect(readMedications()).toBeNull()
  })
})
