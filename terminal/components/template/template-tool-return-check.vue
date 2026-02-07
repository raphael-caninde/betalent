<script setup lang="ts">
import { ref, reactive, watch, computed, nextTick } from 'vue'
import { Plus } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { cn } from '@/lib/utils'
import type { HTMLAttributes } from 'vue'
import type { Attachment } from '~/types/service-order'

const props = defineProps<{
  section: string
  attachments: Attachment[]
  class?: HTMLAttributes['class']
  disabled?: boolean
}>()

const selectedOption = ref<string | null>(null)
const isPopoverOpen = ref(false)
const selectedFile = ref<File | null>(null)
const fileInputRef = ref<HTMLInputElement | null>(null)
const fileInputKey = ref(0)
const pendingUploads = reactive<{ file: File; type: string; section: string }[]>([])

const hasAttachments = computed(() => props.attachments.length > 0)

function onSelect(value: string) {
  if (hasAttachments.value) return
  selectedOption.value = selectedOption.value === value ? null : value
}

watch(
  () => props.attachments,
  (newAttachments) => {
    if (newAttachments && newAttachments.length > 0) {
      selectedOption.value = 'yes'
      isPopoverOpen.value = false
    }
  },
  { immediate: true },
)

watch(selectedOption, (newValue) => {
  if (hasAttachments.value) {
    isPopoverOpen.value = false
    return
  }
  isPopoverOpen.value = newValue === 'yes'
})

watch(isPopoverOpen, (newOpenState) => {
  if (!newOpenState && selectedOption.value === 'yes' && !hasAttachments.value) {
    selectedOption.value = null
  }
})

function handleFileChange(event: Event) {
  const target = event.target as HTMLInputElement
  selectedFile.value = target.files?.[0] || null
}

async function handleUploadClick() {
  if (!selectedFile.value) {
    toast.error('Por favor, selecione um arquivo para enviar.')
    return
  }

  pendingUploads.push({
    file: selectedFile.value,
    type: 'ANEXO DE DEVOLUÇÃO DAS FERRAMENTAS',
    section: props.section,
  })

  toast.success(`Arquivo "${selectedFile.value.name}" adicionado para envio.`)

  selectedFile.value = null
  if (fileInputRef.value) fileInputRef.value.value = ''
  fileInputKey.value++
  isPopoverOpen.value = false
  selectedOption.value = null

  await nextTick()
}

function getPendingUploads() {
  return pendingUploads
}

function clearPendingUploads() {
  pendingUploads.splice(0, pendingUploads.length)
}

function removePendingUpload(fileName: string) {
  const index = pendingUploads.findIndex((u) => u.file.name === fileName)
  if (index !== -1) pendingUploads.splice(index, 1)
}

defineExpose({ getPendingUploads, clearPendingUploads, removePendingUpload, pendingUploads })
</script>

<template>
  <div :class="cn('flex flex-row items-center justify-between gap-4 p-2', props.class)">
    <div class="flex items-center gap-4">
      <TemplateRowCellText class="text-xs">As ferramentas foram devolvidas?</TemplateRowCellText>

      <UiPopover v-model:open="isPopoverOpen">
        <UiPopoverTrigger as-child>
          <UiRadioGroup
            :model-value="selectedOption"
            class="flex space-x-2"
            :disabled="props.disabled || hasAttachments"
            @update:model-value="onSelect"
          >
            <div class="flex items-center space-x-2" @click.stop>
              <UiRadioGroupItem id="r1" value="yes" :disabled="props.disabled || hasAttachments" />
              <UiLabel for="r1" :class="{ 'opacity-50': props.disabled || hasAttachments }">Sim</UiLabel>
            </div>
          </UiRadioGroup>
        </UiPopoverTrigger>

        <UiPopoverContent class="w-80">
          <div class="flex flex-col gap-4">
            <div class="space-y-2">
              <h4 class="leading-none font-medium">Anexar para "Devolução das Ferramentas"</h4>
              <p class="text-muted-foreground text-sm">Adicione o arquivo e a data de expiração.</p>
            </div>

            <div class="grid gap-2">
              <div class="grid grid-cols-3 items-center gap-4">
                <UiLabel for="file-upload-tool">Arquivo</UiLabel>
                <UiInput
                  id="file-upload-tool"
                  :key="fileInputKey"
                  ref="fileInputRef"
                  type="file"
                  class="col-span-2 text-xs"
                  :disabled="props.disabled"
                  @change="handleFileChange"
                />
              </div>

              <UiButton class="mt-2 w-full" :disabled="props.disabled || !selectedFile" @click="handleUploadClick">
                <Plus class="mr-2 h-4 w-4" />
                <span class="block max-w-[180px] min-w-0 truncate">
                  {{ selectedFile ? `Adicionar ${selectedFile.name}` : 'Adicionar' }}
                </span>
              </UiButton>
            </div>
          </div>
        </UiPopoverContent>
      </UiPopover>
    </div>
  </div>
</template>
