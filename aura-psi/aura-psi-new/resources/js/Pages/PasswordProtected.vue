<script setup>
import AuthenticatedLayout from "@/Layouts/Authenticated.vue";
import Button from "@/Components/Button.vue";
import { reactive, ref, computed, onMounted, onBeforeUnmount } from 'vue';
import { router } from '@inertiajs/vue3';
import { toast } from 'vue3-toastify';
import { usePage } from '@inertiajs/vue3';

// Constantes
const PIN_LENGTH = 4;

// Acesso às props da página
const page = usePage();
const user = computed(() => page.props.auth.user);

// Estado do componente
const state = reactive({
  pin: ['', '', '', ''],
  isLoading: false,
  isRequestingCode: false,
  isLocked: false,
  lockCountdown: 0,
  errorMessage: ''
});

// Referências
const pinInputRefs = ref([null, null, null, null]);
const countdownTimer = ref(null);

// Computed properties
const isPinComplete = computed(() => {
  return state.pin.every(digit => digit !== '');
});

const canVerify = computed(() => {
  return isPinComplete.value && !state.isLoading && !state.isLocked;
});

const canRequestCode = computed(() => {
  return !state.isRequestingCode && !state.isLocked && state.lockCountdown <= 0;
});

// Lifecycle hooks
onMounted(() => {
  // Verificar se há bloqueio do servidor
  if (page.props.errors?.lockoutExpiry) {
    const seconds = parseInt(page.props.errors.lockoutExpiry);
    if (seconds > 0) {
      startLockCountdown(seconds);
    }
  }
  
  // Focar no primeiro campo se não estiver bloqueado
  if (!state.isLocked) {
    focusFirstInput();
  }
});

onBeforeUnmount(() => {
  if (countdownTimer.value) {
    clearInterval(countdownTimer.value);
  }
});

// Métodos
function focusFirstInput() {
  setTimeout(() => {
    if (pinInputRefs.value[0] && !state.isLocked) {
      pinInputRefs.value[0].focus();
    }
  }, 100);
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
}

function startLockCountdown(seconds) {
  // Limpar timer existente
  if (countdownTimer.value) {
    clearInterval(countdownTimer.value);
  }
  
  // Configurar estado de bloqueio
  state.lockCountdown = seconds;
  state.isLocked = true;
  
  // Iniciar timer
  countdownTimer.value = setInterval(() => {
    state.lockCountdown--;
    
    if (state.lockCountdown <= 0) {
      // Limpar timer
      clearInterval(countdownTimer.value);
      countdownTimer.value = null;
      
      // Desbloquear
      state.isLocked = false;
      state.errorMessage = 'O bloqueio expirou. Você pode tentar novamente.';
      
      // Limpar PIN
      state.pin = ['', '', '', ''];
      
      // Limpar erros do servidor
      if (page.props.errors) {
        page.props.errors.rateLimit = null;
        page.props.errors.lockoutExpiry = null;
      }
      
      // Focar no primeiro campo
      focusFirstInput();
    }
  }, 1000);
}

function requestCode() {
  if (!canRequestCode.value) return;
  
  state.isRequestingCode = true;
  state.errorMessage = '';
  
  router.post(route('documents.sendCode.store'), {
    data: {
      phone: user.value.phone,
    },
    preserveState: true,
    preserveScroll: true,
    onSuccess: () => {
      toast.success('Código enviado com sucesso!');
      state.pin = ['', '', '', ''];
      focusFirstInput();
      state.isRequestingCode = false;
    },
    onError: (errors) => {
      state.isRequestingCode = false;
      
      if (errors.rateLimit) {
        state.errorMessage = errors.rateLimit;
        
        if (errors.lockoutExpiry) {
          startLockCountdown(parseInt(errors.lockoutExpiry));
        }
      } else {
        state.errorMessage = 'Erro ao enviar o código. Tente novamente.';
      }
    }
  });
}

function verifyPin() {
  if (!canVerify.value) return;
  
  state.isLoading = true;
  state.errorMessage = '';
  
  const pinString = state.pin.join('');
  
  router.post(route('documents.verifyCode'), {
    data: {
      phone: user.value.phone,
      code: pinString,
    },
    replace: true,
    preserveState: true,
    preserveScroll: true,
    onSuccess: () => {
      state.isLoading = false;
    },
    onError: (errors) => {
      state.isLoading = false;
      
      if (errors.rateLimit) {
        state.errorMessage = errors.rateLimit;
        
        if (errors.lockoutExpiry) {
          startLockCountdown(parseInt(errors.lockoutExpiry));
        }
      } else {
        state.errorMessage = 'Código incorreto. Tente novamente.';
      }
      
      state.pin = ['', '', '', ''];
      focusFirstInput();
    }
  });
}

function handleInput(index, event) {
  const value = event.target.value;
  
  if (/^\d*$/.test(value)) {
    state.pin[index] = value.slice(-1);
    
    if (value && index < PIN_LENGTH - 1) {
      setTimeout(() => {
        if (pinInputRefs.value[index + 1]) {
          pinInputRefs.value[index + 1].focus();
        }
      }, 0);
    }
  }
}

function handleKeyDown(index, event) {
  if (event.key === 'Backspace' && !state.pin[index] && index > 0) {
    setTimeout(() => {
      if (pinInputRefs.value[index - 1]) {
        pinInputRefs.value[index - 1].focus();
      }
    }, 0);
  }
}
</script>

<template>
  <AuthenticatedLayout title="Área Protegida">
    <div class="max-w-md mx-auto py-8">
      <div class="bg-white dark:bg-dark-eval-1 rounded-xl shadow-md p-6">
        <div class="text-center mb-6">
          <div class="flex justify-center mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h3 class="text-lg font-medium text-gray-900 dark:text-gray-100">Área Protegida</h3>
          <p class="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Esta área requer autenticação adicional. Por favor, insira o código de 4 dígitos enviado para seu WhatsApp.
          </p>
        </div>

        <form @submit.prevent="verifyPin" class="space-y-4">
          <div>
            <div class="flex justify-center space-x-3">
              <input
                v-for="index in PIN_LENGTH"
                :key="index - 1"
                :id="`pin-${index - 1}`"
                ref="pinInputRefs"
                type="text"
                inputmode="numeric"
                maxlength="1"
                v-model="state.pin[index - 1]"
                @input="handleInput(index - 1, $event)"
                @keydown="handleKeyDown(index - 1, $event)"
                class="w-12 h-12 text-center text-xl border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                :disabled="state.isLocked"
                required
              />
            </div>
            
            <div v-if="state.lockCountdown > 0" class="mt-2 text-center">
              <span class="text-sm text-amber-600 dark:text-amber-400">
                Tempo restante: {{ formatTime(state.lockCountdown) }}
              </span>
            </div>
          </div>

          <div v-if="state.errorMessage" class="text-sm text-red-600 dark:text-red-400 text-center">
            {{ state.errorMessage }}
          </div>

          <div class="flex justify-center">
            <Button 
              type="submit" 
              class="w-full flex justify-center"
              :class="{ 'opacity-75 cursor-not-allowed': !canVerify }"
              :disabled="!canVerify"
            >
              <svg v-if="state.isLoading" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span v-if="state.isLoading">Verificando...</span>
              <span v-else-if="state.isLocked">Bloqueado</span>
              <span v-else-if="isPinComplete">Desbloquear Acesso</span>
              <span v-else>Digite o código</span>
            </Button>
          </div>
          
          <div class="mt-4 text-center">
            <button 
              type="button" 
              @click="requestCode" 
              class="text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 focus:outline-none"
              :disabled="!canRequestCode"
              :class="{ 'opacity-50 cursor-not-allowed': !canRequestCode }"
            >
              <span v-if="state.isRequestingCode">Enviando código...</span>
              <span v-else-if="state.lockCountdown > 0">Aguarde {{ formatTime(state.lockCountdown) }}</span>
              <span v-else-if="state.isLocked">Aguarde para solicitar novo código</span>
              <span v-else>Solicitar código</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </AuthenticatedLayout>
</template>