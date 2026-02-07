'use client'

import { QueryClientProvider } from '@tanstack/react-query'
import type React from 'react'

import { queryClient } from '@/shared/api/query-client'

const TanstackProvider = ({ children }: { children: React.ReactNode }) => {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}

export default TanstackProvider
