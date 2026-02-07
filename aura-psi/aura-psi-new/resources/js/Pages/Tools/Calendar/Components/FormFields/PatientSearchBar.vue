<script setup>
import Input from '@/Components/FormComponentes/Input.vue';
import InputIconWrapper from '@/Components/FormComponentes/InputIconWrapper.vue';
import { SearchIcon } from '@heroicons/vue/outline';
import { ref } from 'vue';
import { usePatientSearch } from '../../Composables/patientSearch';

// Emite o paciente selecionado para o componente pai
const emit = defineEmits(['select']);

// Wrapper do input usado para posicionar o dropdown via getBoundingClientRect
const inputWrapper = ref(null);

// Hook centraliza estado, busca e navegação de pacientes
const {
    searchQuery,
    patients,
    loading,
    selectedIndex,
    showDropdown,
    dropdownPosition,
    handleKeydown,
    updateDropdownPosition,
    closeDropdown
} = usePatientSearch(inputWrapper);

// Seleciona um paciente (por clique ou enter) e fecha dropdown
function selectPatient(patient) {
    emit('select', patient);
    searchQuery.value = patient.name;
    closeDropdown();
}

// Handler para navegação de teclado (setas, enter, etc)
function onKeydown(event) {
    handleKeydown(event, selectPatient);
}
</script>

<template>
    <div class="w-full relative" ref="inputWrapper">
        <InputIconWrapper>
            <template #icon>
                <SearchIcon aria-hidden="true" class="w-5 h-5 dark:text-gray-400" />
            </template>
            <Input
                withIcon
                id="patient_search"
                v-model="searchQuery"
                type="text"
                class="w-full"
                placeholder="Procure pelo nome"
                autocomplete="off"
                @focus="updateDropdownPosition"
                @keydown="onKeydown"
                @blur="closeDropdown"
            />
        </InputIconWrapper>
        
        <!-- O dropdown de sugestões é renderizado no <body> para evitar problemas de z-index/layout -->
        <teleport to="body">
            <div
                v-if="showDropdown"
                class="bg-white dark:bg-dark-eval-3 border border-gray-300 dark:border-dark-eval-3 rounded-xl mt-1 max-h-60 overflow-auto shadow-lg"
                :style="{
                    position: 'absolute',
                    top: dropdownPosition.top + 'px',
                    left: dropdownPosition.left + 'px',
                    width: dropdownPosition.width + 'px',
                    zIndex: 9999
                }"
            >
                <!-- Estado de carregamento enquanto debouncing da busca -->
                <div v-if="loading" class="p-4 text-center text-gray-600 dark:text-gray-400 text-sm">
                    <div class="flex items-center justify-center space-x-2">
                        <div class="animate-spin rounded-full h-4 w-4 border-2 border-gray-300 border-t-gray-600"></div>
                        <span>Buscando...</span>
                    </div>
                </div>
                
                <!-- Não encontrou nenhum paciente após digitar algo -->
                <div v-else-if="patients.length === 0 && searchQuery.trim()" 
                     class="p-4 text-center text-gray-600 dark:text-gray-400 text-sm">
                    Não encontrei ninguém com esse nome...
                </div>
                
                <!-- Lista de sugestões (com navegação por teclado e mouse) -->
                <ul v-else class="py-1">
                    <li
                        v-for="(patient, index) in patients"
                        :key="patient.id"
                        :class="[
                            'patient-item px-4 py-3 cursor-pointer transition-colors duration-150',
                            'hover:bg-gray-100 dark:hover:bg-dark-eval-1 dark:text-white',
                            {
                                'selected bg-indigo-50 dark:bg-blue-900/30 text-aura_blue-main dark:text-aura_blue-dark': 
                                selectedIndex === index
                            }
                        ]"
                        @mousedown.prevent="selectPatient(patient)"
                        @mouseenter="selectedIndex = index"
                    >
                        {{ patient.name }}
                    </li>
                </ul>
                
                <!-- Dica de atalho para usabilidade -->
                <div
                    v-if="patients.length > 0"
                    class="px-4 py-2 text-xs text-gray-500 dark:text-gray-400 border-t border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-dark-eval-0"
                >
                    Use ↑↓ para navegar, Enter para selecionar, Ctrl+Backspace para fechar
                </div>
            </div>
        </teleport>
    </div>
</template>
