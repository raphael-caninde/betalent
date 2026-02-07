import { useToast } from 'primevue/usetoast'

export function useWebjasperToast() {
  const toast = useToast()
  const toastsMethods = {
    success: (successMessage: string, summary?: string, detail?: string) => {
      toast.add({
        severity: 'success',
        summary: summary || 'Mensagem de sucesso',
        detail: detail || successMessage,
        life: 5000
      })
    },
    error: (errorMessage: string, summary?: string, detail?: string) => {
      toast.add({
        severity: 'error',
        summary: summary || 'Mensagem de erro',
        detail: detail || errorMessage,
        life: 5000
      })
    },
    warning: (warningMessage: string, summary?: string, detail?: string) => {
      toast.add({
        severity: 'warn',
        summary: summary || 'Mensagem de aviso',
        detail: detail || warningMessage,
        life: 5000
      })
    }
  }

  return toastsMethods
}
