<script setup>
import { ref } from 'vue'
import SidebarLink from '@/Components/Sidebar/SidebarLink.vue'
import { EmptyCircleIcon, ChevronDownIcon, ChevronUpIcon } from '@/Components/Icons/outline'
import { sidebarState } from '@/Composables'

const props = defineProps({
    title: {
        type: String,
    },
    icon: {
        required: false,
    },
    active: {
        type: Boolean,
    },
})

const { active } = props

const isOpen = ref(active)

const beforeEnter = (el) => {
    el.style.maxHeight = `0px`
}

const enter = (el) => {
    el.style.maxHeight = `${el.scrollHeight}px`
}

const beforeLeave = (el) => {
    el.style.maxHeight = `${el.scrollHeight}px`
}

const leave = (el) => {
    el.style.maxHeight = `0px`
}
</script>

<template>
    <div class="relative rounded-xl">
        <SidebarLink @click="isOpen = !isOpen" :title="title" :active="active">
            <template #icon>
                <slot name="icon">
                    <EmptyCircleIcon
                        aria-hidden="true"
                        class="flex-shrink-0 size-5"
                    />
                </slot>
            </template>

            <template #arrow>
                <span
                    aria-hidden="true"
                    class="flex items-center justify-center size-5 ml-auto"
                >
                    <!-- Ícone de chevron para baixo quando fechado -->
                    <ChevronDownIcon
                        v-if="!isOpen"
                        :class="[
                            'w-4 h-4 transition-transform duration-200',
                            {
                                'text-white': active,
                                'text-gray-400': !active,
                            },
                        ]"
                    />
                    
                    <!-- Ícone de chevron para cima quando aberto -->
                    <ChevronUpIcon
                        v-else
                        :class="[
                            'w-4 h-4 transition-transform duration-200',
                            {
                                'text-white': active,
                                'text-gray-400': !active,
                            },
                        ]"
                    />
                </span>
            </template>
        </SidebarLink>

        <transition
            @before-enter="beforeEnter"
            @enter="enter"
            @before-leave="beforeLeave"
            @leave="leave"
            appear
        >
            <div
                v-show="isOpen"
                class="overflow-hidden transition-all duration-200 max-h-0"
            >
                <ul
                    class="relative px-0 pt-2 pb-0 ml-5 before:w-0 before:block before:absolute before:inset-y-0 before:left-0 before:border-l-2 before:border-l-gray-200 dark:before:border-l-gray-600"
                >
                    <slot />
                </ul>
            </div>
        </transition>
    </div>
</template>