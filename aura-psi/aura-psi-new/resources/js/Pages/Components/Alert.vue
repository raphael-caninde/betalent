<script setup>
import Button from "@/Components/Button.vue";
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import { BellIcon, CheckIcon, ExternalLinkIcon } from "@heroicons/vue/outline";
import { toast } from "vue3-toastify";
import { usePage } from "@inertiajs/vue3";
import { router } from "@inertiajs/vue3";
import Dropdown from "@/Components/Dropdown.vue";
import axios from "axios";
import { complexFormatDate } from "@/Composables/AuraUtils";
import { useAppointmentGenerationStore } from "@/Stores/AppointmentGenerationStore";
import { useProntuarioGenerationStore } from '@/Stores/ProntuarioGenerationStore';
import { usePatientImportGenerationStore } from "@/Stores/PatientImportGenerationStore";
const prontuarioStore = useProntuarioGenerationStore();
const appointmentGenerationStore = useAppointmentGenerationStore();
const patientImportGenerationStore = usePatientImportGenerationStore();
// Obtém a página atual
const page = usePage();

const alerts = computed(() => page.props.alerts);

// Obtém o usuário autenticado
const user = computed(() => page.props.auth.user);

// Cria uma referência reativa para os alertas
const alertsList = ref([]);

// Armazena os canais Echo para limpeza posterior
const channels = ref({});

// Controla se há alertas do Reverb
const alertOnReverb = ref(false);

// Controla se há alertas não lidos
const hasUnreadAlerts = computed(() => {
  return alertsList.value.some(alert => !alert.is_read);
});

// Controla se as notificações de desktop estão habilitadas
const desktopNotificationsEnabled = ref(false);

// Verifica se o navegador suporta notificações
const notificationsSupported = computed(() => {
  return 'Notification' in window;
});

// Para evitar duplicação de listeners
const listenersConfigured = ref(false);

// Armazena a função para remover o listener de navegação
const removeNavigateListener = ref(null);

// Solicita permissão para enviar notificações de desktop
const requestNotificationPermission = async () => {
  if (!notificationsSupported.value) {
    toast.info('Seu navegador não suporta notificações de desktop');
    return;
  }

  try {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      desktopNotificationsEnabled.value = true;
      toast.success('Notificações de desktop habilitadas!');
      // Salva a preferência no localStorage
      localStorage.setItem('desktopNotificationsEnabled', 'true');
    } else {
      desktopNotificationsEnabled.value = false;
      toast.info('Permissão para notificações de desktop negada');
    }
  } catch (error) {
    console.error('Erro ao solicitar permissão para notificações:', error);
    toast.error('Não foi possível habilitar as notificações de desktop');
  }
};

// Exibe uma notificação de desktop
const showDesktopNotification = (title, message, icon = '/favicon.ico') => {
  if (!desktopNotificationsEnabled.value || !notificationsSupported.value) {
    return;
  }

  try {
    const notification = new Notification(title, {
      body: message,
      icon: icon
    });

    // Opcional: fechar a notificação após um tempo
    setTimeout(() => {
      notification.close();
    }, 10000);

    // Opcional: adicionar evento de clique para abrir a aplicação
    notification.onclick = () => {
      window.focus();
      notification.close();
    };
  } catch (error) {
    console.error('Erro ao exibir notificação de desktop:', error);
  }
};

// Função para buscar alertas atualizados
const getAlerts = () => {
  axios.get(route('alerts.index'))
    .then(response => {
      alertsList.value = response.data;
      alertOnReverb.value = false; // Reseta o indicador de alertas do Reverb
    })
    .catch(error => {
      console.error('Erro ao buscar alertas:', error);
      toast.error('Não foi possível carregar os alertas');
    });
};

// Configura os listeners para eventos do Echo/Reverb
const setupEchoListeners = () => {
  if (!user.value || listenersConfigured.value) return;
  
  try {
    // Configura o canal do usuário
    const channel = window.Echo.private(`user.${user.value.id}`);
    channels.value.userChannel = channel;
    
    // Configura o canal do WhatsApp
    const channelWhatsapp = window.Echo.private(`Processed.Notify.Whatsapp.${user.value.id}`);
    channels.value.whatsappChannel = channelWhatsapp;
    
    // Listener para prontuário gerado
    channel.listen(".prontuario.generated", (e) => {
      console.log("Evento .prontuario.generated recebido:", e);
      alertOnReverb.value = true;
      prontuarioStore.resetState();
      
      toast.success(e.message || "Prontuário gerado com sucesso!", {
        autoClose: 9000,
        position: "top-right",
      });
      
      showDesktopNotification(
        "Prontuário Gerado", 
        e.message || "Prontuário gerado com sucesso!"
      );
    });

    // Listener para falha na geração de prontuário
    channel.listen(".prontuario.failed", (e) => {
      console.log("Evento .prontuario.failed recebido:", e);
      alertOnReverb.value = true;
      prontuarioStore.resetState();
      toast.error(e.message || "Erro ao gerar prontuário", {
        autoClose: 7000,
        position: "top-right",
      });
      
      showDesktopNotification(
        "Erro no Prontuário", 
        e.message || "Erro ao gerar prontuário"
      );
    });

    // Listener para notificações do WhatsApp
    channelWhatsapp.listen('ProcessedNotifyWhatsapp', (e) => {
      console.log(e.status);
      let message = "";
      
      if(e.status){
        message = e.message || "Tudo certo! O paciente acabou de receber o lembrete!";
        toast.success(message, {
          autoClose: 4000,
          position: "top-right",
        });
      }else{
        message = e.message || "Erro ao entregar o lembrete, se o problema persistir entre em contato com o suporte";
        toast.error(message, {
          autoClose: 9000,
          position: "top-right",
        });
      }
      
      showDesktopNotification(
        "Notificação WhatsApp", 
        message
      );
    });

    // Listener para sucesso na geração de agendamento
    channel.listen('.appointment.generation.succeeded', (e) => {
      console.log('Agendamento gerado com sucesso:', e);
      toast.success('Agendamento gerado com sucesso!');

      appointmentGenerationStore.setIsGenerating(false);
      appointmentGenerationStore.setExistingReview(true);
      appointmentGenerationStore.setReviewData(e.appointmentData);

      showDesktopNotification(
        "Agendamento Gerado", 
        "Agendamento gerado com sucesso!"
      );
    });

    // Listener para falha na geração de agendamento
    channel.listen('.appointment.generation.failed', (e) => {
      console.error('Erro na geração de agendamento:', e.error);
      toast.error('Erro ao gerar agendamento: ' + (e.error.message || 'Erro desconhecido'));

      showDesktopNotification(
        "Erro no Agendamento", 
        "Erro ao gerar agendamento: " + (e.error.message || 'Erro desconhecido')
      );
    });

    // Listener para notificações de importação de pacientes
    channel.listen('.patient.import.completed', (e) => {
      console.log('Importação de pacientes:', e);
      if(e.success){
        toast.success(e.message, {
          autoClose: 9000,
          position: "top-right",
        });
        patientImportGenerationStore.setSuccess(true);
        patientImportGenerationStore.setIsGenerating(false);
        
      }else{
        toast.error(e.message, {
          autoClose: 9000,
          position: "top-right",
        });
        patientImportGenerationStore.setSuccess(false);
        patientImportGenerationStore.setIsGenerating(false);
        patientImportGenerationStore.reset();
      }
    });

    // Listener para notificações de importação de pacientes
    channel.listen('.patient.import.progress', (e) => {
      console.log('Progress:', e);
      patientImportGenerationStore.setProgress(e.progress);
      patientImportGenerationStore.setTotalLines(e.totalLines);
      patientImportGenerationStore.setLineImported(e.lineImported);
    });


    // Marca como configurado para evitar duplicação
    listenersConfigured.value = true;
    //console.log("Listeners Echo configurados com sucesso");
  } catch (error) {
    console.error("Erro ao configurar listeners Echo:", error);
  }
};

// Limpa os listeners do Echo
const cleanupEchoListeners = () => {
  try {
    // Se os listeners não foram configurados, não há nada para limpar
    if (!listenersConfigured.value) return;
    
    // Limpa os listeners do canal do usuário
    if (channels.value.userChannel) {
      channels.value.userChannel.stopListening(".prontuario.generated");
      channels.value.userChannel.stopListening(".prontuario.failed");
      channels.value.userChannel.stopListening(".appointment.generation.succeeded");
      channels.value.userChannel.stopListening(".appointment.generation.failed");
      channels.value.userChannel.stopListening(".patient.import.completed");
      channels.value.userChannel.stopListening(".patient.import.progress");
    }
    
    // Limpa os listeners do canal do WhatsApp
    if (channels.value.whatsappChannel) {
      channels.value.whatsappChannel.stopListening("ProcessedNotifyWhatsapp");
    }
    
    // Limpa as referências aos canais
    channels.value = {};
    
    // Marca como não configurado para permitir reconfigurações futuras
    listenersConfigured.value = false;
  } catch (error) {
    console.error("Erro ao limpar listeners Echo:", error);
  }
};

// Inicializa o componente
onMounted(() => {
  if (user.value && alerts.value) {
    alertsList.value = [...alerts.value];
  }
  
  // Verifica se as notificações de desktop estão habilitadas
  if (notificationsSupported.value) {
    const savedPref = localStorage.getItem('desktopNotificationsEnabled');
    if (savedPref === 'true' && Notification.permission === 'granted') {
      desktopNotificationsEnabled.value = true;
    }
  }
  
  // Configura os listeners do Echo apenas se ainda não estiverem configurados
  setupEchoListeners();
  
  // Registra um listener global para o Inertia
  // O método on() retorna uma função para remover o listener
  removeNavigateListener.value = router.on('navigate', () => {
    // Limpa os listeners antigos antes de configurar novos em uma nova página
    cleanupEchoListeners();
    // Configura novos listeners
    setupEchoListeners();
  });
});

// Limpa os listeners quando o componente for desmontado
onBeforeUnmount(() => {
  cleanupEchoListeners();
  
  // Remove o listener de navegação do Inertia usando a função de retorno
  if (removeNavigateListener.value) {
    removeNavigateListener.value();
  }
});

// Marca um alerta como lido
const markAsRead = (alert, event) => {
  // Impede que o evento de clique se propague para o DropdownLink
  if (event) {
    event.stopPropagation();
    event.preventDefault();
  }

  // Remove o alerta da lista local imediatamente para feedback visual rápido
  const index = alertsList.value.findIndex(a => a.id === alert.id);
  if (index !== -1) {
    alertsList.value.splice(index, 1);
  }
  
  router.visit(route('alerts.read', alert.id), {
    method: 'put',
    preserveScroll: true,
    preserveState: true,
    replace: false,
    onSuccess: () => {
      // Atualiza a lista de alertas após a operação bem-sucedida
      getAlerts();
    },
    onError: () => {
      toast.error('Não foi possível marcar o alerta como lido');
      // Recarrega a lista para restaurar o estado correto em caso de erro
      getAlerts();
    }
  });
};

// Navega para a URL do alerta
const goToAlertAction = (alert, event) => {
  // Impede que o evento de clique se propague para o DropdownLink
  if (event) {
    event.stopPropagation();
    event.preventDefault();
  }
  
  if (alert.url) {
    router.visit(alert.url);
  }
};

// Função para marcar todos os alertas como lidos
const markAllAsRead = () => {
  if (alertsList.value.length === 0) return;
  
  router.visit(route('alerts.readAll'), {
    method: 'post',
    preserveScroll: true,
    preserveState: true,
    replace: false,
    onSuccess: () => {
      // Limpa a lista de alertas localmente
      alertsList.value = [];
      //toast.success('Todos os alertas foram marcados como lidos');
    },
    onError: () => {
      toast.error('Não foi possível marcar todos os alertas como lidos');
      // Recarrega a lista para restaurar o estado correto
      getAlerts();
    }
  });
};
</script>

<template>
  <!-- Dropdwon -->
  <Dropdown align="right" width="64">
    <template #trigger>
      <span class="inline-flex rounded-md">
        <Button
        @click="getAlerts"
          iconOnly
          variant="secondary"
          type="button"
          class="bg-white dark:bg-dark-eval-1 relative"
        >
          <BellIcon aria-hidden="true" class="size-6" />
          <span
            v-if="hasUnreadAlerts || alertOnReverb"
            class="absolute top-0 right-0 block h-2 w-2 rounded-full ring-2 ring-white bg-red-400"
          ></span>
        </Button>
      </span>
    </template>

    <template #content>
      <div class="p-2 border-b border-gray-200 dark:border-dark-eval-3">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-medium">Notificações</h3>
     
          <div class="flex items-center space-x-2">
    
            <button 
              v-if="notificationsSupported" 
              @click="requestNotificationPermission"
              class="text-xs text-blue-600 dark:text-blue-400 hover:underline"
              :class="{'opacity-50': desktopNotificationsEnabled}"
            >
              {{ desktopNotificationsEnabled ? 'Notificações ativadas' : 'Ativar notificações' }}
            </button>
          </div>
        </div>
        <div>
            <button 
              v-if="alertsList.length > 0"
              @click="markAllAsRead"
              class="text-xs text-blue-600 dark:text-blue-400 hover:underline"
            >
              Marcar todos como lidos
            </button>
          </div>
      </div>
      
      <div v-if="alertsList.length > 0" class="max-h-80 overflow-y-auto">
        <div v-for="alert in alertsList" :key="alert.id" class="hover:bg-gray-100 dark:hover:bg-dark-eval-2 transition-all duration-300">
          <div class="p-3">
            <div class="flex flex-row items-start gap-2">
              <div 
                class="w-2 h-2 mt-1.5 rounded-full flex-shrink-0" 
                :class="{
                  'bg-green-500': alert.type === 'success',
                  'bg-red-500': alert.type === 'error',
                  'bg-blue-500': alert.type === 'info'
                }"
              ></div>
              <div class="flex flex-col flex-grow">
                <p class="text-sm font-medium" :class="{'font-bold': !alert.is_read}">
                  {{ alert.title }}
                </p>
                <p class="text-xs text-gray-500 mb-2">{{ alert.message }}</p>
                <small class="text-xs text-gray-500">{{ complexFormatDate(alert.created_at, true, false) }}</small>
                
                <!-- Botões de ação -->
                <div class="flex justify-end space-x-2">
                  <button 
                    @click="markAsRead(alert, $event)" 
                    class="p-1 rounded-full bg-gray-200 dark:bg-dark-eval-3 hover:bg-gray-300 dark:hover:bg-dark-eval-2"
                    title="Marcar como lido"
                  >
                    <CheckIcon class="w-4 h-4 text-gray-600 dark:text-gray-300" />
                  </button>
                  
                  <button 
                    v-if="alert.url" 
                    @click="goToAlertAction(alert, $event)" 
                    class="p-1 rounded-full bg-blue-100 dark:bg-blue-900 hover:bg-blue-200 dark:hover:bg-blue-800"
                    title="Ir para ação"
                  >
                    <ExternalLinkIcon class="w-4 h-4 text-blue-600 dark:text-blue-300" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div v-else class="p-3">
        <p class="text-sm text-gray-500">Tudo limpo.</p>
      </div>
    </template>
  </Dropdown>
</template>
