<script setup>
import { toRefs, computed } from 'vue'
import { Link } from '@inertiajs/vue3'

const props = defineProps({
    variant: {
        type: String,
        default: 'primary',
        validator(value) {
            return ['primary', 'secondary', 'success', 'danger', 'warning', 'info', 'black'].includes(value)
        },
    },
    type: {
        type: String,
        default: 'submit',
    },
    size: {
        type: String,
        default: 'base',
        validator(value) {
            return ['sm', 'base', 'lg'].includes(value)
        },
    },
    squared: {
        type: Boolean,
        default: false,
    },
    pill: {
        type: Boolean,
        default: false,
    },
    href: {
        type: String,
    },
    disabled: {
        type: Boolean,
        default: false,
    },
    iconOnly: {
        type: Boolean,
        default: false,
    },
    srText: {
        type: String || undefined,
        default: undefined,
    },
    external: {
        type: Boolean,
        default: false,
    }
})

const emit = defineEmits(['click'])

const { type, variant, size, squared, pill, href, iconOnly, srText, external } = props

const { disabled } = toRefs(props)

const baseClasses = [
    `inline-flex shadow-md items-center
    transition-colors transition duration-300
    font-medium select-none disabled:opacity-50
    disabled:cursor-not-allowed`,
]

const variantClasses = (variant) => ({
    'bg-aura_blue-main text-white text-sm hover:bg-aura_blue-dark': variant == 'primary',
    'bg-transparent text-gray-500 text-sm hover:bg-gray-200 dark:text-gray-400 dark:hover:bg-dark-eval-1 dark:hover:text-gray-200': variant == 'secondary',
    'bg-green-500 text-white hover:bg-green-600': variant == 'success',
    'bg-red-500 text-white text-sm hover:bg-red-600': variant == 'danger',
    'bg-yellow-500 text-white hover:bg-yellow-600': variant == 'warning',
    'bg-cyan-500 text-white hover:bg-cyan-600': variant == 'info',
    'bg-black text-gray-300 hover:text-white hover:bg-gray-800 dark:hover:bg-dark-eval-3': variant == 'black',
})

const classes = computed(() => [
    ...baseClasses,
    iconOnly ? 
        {
            'p-1.5': size == 'sm',
            'p-2 px-2.5': size == 'base',
            'p-3': size == 'lg',
        }
    : 
        {
            'px-2.5 py-1.5 text-sm': size == 'sm',
            'px-5 py-2 text-base': size == 'base',
            'px-6 py-2 text-xl': size == 'lg',
        },
    variantClasses(variant),
    {
        'rounded-xl': !squared && !pill,
        'rounded-full': pill,
    },
    {
        'pointer-events-none opacity-50': href && disabled.value,
    },
])

const iconSizeClasses = [{
    'w-4 h-4': size == 'xs',
    'w-5 h-5': size == 'sm',
    'w-6 h-6': size == 'base',
    'w-7 h-7': size == 'lg',
}]

const handleClick = (e) => {
    if (disabled.value) {
        e.preventDefault()
        e.stopPropagation()
        return
    }
    emit('click', e)
}

const Tag = external ?  'a' : Link
</script>

<template>
    <component
        :is="Tag"
        v-if="href"
        :href="!disabled ? href : null"
        :class="classes"
        :aria-disabled="disabled.toString()"
    >
        <span
            v-if="srText"
            class="sr-only"
        >
            {{ srText }}
        </span>

        <slot :iconSizeClasses="iconSizeClasses" />
    </component>

    <button
        v-else
        :type="type"
        :class="classes"
        @click="handleClick"
        :disabled="disabled"
    >
        <span
            v-if="srText"
            class="sr-only"
        >
            {{ srText }}
        </span>

        <slot :iconSizeClasses="iconSizeClasses" />
    </button>
</template>
