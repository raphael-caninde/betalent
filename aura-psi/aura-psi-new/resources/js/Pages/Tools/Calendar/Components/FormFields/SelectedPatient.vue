<script setup>
import { XIcon } from '@heroicons/vue/outline'

const props = defineProps({
  patient: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['remove'])
</script>

<template>
    <div class="relative rounded-xl bg-white border border-gray-300 dark:border-gray-700 dark:bg-dark-eval-1 shadow-md p-6 flex items-center gap-4">
        <!-- Avatar: usa a primeira letra do nome como fallback (se não houver foto) -->
        <div class="flex-shrink-0 h-12 w-12 rounded-full bg-indigo-100 flex items-center justify-center text-xl font-bold text-indigo-600">
            {{ patient.name[0] }}
        </div>
        <div>
            <div class="font-semibold text-lg text-gray-800 dark:text-white">
                {{ patient.name }}
            </div>
        </div>

        <!-- Botão "remover" aparece fixo no canto superior direito -->
        <button
            @click="emit('remove')"
            type="button"
            class="absolute top-3 right-3 text-gray-400 hover:text-red-500 transition rounded-full focus:outline-none focus:ring-2 focus:ring-red-400"
            aria-label="Remover paciente selecionado"
        >
            <XIcon class="w-5 h-5" />
        </button>
    </div>
</template>
