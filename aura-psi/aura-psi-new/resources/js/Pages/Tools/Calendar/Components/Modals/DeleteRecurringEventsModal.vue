<script setup>
import { XIcon, TrashIcon, BanIcon, ExclamationIcon } from '@heroicons/vue/outline'
import Modal from '@/Components/Modal.vue'
import Button from '@/Components/Button.vue'

// Props principais: evento a ser excluído e (opcional) label customizada para a série
const props = defineProps({
    show: {
        type: Boolean,
        default: false,
    },
    event: Object,
    // recurrenceLabel pode ser reintegrada se quiser descrições dinâmicas
    recurrenceLabel: {
        type: String,
        default: "série"
    }
})

// Todos os emits usados pelo componente
const emit = defineEmits([
    'close',
    'delete-only-this',
    'delete-this-and-future',
    'delete-all'
])

// Handlers de ação/UX para os botões e fechamento do modal
const closeModal = () => emit('close')
const deleteOnlyThis = () => emit('delete-only-this')
const deleteThisAndFuture = () => emit('delete-this-and-future')
const deleteAll = () => emit('delete-all')
</script>

<template>
    <Modal :show="show" @close="closeModal" maxWidth="xl">
        <div class="p-6 bg-white dark:bg-dark-eval-1 rounded-lg space-y-5">
            <!-- Cabeçalho com ícone de alerta, título e botão de fechar -->
            <div class="flex justify-between items-start mb-4">
                <div class="flex items-center gap-4">
                    <div class="flex-shrink-0 flex items-center justify-center size-12 rounded-xl bg-red-100 dark:bg-red-500/20 sm:h-10 sm:w-10">
                        <ExclamationIcon class="size-6 text-red-600 dark:text-red-400" />
                    </div>
                    <div>
                        <h2 class="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            Excluir Sessões
                        </h2>
                        <p class="text-sm text-gray-500 dark:text-gray-400">
                            Escolha quais sessões deseja excluir.
                        </p>
                    </div>
                </div>
                <Button @click="closeModal" :icon-only="true" variant="secondary" class="shadow-none">
                    <XIcon class="size-5" />
                </Button>
            </div>

            <div class="border-t border-gray-200 dark:border-gray-600"></div>

            <!-- Opções de exclusão (UX clara, separada por risco/escopo) -->
            <div class="space-y-4">
                <!-- Só esta sessão -->
                <button @click="deleteOnlyThis"
                        class="w-full text-left flex items-center gap-4 p-4 rounded-lg border border-gray-200 dark:border-dark-eval-3 hover:bg-gray-50 dark:hover:bg-dark-eval-2 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-dark-eval-1">
                    <TrashIcon class="w-6 h-6 text-red-600 flex-shrink-0" />
                    <div>
                        <strong class="font-semibold text-gray-800 dark:text-gray-200">Apenas esta sessão</strong>
                        <p class="text-sm text-gray-600 dark:text-gray-400">As demais sessões não serão alteradas.</p>
                    </div>
                </button>

                <!-- Esta e todas as futuras -->
                <button @click="deleteThisAndFuture"
                        class="w-full text-left flex items-center gap-4 p-4 rounded-lg border border-gray-200 dark:border-dark-eval-3 hover:bg-gray-50 dark:hover:bg-dark-eval-2 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-dark-eval-1">
                    <BanIcon class="w-6 h-6 text-red-600 flex-shrink-0" />
                    <div>
                        <strong class="font-semibold text-gray-800 dark:text-gray-200">Esta e as futuras sessões</strong>
                        <p class="text-sm text-gray-600 dark:text-gray-400">Sessões passadas serão mantidas no calendário.</p>
                    </div>
                </button>

                <!-- Todas as sessões do mês (ação destrutiva) -->
                <button @click="deleteAll"
                        class="w-full text-left flex items-center gap-4 p-4 rounded-lg border border-red-200 dark:border-red-500/30 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 dark:focus:ring-offset-dark-eval-1">
                    <ExclamationIcon class="w-6 h-6 text-red-600 flex-shrink-0" />
                    <div>
                        <strong class="font-semibold text-red-700 dark:text-red-400">Todas as sessões deste mês</strong>
                        <p class="text-sm text-gray-600 dark:text-gray-400">Esta ação é irreversível e removerá todos as sessões deste mês para este(a) paciente.</p>
                    </div>
                </button>
            </div>
        </div>
    </Modal>
</template>
