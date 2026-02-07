import { useContext } from 'react'
import { TextAIContext } from './provider'

export function useTextAIContext() {
  const { actions, state } = useContext(TextAIContext)

  return {
    state,
    actions,
  }
}
