import { expect, test } from '@jest/globals'
import * as GetIndex from '../src/parts/GetIndex/GetIndex.ts'

test.each([
  { expected: 0, name: 'calculates index for first item', y2: 150 },
  { expected: 1, name: 'calculates index for second item', y2: 180 },
  { expected: 2, name: 'calculates index for third item', y2: 210 },
  { expected: 1, name: 'floors fractional results', y2: 195 },
] as const)('$name', ({ expected, y2 }) => {
  const top = 100
  const headerHeight = 50
  const itemHeight = 30
  const y = y2
  const result = GetIndex.getIndex(top, headerHeight, itemHeight, y)
  expect(result).toBe(expected)
})

test('handles different item heights', () => {
  const top = 0
  const headerHeight = 20
  const itemHeight = 50
  const y = 120
  const result = GetIndex.getIndex(top, headerHeight, itemHeight, y)
  expect(result).toBe(2)
})

test('handles different header heights', () => {
  const top = 50
  const headerHeight = 100
  const itemHeight = 25
  const y = 200
  const result = GetIndex.getIndex(top, headerHeight, itemHeight, y)
  expect(result).toBe(2)
})

test('returns negative index when clicking above items', () => {
  const top = 100
  const headerHeight = 50
  const itemHeight = 30
  const y = 140
  const result = GetIndex.getIndex(top, headerHeight, itemHeight, y)
  expect(result).toBe(-1)
})

test('handles zero top position', () => {
  const top = 0
  const headerHeight = 40
  const itemHeight = 20
  const y = 60
  const result = GetIndex.getIndex(top, headerHeight, itemHeight, y)
  expect(result).toBe(1)
})

test('handles zero header height', () => {
  const top = 50
  const headerHeight = 0
  const itemHeight = 30
  const y = 80
  const result = GetIndex.getIndex(top, headerHeight, itemHeight, y)
  expect(result).toBe(1)
})
