import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'quickpick.scroll-file-icons'

export const test: Test = async ({ Command, expect, Extension, FileSystem, IconTheme, Locator, QuickPick, Workspace }) => {
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../extension'))
  const tmpDir = await FileSystem.getTmpDir()
  const files = Array.from({ length: 25 }, (_, index) => `scroll-${String(index).padStart(2, '0')}.${index % 2 ? 'json' : 'txt'}`)
  await FileSystem.setFiles(files.map((file) => ({ content: '', uri: `${tmpDir}/${file}` })))
  await Workspace.setUri(tmpDir)
  await IconTheme.setIconTheme('test-scroll-icons')
  await Command.execute('KeyBindings.handleKeyBinding', (1 << 11) | 44)
  await QuickPick.setValue('scroll-')
  const firstLabel = Locator('.QuickPickItemLabel').nth(0)
  const firstIcon = Locator('.QuickPickItem .FileIcon').nth(0)
  await expect(firstLabel).toHaveText('scroll-00.txt')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  const textIcon = await Command.execute<string>('IconTheme.getFileIcon', { name: 'scroll-00.txt' })
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  const jsonIcon = await Command.execute<string>('IconTheme.getFileIcon', { name: 'scroll-01.json' })
  await expect(firstIcon).toHaveAttribute('src', textIcon)

  await Command.execute('QuickPick.handleWheel', 0, 30)

  await expect(firstLabel).toHaveText('scroll-01.json')
  await expect(firstIcon).toHaveAttribute('src', jsonIcon)

  await Command.execute('QuickPick.handleWheel', 0, -30)
  await expect(firstLabel).toHaveText('scroll-00.txt')
  await expect(firstIcon).toHaveAttribute('src', textIcon)
}
