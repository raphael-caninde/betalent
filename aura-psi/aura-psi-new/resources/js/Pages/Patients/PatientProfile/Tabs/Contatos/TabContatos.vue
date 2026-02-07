<script setup>
import { ref } from 'vue';
import { PlusIcon } from '@heroicons/vue/outline';

// Importe os componentes necessários (ajuste o caminho se for diferente)
import NewContactModal from './Components/NewContactModal.vue';
import CardContact from './Components/CardContact.vue';
import Button from '@/Components/Button.vue';

const props = defineProps({
    patient: {
        type: Object,
        required: true,
    },
});

const emit = defineEmits(['contact-notification']);

// --- Estado Interno ---
const showNewContactModal = ref(false);

function handleContactChildNotification(notification){
    emit('contact-notification', notification)
}
</script>

<template>
    <section class="space-y-4" :id="`panel-Contatos`" role="tabpanel">
        <!-- Cabeçalho da Seção -->
        <div class="w-full flex items-center justify-between">
            <div>
                <h2 class="text-lg font-semibold text-gray-900 dark:text-white">
                    Contatos de {{ patient.name.split(" ")[0] }}
                </h2>
            </div>

            <!-- Botão para Adicionar Novo Contato -->
            <Button v-if="!patient.contacts || patient.contacts.length < 3" @click="showNewContactModal = true" variant="primary" :icon-only="true">
                <PlusIcon class="size-5" />
            </Button>
        </div>

        <!-- Lista de Contatos -->
        <div class="space-y-2">
            <!-- Contato Principal (o próprio paciente) -->
            <CardContact :contact="patient" :contact-type="'Principal'"/>

            <!-- Contatos Adicionais -->
            <div v-if="patient.contacts && patient.contacts.length > 0" class="space-y-2">
                <CardContact 
                    v-for="contact in patient.contacts" :key="contact.id" 
                    :contact="contact" 
                    :contact-type="'Secundario'" 
                    @delete-notification="handleContactChildNotification" 
                    @update-notification="handleContactChildNotification"
                />
            </div>
            
            <div v-else class="text-center py-4">
                <p class="text-sm text-gray-500 dark:text-gray-400">
                    Nenhum contato adicional cadastrado.
                </p>
            </div>

            <!-- Modal para Novo Contato -->
            <NewContactModal
                :show="showNewContactModal"
                :patient="patient"
                @close="showNewContactModal = false"
                @new-contact-notification="handleContactChildNotification"
            />
        </div>
    </section>
</template>