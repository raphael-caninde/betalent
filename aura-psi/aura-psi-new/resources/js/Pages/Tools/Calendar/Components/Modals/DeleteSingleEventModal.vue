<script setup>
import { XIcon, TrashIcon } from '@heroicons/vue/outline'
import Modal from '@/Components/Modal.vue'
import Button from '@/Components/Button.vue'
import { formatDate } from '@/Composables/AuraUtils'

// Props: recebe o evento a ser excluído; se não vier, exibe fallback no título
const props = defineProps({
    show: {
        type: Boolean,
        default: false,
    },
    event: {
        type: Object,
        default: () => ({ title: 'este evento' }) // Fallback para evitar quebra de layout
    },
})

// Eventos emitidos: fechamento e confirmação de exclusão
const emit = defineEmits(['close', 'delete'])

// Encapsula handlers para clareza
const closeModal = () => emit('close')
const deleteEvent = () => emit('delete')
</script>

<template>
    <Modal :show="show" @close="closeModal" maxWidth="xl">
        <div class="p-6 bg-white dark:bg-dark-eval-1 rounded-lg space-y-5">
            <!-- Cabeçalho com ícone de alerta e botão de fechar -->
            <div class="flex items-start justify-between">
                <div class="flex items-center gap-4">
                    <div class="flex-shrink-0 flex items-center justify-center size-12 rounded-xl bg-red-100 dark:bg-red-500/20">
                        <TrashIcon class="size-6 text-red-600 dark:text-red-400" aria-hidden="true" />
                    </div>
                    <div>
                        <h2 class="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            Excluir Evento
                        </h2>
                        <p class="text-sm text-gray-500 dark:text-gray-400">
                            Esta ação não poderá ser desfeita.
                        </p>
                    </div>
                </div>
                <Button @click="closeModal" :icon-only="true" variant="secondary" class="shadow-none">
                    <XIcon class="size-5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200" />
                </Button>
            </div>

            <div class="border-t border-gray-200 dark:border-gray-600"></div>

            <!-- Resumo do evento a ser excluído -->
            <div class="mt-6 text-sm text-gray-700 dark:text-gray-300">
                <p>Você tem certeza que deseja excluir permanentemente o seguinte evento?</p>
                <div class="mt-4 p-3 bg-gray-50 dark:bg-dark-eval-2 border border-gray-200 dark:border-dark-eval-3 rounded-md">
                    <p class="font-semibold text-gray-800 dark:text-gray-200 break-words">
                        {{ event.title }}
                    </p>
                    <p class="text-gray-800 dark:text-gray-200 break-words">
                        {{ formatDate(event.date, false) }} - {{ event.time.slice(0, 5) }}
                    </p>
                </div>
            </div>

            <div class="border-t border-gray-200 dark:border-gray-600"></div>

            <!-- Botões de ação: cancelar ou confirmar exclusão -->
            <div class="mt-8 flex justify-end items-center gap-3">
                <Button @click="closeModal" type="button" variant="secondary" class="shadow-none">
                    Cancelar
                </Button>
                <Button 
                    @click="deleteEvent" 
                    type="button" 
                    variant="danger"
                    class="flex items-center gap-2"
                >
                    <TrashIcon class="w-5 h-5" />
                    Sim, Excluir
                </Button>
            </div>
        </div>
    </Modal>
</template>
