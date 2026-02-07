<script setup>
import AuthenticatedLayout from "@/Layouts/Authenticated.vue";
import { BookmarkIcon, CogIcon } from "@heroicons/vue/outline";
import { Link, usePage } from '@inertiajs/vue3';
import CardNoPatientsCreated from "@/Pages/Components/CardNoPatientsCreated.vue";
import CardNoAppointments from "@/Pages/Components/CardNoAppointments.vue";
import ListAllDocuments from "./Components/ListAllDocuments.vue";
import ShowTutorial from "@/Pages/Components/ShowTutorial.vue";

const user = usePage().props.auth.user;

const props = defineProps({
    documents: {
        type: Object,
        default: []
    },
    hasAppointments: {
        type: Boolean,
        default: false
    },
    isUserAuthorizedToAccessProntuarios: {
        type: Boolean,
        default: false
    },
    patients: {
        type: Array,
        default: []
    }
})
</script>

<template>
    <AuthenticatedLayout title="Documentos">
        <template #header>
            <div class="max-w-6xl mx-auto gap-4 flex flex-row items-center justify-between">
                <h2 class="text-xl font-semibold leading-tight">Documentos</h2>

                <div class="flex items-center justify-end gap-2">
                    <ShowTutorial :video-url="null" icon-size="size-5" />

                    <!-- Button to enable protect documents -->
                    <Link :href="route('documents.enable.protect')" method="post" as="button" title="Ativar proteção de documentos"
                    class="p-2 rounded-md bg-gray-100 dark:bg-gray-900 text-gray-600 dark:text-gray-400 
                    hover:bg-gray-200 dark:hover:bg-dark-eval-2 dark:hover:text-white transition duration-400">
                        <svg xmlns="http://www.w3.org/2000/svg" class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                    </Link>

                    <!-- Button to reset documents password -->
                    <Link :href="route('documents.update.password.view')" title="Resetar senha dos documentos"
                    class="p-2 rounded-md bg-gray-100 dark:bg-gray-900 text-gray-600 dark:text-gray-400 
                    hover:bg-gray-200 dark:hover:bg-dark-eval-2 dark:hover:text-white transition duration-400">
                        <CogIcon class="size-5" />
                    </Link>
                </div>
            </div>
        </template>

        <div v-if="props.patients.length > 0" class="max-w-6xl mx-auto">
            <div v-if="hasAppointments" class="space-y-5">
                <div class="w-full grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <!-- New Appointment Note -->
                    <Link :href="route('documents.create.appointmentNote')" class="w-full bg-white dark:bg-dark-eval-1 rounded-xl shadow-md p-4 text-center
                    border border-transparent hover:border-gray-200 dark:hover:border-gray-600
                    cursor-pointer hover:bg-gray-100 dark:hover:bg-transparent hover:shadow-none transition duration-300 space-y-4">
                        <div class="w-full flex items-center justify-start space-x-2 sm:space-x-3">
                            <div class="p-3 rounded-md bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                                <BookmarkIcon class="size-5"/>
                            </div>
                            <div>
                                <p class="w-full text-start font-semibold text-gray-900 dark:text-gray-100">
                                    Nova anotação
                                </p>
                                <p class="w-full text-start text-sm text-gray-600 dark:text-gray-400">
                                    Registre as anotações das sessões
                                </p>
                            </div>
                        </div>
                    </Link>

                    <!-- Generate Prontuario with AI -->
                    <Link :href="route('documents.create.prontuariowithAi')" class="w-full bg-white dark:bg-dark-eval-1 rounded-xl shadow-md p-4 text-center
                    border border-transparent hover:border-gray-200 dark:hover:border-gray-600
                    cursor-pointer hover:bg-gray-100 dark:hover:bg-transparent hover:shadow-none transition duration-300">
                        <div class="w-full flex items-center justify-start space-x-2 sm:space-x-3">
                            <div class="p-3 rounded-md bg-indigo-100 dark:bg-indigo-700 text-indigo-600 dark:text-white">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="size-5">
                                    <path fill-rule="evenodd" d="M9 4.5a.75.75 0 0 1 .721.544l.813 2.846a3.75 3.75 0 0 0 2.576 2.576l2.846.813a.75.75 0 0 1 0 1.442l-2.846.813a3.75 3.75 0 0 0-2.576 2.576l-.813 2.846a.75.75 0 0 1-1.442 0l-.813-2.846a3.75 3.75 0 0 0-2.576-2.576l-2.846-.813a.75.75 0 0 1 0-1.442l2.846-.813A3.75 3.75 0 0 0 7.466 7.89l.813-2.846A.75.75 0 0 1 9 4.5ZM18 1.5a.75.75 0 0 1 .728.568l.258 1.036c.236.94.97 1.674 1.91 1.91l1.036.258a.75.75 0 0 1 0 1.456l-1.036.258c-.94.236-1.674.97-1.91 1.91l-.258 1.036a.75.75 0 0 1-1.456 0l-.258-1.036a2.625 2.625 0 0 0-1.91-1.91l-1.036-.258a.75.75 0 0 1 0-1.456l1.036-.258a2.625 2.625 0 0 0 1.91-1.91l.258-1.036A.75.75 0 0 1 18 1.5ZM16.5 15a.75.75 0 0 1 .712.513l.394 1.183c.15.447.5.799.948.948l1.183.395a.75.75 0 0 1 0 1.422l-1.183.395c-.447.15-.799.5-.948.948l-.395 1.183a.75.75 0 0 1-1.422 0l-.395-1.183a1.5 1.5 0 0 0-.948-.948l-1.183-.395a.75.75 0 0 1 0-1.422l1.183-.395c.447-.15.799-.5.948-.948l.395-1.183A.75.75 0 0 1 16.5 15Z" clip-rule="evenodd" />
                                </svg>
                            </div>
                            <div>
                                <p class="w-full text-start font-semibold text-gray-900 dark:text-gray-100">
                                    Gerar com <span class="text-indigo-600 dark:text-white">AI</span>
                                </p>
                                <p class="w-full text-start text-sm text-gray-600 dark:text-gray-400">
                                    Crie prontuários com a <span class="text-indigo-600 dark:text-white">Aura Intelligence</span>
                                </p>
                            </div>
                        </div>
                    </Link>
                </div>

                <div class="w-full space-y-5">
                    <ListAllDocuments :documents="documents" />
                </div>
            </div>

            <div v-else class="w-full">
                <CardNoAppointments />
            </div>
        </div>

        <div v-else class="max-w-3xl mx-auto space-y-6">
            <CardNoPatientsCreated />
        </div>
    </AuthenticatedLayout>
</template>
