import { useContext } from 'react'
import { useSnapshot } from 'valtio'
import { AssetFolderContext } from './provider'

export function useAssetFolderContext() {
  const { actions, state } = useContext(AssetFolderContext)
  const snapshot = useSnapshot(state)

  return {
    state,
    actions,
    snapshot,
  }
}
