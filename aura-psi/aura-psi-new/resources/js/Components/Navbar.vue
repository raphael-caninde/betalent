<script setup>
import { onMounted, onUnmounted } from 'vue'
import { Link } from '@inertiajs/vue3'
import Alert from '@/Pages/Components/Alert.vue'
import {
    SunIcon,
    MoonIcon,
    MenuIcon,
    XIcon
} from '@heroicons/vue/outline'
import {
    handleScroll,
    isDark,
    scrolling,
    toggleDarkMode,
    sidebarState,
} from '@/Composables'
import Button from '@/Components/Button.vue'
import Dropdown from '@/Components/Dropdown.vue'
import DropdownLink from '@/Components/DropdownLink.vue'
import { ref } from 'vue'
import ApplicationLogo from './ApplicationLogo.vue'
import Sidebar from '@/Components/Sidebar/Sidebar.vue'

const showBanner = ref(true)

const now = new Date()
const hideAfter = new Date('2025-08-01')
if (now >= hideAfter) showBanner.value = false

onMounted(() => {
    document.addEventListener('scroll', handleScroll)
})
</script>

<template>
    <div class="w-full my-5 px-4">
        <div class="w-full mx-auto flex flex-row items-center justify-between sm:gap-0">
            <!-- Sidebar component integrado -->
            <Sidebar />

            <div class="flex items-center gap-2">
                <Alert />

                <Button :icon-only="true" variant="secondary" type="button" size="base"
                    @click="() => { toggleDarkMode() }" class="hidden md:flex bg-white dark:bg-dark-eval-1"
                    srText="Toggle dark mode">
                    <MoonIcon v-show="!isDark" aria-hidden="true" class="size-6" />
                    <SunIcon v-show="isDark" aria-hidden="true" class="size-6" />
                </Button>

                <!-- Dropdwon -->
                <Dropdown align="right" width="48">
                    <template #trigger>
                        <span class="inline-flex rounded-md">
                            <button type="button"
                                class="inline-flex shadow-md items-center px-3 h-10 text-sm font-medium text-gray-500 transition duration-150 ease-in-out bg-white border border-transparent rounded-xl hover:text-gray-700 focus:outline-none focus:ring focus:ring-indigo-500 focus:ring-offset-1 focus:ring-offset-white dark:focus:ring-offset-dark-eval-1 dark:bg-dark-eval-1 dark:text-gray-400 dark:hover:text-gray-200">
                                {{ $page.props.auth.user.name.split(' ')[0] }}

                                <svg class="ml-2 -mr-0.5 size-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"
                                    fill="currentColor">
                                    <path fill-rule="evenodd"
                                        d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                                        clip-rule="evenodd" />
                                </svg>
                            </button>
                        </span>
                    </template>

                    <template #content>
                        <DropdownLink :href="route('profile.edit')">
                            Perfil
                        </DropdownLink>

                        <DropdownLink :href="route('myapps.index')">
                            Meu Plano
                        </DropdownLink>

                        <DropdownLink :href="route('logout')" method="post" as="button">
                            Sair
                        </DropdownLink>
                    </template>
                </Dropdown>
            </div>
        </div>
    </div>

    <!-- Mobile bottom bar -->
    <div :class="[
        'fixed inset-x-0 bottom-0 z-30 flex items-center justify-between px-4 pb-8 pt-4 sm:px-6 transition-transform duration-500 bg-white md:hidden dark:bg-dark-eval-1',
        {
            'translate-y-full': scrolling.down,
            'translate-y-0': scrolling.up,
        },
    ]">

        <Button iconOnly variant="secondary" type="button" @click="() => { toggleDarkMode() }"
            v-slot="{ iconSizeClasses }" class="md:hidden dark:bg-dark-eval-2 shadow-none" srText="Toggle dark mode">
            <MoonIcon v-show="!isDark" aria-hidden="true" :class="iconSizeClasses" />
            <SunIcon v-show="isDark" aria-hidden="true" :class="iconSizeClasses" />
        </Button>

        <Link :href="route('dashboard')">
        <ApplicationLogo class="size-12" />
        </Link>

        <Button iconOnly variant="secondary" type="button"
            @click="(event) => { event.stopPropagation(); sidebarState.isOpen ? sidebarState.close() : sidebarState.open(); }"
            v-slot="{ iconSizeClasses }" class="md:hidden dark:bg-dark-eval-2 shadow-none" srText="Toggle menu">
            <MenuIcon v-show="!sidebarState.isOpen" aria-hidden="true" :class="iconSizeClasses" />
            <XIcon v-show="sidebarState.isOpen" aria-hidden="true" :class="iconSizeClasses" />
        </Button>
    </div>
</template>