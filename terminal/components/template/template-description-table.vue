<script setup lang="ts">
import TemplateRowCellText from '@/components/template/template-row-cell-text.vue'

interface TableItem {
  id: string
  title: string
  description: string
}

defineProps<{
  items: TableItem[]
}>()
</script>

<template>
  <table class="w-full">
    <tbody class="grid grid-cols-2">
      <tr v-for="item in items" :key="item.id" class="flex border border-black">
        <td class="w-full p-1 align-top">
          <TemplateRowCellText class="text-sm font-normal">
            <span>{{ item.title }}</span> = {{ item.description }}
          </TemplateRowCellText>
        </td>
      </tr>
    </tbody>
  </table>
</template>
