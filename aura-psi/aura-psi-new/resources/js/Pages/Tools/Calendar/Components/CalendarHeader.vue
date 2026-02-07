<script setup>
import { defineProps, defineEmits } from 'vue'
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon, CogIcon } from '@heroicons/vue/outline'
import Button from '@/Components/Button.vue'

const props = defineProps({
    showTodayBtn: {
        type: Boolean,
        required: true,
    },
    currentPeriodTitle: String,
    currentView: String
})

const emit = defineEmits([
    'previous', 
    'next', 
    'view-change', 
    'add-event', 
    // 'open-settings', 
    'back-to-today'
])

function previousPeriod() {
    emit('previous')
}

function nextPeriod() {
    emit('next')
}

function setView(view) {
    emit('view-change', view)
}

function addEvent() {
    emit('add-event')
}

// function openCalendarSettings() {
//     emit('open-settings')
// }

function backToToday() {
    emit('back-to-today')
}
</script>

<template>
    <div class="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <div class="w-full sm:w-auto flex items-center gap-4">
            <div class="w-full flex items-center gap-4">
                <button @click="previousPeriod" class="p-2 rounded-xl hover:bg-gray-200 hover:dark:bg-dark-eval-3 transition-colors duration-200">
                    <ChevronLeftIcon class="size-5 text-gray-600 dark:text-gray-200" />
                </button>
                <h2 class="w-full sm:w-auto text-center text-md sm:text-lg font-bold text-gray-600 dark:text-gray-200">
                    {{ currentPeriodTitle }}
                </h2>
                <button @click="nextPeriod" class="p-2 rounded-xl hover:bg-gray-200 hover:dark:bg-dark-eval-3 transition-colors duration-200">
                    <ChevronRightIcon class="size-5 text-gray-600 dark:text-gray-200" />
                </button>
            </div>

            <!-- Botão "Hoje" -->
            <div v-if="showTodayBtn" class="flex justify-end">
                <Button variant="primary" @click="backToToday" :icon-only="true">
                    <p class="text-sm hidden sm:inline-flex">Hoje</p>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-5 sm:hidden">
                        <path stroke-linecap="round" stroke-linejoin="round" 
                        d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 
                        3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 
                        3.182m0-4.991v4.99" />
                    </svg>
                </Button>
            </div>
        </div>

        <div class="w-full sm:w-auto flex items-center justify-between gap-3">
            <div class="w-full sm:w-auto flex bg-gray-100 dark:bg-dark-eval-3 rounded-lg p-1">
                <button @click="setView('day')" class="w-full sm:w-auto px-3 py-1 rounded-lg text-sm font-medium transition-colors duration-200"
                :class="currentView === 'day' ? 'bg-white text-indigo-600 shadow-sm dark:bg-dark-eval-1 dark:text-white' : 'text-gray-600 hover:text-gray-800 dark:text-gray-400 hover:dark:text-white'">
                    Dia
                </button>

                <button @click="setView('week')" class="w-full sm:w-auto px-3 py-1 rounded-lg text-sm font-medium transition-colors duration-200"
                :class="currentView === 'week' ? 'bg-white text-indigo-600 shadow-sm dark:bg-dark-eval-1 dark:text-white' : 'text-gray-600 hover:text-gray-800 dark:text-gray-400 hover:dark:text-white'">
                    Semana
                </button>
                
                <button @click="setView('month')" class="w-full sm:w-auto px-3 py-1 rounded-lg text-sm font-medium transition-colors duration-200"
                :class="currentView === 'month' ? 'bg-white text-indigo-600 shadow-sm dark:bg-dark-eval-1 dark:text-white' : 'text-gray-600 hover:text-gray-800 dark:text-gray-400 hover:dark:text-white'">
                    Mês
                </button>
            </div>

            <Button @click="addEvent" variant="primary" :icon-only="true">
                <PlusIcon class="size-5"/>
            </Button>

            <!-- <Button @click="openCalendarSettings" variant="secondary" class="shadow-none" aria-label="Configurações">
                <CogIcon class="size-5" />
            </Button> -->
        </div>
    </div>
</template>
