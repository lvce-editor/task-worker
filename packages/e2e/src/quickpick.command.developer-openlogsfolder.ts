import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'quickpick.command.developer-openlogsfolder'

// Requires the editor integration that provides the Developer: Open Logs Folder command to Quick Pick.
export const skip = 1

export const test: Test = async ({ expect, FileSystem, Locator, QuickPick, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  await Workspace.setUri(tmpDir)
  await QuickPick.executeCommand('>Developer: Open Logs Folder')

  // act
  await QuickPick.selectIndex(0)

  // assert
  const quickPick = Locator('.QuickPick')
  await expect(quickPick).toBeHidden()
}
