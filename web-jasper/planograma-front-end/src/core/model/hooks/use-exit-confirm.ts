import { useConfirm } from 'primevue/useconfirm'
import type { ComputedRef } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'

export default function useExitConfirm(message: string, canExit: ComputedRef<boolean>) {
  const confirm = useConfirm()

  onBeforeRouteLeave((to, from, next) => {
    if (canExit.value) return next()
    confirm.require({
      message: message,
      header: 'Confirmação',
      icon: 'pi pi-exclamation-triangle',
      rejectProps: {
        label: 'Cancelar',
        severity: 'secondary',
        outlined: true,
        class: '!rounded-full !py-3 !px-4 !h-10 !text-base !font-medium'
      },
      acceptProps: {
        label: 'Sair',
        class: '!rounded-full !py-3 !px-9 !bg-danger-400 !border-none !h-10 !text-base !font-medium'
      },

      accept: () => {
        next()
      }
    })
  })
}
