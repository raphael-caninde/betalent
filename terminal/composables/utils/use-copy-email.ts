import { toast } from 'vue-sonner'

/**
 * Copia email para clipboard e exibe toast
 */
export const copyEmail = (email: string) => {
  navigator.clipboard.writeText(email)
  toast.success(`Email "${email}" copiado para a área de transferência!`)
}
