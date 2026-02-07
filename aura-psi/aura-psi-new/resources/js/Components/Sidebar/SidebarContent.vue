<script setup>
import PerfectScrollbar from "@/Components/PerfectScrollbar.vue";
import SidebarLink from "@/Components/Sidebar/SidebarLink.vue";
import { DashboardIcon } from "@/Components/Icons/outline";
import SidebarCollapsible from "@/Components/Sidebar/SidebarCollapsible.vue";
import SidebarCollapsibleItem from "@/Components/Sidebar/SidebarCollapsibleItem.vue";
import {
    DocumentIcon,
    DocumentTextIcon,
    ShieldCheckIcon,
} from "@heroicons/vue/outline";
import { auth } from "@/Composables/index.js";
import { computed } from "vue";
import { usePage } from "@inertiajs/vue3";
import { router } from "@inertiajs/vue3";

const page = usePage();
const user = computed(() => page.props.auth.user);
</script>

<template>
    <PerfectScrollbar tagname="nav" aria-label="main" class="relative flex flex-col flex-1 max-h-full gap-4 px-3">
        <!--Dashboard-->
        <SidebarLink id="welcome" title="Dashboard" :href="route('dashboard')" :active="route().current('dashboard')">
            <template #icon>
                <DashboardIcon class="flex-shrink-0 size-6" aria-hidden="true" />
            </template>
        </SidebarLink>

        <!--Pacientes-->
        <SidebarLink id="patients" title="Pacientes" :href="route('patients.index')"
            :active="route().current('patients.index')">
            <template #icon>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5"
                    stroke="currentColor" class="flex-shrink-0 size-6">
                    <path stroke-linecap="round" stroke-linejoin="round"
                        d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
                </svg>
            </template>
        </SidebarLink>

        <!--Sessões-->
        <SidebarLink title="Sessões" :href="route('tool.calendar.index')"
            :active="route().current('tool.calendar.index')">
            <template #icon>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5"
                    stroke="currentColor" class="flex-shrink-0 size-6">
                    <path stroke-linecap="round" stroke-linejoin="round"
                        d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5m-9-6h.008v.008H12v-.008ZM12 15h.008v.008H12V15Zm0 2.25h.008v.008H12v-.008ZM9.75 15h.008v.008H9.75V15Zm0 2.25h.008v.008H9.75v-.008ZM7.5 15h.008v.008H7.5V15Zm0 2.25h.008v.008H7.5v-.008Zm6.75-4.5h.008v.008h-.008v-.008Zm0 2.25h.008v.008h-.008V15Zm0 2.25h.008v.008h-.008v-.008Zm2.25-4.5h.008v.008H16.5v-.008Zm0 2.25h.008v.008H16.5V15Z" />
                </svg>
            </template>
        </SidebarLink>

        <!--Financeiro-->
        <SidebarLink title="Financeiro"
            :href="route('tool.finance.see-month', { year: new Date().getFullYear(), month: new Date().getMonth() + 1 })"
            :active="route().current('tool.finance.see-month', { year: new Date().getFullYear(), month: new Date().getMonth() + 1 })">
            <template #icon>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5"
                    stroke="currentColor" class="flex-shrink-0 size-6">
                    <path stroke-linecap="round" stroke-linejoin="round"
                        d="M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 0 1 3 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 0 0-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 0 1-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 0 0 3 15h-.75M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm3 0h.008v.008H18V10.5Zm-12 0h.008v.008H6V10.5Z" />
                </svg>
            </template>
        </SidebarLink>

        <!-- Avisos -->
        <SidebarLink title="Avisos" :href="route('notifications.index')"
            :active="route().current('notifications.index')">
            <template #icon>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5"
                    stroke="currentColor" class="flex-shrink-0 size-6">
                    <path stroke-linecap="round" stroke-linejoin="round"
                        d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5" />
                </svg>
            </template>
        </SidebarLink>

        <!--Documentos-->
        <SidebarLink title="Documentos" :href="route('tool.drive.index')" :active="route().current('tool.drive.index')">
            <template #icon>
                <DocumentTextIcon class="flex-shrink-0 size-6" />
            </template>
        </SidebarLink>

        <SidebarCollapsible v-if="auth.user.role == 'admin'" title="Administração" :open="false">
            <template #icon>
                <ShieldCheckIcon class="flex-shrink-0 size-6" aria-hidden="true" />
            </template>

            <SidebarCollapsibleItem :href="route('admin.feedbacks.index')" title="Ideias e Feedbacks"
                :active="route().current('admin.feedbacks.index')" />
        </SidebarCollapsible>
    </PerfectScrollbar>
</template>
