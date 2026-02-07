// useTheme.ts
import { useContext } from 'react'
import { OrderBumpContext } from './order-bump-context'

export const useOrderBump = () => useContext(OrderBumpContext)
