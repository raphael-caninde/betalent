<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { Primitive, type PrimitiveProps } from 'reka-ui'
import { cn } from '@/lib/utils'

interface Props extends PrimitiveProps {
  class?: HTMLAttributes['class']
  centered?: boolean
  title?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  as: 'td',
})
</script>

<template>
  <Primitive
    data-slot="template-row-item"
    :as="as"
    :as-child="asChild"
    :class="
      cn(
        'flex flex-col border border-black p-1',
        { 'bg-[#D9222A] text-white': title, 'items-center justify-center': centered },
        props.class,
      )
    "
  >
    <slot />
  </Primitive>
</template>
