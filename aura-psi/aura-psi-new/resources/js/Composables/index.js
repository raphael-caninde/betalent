import { useDark, useToggle } from "@vueuse/core";
import { reactive } from "vue";
import { computed } from "vue";
import { usePage } from "@inertiajs/vue3";

const page = usePage();

export const auth = computed(() => page.props.auth);

export const isDark = useDark();
export const toggleDarkMode = useToggle(isDark);

export const sidebarState = reactive({
    isOpen: window.innerWidth > 1920,
    isHovered: false,
    isExplicitlyClosed: false,
    hoverTimeout: null, // Para controlar delays de hover
    isHoveringActivationArea: false, // Nova propriedade para controlar hover na área de ativação
    screenWidth: window.innerWidth, // Adiciona controle da largura da tela
    handleHover(value) {
        if (window.innerWidth < 1024) {
            return;
        }

        // Limpa timeout anterior se existir
        if (sidebarState.hoverTimeout) {
            clearTimeout(sidebarState.hoverTimeout);
            sidebarState.hoverTimeout = null;
        }

        // Se foi fechado explicitamente, não responde ao hover de entrada
        if (sidebarState.isExplicitlyClosed && value) {
            return;
        }

        if (value) {
            // Hover de entrada - ativa imediatamente
            sidebarState.isHovered = true;
        } else {
            // Hover de saída - adiciona um pequeno delay
            sidebarState.hoverTimeout = setTimeout(() => {
                sidebarState.isHovered = false;
                sidebarState.hoverTimeout = null;
            }, 200); // 200ms de delay para evitar flickering
        }
    },
    handleActivationAreaHover(value) {
        // Desativa hover area em telas menores que 1640px
        if (sidebarState.screenWidth < 1640) {
            return;
        }

        // Controla especificamente o hover na área de ativação
        sidebarState.isHoveringActivationArea = value;

        if (value) {
            // Se está fazendo hover na área de ativação, também ativa o sidebar
            sidebarState.handleHover(true);
        }
    },
    close() {
        // Não fecha se estiver fazendo hover na área de ativação
        if (sidebarState.isHoveringActivationArea) {
            return;
        }

        sidebarState.isOpen = false;
        sidebarState.isHovered = false;
        sidebarState.isExplicitlyClosed = true;

        // Reset após um tempo para permitir hover novamente
        setTimeout(() => {
            sidebarState.isExplicitlyClosed = false;
        }, 300); // Reduzido para 300ms
    },
    closeImplicit() {
        // Não fecha se estiver fazendo hover na área de ativação
        if (sidebarState.isHoveringActivationArea) {
            return;
        }

        // Fecha sem marcar como explicitamente fechado (para clique fora, links, etc)
        sidebarState.isOpen = false;
        sidebarState.isHovered = false;
        // Não define isExplicitlyClosed = true
    },
    open() {
        // Limpa qualquer timeout de hover
        if (sidebarState.hoverTimeout) {
            clearTimeout(sidebarState.hoverTimeout);
            sidebarState.hoverTimeout = null;
        }

        sidebarState.isOpen = true;
        sidebarState.isHovered = false; // Garante que hover está limpo
        sidebarState.isExplicitlyClosed = false;
    },
    handleWindowResize() {
        // Atualiza a largura da tela no estado
        sidebarState.screenWidth = window.innerWidth;

        if (window.innerWidth <= 1920) {
            sidebarState.isOpen = false;
        } else {
            sidebarState.isOpen = true;
        }

        // Se a tela ficar menor que 1640px, limpa o estado de hover da área de ativação
        if (window.innerWidth < 1640) {
            sidebarState.isHoveringActivationArea = false;
        }
    },
});

export const scrolling = reactive({
    down: false,
    up: false,
});

let lastScrollTop = 0;

export const handleScroll = () => {
    let st = window.pageYOffset || document.documentElement.scrollTop;
    if (st > lastScrollTop) {
        // downscroll
        scrolling.down = true;
        scrolling.up = false;
    } else {
        // upscroll
        scrolling.down = false;
        scrolling.up = true;
        if (st == 0) {
            //  reset
            scrolling.down = false;
            scrolling.up = false;
        }
    }
    lastScrollTop = st <= 0 ? 0 : st; // For Mobile or negative scrolling
};

// Adiciona listener para redimensionamento da tela
window.addEventListener('resize', sidebarState.handleWindowResize);




