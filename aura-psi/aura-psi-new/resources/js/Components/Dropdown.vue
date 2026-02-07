<script setup>
    import { onMounted, onUnmounted, ref, computed, nextTick } from 'vue'

    const props = defineProps({
        align: { default: 'right' }, // 'left' | 'right' | 'center'
        width: { default: '48' },    // 48, 64, 80 (Tailwind w-*)
        contentClasses: { default: () => ['py-1', 'bg-white dark:bg-dark-eval-1'] },
        offset: { default: 8 }       // espaçamento entre trigger e menu
    })

    const open = ref(false)
    const triggerRef = ref(null)
    const menuRef = ref(null)

    const widthClass = computed(() => {
        return {
            48: 'w-48',
            64: 'w-64',
            80: 'w-80'
        }[props.width.toString()]
    })

    // Posição calculada (CSS inline) para o menu "fixo" no body
    const menuStyles = ref({
        top: '0px',
        left: '0px',
        transform: 'translateX(0) translateY(0)'
    })

    // Fecha com ESC
    const closeOnEscape = (e) => {
        if (open.value && e.key === 'Escape') open.value = false
    }

    // Fecha ao clicar fora (overlay cobre a tela)
    const closeOnClickOutside = () => {
        if (open.value) open.value = false
    }

    // Reposiciona em scroll/resize (porque usamos position: fixed)
    const onViewportChange = () => {
        if (open.value) positionMenu()
    }

    onMounted(() => {
        document.addEventListener('keydown', closeOnEscape)
        window.addEventListener('scroll', onViewportChange, true)
        window.addEventListener('resize', onViewportChange)
    })

    onUnmounted(() => {
        document.removeEventListener('keydown', closeOnEscape)
        window.removeEventListener('scroll', onViewportChange, true)
        window.removeEventListener('resize', onViewportChange)
    })

    const toggle = async () => {
        open.value = !open.value
        if (open.value) {
            await nextTick()
            positionMenu()
        }
    }

    function positionMenu() {
        const triggerEl = triggerRef.value
        const menuEl = menuRef.value
        if (!triggerEl || !menuEl) return

        const rect = triggerEl.getBoundingClientRect()

        // Medir altura do menu (garantindo visibilidade para medir)
        const prevVisibility = menuEl.style.visibility
        const prevDisplay = menuEl.style.display
        menuEl.style.visibility = 'hidden'
        menuEl.style.display = 'block'
        const menuWidth = menuEl.offsetWidth
        const menuHeight = menuEl.offsetHeight
        menuEl.style.visibility = prevVisibility || ''
        menuEl.style.display = prevDisplay || ''

        // Espaços disponíveis
        const spaceBelow = window.innerHeight - rect.bottom
        const spaceAbove = rect.top

        // Decide abrir para baixo (padrão) ou para cima (flip)
        const openDown = spaceBelow >= menuHeight || spaceBelow >= spaceAbove

        // Top base
        const top = openDown
            ? rect.bottom + props.offset
            : rect.top - props.offset

        // Alinhamento horizontal
        let left = rect.left
        let transformX = '0'
        if (props.align === 'right') {
            left = rect.right
            transformX = '-100%'
        } else if (props.align === 'center') {
            left = rect.left + rect.width / 2
            transformX = '-50%'
        }

        // Ajuste vertical (se abrir para cima, "ancora" no topo do trigger)
        const transformY = openDown ? '0' : `-100%`

        // Evitar estourar lateralmente (clamping simples)
        const minLeft = 8
        const maxLeft = window.innerWidth - 8
        left = Math.min(Math.max(left, minLeft), maxLeft)

        menuStyles.value = {
            top: `${top}px`,
            left: `${left}px`,
            transform: `translateX(${transformX}) translateY(${transformY})`
        }
    }
</script>

<template>
    <div class="relative inline-block">
        <!-- Trigger -->
        <div ref="triggerRef" @click="toggle">
            <slot name="trigger" />
        </div>

        <!-- Overlay de tela cheia (clicou = fecha) -->
        <div
            v-show="open"
            class="fixed inset-0 z-50"
            @click="closeOnClickOutside"
        ></div>

        <!-- Menu teleportado para fora do fluxo (não sofre cortes por overflow) -->
        <teleport to="body">
            <transition
                enter-active-class="transition ease-out duration-200"
                enter-from-class="transform opacity-0 scale-95"
                enter-to-class="transform opacity-100 scale-100"
                leave-active-class="transition ease-in duration-100"
                leave-from-class="transform opacity-100 scale-100"
                leave-to-class="transform opacity-0 scale-95"
            >
                <div
                    v-show="open"
                    ref="menuRef"
                    class="fixed z-[60] mt-0 rounded-md shadow-lg ring-1 ring-black ring-opacity-5 max-h-[60vh] overflow-auto"
                    :class="[widthClass]"
                    :style="menuStyles"
                    @click.stop
                >
                    <div class="rounded-md" :class="contentClasses">
                        <slot name="content" />
                    </div>
                </div>
            </transition>
        </teleport>
    </div>
</template>
