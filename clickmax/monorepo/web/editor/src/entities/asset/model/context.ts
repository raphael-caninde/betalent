import { useContext } from 'react'
import { useSnapshot } from 'valtio'
import { AssetContext } from './provider'

export function useAssetContext() {
  const { state, actions } = useContext(AssetContext)
  const snapshot = useSnapshot(state)

  return {
    state,
    actions,
    snapshot,
  }
}
