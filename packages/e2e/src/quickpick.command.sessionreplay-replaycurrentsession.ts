import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'quickpick.command.sessionreplay-replaycurrentsession'

// Requires the editor integration that provides the SessionReplay: Replay Current Session command to Quick Pick.
export const skip = 1

export const test: Test = async ({ expect, FileSystem, Locator, QuickPick, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  await Workspace.setUri(tmpDir)
  await QuickPick.executeCommand('>SessionReplay: Replay Current Session')

  // act
  await QuickPick.selectIndex(0)

  // assert
  const quickPick = Locator('.QuickPick')
  await expect(quickPick).toBeHidden()
}
