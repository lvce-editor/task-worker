import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'quickpick.open-recent-remote-ssh'

export const test: Test = async ({ Command, expect, Extension, IconTheme, Locator, QuickPick }) => {
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../extension'))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not provide this recently-opened API at runtime
  await Command.execute('RecentlyOpened.clearRecentlyOpened')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not provide this recently-opened API at runtime
  await Command.execute('RecentlyOpened.addToRecentlyOpened', 'remote-ssh://89.167.102.168/home/simon/Documents/levivilet/lvce-editor')
  await IconTheme.setIconTheme('test-scroll-icons')

  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not provide this recently-opened API at runtime
  await Command.execute('QuickPick.showRecent')

  const label = Locator('.QuickPickItemLabel').nth(0)
  const description = Locator('.QuickPickItemDescription').nth(0)
  const icon = Locator('.QuickPickItem .FileIcon').nth(0)
  await expect(label).toHaveText('lvce-editor [SSH: 89.167.102.168]')
  await expect(description).toHaveText('/home/simon/Documents/levivilet')
  const folderIcon = await Command.execute<string>('IconTheme.getFolderIcon', { name: 'lvce-editor' })
  await expect(icon).toHaveAttribute('src', folderIcon)
  await QuickPick.setValue('lvce-editor')
  await expect(label).toHaveText('lvce-editor [SSH: 89.167.102.168]')
}
