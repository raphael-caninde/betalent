import { useContext } from 'react'
import { useSnapshot } from 'valtio'
import { PageContext } from './provider'

export function usePageContext() {
  const { actions, state } = useContext(PageContext)
  const snapshot = useSnapshot(state)

  return {
    state,
    snapshot: snapshot,
    actions,
  }
}
