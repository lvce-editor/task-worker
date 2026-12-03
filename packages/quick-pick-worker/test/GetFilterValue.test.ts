import { expect, test } from '@jest/globals'
import * as GetFilterValue from '../src/parts/GetFilterValue/GetFilterValue.ts'
import * as QuickPickEntryId from '../src/parts/QuickPickEntryId/QuickPickEntryId.ts'

test.each([
  {
    // eslint-disable-next-line sonarjs/no-hardcoded-ip -- This is a go-to-column prefix and a column number.
    args: [QuickPickEntryId.EveryThing, QuickPickEntryId.GoToColumn, '::123'],
    expected: '',
    name: 'returns value when subId is GoToColumn and value starts with ::',
  },
  {
    args: [QuickPickEntryId.EveryThing, QuickPickEntryId.GoToLine, ':123'],
    expected: '',
    name: 'returns value as-is when subId is GoToLine and value starts with :',
  },
  {
    args: [QuickPickEntryId.EveryThing, QuickPickEntryId.GoToColumn, '::'],
    expected: '',
    name: 'returns empty string when subId is GoToColumn and value is ::',
  },
  {
    args: [QuickPickEntryId.EveryThing, QuickPickEntryId.GoToLine, ':'],
    expected: '',
    name: 'returns empty string when subId is GoToLine and value is :',
  },
  {
    args: [QuickPickEntryId.EveryThing, QuickPickEntryId.Noop, '>   '],
    expected: '',
    name: 'returns trimmed value without prefix when id is EveryThing and value starts with > and only whitespace',
  },
  {
    args: [QuickPickEntryId.EveryThing, QuickPickEntryId.Noop, '@ symbol'],
    expected: 'symbol',
    name: 'returns trimmed value without prefix when id is EveryThing and value starts with @',
  },
  {
    args: [QuickPickEntryId.EveryThing, QuickPickEntryId.Noop, '# workspace symbol'],
    expected: 'workspace symbol',
    name: 'returns trimmed value without prefix when id is EveryThing and value starts with #',
  },
  {
    args: [QuickPickEntryId.EveryThing, QuickPickEntryId.Noop, ': line number'],
    expected: 'line number',
    name: 'returns trimmed value without prefix when id is EveryThing and value starts with :',
  },
  {
    args: [QuickPickEntryId.EveryThing, QuickPickEntryId.Noop, 'view test'],
    expected: 'test',
    name: 'returns trimmed value without prefix when id is EveryThing and value starts with view',
  },
  {
    args: [QuickPickEntryId.EveryThing, QuickPickEntryId.Noop, '  test value  '],
    expected: 'test value',
    name: 'returns trimmed value when id is EveryThing and value has no prefix',
  },
  {
    // eslint-disable-next-line sonarjs/no-hardcoded-ip -- This is a go-to-column prefix and a column number.
    args: [QuickPickEntryId.GoToColumn, QuickPickEntryId.Noop, '::123'],
    expected: '',
    name: 'returns value when id is GoToColumn and value starts with ::',
  },
  {
    args: [QuickPickEntryId.GoToLine, QuickPickEntryId.Noop, ':123'],
    expected: '',
    name: 'returns value as-is when id is GoToLine and value starts with :',
  },
  {
    args: [QuickPickEntryId.GoToColumn, QuickPickEntryId.Noop, '::'],
    expected: '',
    name: 'returns empty string when id is GoToColumn and value is ::',
  },
  { args: [QuickPickEntryId.GoToLine, QuickPickEntryId.Noop, ':'], expected: '', name: 'returns value as-is when id is GoToLine and value is :' },
  {
    args: [QuickPickEntryId.ColorTheme, QuickPickEntryId.Noop, 'test value'],
    expected: 'test value',
    name: 'returns value as-is when id is ColorTheme',
  },
  { args: [QuickPickEntryId.Commands, QuickPickEntryId.Noop, 'test value'], expected: 'test value', name: 'returns value as-is when id is Commands' },
  { args: [QuickPickEntryId.Custom, QuickPickEntryId.Noop, 'test value'], expected: 'test value', name: 'returns value as-is when id is Custom' },
  { args: [QuickPickEntryId.File, QuickPickEntryId.Noop, 'test value'], expected: 'test value', name: 'returns value as-is when id is File' },
  {
    args: [QuickPickEntryId.File, QuickPickEntryId.Commands, '>'],
    expected: '',
    name: 'returns empty string when id is File, subId is Commands, and value is just >',
  },
  { args: [QuickPickEntryId.Help, QuickPickEntryId.Noop, 'test value'], expected: 'test value', name: 'returns value as-is when id is Help' },
  { args: [QuickPickEntryId.Recent, QuickPickEntryId.Noop, 'test value'], expected: 'test value', name: 'returns value as-is when id is Recent' },
  { args: [QuickPickEntryId.Symbol, QuickPickEntryId.Noop, 'test value'], expected: 'test value', name: 'returns value as-is when id is Symbol' },
  { args: [QuickPickEntryId.View, QuickPickEntryId.Noop, 'test value'], expected: 'test value', name: 'returns value as-is when id is View' },
  {
    args: [QuickPickEntryId.WorkspaceSymbol, QuickPickEntryId.Noop, 'test value'],
    expected: 'test value',
    name: 'returns value as-is when id is WorkspaceSymbol',
  },
  { args: [QuickPickEntryId.Noop, QuickPickEntryId.Noop, 'test value'], expected: 'test value', name: 'returns value as-is when id is Noop' },
  { args: [999, QuickPickEntryId.Noop, 'test value'], expected: 'test value', name: 'returns value as-is when id is unknown' },
  {
    args: [QuickPickEntryId.EveryThing, QuickPickEntryId.Noop, ''],
    expected: '',
    name: 'returns empty string when id is EveryThing and value is empty',
  },
  { args: [999, QuickPickEntryId.Noop, ''], expected: '', name: 'returns empty string when id is unknown and value is empty' },
  { args: [999, QuickPickEntryId.Noop, ''], expected: '', name: 'returns value as-is when id is unknown and value is empty' },
  {
    args: [QuickPickEntryId.EveryThing, QuickPickEntryId.GoToColumn, ':::123'],
    expected: '',
    name: 'returns value when subId is GoToColumn and value has multiple colons',
  },
  {
    args: [QuickPickEntryId.EveryThing, QuickPickEntryId.GoToLine, ': 123'],
    expected: '',
    name: 'returns value when subId is GoToLine and value starts with : and has spaces',
  },
  {
    args: [QuickPickEntryId.EveryThing, QuickPickEntryId.GoToColumn, ':: 123'],
    expected: '',
    name: 'returns value when subId is GoToColumn and value starts with :: and has spaces',
  },
  {
    args: [QuickPickEntryId.EveryThing, QuickPickEntryId.Noop, '> test\nvalue'],
    expected: 'test\nvalue',
    name: 'returns trimmed value when id is EveryThing and value has newlines',
  },
  {
    args: [QuickPickEntryId.EveryThing, QuickPickEntryId.Noop, '> test\tvalue'],
    expected: 'test\tvalue',
    name: 'returns trimmed value when id is EveryThing and value has tabs',
  },
  {
    args: [QuickPickEntryId.EveryThing, QuickPickEntryId.Noop, '> test@value#123'],
    expected: 'test@value#123',
    name: 'returns value when id is EveryThing and value starts with > and has special characters',
  },
  {
    args: [QuickPickEntryId.EveryThing, QuickPickEntryId.Noop, '> test 测试'],
    expected: 'test 测试',
    name: 'returns value when id is EveryThing and value starts with > and has unicode characters',
  },
  {
    args: [QuickPickEntryId.EveryThing, QuickPickEntryId.Noop, '> test 🎉'],
    expected: 'test 🎉',
    name: 'returns value when id is EveryThing and value starts with > and has emoji',
  },
  {
    args: [QuickPickEntryId.EveryThing, QuickPickEntryId.GoToColumn, '::测试123'],
    expected: '',
    name: 'returns value when subId is GoToColumn and value has unicode characters',
  },
  {
    args: [QuickPickEntryId.EveryThing, QuickPickEntryId.GoToColumn, '::🎉123'],
    expected: '',
    name: 'returns value when subId is GoToColumn and value has emoji',
  },
  {
    args: [QuickPickEntryId.GoToColumn, QuickPickEntryId.Noop, '::测试123'],
    expected: '',
    name: 'returns value when id is GoToColumn and value has unicode characters',
  },
  {
    args: [QuickPickEntryId.GoToColumn, QuickPickEntryId.Noop, '::🎉123'],
    expected: '',
    name: 'returns value when id is GoToColumn and value has emoji',
  },
  {
    args: [QuickPickEntryId.EveryThing, QuickPickEntryId.Noop, '>     '],
    expected: '',
    name: 'returns value when id is EveryThing and value starts with > and has only spaces after prefix',
  },
  {
    args: [QuickPickEntryId.EveryThing, QuickPickEntryId.Noop, '@     '],
    expected: '',
    name: 'returns value when id is EveryThing and value starts with @ and has only spaces after prefix',
  },
  {
    args: [QuickPickEntryId.EveryThing, QuickPickEntryId.Noop, '#     '],
    expected: '',
    name: 'returns value when id is EveryThing and value starts with # and has only spaces after prefix',
  },
  {
    args: [QuickPickEntryId.EveryThing, QuickPickEntryId.Noop, ':     '],
    expected: '',
    name: 'returns value when id is EveryThing and value starts with : and has only spaces after prefix',
  },
  {
    args: [QuickPickEntryId.EveryThing, QuickPickEntryId.Noop, 'view      '],
    expected: '',
    name: 'returns value when id is EveryThing and value starts with view  and has only spaces after prefix',
  },
  {
    args: [QuickPickEntryId.EveryThing, QuickPickEntryId.GoToLine, '> test'],
    expected: '',
    name: 'returns value when subId is GoToLine takes precedence over id',
  },
  {
    args: [QuickPickEntryId.EveryThing, QuickPickEntryId.GoToColumn, '::test'],
    expected: '',
    name: 'returns value when subId is GoToColumn takes precedence over id with :: prefix',
  },
  {
    args: [QuickPickEntryId.EveryThing, QuickPickEntryId.GoToLine, ':test'],
    expected: '',
    name: 'returns value when subId is GoToLine takes precedence over id with : prefix',
  },
] as const)('$name', ({ args, expected }) => {
  expect(GetFilterValue.getFilterValue(args[0], args[1], args[2])).toBe(expected)
})

test.each([
  { expected: 'test value', name: 'returns trimmed value without prefix when id is EveryThing and value starts with >', value: '> test value' },
  {
    expected: 'test value',
    name: 'returns trimmed value without prefix when id is EveryThing and value starts with > with whitespace',
    value: '>  test value  ',
  },
  { expected: '', name: 'returns empty string when id is EveryThing and value is just >', value: '>' },
] as const)('$name', ({ expected, value }) => {
  const result = GetFilterValue.getFilterValue(QuickPickEntryId.EveryThing, QuickPickEntryId.Noop, value)
  expect(result).toBe(expected)
})

test('returns value when id is EveryThing and value starts with > and is very long', () => {
  const longValue = '> ' + 'a'.repeat(1000)
  const result = GetFilterValue.getFilterValue(QuickPickEntryId.EveryThing, QuickPickEntryId.Noop, longValue)
  expect(result).toBe('a'.repeat(1000))
})

test('returns value when subId is GoToColumn and value is very long', () => {
  const longValue = '::' + 'a'.repeat(1000)
  const result = GetFilterValue.getFilterValue(QuickPickEntryId.EveryThing, QuickPickEntryId.GoToColumn, longValue)
  expect(result).toBe('')
})
