<script setup>
import AuthenticatedLayout from '@/Layouts/Authenticated.vue'
import Button from '@/Components/Button.vue'
import RedirectBackButton from '@/Pages/Components/RedirectBackButton.vue';
import IndividualForm from '@/Pages/Tools/Appointment/Components/Create/IndividualForm.vue';
import PackageForm from '@/Pages/Tools/Appointment/Components/Create/PackageForm.vue';
import { CalendarIcon, CubeIcon, XIcon, ArrowRightIcon, SparklesIcon, CheckCircleIcon, EyeIcon } from '@heroicons/vue/outline';
import { ref } from 'vue';
import { showModal } from '@/Composables/modal.js'
import CreateWithIA from '@/Pages/Tools/Appointment/Components/Create/CreateWithIA.vue';
import { router, usePage } from '@inertiajs/vue3';
import { Link } from '@inertiajs/vue3';
import LoadingSpinner from '@/../../public/img/loading-spinner.svg';
import { watch } from 'vue';
import { toast } from "vue3-toastify";
import { onMounted } from 'vue';
import { computed } from 'vue';
import { useAppointmentGenerationStore } from '@/Stores/AppointmentGenerationStore';

const props = defineProps({
    patients: {
        type: Array,
        default: []
    },
    existingReview: {
        type: Boolean,
        default: false
    },
    reviewData: {
        type: Object,
        default: null
    },
    isGenerating: {
        type: Boolean,
        default: false
    }
});

const appointmentGenerationStore = useAppointmentGenerationStore();

const user = usePage().props.auth.user;
function configureEchoListeners() {
    console.log(`Configurando listeners para o usuário ${user.id} - Create Appointment`);

    const echo = window.Echo;
    if (echo) {
        echo.leave(`user.${user.id}`);
    }

    echo.private(`user.${user.id}`)
        .listen('.appointment.generation.succeeded', (e) => {
            appointmentGenerationStore.setIsGenerating(false);
            appointmentGenerationStore.setExistingReview(true);
            appointmentGenerationStore.setReviewData(e.appointmentData);

            toast.success(e.message || 'Agendamento gerado com sucesso');
        })
        .listen('.appointment.generation.failed', (e) => {
            appointmentGenerationStore.setIsGenerating(false);
            appointmentGenerationStore.setExistingReview(false);
            appointmentGenerationStore.setReviewData(null);

            toast.error('Erro ao gerar agendamento: ' + (e.error?.message || 'Erro desconhecido'));
        });
}

function createWithIA() {
    router.visit(route('create.withAi'));
}

function createManually() {
    router.visit(route('sessions.create.manually'));
}

const loadingCancelReview = ref(false);
function cancelReview() {
    loadingCancelReview.value = true;
    router.visit(route('cancel.review'), {
        method: 'post',
        onSuccess: page => {
            appointmentGenerationStore.reset();

            toast.success('Revisão cancelada com sucesso');
        },
        onError: errors => {
            appointmentGenerationStore.reset();
            toast.error('Erro ao cancelar revisão');
        },
        onFinish: () => {
            appointmentGenerationStore.reset();
            loadingCancelReview.value = false;
        }
    })
}

onMounted(() => {
    configureEchoListeners();
});

</script>

<template>
    <AuthenticatedLayout title="Sessões">
        <template #header>
            <div class="max-w-3xl mx-auto space-y-4">
                <div class="flex flex-row items-center justify-between gap-4">
                    <div class="flex flex-col justify-start space-y-2">
                        <RedirectBackButton type="left" :outline="false"
                            :route="route('sessions.index')" />
                    </div>

                    <div v-if="!appointmentGenerationStore.isGenerating" class="flex flex-row items-center justify-end gap-2">
                        <PatientCreate :show="showModal" @close="true" />
                    </div>
                </div>
            </div>
        </template>

        <div class="max-w-3xl mx-auto space-y-2">
            <div @click="createManually"
                class="w-full bg-white dark:bg-dark-eval-1 rounded-xl shadow-md p-4 border border-gray-100 dark:border-gray-800 hover:shadow-none hover:border-indigo-200 dark:hover:border-indigo-800 cursor-pointer transition-all duration-300">
                <div class="w-full flex items-center justify-between">
                    <div class="w-full flex items-center justify-start gap-3">
                        <div class="p-3 rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400">
                            <CalendarIcon class="size-6" />
                        </div>
                        <div>
                            <p class="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                Criar sessões manualmente
                            </p>
                            <p class="text-sm text-gray-600 dark:text-gray-400">
                                Crie as sessões manualmente, paciente por paciente.
                            </p>
                        </div>
                    </div>

                    <div class="text-indigo-600 dark:text-indigo-400">
                        <ArrowRightIcon class="size-5" />
                    </div>
                </div>
            </div>

            <!-- Card de revisão pendente com design aprimorado -->
            <div v-if="appointmentGenerationStore.existing_review && !appointmentGenerationStore.is_generating">
                <div class="w-full bg-white dark:bg-dark-eval-1 rounded-xl shadow-md p-4 space-y-4">
                    <div class="w-full flex items-center justify-start gap-3">
                        <div class="p-3 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
                            </svg>
                        </div>
                        <div>
                            <p class="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                Revisão pendente
                            </p>
                            <p class="text-sm text-gray-600 dark:text-gray-400">
                                Você ainda não concluiu a criação das sessões de <span class="font-semibold text-amber-600 dark:text-amber-400">
                                    {{ appointmentGenerationStore.reviewData.patient_name }}
                                </span>.
                            </p>
                        </div>
                    </div>
                    <div class="w-full flex items-center justify-end gap-2">
                        <Button 
                            variant="danger" 
                            @click.stop="cancelReview" 
                            class="w-full sm:w-auto bg-red-500 hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-800 
                            shadow-none transition-all duration-200 flex items-center justify-center" 
                            :disabled="loadingCancelReview"
                        >
                            <span v-if="!loadingCancelReview" class="flex items-center">
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                                Cancelar
                            </span>
                            <span v-else class="flex items-center">
                                <span class="animate-spin mr-2">
                                    <img :src="LoadingSpinner" alt="Loading..." class="w-5 h-5" />
                                </span>
                                Cancelando...
                            </span>
                        </Button>

                        <Link :href="route('create.withAi')" class="w-full sm:w-auto flex items-center justify-center 
                        text-white px-4 py-2.5 bg-green-500 hover:bg-green-700 dark:bg-green-600 dark:hover:bg-green-800 
                        transition duration-300 hover:shadow-none rounded-xl shadow-md">
                            <span class="mr-2 font-medium">Continuar</span>
                            <ArrowRightIcon class="size-5" />
                        </Link>
                    </div>
                </div>
            </div>

            <div v-else-if="appointmentGenerationStore.isGenerating">
                <Link :href="route('create.withAi')" class="w-full cursor-pointer hover:shadow-sm transition-all duration-300 flex sm:flex-row flex-col items-center bg-white dark:bg-dark-eval-1 dark:hover:bg-dark-eval-0 rounded-xl shadow-md p-4 space-y-4 sm:space-y-0">
                    <div class="w-full flex items-center justify-start gap-3">
                        <div class="p-3 rounded-lg border border-indigo-300 dark:border-indigo-800 bg-indigo-200 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400">
                            <div class="w-full flex items-center justify-center">
                                <span class="animate-spin">
                                    <img :src="LoadingSpinner" alt="Loading..." class="size-6" />
                                </span>
                            </div>
                        </div>
                        <div>
                            <p class="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                Sessões sendo criadas<span class="loading-dots"><span>.</span><span>.</span><span>.</span></span>
                            </p>
                            <p class="text-sm text-gray-600 dark:text-gray-400">
                                A Aura Intelligence está criando suas sessões.
                            </p>
                        </div>
                    </div>

                    <div class="flex items-center justify-end">
                        <div class="text-indigo-600 dark:text-indigo-400 flex items-center">
                            <span class="mr-2 font-medium flex sm:hidden">Acompanhar</span>
                            <ArrowRightIcon class="size-5" />
                        </div>
                    </div>
                </Link>
            </div>

            <div v-else @click="createWithIA"
                class="w-full bg-white dark:bg-dark-eval-1 rounded-xl shadow-md p-4 border border-gray-100 dark:border-gray-800 hover:shadow-none hover:border-indigo-200 dark:hover:border-indigo-800 cursor-pointer transition-all duration-300">
                <div class="w-full flex items-center justify-between">
                    <div class="w-full flex items-center justify-start gap-3">
                        <div class="p-3 rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="size-6">
                                <path fill-rule="evenodd" d="M9 4.5a.75.75 0 0 1 .721.544l.813 2.846a3.75 3.75 0 0 0 2.576 2.576l2.846.813a.75.75 0 0 1 0 1.442l-2.846.813a3.75 3.75 0 0 0-2.576 2.576l-.813 2.846a.75.75 0 0 1-1.442 0l-.813-2.846a3.75 3.75 0 0 0-2.576-2.576l-2.846-.813a.75.75 0 0 1 0-1.442l2.846-.813A3.75 3.75 0 0 0 7.466 7.89l.813-2.846A.75.75 0 0 1 9 4.5ZM18 1.5a.75.75 0 0 1 .728.568l.258 1.036c.236.94.97 1.674 1.91 1.91l1.036.258a.75.75 0 0 1 0 1.456l-1.036.258c-.94.236-1.674.97-1.91 1.91l-.258 1.036a.75.75 0 0 1-1.456 0l-.258-1.036a2.625 2.625 0 0 0-1.91-1.91l-1.036-.258a.75.75 0 0 1 0-1.456l1.036-.258a2.625 2.625 0 0 0 1.91-1.91l.258-1.036A.75.75 0 0 1 18 1.5ZM16.5 15a.75.75 0 0 1 .712.513l.394 1.183c.15.447.5.799.948.948l1.183.395a.75.75 0 0 1 0 1.422l-1.183.395c-.447.15-.799.5-.948.948l-.395 1.183a.75.75 0 0 1-1.422 0l-.395-1.183a1.5 1.5 0 0 0-.948-.948l-1.183-.395a.75.75 0 0 1 0-1.422l1.183-.395c.447-.15.799-.5.948-.948l.395-1.183A.75.75 0 0 1 16.5 15Z" clip-rule="evenodd" />
                            </svg>
                        </div>
                        <div>
                            <p class="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                Criar sessões com AI
                            </p>
                            <p class="text-sm text-gray-600 dark:text-gray-400">
                                Deixe a Aura Intelligence criar as sessões por você.
                            </p>
                        </div>
                    </div>

                    <div class="text-indigo-600 dark:text-indigo-400">
                        <ArrowRightIcon class="size-5" />
                    </div>
                </div>
            </div>
        </div>
    </AuthenticatedLayout>
</template>

<style scoped>
.loading-dots {
  display: inline-flex;
}

.loading-dots span {
  opacity: 0;
  animation: loadingDots 2s infinite;
  margin-left: 1px;
}

.loading-dots span:nth-child(1) {
  animation-delay: 0.5s;
}

.loading-dots span:nth-child(2) {
  animation-delay: 1s;
}

.loading-dots span:nth-child(3) {
  animation-delay: 1.5s;
}

@keyframes loadingDots {
  0% {
    opacity: 0;
  }
  20% {
    opacity: 1;
  }
  60% {
    opacity: 1;
  }
  80% {
    opacity: 0;
  }
  100% {
    opacity: 0;
  }
}
</style>