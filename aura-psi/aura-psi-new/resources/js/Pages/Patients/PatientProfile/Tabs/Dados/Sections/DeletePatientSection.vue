<script setup>
import Button from '@/Components/Button.vue';
import { useNotifications } from '@/utils/notifications';
// import { destroy } from '@/Composables/inertiaCrud';
import { TrashIcon } from '@heroicons/vue/outline';
import { router } from '@inertiajs/vue3';

const { showNotification } = useNotifications();

const props = defineProps({
    patient: { type: Object, default: () => ({}) }
});

const emit = defineEmits(["delete-notification"]);

const destroy = () => {
    router.delete(route('patients.destroy', props.patient.id), {
        onBefore: () => confirm('Tem certeza que deseja excluir este paciente?'),
        onSuccess: () => {
            showNotification(
                'Boa!!',
                `Excluí ${props.patient.name.split(' ')[0]} dos registros!`,
                'success'
            )
        },
        onError: () => {
            const notification = {
                title: "Eita...",
                message: "Algo deu errado, tente novamente!",
                type: 'error'
            }

            emit("delete-notification", notification)
        }
    })
}
</script>

<template>
    <div class="space-y-4">
        <form @submit.prevent="destroy" class="space-y-3">
            <h3 class="text-base font-semibold text-red-600 dark:text-red-400">
                Zona de Perigo
            </h3>

            <div class="bg-red-50 dark:bg-red-900/30 rounded-xl p-4">
                <p class="text-sm text-red-600 dark:text-red-400 mb-4">
                    Uma vez excluído, todos os dados deste paciente serão
                    permanentemente deletados. Certifique-se de fazer backup de
                    todos os dados importantes antes de prosseguir.
                </p>
                <div class="flex justify-end">
                    <Button type="submit" variant="danger" class="justify-center gap-2">
                        <TrashIcon class="size-5" />
                        Excluir Paciente
                    </Button>
                </div>
            </div>
        </form>
    </div>
</template>
