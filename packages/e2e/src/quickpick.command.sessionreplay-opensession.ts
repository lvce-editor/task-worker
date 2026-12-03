import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'quickpick.command.sessionreplay-opensession'

// Requires the editor integration that provides the SessionReplay: Open Session command to Quick Pick.
export const skip = 1

export const test: Test = async ({ expect, FileSystem, Locator, QuickPick, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  await Workspace.setUri(tmpDir)
  await QuickPick.executeCommand('>SessionReplay: Open Session')

  // act
  await QuickPick.selectIndex(0)

  // assert
  const quickPick = Locator('.QuickPick')
  await expect(quickPick).toBeHidden()
}
