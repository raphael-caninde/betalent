<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { sidebarState } from '@/Composables'
import SidebarHeader from '@/Components/Sidebar/SidebarHeader.vue'
import SidebarContent from '@/Components/Sidebar/SidebarContent.vue'
import SidebarFooter from '@/Components/Sidebar/SidebarFooter.vue'
import ApplicationLogo from '../ApplicationLogo.vue'
import Button from '../Button.vue'
import { MenuIcon } from '@heroicons/vue/outline'
import { Link } from '@inertiajs/vue3'
import { useWindowSize } from '@vueuse/core'

const sidebarRef = ref(null)
const openButtonRef = ref(null)

// Reatividade para largura da tela
const { width } = useWindowSize()
const shouldShowHoverArea = computed(() => width.value >= 1640)

// Função para detectar clique fora do sidebar
const handleClickOutside = (event) => {
    // Só fecha se o sidebar estiver aberto
    if (!sidebarState.isOpen) return

    // Não fecha se estiver fazendo hover na área de ativação
    if (sidebarState.isHoveringActivationArea) return

    // Verifica se o clique foi fora do sidebar e do botão de abrir
    const clickedInsideSidebar = sidebarRef.value?.contains(event.target)
    const clickedOnOpenButton = openButtonRef.value?.contains(event.target)

    if (!clickedInsideSidebar && !clickedOnOpenButton) {
        // Pequeno delay para evitar conflito com o botão de abrir
        setTimeout(() => {
            if (sidebarState.isOpen && !sidebarState.isHoveringActivationArea) { // Verifica novamente se ainda está aberto e não está em hover
                // Fecha sem marcar como explicitamente fechado (clique fora não é explícito)
                sidebarState.isOpen = false
                sidebarState.isHovered = false
            }
        }, 10)
    }
}



onMounted(() => {
    document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
    document.removeEventListener('click', handleClickOutside)
})
</script>

<template>
    <!-- Overlay para mobile -->
    <transition enter-active-class="transition-opacity duration-300 ease-out" enter-from-class="opacity-0"
        enter-to-class="opacity-100" leave-active-class="transition-opacity duration-250 ease-in"
        leave-from-class="opacity-100" leave-to-class="opacity-0">
        <div v-show="sidebarState.isOpen" @click="sidebarState.closeImplicit()"
            class="fixed inset-0 z-40 bg-black/50 lg:hidden backdrop-blur-sm"></div>
    </transition>

    <!-- Botão para abrir sidebar quando fechado -->
    <transition enter-active-class="transition-all duration-300 ease-out" enter-from-class="transform scale-0 opacity-0"
        enter-to-class="transform scale-100 opacity-100" leave-active-class="transition-all duration-200 ease-in"
        leave-from-class="transform scale-100 opacity-100" leave-to-class="transform scale-0 opacity-0">
        <div ref="openButtonRef" class="flex items-center justify-start gap-2">
            <Link :href="route('dashboard')">
                <ApplicationLogo class="size-10" shape="quadrado" rounded="lg" />
            </Link>
            <Button v-show="!sidebarState.isOpen && !sidebarState.isHovered" @click="(event) => { event.stopPropagation(); sidebarState.open(); }"
                class="hidden md:block shadow-none" variant="secondary" title="Abrir menu" iconOnly>
                <MenuIcon aria-hidden="true" class="size-6" />
            </Button>
        </div>
    </transition>

    <!-- Área de hover invisível para abrir o sidebar -->
    <div v-show="!sidebarState.isOpen && !sidebarState.isHovered && shouldShowHoverArea"
        class="fixed inset-y-0 left-0 w-64 sm:w-16 md:w-32 lg:w-40 xl:w-64 z-30 hidden lg:block" 
        @mouseenter="sidebarState.handleActivationAreaHover(true)"
        @mouseleave="sidebarState.handleActivationAreaHover(false)"
        title="Passe o mouse para abrir o menu"></div>

    <!-- Sidebar com transição suave -->
    <transition enter-active-class="transition-all duration-300 ease-out"
        enter-from-class="transform -translate-x-full opacity-0" enter-to-class="transform translate-x-0 opacity-100"
        leave-active-class="transition-all duration-250 ease-in" leave-from-class="transform translate-x-0 opacity-100"
        leave-to-class="transform -translate-x-full opacity-0">
        <aside ref="sidebarRef" v-show="sidebarState.isOpen || sidebarState.isHovered" :class="[
            'fixed inset-y-0 left-0 z-50 py-4 flex flex-col space-y-6 bg-white shadow-xl dark:bg-dark-eval-1 w-64'
        ]" @mouseenter="sidebarState.handleHover(true)" 
           @mouseleave="() => { sidebarState.handleHover(false); sidebarState.handleActivationAreaHover(false); }">
            <SidebarHeader />

            <SidebarContent />

            <SidebarFooter />
        </aside>
    </transition>
</template>
