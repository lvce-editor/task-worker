import { expect, test } from '@jest/globals'
import * as ExtensionHostWorker from '../src/parts/ExtensionHostWorker/ExtensionHostWorker.ts'
import * as GetPicksCustom from '../src/parts/GetPicksCustom/GetPicksCustom.ts'

test('getPicks returns custom items from args', async () => {
  const customItems = [
    { args: ['Search'], command: 'Layout.openSideBarViewlet', icon: 'Cloud', label: 'Custom Item 1' },
    { label: 'Custom Item 2' },
    { label: 'Custom Item 3' },
  ]
  const args: readonly unknown[] = ['search', customItems]

  const result = await GetPicksCustom.getPicks('search', args)

  expect(result).toHaveLength(3)
  expect(result[0]).toStrictEqual({
    args: ['Search'],
    command: 'Layout.openSideBarViewlet',
    description: '',
    direntType: 0,
    fileIcon: '',
    icon: 'Cloud',
    label: 'Custom Item 1',
    matches: [],
    uri: '',
    value: undefined,
  })
  expect(result[1].label).toBe('Custom Item 2')
  expect(result[2].label).toBe('Custom Item 3')
})

test('getPicks returns empty array when args[1] is missing', async () => {
  const args: readonly unknown[] = ['search']

  const result = await GetPicksCustom.getPicks('search', args)

  expect(result).toStrictEqual([])
})

test('getPicks returns empty array when args[1] is empty', async () => {
  const args: readonly unknown[] = ['search', []]

  const result = await GetPicksCustom.getPicks('search', args)

  expect(result).toStrictEqual([])
})

test('getPicks handles items without label', async () => {
  const customItems = [{ label: 'Item 1' }, {}, { label: 'Item 3' }]
  const args: readonly unknown[] = ['search', customItems]

  const result = await GetPicksCustom.getPicks('search', args)

  expect(result).toHaveLength(3)
  expect(result[0].label).toBe('Item 1')
  expect(result[1].label).toBeUndefined()
  expect(result[2].label).toBe('Item 3')
})

test('getPicks renders quick input items from extension host', async () => {
  using mockRpc = ExtensionHostWorker.registerMockRpc({
    'ExtensionHostQuickPick.renderQuickInput': () => [{ label: 'Search result', value: 'search-result' }],
  })
  const args: readonly unknown[] = [
    'custom',
    [],
    'resolve-id',
    {
      mode: 'quickInput',
      quickInputId: 42,
    },
  ]

  const result = await GetPicksCustom.getPicks('search', args)

  expect(result).toHaveLength(1)
  expect(result[0]).toStrictEqual({
    args: undefined,
    command: undefined,
    description: '',
    direntType: 0,
    fileIcon: '',
    icon: '',
    label: 'Search result',
    matches: [],
    uri: '',
    value: 'search-result',
  })
  expect(mockRpc.invocations).toStrictEqual([['ExtensionHostQuickPick.renderQuickInput', 42, 'search']])
})
