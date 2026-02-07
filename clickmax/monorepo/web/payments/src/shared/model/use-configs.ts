// useTheme.ts
import { useContext } from 'react'
import { ConfigsContext } from './configs-context'

export const useConfigs = () => useContext(ConfigsContext)
