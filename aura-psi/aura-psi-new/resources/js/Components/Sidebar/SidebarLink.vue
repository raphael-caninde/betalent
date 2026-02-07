<script setup>
import { Link } from '@inertiajs/vue3'
import { sidebarState } from '@/Composables'
import { EmptyCircleIcon } from '@/Components/Icons/outline'

const props = defineProps({
    href: {
        type: String,
        required: false,
    },
    active: {
        type: Boolean,
        default: false,
    },
    title: {
        type: String,
        required: true,
    },
    external: {
        type: Boolean,
        default: false,
    },
    is_novelty: {
        type: Boolean,
        default: false
    }
})

const Tag = !props.external ? Link : 'a'
</script>

<template>
    <component :is="Tag" v-if="href" :href="href" :class="[
        'p-2 flex items-center gap-2 rounded-xl transition duration-300',
        {
            'text-gray-400 hover:text-gray-500 hover:bg-gray-100 dark:hover:text-gray-300 dark:hover:bg-dark-eval-2': !active,
            'text-white bg-aura_blue-main shadow-md hover:bg-aura_blue-dark': active,
        },
    ]">
        <slot name="icon">
            <EmptyCircleIcon aria-hidden="true" class="flex-shrink-0 size-6" />
        </slot>

        <span v-show="sidebarState.isOpen || sidebarState.isHovered" class="flex-1 font-medium">
            {{ title }}
        </span>

        <span v-if="is_novelty" class="relative flex items-center size-3">
            <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span class="relative inline-flex rounded-full size-3 bg-red-500"></span>
        </span>
    </component>

    <button v-else type="button" :class="[
        'w-full p-2 flex items-center justify-between gap-2 rounded-xl transition duration-300',
        {
            'text-gray-400 hover:text-gray-500 hover:bg-gray-100 dark:hover:text-gray-300 dark:hover:bg-dark-eval-2': !active,
            'text-white bg-indigo-500 shadow-lg hover:bg-aura_blue-main': active,
        },
    ]">
        <div class="flex items-center gap-2">
            <slot name="icon">
                <EmptyCircleIcon aria-hidden="true" class="flex-shrink-0 size-6" />
            </slot>

            <span v-show="sidebarState.isOpen || sidebarState.isHovered" class="font-medium">
                {{ title }}
            </span>
        </div>

        <slot name="arrow" />
    </button>
</template>