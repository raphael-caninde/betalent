<script setup lang="ts">
import { reactive, nextTick } from 'vue'
import { Paperclip, Plus } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { cn } from '@/lib/utils'
import type { HTMLAttributes } from 'vue'
import { AttachmentTypeEnum } from '~/server/types/enums/attachment-type.enum'
import { v4 as uuidv4 } from 'uuid'

const props = defineProps<{
  items: {
    id: string
    label: string
    checked?: boolean
    hasManualEntry?: boolean
    manualEntry?: string
  }[]
  section: string
  class?: HTMLAttributes['class']
  disabled?: boolean
}>()

const emit = defineEmits(['change'])

const genUid = () => uuidv4()

const selectedFiles = reactive<Record<string, File | null>>({})
const expirationDates = reactive<Record<string, string>>({})
const fileInputKeys = reactive<Record<string, number>>({})
const fileInputRefs = reactive<Record<string, HTMLInputElement | null>>({})
const pendingUploadsByItem = reactive<
  Record<string, { id: string; file: File; expirationDate: string; type: string; section: string }[]>
>({})

function handleFileChange(event: Event, itemId: string) {
  const target = event.target as HTMLInputElement
  selectedFiles[itemId] = target.files?.[0] || null
}

async function handleUploadClick(itemLabel: string, itemId: string) {
  const file = selectedFiles[itemId]
  const expiration = expirationDates[itemId]

  if (!file) {
    toast.error(`Por favor, selecione um arquivo para "${itemLabel}".`)
    return
  }
  if (
    !expiration &&
    itemLabel !== AttachmentTypeEnum.SERVICO_EM_ESPACO_CONFINADO_ANEXO_C &&
    itemLabel !== AttachmentTypeEnum.LISTA_DE_VERIFICACOES
  ) {
    toast.error(`Por favor, selecione uma data de expiração para "${itemLabel}".`)
    return
  }

  if (!pendingUploadsByItem[itemId]) {
    pendingUploadsByItem[itemId] = []
  }

  pendingUploadsByItem[itemId].push({
    id: genUid(),
    file,
    expirationDate: expiration,
    type: itemLabel,
    section: props.section,
  })

  toast.success(`Arquivo "${file.name}" adicionado para "${itemLabel}".`)

  selectedFiles[itemId] = null
  expirationDates[itemId] = ''
  if (fileInputRefs[itemId]) fileInputRefs[itemId]!.value = ''
  fileInputKeys[itemId] = (fileInputKeys[itemId] || 0) + 1

  await nextTick()
}

function updateValue(id: string, checked: boolean, manualEntry?: string) {
  emit('change', { id, value: checked ? 'true' : 'false', manualEntry })
}

function updateManualEntry(id: string, manualEntry: string, checked?: boolean) {
  emit('change', { id, value: checked ? 'true' : 'false', manualEntry })
}

function getPendingUploads() {
  const uploads: { id: string; file: File; expirationDate: string; type: string; section: string }[] = []
  for (const key in pendingUploadsByItem) {
    uploads.push(...pendingUploadsByItem[key])
  }
  return uploads
}

function clearPendingUploads() {
  for (const key in pendingUploadsByItem) {
    pendingUploadsByItem[key] = []
  }
}

function removePendingUpload(id: string) {
  for (const key in pendingUploadsByItem) {
    pendingUploadsByItem[key] = pendingUploadsByItem[key].filter((u) => u.id !== id)
  }
}

defineExpose({ getPendingUploads, clearPendingUploads, removePendingUpload, pendingUploadsByItem })
</script>

<template>
  <div :class="cn('flex flex-row items-center justify-between gap-2', props.class)">
    <div v-for="item in props.items" :key="item.id">
      <div class="flex items-center gap-2">
        <UiCheckbox
          :id="`check-${item.id}`"
          class="bg-white"
          :model-value="item.checked"
          :disabled="props.disabled"
          @update:model-value="(val) => updateValue(item.id, val, item.manualEntry)"
        />
        <label :for="`check-${item.id}`" class="flex-1 cursor-pointer">
          <TemplateRowCellText>{{ item.label }}</TemplateRowCellText>
        </label>

        <TemplateInput
          v-if="item.hasManualEntry"
          class="max-w-[100px] text-sm"
          :model-value="item.manualEntry"
          :disabled="props.disabled"
          @update:model-value="(val) => updateManualEntry(item.id, val, item.checked)"
        />

        <UiPopover v-if="item.checked">
          <UiPopoverTrigger as-child>
            <UiButton variant="outline" size="icon" class="h-8 w-8">
              <Paperclip class="h-4 w-4" />
            </UiButton>
          </UiPopoverTrigger>

          <UiPopoverContent class="w-80">
            <div class="flex flex-col gap-4">
              <div class="space-y-2">
                <h4 class="leading-none font-medium">Anexar para "{{ item.label }}"</h4>
                <p class="text-muted-foreground text-sm">Adicione o arquivo.</p>
              </div>

              <div class="grid gap-2">
                <div
                  v-if="
                    item.label !== AttachmentTypeEnum.SERVICO_EM_ESPACO_CONFINADO_ANEXO_C &&
                    item.label !== AttachmentTypeEnum.LISTA_DE_VERIFICACOES
                  "
                  class="grid grid-cols-3 items-center gap-4"
                >
                  <UiLabel :for="`expiration-${item.id}`">Expiração</UiLabel>
                  <UiInput
                    :id="`expiration-${item.id}`"
                    v-model="expirationDates[item.id]"
                    type="date"
                    class="col-span-2 h-8"
                    :disabled="props.disabled"
                  />
                </div>

                <div class="grid grid-cols-3 items-center gap-4">
                  <UiLabel :for="`file-${item.id}`">Arquivo</UiLabel>
                  <UiInput
                    :id="`file-${item.id}`"
                    :key="fileInputKeys[item.id]"
                    :ref="(el) => (fileInputRefs[item.id] = el as HTMLInputElement | null)"
                    type="file"
                    class="col-span-2 text-xs"
                    :disabled="props.disabled"
                    @change="(e: Event) => handleFileChange(e, item.id)"
                  />
                </div>

                <UiButton
                  class="mt-2 w-full"
                  :disabled="
                    props.disabled ||
                    !selectedFiles ||
                    (item.label !== AttachmentTypeEnum.SERVICO_EM_ESPACO_CONFINADO_ANEXO_C &&
                      item.label !== AttachmentTypeEnum.LISTA_DE_VERIFICACOES &&
                      !expirationDates)
                  "
                  @click="() => handleUploadClick(item.label, item.id)"
                >
                  <Plus class="mr-2 h-4 w-4" />
                  <span class="block max-w-[180px] min-w-0 truncate">
                    {{ selectedFiles[item.id] ? `Adicionar ${selectedFiles[item.id]?.name}` : 'Adicionar' }}
                  </span>
                </UiButton>
              </div>
            </div>
          </UiPopoverContent>
        </UiPopover>
      </div>
    </div>
  </div>
</template>
