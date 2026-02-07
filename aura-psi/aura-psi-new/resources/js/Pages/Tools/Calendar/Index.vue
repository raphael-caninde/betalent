<script setup>
import AuthenticatedLayout from "@/Layouts/Authenticated.vue";
import Button from "@/Components/Button.vue";
import { BookmarkIcon } from "@heroicons/vue/outline";
import { usePage, router } from "@inertiajs/vue3";
import { computed, onMounted, onUnmounted, ref } from "vue";
import CalendarComponent from "./Components/Index.vue";
import { useCalendarStore } from "./Stores/calendarStore";

const page = usePage();
const user = computed(() => page.props.auth.user);

const props = defineProps({
    todaysAppointments: {
        type: Array,
        default: [],
    },
    allAppointments: {
        type: Object,
        default: {},
    },
    calendarAppointments: {
        type: Array,
        default: [],
    },
    dateNow: String,
    activeView: {
        type: String,
        default: "daily_appointments",
    },
    allAppointments: {
        type: Object,
        default: {},
    },
    patients: {
        type: Array,
        default: [],
    },
    calendarEvents: {
        type: Array,
        default: [],
    },
});

// Hidrata o calendário com os eventos do usuário
const calendarStore = useCalendarStore();
calendarStore.setEvents(props.calendarEvents);

const isResponsive = ref(window.innerWidth <= 768);

const updateResponsive = () => {
    isResponsive.value = window.innerWidth <= 768;
};

onMounted(() => {
    updateResponsive(); // Chama a função ao montar o componente
    window.addEventListener("resize", updateResponsive);
});

onUnmounted(() => {
    window.removeEventListener("resize", updateResponsive);
});
</script>

<template>
    <AuthenticatedLayout title="Sessões">
        <template #header>
            <div
                class="max-w-6xl mx-auto gap-4 flex flex-row items-center justify-between"
            >
                <h2 class="text-xl font-semibold leading-tight">Sessões</h2>

                <div class="flex items-center justify-end space-x-3">
                    <!-- <ShowTutorial :video-url="null"/> -->
                    <a
                        :href="route('google.calendar.redirect')"
                        class="dark:bg-dark-eval-1 dark:hover:bg-dark-eval-2 hover:bg-gray-100 hover:shadow-none cursor-pointer transition-colors duration-300 relative bg-white rounded-xl p-2 shadow-md"
                        :title="
                            user.google_calendar_access_token
                                ? 'Google Calendar Conectado'
                                : 'Conectar Google Calendar'
                        "
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            class="size-5"
                            preserveAspectRatio="xMidYMid"
                            viewBox="0 0 256 262"
                            id="google"
                        >
                            <path
                                fill="#4285F4"
                                d="M255.878 133.451c0-10.734-.871-18.567-2.756-26.69H130.55v48.448h71.947c-1.45 12.04-9.283 30.172-26.69 42.356l-.244 1.622 38.755 30.023 2.685.268c24.659-22.774 38.875-56.282 38.875-96.027"
                            ></path>
                            <path
                                fill="#34A853"
                                d="M130.55 261.1c35.248 0 64.839-11.605 86.453-31.622l-41.196-31.913c-11.024 7.688-25.82 13.055-45.257 13.055-34.523 0-63.824-22.773-74.269-54.25l-1.531.13-40.298 31.187-.527 1.465C35.393 231.798 79.49 261.1 130.55 261.1"
                            ></path>
                            <path
                                fill="#FBBC05"
                                d="M56.281 156.37c-2.756-8.123-4.351-16.827-4.351-25.82 0-8.994 1.595-17.697 4.206-25.82l-.073-1.73L15.26 71.312l-1.335.635C5.077 89.644 0 109.517 0 130.55s5.077 40.905 13.925 58.602l42.356-32.782"
                            ></path>
                            <path
                                fill="#EB4335"
                                d="M130.55 50.479c24.514 0 41.05 10.589 50.479 19.438l36.844-35.974C195.245 12.91 165.798 0 130.55 0 79.49 0 35.393 29.301 13.925 71.947l42.211 32.783c10.59-31.477 39.891-54.251 74.414-54.251"
                            ></path>
                        </svg>
                        <div class="rounded-full absolute -top-1 -right-1.5">
                            <svg
                                v-if="user.google_calendar_access_token"
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                                class="size-5 text-green-500"
                            >
                                <path
                                    fill-rule="evenodd"
                                    d="M8.603 3.799A4.49 4.49 0 0 1 12 2.25c1.357 0 2.573.6 3.397 1.549a4.49 4.49 0 0 1 3.498 1.307 4.491 4.491 0 0 1 1.307 3.497A4.49 4.49 0 0 1 21.75 12a4.49 4.49 0 0 1-1.549 3.397 4.491 4.491 0 0 1-1.307 3.497 4.491 4.491 0 0 1-3.497 1.307A4.49 4.49 0 0 1 12 21.75a4.49 4.49 0 0 1-3.397-1.549 4.49 4.49 0 0 1-3.498-1.306 4.491 4.491 0 0 1-1.307-3.498A4.49 4.49 0 0 1 2.25 12c0-1.357.6-2.573 1.549-3.397a4.49 4.49 0 0 1 1.307-3.497 4.49 4.49 0 0 1 3.497-1.307Zm7.007 6.387a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25Z"
                                    clip-rule="evenodd"
                                />
                            </svg>

                            <svg
                                v-else
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                                class="size-5 text-red-500"
                            >
                                <path
                                    fill-rule="evenodd"
                                    d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25Zm-1.72 6.97a.75.75 0 1 0-1.06 1.06L10.94 12l-1.72 1.72a.75.75 0 1 0 1.06 1.06L12 13.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L13.06 12l1.72-1.72a.75.75 0 1 0-1.06-1.06L12 10.94l-1.72-1.72Z"
                                    clip-rule="evenodd"
                                />
                            </svg>
                        </div>
                    </a>

                    <!-- <Button :href="route('tool.calendar.events.all')" variant="primary" class="space-x-2">
                        <BookmarkIcon class="size-5"/>
                        <span>Minhas sessões</span>
                    </Button> -->
                </div>
            </div>
        </template>

        <CalendarComponent />
    </AuthenticatedLayout>
</template>
