import { useContext } from 'react'
import { useSnapshot } from 'valtio'
import { EditorContext } from './provider'

export function useEditorContext() {
  const { state, actions } = useContext(EditorContext)
  const snapshot = useSnapshot(state)

  return {
    state,
    actions,
    snapshot,
  }
}
