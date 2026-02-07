<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { Primitive, type PrimitiveProps } from 'reka-ui'
import { cn } from '@/lib/utils'

interface Props extends PrimitiveProps {
  class?: HTMLAttributes['class']
  title?: boolean
  centered?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  as: 'p',
})
</script>

<template>
  <Primitive
    data-slot="template-row-cell-text"
    :as="as"
    :as-child="asChild"
    :class="
      cn(
        'text-xs text-[10px] text-current',
        { 'text-xs font-bold uppercase': title, 'text-center': centered },
        props.class,
      )
    "
  >
    <slot />
  </Primitive>
</template>
