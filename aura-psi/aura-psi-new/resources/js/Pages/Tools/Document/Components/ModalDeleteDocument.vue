<script setup>
import Button from '@/Components/Button.vue';
import Label from '@/Components/FormComponentes/Label.vue';
import Modal from '@/Components/Modal.vue';
import { TrashIcon, XIcon } from '@heroicons/vue/outline';

const emit = defineEmits(['closeModal', 'destroy']);

const props = defineProps({
    showDeleteModal: {
        type: Boolean,
        required: true
    }
});

const closeModal = () => {
    emit('closeModal');
}

const destroyDocument = () => {
    emit('destroy')
}
</script>

<template>
    <Modal :show="showDeleteModal" @close="closeModal">
        <div class="w-full h-full space-y-4 p-4">
            <div class="w-full flex items-center justify-start space-x-3">
                <div class="p-3 rounded-md bg-red-200 dark:bg-red-700 text-red-600 dark:text-red-400">
                    <TrashIcon class="size-6" />
                </div>
                <div class="flex flex-col">
                    <p class="text-sm sm:text-base font-bold sm:font-semibold text-gray-800 dark:text-white">
                        Excluir documento
                    </p>
                    <div class="flex flex-row items-center justify-start space-x-2">
                        <p class="text-sm text-gray-600 dark:text-gray-400">
                            Esta ação é irreversível.
                        </p>
                    </div>
                </div>
            </div>

            <!-- Divider -->
            <div class="w-full h-px bg-gray-200 dark:bg-gray-700"></div>

            <!-- Breve descrição -->
            <p class="text-sm sm:text-base text-gray-600 dark:text-gray-400">
                Tem certeza que deseja deletar este documento?
            </p>

            <!-- Download -->
            <div class="w-full grid grid-cols-2 gap-4">
                <Button @click="closeModal()" variant="secondary" class="shadow-none">
                    <div class="w-full flex items-center justify-center gap-2">
                        <XIcon class="size-5" />
                        Cancelar
                    </div>
                </button>
                <Button @click="destroyDocument()" variant="danger">
                    <div class="w-full flex items-center justify-center gap-2">
                        <TrashIcon class="size-5" />
                        Excluir
                    </div>
                </button>
            </div>
        </div>
    </Modal>
</template>
