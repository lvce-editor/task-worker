import { afterEach, beforeEach, expect, jest, test } from '@jest/globals'
import { EditorWorker, RendererWorker } from '@lvce-editor/rpc-registry'
import type { QuickPickState } from '../src/parts/QuickPickState/QuickPickState.ts'
import * as CreateDefaultState from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as InputSource from '../src/parts/InputSource/InputSource.ts'
import { loadContent, loadContentWithContext } from '../src/parts/LoadContent/LoadContent.ts'
import * as QuickPickEntryUri from '../src/parts/QuickPickEntryUri/QuickPickEntryUri.ts'
import * as QuickPickOpenState from '../src/parts/QuickPickOpenState/QuickPickOpenState.ts'
import * as QuickPickStates from '../src/parts/QuickPickStates/QuickPickStates.ts'
import { waitUntilVisible } from '../src/parts/QuickPickVisibleCallbacks/QuickPickVisibleCallbacks.ts'

const testState: { consoleErrorSpy?: ReturnType<typeof jest.spyOn> } = {}

beforeEach(() => {
  QuickPickStates.clear()
  testState.consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  testState.consoleErrorSpy?.mockRestore()
})

test('loadContent returns state with loaded content', async () => {
  RendererWorker.registerMockRpc({
    'IconTheme.getFileIcon': () => 'icon',
    'IconTheme.getFolderIcon': () => 'icon',
  })

  const customItems = [{ label: 'file1.txt' }, { label: 'file2.txt' }]

  const state: QuickPickState = {
    ...CreateDefaultState.createDefaultState(),
    args: [null, customItems],
    uri: QuickPickEntryUri.Custom,
  }

  const result = await loadContent(state)

  expect(result.picks).toHaveLength(2)
  expect(result.items.length).toBeGreaterThan(0)
  expect(result.focused).toBe(true)
  expect(result.focusedIndex).toBe(0)
  expect(result.cursorOffset).toBe(0)
  expect(result.inputSource).toBe(InputSource.Script)
  expect(result.state).toBe(QuickPickOpenState.Finished)
  expect(result.providerId).toBeDefined()
  expect(result.icons).toBeDefined()
  expect(result.fileIconCache).toBeDefined()
})

test('loadContent handles builtin command only', async () => {
  RendererWorker.registerMockRpc({
    'IconTheme.getFileIcon': () => 'icon',
    'IconTheme.getFolderIcon': () => 'icon',
  })

  const state: QuickPickState = {
    ...CreateDefaultState.createDefaultState(),
    args: [],
    uri: QuickPickEntryUri.View,
  }

  const result = await loadContent(state)

  expect(result.picks).toStrictEqual([
    expect.objectContaining({
      id: 'QuickPick.changeLanguageMode',
      label: 'Change Language Mode',
    }),
  ])
  expect(result.items).toHaveLength(1)
  expect(result.focused).toBe(true)
  expect(result.focusedIndex).toBe(0)
  expect(result.minLineY).toBe(0)
  expect(result.maxLineY).toBe(1)
})

test('loadContent handles many picks', async () => {
  RendererWorker.registerMockRpc({
    'IconTheme.getFileIcon': () => 'icon',
    'IconTheme.getFolderIcon': () => 'icon',
  })

  const customItems = Array.from({ length: 100 }, (_, i) => ({
    label: `file${i}.txt`,
  }))

  const state: QuickPickState = {
    ...CreateDefaultState.createDefaultState(),
    args: [null, customItems],
    maxVisibleItems: 10,
    uri: QuickPickEntryUri.Custom,
  }

  const result = await loadContent(state)

  expect(result.picks).toHaveLength(100)
  expect(result.maxLineY).toBe(10)
  expect(result.minLineY).toBe(0)
})

test('loadContent respects maxVisibleItems', async () => {
  RendererWorker.registerMockRpc({
    'IconTheme.getFileIcon': () => 'icon',
    'IconTheme.getFolderIcon': () => 'icon',
  })

  const customItems = Array.from({ length: 50 }, (_, i) => ({
    label: `file${i}.txt`,
  }))

  const state: QuickPickState = {
    ...CreateDefaultState.createDefaultState(),
    args: [null, customItems],
    maxVisibleItems: 5,
    uri: QuickPickEntryUri.Custom,
  }

  const result = await loadContent(state)

  expect(result.picks).toHaveLength(50)
  expect(result.maxLineY).toBe(5)
  expect(result.minLineY).toBe(0)
})

test('loadContent handles file icon cache', async () => {
  RendererWorker.registerMockRpc({
    'IconTheme.getFileIcon': ({ name }: { name: string }) => `icon-for-${name}`,
    'IconTheme.getFolderIcon': ({ name }: { name: string }) => `icon-for-${name}`,
  })

  const customItems = [{ label: 'file1.txt' }, { label: 'file2.txt' }]

  const existingCache = { '/file1.txt': 'cached-icon' }

  const state: QuickPickState = {
    ...CreateDefaultState.createDefaultState(),
    args: [null, customItems],
    fileIconCache: existingCache,
    uri: QuickPickEntryUri.Custom,
  }

  const result = await loadContent(state)

  expect(result.fileIconCache).toBeDefined()
  expect(result.icons).toBeDefined()
  expect(result.icons.length).toBeGreaterThan(0)
})

test('loadContent handles different URIs', async () => {
  RendererWorker.registerMockRpc({
    'IconTheme.getFileIcon': () => 'icon',
    'IconTheme.getFolderIcon': () => 'icon',
  })

  const customItems = [{ label: 'command1' }]

  const state: QuickPickState = {
    ...CreateDefaultState.createDefaultState(),
    args: [null, customItems],
    uri: QuickPickEntryUri.Custom,
  }

  const result = await loadContent(state)

  expect(result.providerId).toBeDefined()
  expect(result.value).toBeDefined()
})

test('loadContent calculates listHeight correctly', async () => {
  RendererWorker.registerMockRpc({
    'IconTheme.getFileIcon': () => 'icon',
    'IconTheme.getFolderIcon': () => 'icon',
  })

  const customItems = [{ label: 'file1.txt' }, { label: 'file2.txt' }, { label: 'file3.txt' }]

  const state: QuickPickState = {
    ...CreateDefaultState.createDefaultState(),
    args: [null, customItems],
    height: 300,
    itemHeight: 30,
    uri: QuickPickEntryUri.Custom,
  }

  const result = await loadContent(state)

  expect(result.items.length).toBeGreaterThan(0)
  expect(result.finalDeltaY).toBeDefined()
  expect(typeof result.finalDeltaY).toBe('number')
})

test('loadContent filters items based on filter value', async () => {
  RendererWorker.registerMockRpc({
    'IconTheme.getFileIcon': () => 'icon',
    'IconTheme.getFolderIcon': () => 'icon',
  })

  const customItems = [{ label: 'file1.txt' }, { label: 'file2.txt' }, { label: 'other.txt' }]

  const state: QuickPickState = {
    ...CreateDefaultState.createDefaultState(),
    args: [null, customItems],
    uri: QuickPickEntryUri.Custom,
  }

  const result = await loadContent(state)

  expect(result.picks).toHaveLength(3)
  expect(result.items).toBeDefined()
})

test('loadContent preserves args', async () => {
  RendererWorker.registerMockRpc({
    'IconTheme.getFileIcon': () => 'icon',
    'IconTheme.getFolderIcon': () => 'icon',
  })

  const customItems = [{ label: 'file1.txt' }]
  const args = ['arg1', customItems]

  const state: QuickPickState = {
    ...CreateDefaultState.createDefaultState(),
    args,
    uri: QuickPickEntryUri.Custom,
  }

  const result = await loadContent(state)

  expect(result.args).toStrictEqual(args)
})

test('loadContent sets cursorOffset to value length', async () => {
  RendererWorker.registerMockRpc({
    'IconTheme.getFileIcon': () => 'icon',
    'IconTheme.getFolderIcon': () => 'icon',
  })

  const customItems = [{ label: 'file1.txt' }]

  const state: QuickPickState = {
    ...CreateDefaultState.createDefaultState(),
    args: [null, customItems],
    uri: QuickPickEntryUri.Custom,
  }

  const result = await loadContent(state)

  expect(result.cursorOffset).toBe(0)
})

test('loadContent sets focused to true', async () => {
  RendererWorker.registerMockRpc({
    'IconTheme.getFileIcon': () => 'icon',
    'IconTheme.getFolderIcon': () => 'icon',
  })

  const customItems = [{ label: 'file1.txt' }]

  const state: QuickPickState = {
    ...CreateDefaultState.createDefaultState(),
    args: [null, customItems],
    focused: false,
    uri: QuickPickEntryUri.Custom,
  }

  const result = await loadContent(state)

  expect(result.focused).toBe(true)
})

test('loadContent sets focusedIndex to 0', async () => {
  RendererWorker.registerMockRpc({
    'IconTheme.getFileIcon': () => 'icon',
    'IconTheme.getFolderIcon': () => 'icon',
  })

  const customItems = [{ label: 'file1.txt' }]

  const state: QuickPickState = {
    ...CreateDefaultState.createDefaultState(),
    args: [null, customItems],
    focusedIndex: 5,
    uri: QuickPickEntryUri.Custom,
  }

  const result = await loadContent(state)

  expect(result.focusedIndex).toBe(0)
})

test('loadContent sets inputSource to Script', async () => {
  RendererWorker.registerMockRpc({
    'IconTheme.getFileIcon': () => 'icon',
    'IconTheme.getFolderIcon': () => 'icon',
  })

  const customItems = [{ label: 'file1.txt' }]

  const state: QuickPickState = {
    ...CreateDefaultState.createDefaultState(),
    args: [null, customItems],
    inputSource: InputSource.User,
    uri: QuickPickEntryUri.Custom,
  }

  const result = await loadContent(state)

  expect(result.inputSource).toBe(InputSource.Script)
})

test('loadContent sets state to Finished', async () => {
  RendererWorker.registerMockRpc({
    'IconTheme.getFileIcon': () => 'icon',
    'IconTheme.getFolderIcon': () => 'icon',
  })

  const customItems = [{ label: 'file1.txt' }]

  const state: QuickPickState = {
    ...CreateDefaultState.createDefaultState(),
    args: [null, customItems],
    state: QuickPickOpenState.Default,
    uri: QuickPickEntryUri.Custom,
  }

  const result = await loadContent(state)

  expect(result.state).toBe(QuickPickOpenState.Finished)
})

test('loadContent handles picks less than maxVisibleItems', async () => {
  RendererWorker.registerMockRpc({
    'IconTheme.getFileIcon': () => 'icon',
    'IconTheme.getFolderIcon': () => 'icon',
  })

  const customItems = [{ label: 'file1.txt' }, { label: 'file2.txt' }]

  const state: QuickPickState = {
    ...CreateDefaultState.createDefaultState(),
    args: [null, customItems],
    maxVisibleItems: 10,
    uri: QuickPickEntryUri.Custom,
  }

  const result = await loadContent(state)

  expect(result.picks).toHaveLength(2)
  expect(result.maxLineY).toBe(2)
  expect(result.minLineY).toBe(0)
})

test('loadContent handles single pick', async () => {
  RendererWorker.registerMockRpc({
    'IconTheme.getFileIcon': () => 'icon',
    'IconTheme.getFolderIcon': () => 'icon',
  })

  const customItems = [{ label: 'file1.txt' }]

  const state: QuickPickState = {
    ...CreateDefaultState.createDefaultState(),
    args: [null, customItems],
    uri: QuickPickEntryUri.Custom,
  }

  const result = await loadContent(state)

  expect(result.picks).toHaveLength(1)
  expect(result.maxLineY).toBe(1)
  expect(result.minLineY).toBe(0)
  expect(result.focusedIndex).toBe(0)
})

test('loadContent calculates finalDeltaY for long lists', async () => {
  RendererWorker.registerMockRpc({
    'IconTheme.getFileIcon': () => 'icon',
    'IconTheme.getFolderIcon': () => 'icon',
  })

  const customItems = Array.from({ length: 20 }, (_, i) => ({
    label: `file${i}.txt`,
  }))

  const state: QuickPickState = {
    ...CreateDefaultState.createDefaultState(),
    args: [null, customItems],
    height: 200,
    itemHeight: 30,
    uri: QuickPickEntryUri.Custom,
  }

  const result = await loadContent(state)

  expect(result.finalDeltaY).toBeGreaterThan(0)
  expect(result.items.length).toBeGreaterThan(0)
})

test('loadContent calculates finalDeltaY for short lists', async () => {
  RendererWorker.registerMockRpc({
    'IconTheme.getFileIcon': () => 'icon',
    'IconTheme.getFolderIcon': () => 'icon',
  })

  const customItems = [{ label: 'file1.txt' }]

  const state: QuickPickState = {
    ...CreateDefaultState.createDefaultState(),
    args: [null, customItems],
    height: 300,
    itemHeight: 30,
    uri: QuickPickEntryUri.Custom,
  }

  const result = await loadContent(state)

  expect(result.finalDeltaY).toBe(0)
})

test('loadContent focuses the current color theme and makes it visible', async () => {
  const colorThemes = Array.from({ length: 20 }, (_, i) => `theme-${i}`)
  using mockRpc = RendererWorker.registerMockRpc({
    'ColorTheme.getColorTheme': () => 'theme-15',
    'ColorTheme.getColorThemeNames': () => colorThemes,
    'IconTheme.getFileIcon': () => 'icon',
    'IconTheme.getFolderIcon': () => 'icon',
  })
  const state: QuickPickState = {
    ...CreateDefaultState.createDefaultState(),
    args: [],
    maxVisibleItems: 10,
    uri: QuickPickEntryUri.ColorTheme,
  }

  const result = await loadContent(state)

  expect(result.focusedIndex).toBe(15)
  expect(result.minLineY).toBe(6)
  expect(result.maxLineY).toBe(16)
  expect(result.deltaY).toBe(180)
  expect(result.items.map((item) => item.label)).toStrictEqual(colorThemes)
  expect(result.icons).toHaveLength(10)
  expect(mockRpc.invocations).toContainEqual(['ColorTheme.getColorTheme'])
})

test('loadContent falls back to the first color theme when the current theme is absent', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'ColorTheme.getColorTheme': () => 'missing-theme',
    'ColorTheme.getColorThemeNames': () => ['theme-1', 'theme-2'],
    'IconTheme.getFileIcon': () => 'icon',
    'IconTheme.getFolderIcon': () => 'icon',
  })
  const state: QuickPickState = {
    ...CreateDefaultState.createDefaultState(),
    args: [],
    uri: QuickPickEntryUri.ColorTheme,
  }

  const result = await loadContent(state)

  expect(result.focusedIndex).toBe(0)
  expect(result.minLineY).toBe(0)
  expect(result.maxLineY).toBe(2)
  expect(mockRpc.invocations).toContainEqual(['ColorTheme.getColorTheme'])
})

test('loadContent falls back to the first color theme when the renderer does not expose the current theme', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'ColorTheme.getColorThemeNames': () => ['theme-1', 'theme-2'],
    'IconTheme.getFileIcon': () => 'icon',
    'IconTheme.getFolderIcon': () => 'icon',
  })
  const state: QuickPickState = {
    ...CreateDefaultState.createDefaultState(),
    args: [],
    uri: QuickPickEntryUri.ColorTheme,
  }

  const result = await loadContent(state)

  expect(result.focusedIndex).toBe(0)
  expect(mockRpc.invocations).toContainEqual(['ColorTheme.getColorTheme'])
})

test('loadContent preserves other state properties', async () => {
  RendererWorker.registerMockRpc({
    'IconTheme.getFileIcon': () => 'icon',
    'IconTheme.getFolderIcon': () => 'icon',
  })

  const customItems = [{ label: 'file1.txt' }]

  const state: QuickPickState = {
    ...CreateDefaultState.createDefaultState(),
    args: [null, customItems],
    height: 400,
    top: 100,
    uid: 42,
    uri: QuickPickEntryUri.Custom,
    width: 800,
    workspaceUri: '/workspace',
  }

  const result = await loadContent(state)

  expect(result.uid).toBe(42)
  expect(result.width).toBe(800)
  expect(result.height).toBe(400)
  expect(result.top).toBe(100)
  expect(result.workspaceUri).toBe('/workspace')
})

test('loadContent handles Custom URI', async () => {
  RendererWorker.registerMockRpc({
    'IconTheme.getFileIcon': () => 'icon',
    'IconTheme.getFolderIcon': () => 'icon',
  })

  const customItems = [{ label: 'custom1' }]

  const state: QuickPickState = {
    ...CreateDefaultState.createDefaultState(),
    args: [null, customItems],
    uri: QuickPickEntryUri.Custom,
  }

  const result = await loadContent(state)

  expect(result.providerId).toBeDefined()
  expect(result.picks).toHaveLength(1)
  expect(result.picks[0].label).toBe('custom1')
})

test('loadContent handles Recent URI', async () => {
  RendererWorker.registerMockRpc({
    'IconTheme.getFileIcon': () => 'icon',
    'IconTheme.getFolderIcon': () => 'icon',
    'RecentlyOpened.getRecentlyOpened': () => ['file:///recent1'],
  })

  const state: QuickPickState = {
    ...CreateDefaultState.createDefaultState(),
    args: [],
    uri: QuickPickEntryUri.Recent,
  }

  const result = await loadContent(state)

  expect(result.providerId).toBeDefined()
  expect(result.picks).toBeDefined()
})

test('loadContent initializes workspace symbols with #', async () => {
  const state: QuickPickState = {
    ...CreateDefaultState.createDefaultState(),
    args: [],
    uri: QuickPickEntryUri.WorkspaceSymbol,
  }

  const result = await loadContent(state)

  expect(result.value).toBe('#')
  expect(result.cursorOffset).toBe(1)
})

test('loadContent initializes go to line with :', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'GetActiveEditor.getActiveEditorId': () => 1,
  })
  using mockEditorRpc = EditorWorker.registerMockRpc({
    'Editor.getLines2': () => ['line 1', 'line 2'],
  })
  const state: QuickPickState = {
    ...CreateDefaultState.createDefaultState(),
    args: [],
    uri: QuickPickEntryUri.GoToLine,
  }

  const result = await loadContent(state)

  expect(result.value).toBe(':')
  expect(result.cursorOffset).toBe(1)
  expect(result.picks).toStrictEqual([
    expect.objectContaining({
      label: 'Type a line number to go to (from 1 to 2)',
    }),
  ])
  expect(mockRpc.invocations).toStrictEqual([['GetActiveEditor.getActiveEditorId']])
  expect(mockEditorRpc.invocations).toStrictEqual([['Editor.getLines2', 1]])
})

test('loadContent commits state before notifying that the quick pick is visible', async () => {
  RendererWorker.registerMockRpc({
    'IconTheme.getFileIcon': () => 'icon',
    'IconTheme.getFolderIcon': () => 'icon',
  })
  const state: QuickPickState = {
    ...CreateDefaultState.createDefaultState(),
    args: [null, [{ label: 'file1.txt' }]],
    initial: true,
    uid: 1,
    uri: QuickPickEntryUri.Custom,
  }
  QuickPickStates.set(state.uid, state, state)
  const loadCommand = QuickPickStates.wrapAsyncCommand(loadContentWithContext)
  let stateWhenVisible: QuickPickState | undefined
  const visible = (async (): Promise<void> => {
    await waitUntilVisible()
    stateWhenVisible = QuickPickStates.get(state.uid).newState
  })()

  await loadCommand(state.uid)
  await visible

  expect(stateWhenVisible?.initial).toBe(false)
  expect(stateWhenVisible?.items).toHaveLength(1)
  expect(stateWhenVisible?.state).toBe(QuickPickOpenState.Finished)
})

test('loadContentWithContext transfers the initial color theme scroll position', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'ColorTheme.getColorTheme': () => 'theme-15',
    'ColorTheme.getColorThemeNames': () => Array.from({ length: 20 }, (_, i) => `theme-${i}`),
    'IconTheme.getFileIcon': () => 'icon',
    'IconTheme.getFolderIcon': () => 'icon',
  })
  const state: QuickPickState = {
    ...CreateDefaultState.createDefaultState(),
    args: [],
    initial: true,
    maxVisibleItems: 10,
    uid: 2,
    uri: QuickPickEntryUri.ColorTheme,
  }
  QuickPickStates.set(state.uid, state, state)
  const loadCommand = QuickPickStates.wrapAsyncCommand(loadContentWithContext)

  await loadCommand(state.uid)

  const newState = QuickPickStates.get(state.uid).newState
  expect(newState.focusedIndex).toBe(15)
  expect(newState.minLineY).toBe(6)
  expect(newState.maxLineY).toBe(16)
  expect(newState.deltaY).toBe(180)
  expect(mockRpc.invocations).toContainEqual(['ColorTheme.getColorTheme'])
})
