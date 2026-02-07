<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { Primitive, type PrimitiveProps } from 'reka-ui'
import { cn } from '@/lib/utils'

interface Props extends PrimitiveProps {
  class?: HTMLAttributes['class']
}

const props = withDefaults(defineProps<Props>(), {
  as: 'tr',
})
</script>

<template>
  <Primitive data-slot="template-row" :as="as" :as-child="asChild" :class="cn('flex', props.class)">
    <slot />
  </Primitive>
</template>
