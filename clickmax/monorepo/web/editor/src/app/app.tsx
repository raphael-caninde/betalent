import { RouterProvider } from 'react-router-dom'
import { appRouter } from './router'
import { Toaster } from './toaster'

export function App() {
  return (
    <>
      <Toaster />
      <RouterProvider router={appRouter} />
    </>
  )
}
