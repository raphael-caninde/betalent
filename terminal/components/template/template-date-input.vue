<script setup lang="ts">
import { ref, watch } from 'vue'
import { cn } from '@/lib/utils'
import type { HTMLAttributes } from 'vue'

const props = defineProps<{
  items: {
    id: string
    label: string
    value?: string
    manualEntry?: string
  }[]
  modelValue?: Record<string, string>
  class?: HTMLAttributes['class']
  fullDate?: boolean
  fullTime?: boolean
  disabled?: boolean
}>()
const emit = defineEmits(['change', 'update:modelValue'])

function handleAnswerChange(id: string, value: string) {
  emit('change', { id, value })
}

function parseDateString(dateString: string) {
  const [day = '', month = '', year = ''] = dateString ? dateString.split('/') : []
  return { day, month, year }
}

const dateInputs = ref<Record<string, { day: string; month: string; year: string; time: string }>>({})

watch(
  () => props.items,
  (items) => {
    items.forEach((item) => {
      if (!dateInputs.value[item.id]) {
        if (props.fullDate === false) {
          dateInputs.value[item.id] = {
            day: '',
            month: '',
            year: '',
            time: item.value || item.manualEntry || '',
          }
        } else {
          const { day, month, year } = parseDateString(item.value || '')
          dateInputs.value[item.id] = {
            day,
            month,
            year,
            time: item.manualEntry || '',
          }
        }
      }
    })
  },
  { immediate: true },
)

function updateDatePart(id: string, part: 'day' | 'month' | 'year', value: string) {
  dateInputs.value[id][part] = value
  const { day, month, year, time } = dateInputs.value[id]
  let answer = ''
  const dateStr = [day, month, year].filter(Boolean).join('/')

  if (props.fullTime === true) {
    answer = time ? `${dateStr} ${time}` : dateStr
  } else if (props.fullDate === false) {
    answer = time
  } else {
    answer = dateStr
  }
  handleAnswerChange(id, answer)
}

function updateTime(id: string, value: string | number) {
  const timeStr = String(value)
  dateInputs.value[id].time = timeStr
  const { day, month, year, time } = dateInputs.value[id]
  let answer = ''
  const dateStr = [day, month, year].filter(Boolean).join('/')

  if (props.fullTime === true) {
    answer = time ? `${dateStr} ${time}` : dateStr
  } else {
    answer = timeStr
  }
  handleAnswerChange(id, answer)
}
</script>
<template>
  <div :class="cn('my-auto flex-1 items-center justify-between gap-2', props.class)">
    <div v-for="item in props.items" :key="item.id">
      <div class="mx-2 flex items-center gap-1">
        <template v-if="props.fullDate !== false">
          <TemplateInput
            v-model="dateInputs[item.id].day"
            maxlength="2"
            class="w-5 text-center text-sm"
            placeholder="DD"
            :disabled="props.disabled"
            @input="updateDatePart(item.id, 'day', dateInputs[item.id].day)"
          />
          <span>/</span>
          <TemplateInput
            v-model="dateInputs[item.id].month"
            maxlength="2"
            class="w-5 text-center text-sm"
            placeholder="MM"
            :disabled="props.disabled"
            @input="updateDatePart(item.id, 'month', dateInputs[item.id].month)"
          />
          <span>/</span>
          <TemplateInput
            v-model="dateInputs[item.id].year"
            maxlength="4"
            class="w-9 text-center text-sm"
            placeholder="AAAA"
            :disabled="props.disabled"
            @input="updateDatePart(item.id, 'year', dateInputs[item.id].year)"
          />
        </template>
        <div class="w-full items-center">
          <TemplateRowCellText class="text-xs font-bold uppercase">{{ item.label }}</TemplateRowCellText>
          <TemplateInput
            type="time"
            class="float-left inline max-w-[66px] text-sm"
            :model-value="dateInputs[item.id].time"
            :disabled="props.disabled"
            @update:model-value="(val) => updateTime(item.id, val)"
          />
        </div>
      </div>
    </div>
  </div>
</template>
