import { expect, test } from '@jest/globals'
import type { QuickPickState } from '../src/parts/QuickPickState/QuickPickState.ts'
import * as CreateDefaultState from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as DiffType from '../src/parts/DiffType/DiffType.ts'
import * as DiffValue from '../src/parts/DiffValue/DiffValue.ts'
import * as InputSource from '../src/parts/InputSource/InputSource.ts'

const createQuickPickState = (value: string, inputSource: number): QuickPickState => {
  return {
    ...CreateDefaultState.createDefaultState(),
    focusedIndex: 0,
    inputSource,
    value,
  }
}

test('diffType is RenderValue', () => {
  expect(DiffValue.diffType).toBe(DiffType.RenderValue)
})

test.each([
  {
    expected: true,
    name: 'isEqual returns true when newState inputSource is User',
    newValue: ['new value', InputSource.User],
    oldValue: ['old value', InputSource.Script],
  },
  {
    expected: true,
    name: 'isEqual returns true when values are equal',
    newValue: ['same value', InputSource.Script],
    oldValue: ['same value', InputSource.Script],
  },
  {
    expected: true,
    name: 'isEqual returns true when values are equal and inputSource is User',
    newValue: ['same value', InputSource.User],
    oldValue: ['same value', InputSource.User],
  },
  {
    expected: false,
    name: 'isEqual returns false when values differ and inputSource is not User',
    newValue: ['new value', InputSource.Script],
    oldValue: ['old value', InputSource.Script],
  },
  {
    expected: true,
    name: 'isEqual returns true when newState inputSource is User even with different values',
    newValue: ['completely different value', InputSource.User],
    oldValue: ['old value', InputSource.Script],
  },
  {
    expected: true,
    name: 'isEqual returns true when both values are empty strings',
    newValue: ['', InputSource.Script],
    oldValue: ['', InputSource.Script],
  },
  {
    expected: true,
    name: 'isEqual returns true when newState inputSource is User and oldState value is empty',
    newValue: ['new value', InputSource.User],
    oldValue: ['', InputSource.Script],
  },
] as const)('$name', ({ expected, newValue, oldValue }) => {
  const oldState = createQuickPickState(oldValue[0], oldValue[1])
  const newState = createQuickPickState(newValue[0], newValue[1])
  expect(DiffValue.isEqual(oldState, newState)).toBe(expected)
})
