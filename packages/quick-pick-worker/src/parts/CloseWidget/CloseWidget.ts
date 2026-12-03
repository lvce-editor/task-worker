import { RendererWorker } from '@lvce-editor/rpc-registry'

export const closeWidget = async (id: number): Promise<void> => {
  await RendererWorker.closeWidget(id)
}
