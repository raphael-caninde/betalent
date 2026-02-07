<script setup>
import { defineProps, defineEmits, computed } from 'vue'
import { XIcon, BellIcon } from '@heroicons/vue/outline'
import Modal from '@/Components/Modal.vue'
import Button from '@/Components/Button.vue'

// Props: recebe a lista de eventos afetados e nova data/hora
const props = defineProps({
    isOpen: Boolean,
    events: Array, // eventos a serem reagendados (pode ser só 1)
    newDate: String,
    newTime: String
})

// Emite eventos para o pai: fechar modal e notificar pacientes
const emit = defineEmits(['close', 'notify'])

// Handler para fechar o modal (via botão ou backdrop)
const close = () => emit('close')

// Título dinâmico do modal, muda conforme 1 ou múltiplos eventos
const title = computed(() =>
    props.events && props.events.length > 1
        ? 'Avisar pacientes do reagendamento?'
        : 'Avisar paciente do reagendamento?'
)

// Descrição dos eventos, exibe nome se for só 1, ou quantidade se for grupo
const eventTitle = computed(() =>
    props.events && props.events.length === 1
        ? `"${props.events[0].title}"`
        : `${props.events.length} sessões`
)
</script>

<template>
    <Modal :show="isOpen" @close="close" maxWidth="sm">
        <div class="rounded-2xl shadow-lg bg-white dark:bg-dark-eval-1">
            <!-- Cabeçalho do modal, com ícone e botão de fechar -->
            <div class="flex justify-between items-center p-6 border-b dark:border-dark-eval-3">
                <h3 class="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <BellIcon class="w-5 h-5 text-green-500" />
                    {{ title }}
                </h3>
                <Button @click="close" :icon-only="true" variant="secondary" class="shadow-none">
                    <XIcon class="w-5 h-5 text-gray-400 dark:text-gray-200" />
                </Button>
            </div>

            <!-- Corpo: informa novo agendamento e pergunta se deve notificar -->
            <div class="p-6 space-y-4">
                <p class="text-gray-700 dark:text-gray-300 text-base mb-2">
                    Você está reagendando {{ eventTitle }} para <b>{{ newDate }}</b>
                    <span v-if="newTime">às <b>{{ newTime }}</b></span>.
                </p>
                <p class="text-gray-700 dark:text-gray-300 text-base mb-4">
                    Deseja que a Aura comunique automaticamente {{ props.events.length > 1 ? 'os pacientes' : 'o paciente' }} sobre o novo horário?
                </p>

                <!-- Ações: avisar pacientes (sim/não) -->
                <div class="flex flex-col gap-3 mt-4">
                    <Button
                        @click="$emit('notify', { notify: true })"
                        variant="success"
                        class="w-full flex items-center gap-2 rounded-xl py-3 text-base font-medium hover:scale-[1.02] transition-all"
                    >
                        <BellIcon class="w-5 h-5" />
                        <span>Sim, avisar {{ props.events.length > 1 ? 'todos' : 'o paciente' }}</span>
                    </Button>
                    
                    <Button
                        @click="$emit('notify', { notify: false })"
                        variant="secondary"
                        class="shadow-none"
                    >
                        <span>Não avisar</span>
                    </Button>
                </div>
            </div>
        </div>
    </Modal>
</template>
