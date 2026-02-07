<script setup>
import { RefreshIcon } from '@heroicons/vue/outline';
import { ref, computed, onMounted } from 'vue';

const props = defineProps({
    // Opções de filtro no formato: [{value: 'valor', label: 'rótulo', icon: ComponenteIcone}]
    options: {
        type: Array,
        required: true
    },
    // Valor selecionado atualmente
    modelValue: {
        type: String,
        required: true
    },
    // Classes personalizáveis para o container
    containerClass: {
        type: String,
        // default: 'flex flex-wrap items-center gap-2 border border-gray-300 dark:border-gray-700 p-2 rounded-xl'
        default: 'w-full p-2 border border-gray-300 dark:border-gray-700 rounded-xl grid grid-cols-3 items-center gap-2'
    },
    // Classes base para todos os botões (não selecionados)
    buttonBaseClass: {
        type: String,
        default: 'px-2 sm:px-3 py-1 sm:py-1.5 text-xs sm:text-sm rounded-lg flex items-center gap-1 transition duration-300 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-dark-eval-1'
    },
    // Classes para o botão selecionado
    buttonActiveClass: {
        type: String,
        default: 'bg-aura_blue-main text-white hover:bg-aura_blue-dark'
    },
    // Classes para ícones
    iconClass: {
        type: String,
        default: 'w-3 h-3 sm:w-4 sm:h-4'
    },
});

const emit = defineEmits(['update:modelValue']);

// Atualiza o valor quando um botão é clicado
const updateValue = (value) => {
    emit('update:modelValue', value);
};
</script>

<template>
    <div :class="containerClass">
        <button 
            v-for="option in options" 
            :key="option.value"
            @click="updateValue(option.value)" 
            :class="[
                buttonBaseClass,
                modelValue === option.value ? buttonActiveClass : ''
            ]"
        >
            <div class="w-full flex items-center justify-center gap-2">
                <component 
                    :is="option.icon" 
                    v-if="option.icon" 
                    :class="iconClass"
                />
                {{ option.label }}
            </div>
        </button>
    </div>
</template> 