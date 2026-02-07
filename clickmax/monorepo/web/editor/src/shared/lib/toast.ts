import { proxy } from 'valtio'
import { idGenerator } from './uuid'

export interface Toast {
  id: string
  type: 'success' | 'error' | 'info' | 'warning'
  title: string
  description?: string
  options?: Partial<{
    duration: number
  }>
}

const initialState: { toasts: Array<Toast> } = {
  toasts: [],
}

export const _toastState = proxy(initialState)

interface ToastParams {
  title: Toast['title']
  description?: Toast['description']
  options?: Toast['options']
  type?: Toast['type']
}

export function toast({ type = 'success', title, description, options }: ToastParams): void {
  _toastState.toasts.push({
    id: idGenerator(),
    title,
    description,
    type,
    options,
  })
}
