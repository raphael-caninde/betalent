import { useContext } from 'react'
import { useSnapshot } from 'valtio'
import { BlockTemplatesContext } from './provider'

export function useBlockTemplatesContext() {
  const { actions, state } = useContext(BlockTemplatesContext)
  const snapshot = useSnapshot(state)

  return {
    state,
    snapshot: snapshot,
    actions,
  }
}
