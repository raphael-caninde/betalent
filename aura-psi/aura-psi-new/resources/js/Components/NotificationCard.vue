<script setup>
import { computed, onMounted, ref } from 'vue'
import { CheckCircleIcon, XCircleIcon, InformationCircleIcon, ExclamationIcon, XIcon } from '@heroicons/vue/solid'

const props = defineProps({
    notification: {
        type: Object,
        required: true,
        // Validador para garantir que a notificação tenha a estrutura mínima
        validator: (value) => {
            return ['success', 'error', 'info', 'warning'].includes(value.type) && value.message;
        }
    },
});

const emit = defineEmits(['remove']);

// Lógica para o tema do card (cores, ícones)
const theme = computed(() => {
    switch (props.notification.type) {
        case 'success':
            return {
                icon: CheckCircleIcon,
                iconClass: 'text-green-500',
                // borderClass: 'border border-green-400 dark:border-green-600',
            };
        case 'error':
            return {
                icon: XCircleIcon,
                iconClass: 'text-red-500',
                // borderClass: 'border border-red-400 dark:border-red-600',
            };
        case 'warning':
            return {
                icon: ExclamationIcon,
                iconClass: 'text-yellow-500',
                // borderClass: 'border border-yellow-400 dark:border-yellow-600',
            };
        default: // info
            return {
                icon: InformationCircleIcon,
                iconClass: 'text-blue-500',
                // borderClass: 'border border-blue-400 dark:border-blue-600',
            };
    }
});

// Controla a visibilidade para animação de entrada/saída
const isVisible = ref(false);

onMounted(() => {
    // Ativa a animação de entrada
    isVisible.value = true;
    // Nota: O timer automático é gerenciado pelo composable useNotifications
});

// Função para emitir o evento de remoção
const handleRemove = () => {
    isVisible.value = false;
    // Espera a animação de saída terminar antes de emitir o evento
    setTimeout(() => {
        emit('remove');
    }, 300);
};
</script>

<template>
    <transition enter-active-class="transition ease-out duration-300"
        enter-from-class="transform opacity-0 translate-x-full" enter-to-class="transform opacity-100 translate-x-0"
        leave-active-class="transition ease-in duration-300" leave-from-class="transform opacity-100"
        leave-to-class="transform opacity-0">
        <div v-if="isVisible" @click="handleRemove"
            class="flex items-center gap-3 bg-white/60 backdrop-blur-md rounded-xl p-4 shadow-lg max-w-md cursor-pointer transition-transform transform hover:-translate-y-1">
            <!-- Ícone -->

            <div class="flex-shrink-0 p-1 rounded-full">
                <component :is="theme.icon" :class="theme.iconClass" class="size-7" />
            </div>

            <div class="flex-1 overflow-hidden">
                <strong class="block text-sm font-semibold text-gray-900 truncate">{{ notification.title }}</strong>
                <p class="mt-1 text-xs text-gray-700 line-clamp-2">{{ notification.message }}</p>
            </div>

            <button @click.stop="handleRemove"
                class="flex-shrink-0 p-1 rounded-full hover:bg-gray-200 transition-colors">
                <XIcon class="w-4 h-4 text-gray-500" />
            </button>
        </div>
    </transition>
</template>
