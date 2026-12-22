import { expect, test } from '@jest/globals'
import * as FilterQuickPickItem from '../src/parts/FilterQuickPickItem/FilterQuickPickItem.ts'

test('returns empty array for empty pattern', () => {
  const result = FilterQuickPickItem.filterQuickPickItem('', 'test')
  expect(result).toStrictEqual([])
})

test('returns empty array for empty word', () => {
  const result = FilterQuickPickItem.filterQuickPickItem('test', '')
  expect(result).toStrictEqual([])
})

test('returns empty array for no match', () => {
  const result = FilterQuickPickItem.filterQuickPickItem('xyz', 'test')
  expect(result).toStrictEqual([])
})

test.each([
  { name: 'returns matches for exact match', value: 'test' },
  { name: 'returns matches for partial match', value: 'te' },
  { name: 'returns matches for case insensitive match', value: 'TEST' },
  { name: 'returns matches for scattered characters', value: 'ts' },
] as const)('$name', ({ value }) => {
  const result = FilterQuickPickItem.filterQuickPickItem(value, 'test')
  expect(result.length).toBeGreaterThan(0)
})
