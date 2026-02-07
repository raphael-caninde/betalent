import { ref } from 'vue'
import { router } from '@inertiajs/vue3'
import { useNotifications } from '@/utils/notifications';

export function useDriveAccessManager() {
    const isLocking = ref(false)
    const { showError, showSuccess } = useNotifications();

    const lockAccess = () => {
        if (isLocking.value) return

        try {
            isLocking.value = true
            
            router.post(route('tool.drive.lock'), {}, {
                preserveState: true,
                preserveScroll: true,
                onSuccess: () => {
                    showSuccess('Trancado!', 'Agora somente com senha!')
                },
                onError: (errors) => {
                    console.error('Erro ao bloquear acesso:', errors)
                }
            })

        } catch (error) {
            console.error('Erro ao bloquear acesso:', error)

        } finally {
            isLocking.value = false
        }
    }

    return {
        lockAccess,
        isLocking
    }
}