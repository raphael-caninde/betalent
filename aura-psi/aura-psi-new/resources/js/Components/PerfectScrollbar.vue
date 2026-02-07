<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import PerfectScrollbar from 'perfect-scrollbar'

const props = defineProps({
    settings: {
        type: Object,
        default: {},
    },
    tagname: {
        type: String,
        default: 'div',
    }
})

const { settings, tagname } = props

let ps = null

const update = () => {
    if (ps) {
        ps.update()
    }
}

const el = ref(null)

onMounted(() => {
    // Globally patch addEventListener to force passive listeners for scroll events
    const originalAddEventListener = EventTarget.prototype.addEventListener
    EventTarget.prototype.addEventListener = function(type, listener, options) {
        if (type === 'wheel' || type === 'touchstart' || type === 'touchmove') {
            if (typeof options === 'boolean') {
                options = { capture: options, passive: true }
            } else if (typeof options === 'object') {
                options = { ...options, passive: true }
            } else {
                options = { passive: true }
            }
        }
        return originalAddEventListener.call(this, type, listener, options)
    }
    
    const defaultSettings = {
        wheelSpeed: 1,
        wheelPropagation: false,
        minScrollbarLength: 20,
        ...settings
    }
    ps = new PerfectScrollbar(el.value, defaultSettings)
    
    // Restore original addEventListener
    EventTarget.prototype.addEventListener = originalAddEventListener
})

onUnmounted(() => {
    ps.destroy()
})
</script>

<template>
    <component
        :is="tagname"
        ref="el"
        @mouseover.once="update"
    >
        <slot />
    </component>
</template>
