<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import { toast } from 'vue3-toastify';
import { usePage } from '@inertiajs/vue3';
import { router } from '@inertiajs/vue3';
const user = usePage().props.auth.user;


// Referência para os listeners Echo para poder removê-los depois
const echoListeners = ref(null);

onMounted(() => {
    console.log('Configurando listeners para eventos de prontuário...');
    console.log('Canal: user.' + user.id);
    
    // Armazene a referência do canal para poder limpar depois
    const channel = window.Echo.private(`user.${user.id}`);
    
    // Configure os listeners apenas uma vez
    channel.listen('.prontuario.generated', (e) => {
        console.log('Evento .prontuario.generated recebido:', e);
        
        toast.success(e.message || 'Prontuário gerado com sucesso!', {
            autoClose: 9000,
            position: "top-right"
        });
        
        if (e.prontuarioId) {
            // Opcionalmente redirecionar para o prontuário gerado
            //router.visit(route('documents.show.prontuarioGeneratedWithAi', e.prontuarioId));
        }
    });
    
    channel.listen('.prontuario.failed', (e) => {
        console.log('Evento .prontuario.failed recebido:', e);
        
        toast.error(e.message || 'Erro ao gerar prontuário', {
            autoClose: 7000,
            position: "top-right"
        });
    });
    
    // Armazene a referência para limpar depois
    echoListeners.value = channel;
});

// Limpe os listeners quando o componente for desmontado
onBeforeUnmount(() => {
    if (echoListeners.value) {
        console.log('Removendo listeners de eventos de prontuário...');
        echoListeners.value.stopListening('.prontuario.generated');
        echoListeners.value.stopListening('.prontuario.failed');
    }
});
</script> 

<template>
    <div>
        <!-- <div v-if="notification" :class="['alert', notificationClass]" role="alert">
            {{ notification.message }}
            <a v-if="notification.prontuarioId" :href="'/medical-records/' + notification.prontuarioId" class="alert-link">
                Ver prontuário
            </a>
        </div> -->
    </div>
</template>