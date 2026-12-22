import { expect, test } from '@jest/globals'
import { EditorWorker, RendererWorker } from '@lvce-editor/rpc-registry'
import { getPicks } from '../src/parts/GetPicksGoToLine/GetPicksGoToLine.ts'

test('returns instruction when value is ":"', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'GetActiveEditor.getActiveEditorId': () => 1,
  })

  using mockEditorRpc = EditorWorker.registerMockRpc({
    'Editor.getLines2': (editorId: number) => {
      if (editorId === 1) {
        return ['line1', 'line2', 'line3']
      }
      throw new Error(`unexpected editorId ${editorId}`)
    },
  })

  const result = await getPicks(':')
  expect(result).toHaveLength(1)
  expect(result[0]).toStrictEqual({
    description: '',
    direntType: 0,
    fileIcon: '',
    icon: '',
    label: 'Type a line number to go to (from 1 to 3)',
    matches: [],
    uri: '',
  })
  expect(mockRpc.invocations).toStrictEqual([['GetActiveEditor.getActiveEditorId']])
  expect(mockEditorRpc.invocations).toStrictEqual([['Editor.getLines2', 1]])
})

test('returns position preview when value starts with ":" and has number', async () => {
  const result = await getPicks(':2')
  expect(result).toHaveLength(1)
  expect(result[0]).toStrictEqual({
    description: '',
    direntType: 0,
    fileIcon: '',
    icon: '',
    label: "Press 'Enter' to go to line 2 column 1",
    matches: [],
    uri: '',
  })
})

test('returns position preview for line 1', async () => {
  const result = await getPicks(':1')
  expect(result).toHaveLength(1)
  expect(result[0]).toStrictEqual({
    description: '',
    direntType: 0,
    fileIcon: '',
    icon: '',
    label: "Press 'Enter' to go to line 1 column 1",
    matches: [],
    uri: '',
  })
})

test('returns instruction when line is zero', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'GetActiveEditor.getActiveEditorId': () => 1,
  })

  using mockEditorRpc = EditorWorker.registerMockRpc({
    'Editor.getLines2': (editorId: number) => {
      if (editorId === 1) {
        return ['line1', 'line2', 'line3']
      }
      throw new Error(`unexpected editorId ${editorId}`)
    },
  })

  const result = await getPicks(':0')
  expect(result).toHaveLength(1)
  expect(result[0]).toStrictEqual({
    description: '',
    direntType: 0,
    fileIcon: '',
    icon: '',
    label: 'Type a line number to go to (from 1 to 3)',
    matches: [],
    uri: '',
  })
  expect(mockRpc.invocations).toStrictEqual([['GetActiveEditor.getActiveEditorId']])
  expect(mockEditorRpc.invocations).toStrictEqual([['Editor.getLines2', 1]])
})

test('returns empty array when value does not start with ":"', async () => {
  const result = await getPicks('')
  expect(result).toHaveLength(0)
})

test('returns empty array for non-colon value', async () => {
  const result = await getPicks('test')
  expect(result).toHaveLength(0)
})

test('preview matches the entered line and column', async () => {
  const result = await getPicks(':15:20')
  expect(result[0].label).toBe("Press 'Enter' to go to line 15 column 20")
})
