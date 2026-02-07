<script setup>
import { CubeIcon, XIcon } from '@heroicons/vue/outline';

const props = defineProps({
    show: {
        type: Boolean,
        default: false
    }
});

const emit = defineEmits(['close']);

function closePackage() {
    emit('close');
}
</script>

<template>
    <div v-show="show" class="w-full p-4 shadow-md rounded-xl bg-white dark:bg-dark-eval-1">
        <div class="w-full flex items-center justify-between">
            <div class="w-full flex items-center justify-start gap-2">
                <div class="p-2 rounded-md border border-gray-200 dark:border-gray-600 bg-gray-100 dark:bg-dark-eval-1 text-gray-600 dark:text-gray-300">
                    <CubeIcon class="size-6" />
                </div>
                <div>
                    <p class="text-base font-semibold text-gray-900 dark:text-gray-100">
                        Pacote de sessões
                    </p>
                    <p class="text-xs text-gray-600 dark:text-gray-400">
                        Crie um pacote com várias sessões
                    </p>
                </div>
            </div>

            <button @click="closePackage" class="text-sm p-2 hover:bg-gray-100 rounded-lg 
            dark:hover:bg-dark-eval-0 text-gray-600 dark:text-gray-400 transition duration-300">
                <XIcon class="size-4" />
            </button>
        </div>
    </div>
</template>
