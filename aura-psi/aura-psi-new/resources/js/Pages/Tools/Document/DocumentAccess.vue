<script setup>
import AuthenticatedLayout from "@/Layouts/Authenticated.vue";
import Button from "@/Components/Button.vue";
import { Link, router, usePage } from '@inertiajs/vue3';
import { ref, computed } from 'vue';
import { useForm } from '@inertiajs/vue3';
import { toast } from 'vue3-toastify';
import Input from "@/Components/FormComponentes/Input.vue";
import Label from "@/Components/FormComponentes/Label.vue";
import InputIconWrapper from "@/Components/FormComponentes/InputIconWrapper.vue";
import { EyeIcon, LockClosedIcon } from "@heroicons/vue/outline";
import InputError from "@/Components/FormComponentes/InputError.vue";



const page = usePage();
const showPassword = ref(false);
const user = page.props.auth.user;

function togglePasswordVisibility() {
  showPassword.value = !showPassword.value;
}

const form = useForm({
  password: '',
});

const createPasswordForm = useForm({
  password: '',
  password_confirmation: '',
});

function verifyDocumentAccess() {
  form.post(route('tool.drive.verify.access'), {
    preserveScroll: true,
    preserveState: true,
    onSuccess: () => {
      toast.success('Acesso liberado com sucesso');
    },
    onError: (response) => {
      toast.error('Senha inválida');
    },
  });
}

function createPassword() {
  createPasswordForm.put(route('documents.update.accessPassword', user.id), {
    preserveScroll: true,
    preserveState: true,
    onSuccess: () => {
      toast.success('Senha definida com sucesso');
    },
    onError: (response) => {
      toast.error('Erro ao definir senha');
      console.log(response);
    },
  });
}

const userHasDefinedPassword = computed(() => {
    return page.props.auth.user.access_password;
});

function resetDocumentsPassword() {
  router.put(route('documents.reset.password', user.id), {}, {
    onSuccess: (response) => {
      toast.success(response.props.flash.success);
    },
    onError: (response) => {
      toast.error(response.props.flash.error);
    },
  });
}
</script>

<template>
  <AuthenticatedLayout title="Área Protegida">
    <div class="max-w-md mx-auto py-10">
      <form>
        <input 
          type="text" 
          id="username" 
          name="username" 
          :value="user.name"
          autocomplete="username" 
          class="hidden"
          style="display: none"
        />
        <div v-if="userHasDefinedPassword" class="bg-white dark:bg-dark-eval-1 rounded-2xl shadow-lg space-y-6
        p-6 border border-gray-100 dark:border-gray-700 transition-all duration-300">
          <div class="text-center mb-8">
            <div class="flex justify-center mb-5">
              <div class="relative">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-20 w-20 text-indigo-500 transition-all duration-300 transform hover:scale-105" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <div class="absolute -top-2 -right-2 bg-indigo-100 dark:bg-indigo-900 rounded-full p-1.5 shadow-sm">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-indigo-600 dark:text-indigo-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4" />
                  </svg>
                </div>
              </div>
            </div>
            <p class="w-full text-center text-sm text-gray-600 dark:text-gray-400">
              Esta área requer autenticação adicional. <br> Por favor, insira sua senha!
            </p>
          </div>

          <div v-if="form.errors.password" class="p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg">
              <div class="flex">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-red-500 dark:text-red-400 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <p class="text-sm text-red-600 dark:text-red-400">
                  {{ form.errors.password }}
                </p>
            </div>
          </div>
  
          <div class="space-y-2">
            <div class="w-full flex items-center justify-between">
              <Label>Senha de acesso</Label>
              <button 
                type="button" 
                @click="togglePasswordVisibility" 
                class="flex items-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 focus:outline-none"
                tabindex="-1"
              >
                <svg v-if="showPassword" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </svg>
                <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </button>
            </div>
  
            <InputIconWrapper>
              <template #icon>
                <LockClosedIcon class="size-5" />
              </template>
              <Input withIcon :type="showPassword ? 'text' : 'password'" placeholder="Digite sua senha" v-model="form.password"
              class="w-full text-gray-600 dark:text-gray-300" autocomplete="new-password" />
            </InputIconWrapper>

            <InputError :message="form.errors.password" />
          </div>
  
          <Button 
            @click="verifyDocumentAccess"
            :disabled="form.processing"
            type="submit" 
            class="w-full py-3 px-4 flex justify-center items-center border border-transparent 
            rounded-lg shadow-sm text-base font-medium text-white bg-aura_blue-main hover:bg-aura_blue-dark 
            focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
            </svg>
            Desbloquear Acesso
          </Button>

          <!-- Esqueceu sua senha? -->
          <div class="mt-6 text-center">
            <p class="text-xs text-gray-500 dark:text-gray-400">
              Esqueceu sua senha? <button @click="resetDocumentsPassword" type="button" class="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-500">Clique aqui</button> para redefinir.
            </p>
          </div>
        </div>
  
        <div v-else class="bg-white dark:bg-dark-eval-1 rounded-2xl shadow-lg space-y-4
        p-6 border border-gray-100 dark:border-gray-700 transition-all duration-300 hover:shadow-xl">
          <div class="text-center mb-8">
            <div class="flex justify-center mb-5">
              <div class="relative">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-20 w-20 text-indigo-500 transition-all duration-300 transform hover:scale-105" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <div class="absolute -top-2 -right-2 bg-indigo-100 dark:bg-indigo-900 rounded-full p-1.5 shadow-sm">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-indigo-600 dark:text-indigo-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4" />
                  </svg>
                </div>
              </div>
            </div>
            <p class="w-full text-start sm:text-center text-sm text-gray-600 dark:text-gray-400">
              Ainda não temos uma senha definida para este acesso. Defina uma para manter os documentos seguros!
            </p>
          </div>

          <div v-if="createPasswordForm.errors.password_confirmation" class="p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg">
            <div class="flex">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-red-500 dark:text-red-400 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <p class="text-sm text-red-600 dark:text-red-400">
                {{ createPasswordForm.errors.password_confirmation }}
              </p>
            </div>
          </div>
  
          <!-- PASSWORD --> 
          <div class="space-y-2 pb-4">
            <div class="w-full flex items-center justify-between">
              <Label>Senha de acesso</Label>
              <button 
                type="button" 
                @click="togglePasswordVisibility" 
                class="flex items-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 focus:outline-none"
                tabindex="-1"
              >
                <svg v-if="showPassword" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </svg>
                <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </button>
            </div>
  
            <InputIconWrapper>
              <template #icon>
                <LockClosedIcon class="size-5" />
              </template>
              <Input withIcon :type="showPassword ? 'text' : 'password'" placeholder="Digite sua senha" v-model="createPasswordForm.password"
              class="w-full text-gray-600 dark:text-gray-300" autocomplete="new-password" />
            </InputIconWrapper>

            <InputError :message="createPasswordForm.errors.password" />
          </div>
  
          <!-- CONFIRM PASSWORD -->
          <div class="space-y-2 pb-4">
            <div class="w-full flex items-center justify-between">
              <Label>Confirmar senha de acesso</Label>
              <button 
                type="button" 
                @click="togglePasswordVisibility" 
                class="flex items-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 focus:outline-none"
                tabindex="-1"
              >
                <svg v-if="showPassword" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </svg>
                <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </button>
            </div>
  
            <InputIconWrapper>
              <template #icon>
                <LockClosedIcon class="size-5" />
              </template>
              <Input withIcon :type="showPassword ? 'text' : 'password'" placeholder="Digite sua senha" v-model="createPasswordForm.password_confirmation"
              class="w-full text-gray-600 dark:text-gray-300" autocomplete="new-password" />
            </InputIconWrapper>

            <InputError :message="createPasswordForm.errors.password_confirmation" />
          </div>
  
          <Button 
            @click="createPassword"
            :disabled="createPasswordForm.processing"
            type="submit" 
            class="w-full py-3 px-4 flex justify-center items-center border border-transparent 
            rounded-lg shadow-sm text-base font-medium text-white bg-aura_blue-main hover:bg-aura_blue-dark 
            focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
            </svg>
            Definir senha de acesso
          </Button>
        </div>
      </form>
    </div>
  </AuthenticatedLayout>
</template>
