<script setup>
import Button from '@/Components/Button.vue';
import { DocumentTextIcon, UserCircleIcon, UserIcon } from '@heroicons/vue/outline';
// import { UserIcon } from '@heroicons/vue/solid';
import { Link } from '@inertiajs/vue3';
import { ref } from 'vue';

const props = defineProps({
    note: {
        type: Object,
        reqiured: true
    }
})

const patient = ref(props.note.patient);
</script>

<template>
    <Link :href="route('documents.show.appointmentNote', {appointment_note: note})">
        <div class="w-full bg-white dark:bg-dark-eval-1 rounded-xl shadow-md p-4 border border-transparent
        hover:bg-gray-100 hover:border-gray-200 dark:hover:border-gray-600 dark:hover:bg-transparent hover:shadow-none transition duration-300">
            <div class="w-full flex items-center justify-start space-x-3">
                <div class="p-3 rounded-md bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                    <DocumentTextIcon class="size-6"/>
                </div>
                <div class="flex flex-col">
                    <p class="text-sm sm:text-base font-bold sm:font-semibold text-gray-800 dark:text-white">
                        {{ note.title }}
                    </p>
                    <div class="flex flex-row items-center justify-start space-x-2">
                        <UserIcon class="size-4 text-gray-600 dark:text-gray-400"/>
                        <p class="text-sm text-gray-600 dark:text-gray-400">
                            {{ patient.name }}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    </Link>
</template>
