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
import RedirectBackButton from "@/Pages/Components/RedirectBackButton.vue";

const page = usePage();
const showPassword = ref(false);
const user = page.props.auth.user;

function togglePasswordVisibility() {
    showPassword.value = !showPassword.value;
}

const updatePasswordForm = useForm({
    password: '',
    password_confirmation: '',
});

function updatePassword() {
    updatePasswordForm.put(route('documents.update.accessPassword', { user: user.id }), {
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
</script>

<template>
  <AuthenticatedLayout title="Área Protegida">
    <template #header>
            <div class="max-w-md mx-auto space-y-4">
                <div class="w-full flex items-center justify-between">
                    <RedirectBackButton type="left" :outline="false" :route="route('documents.index')" />
                </div>
            </div>
        </template>
        <div class="max-w-md mx-auto">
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
    
                <div class="bg-white dark:bg-dark-eval-1 rounded-2xl shadow-lg space-y-4
                p-6 border border-gray-100 dark:border-gray-700 transition-all duration-300 hover:shadow-xl">
                    <div class="text-center mb-8">
                        <div class="flex justify-center mb-5">
                            <div class="relative">
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-20 w-20 text-indigo-500 transition-all duration-300 transform hover:scale-105" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                                </svg>
                                <div class="absolute -top-2 -right-2 bg-indigo-100 dark:bg-indigo-900 rounded-full p-1.5 shadow-sm">
                                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-indigo-600 dark:text-indigo-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                        <p class="w-full text-start sm:text-center text-sm text-gray-600 dark:text-gray-400">
                            Escolha uma nova senha de acesso para a área protegida.
                        </p>
                    </div>

                    <div v-if="updatePasswordForm.errors.password_confirmation" class="p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg">
                        <div class="flex">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-red-500 dark:text-red-400 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                            <p class="text-sm text-red-600 dark:text-red-400">
                                {{ updatePasswordForm.errors.password_confirmation }}
                            </p>
                        </div>
                    </div>
            
                    <!-- PASSWORD --> 
                    <div class="space-y-2 pb-4">
                        <div class="w-full flex items-center justify-between">
                            <Label>Defina uma nova senha de acesso</Label>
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
                            <Input withIcon :type="showPassword ? 'text' : 'password'" placeholder="Digite sua senha" v-model="updatePasswordForm.password"
                            class="w-full text-gray-600 dark:text-gray-300" autocomplete="new-password" />
                        </InputIconWrapper>

                        <InputError :message="updatePasswordForm.errors.password" />
                    </div>
            
                    <!-- CONFIRM PASSWORD -->
                    <div class="space-y-2 pb-4">
                        <div class="w-full flex items-center justify-between">
                            <Label>Confirmar nova senha de acesso</Label>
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
                            <Input withIcon :type="showPassword ? 'text' : 'password'" placeholder="Digite sua senha" v-model="updatePasswordForm.password_confirmation"
                            class="w-full text-gray-600 dark:text-gray-300" autocomplete="new-password" />
                        </InputIconWrapper>

                        <InputError :message="updatePasswordForm.errors.password_confirmation" />
                    </div>
            
                    <Button 
                        @click="updatePassword"
                        :disabled="updatePasswordForm.processing"
                        type="submit" 
                        class="w-full py-3 px-4 flex justify-center items-center border border-transparent 
                        rounded-lg shadow-sm text-base font-medium text-white bg-aura_blue-main hover:bg-aura_blue-dark 
                        focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
                        </svg>
                        Alterar senha de acesso
                    </Button>
                </div>
            </form>
        </div>
    </AuthenticatedLayout>
</template>
