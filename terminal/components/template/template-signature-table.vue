<script setup lang="ts">
import { cn } from '@/lib/utils'
import type { HTMLAttributes } from 'vue'
import { toast } from 'vue-sonner'
import { defineEmits, ref, computed } from 'vue'
import type SignaturePad from '~/components/ui/signature-pad/signature-pad.vue'
import { useSignatureUpload } from '~/composables/utils/use-signature-upload'
import type { EmployeeRequester, Signature } from '~/types/service-order'

const props = defineProps<{
  columns: string[]
  signatures?: Array<{
    url: string
    employee: { name: string; registration?: string }
  }>
  rows: number
  class?: HTMLAttributes['class']
  employeeData?: Array<{ id: string; name: string; registration?: string }>
  section: string
  disabled?: boolean
  primaryRequesting?: EmployeeRequester
  secondRequesting?: EmployeeRequester
  serviceOrderId: string
  currentStep?: string | null
}>()

const emit = defineEmits<{
  (e: 'select-signature', payload: { employeeId: string; type: string; section: string; signature?: string }): void
  (e: 'signature-saved'): void
}>()

const { uploadSignature, isLoading } = useSignatureUpload()

const signatureForm = ref<Record<string, { employeeId: string; name: string; registration?: string }>>({})
const signatureData = ref<Record<string, string | null>>({})
const isDialogOpen = ref(false)
const signaturePadComponentRef = ref<InstanceType<typeof SignaturePad> | null>(null)

const selectedInfo = ref<{
  employee: { id: string; name: string; registration?: string }
  col: string
  row: number
  colIdx: number
} | null>(null)

function isColumnDisabled(columnName: string): boolean {
  if (props.disabled) {
    return true
  }
  if (columnName.toUpperCase().includes('REQUISITANTE')) {
    return true
  }
  if (props.section === 'DECLARACAO_EMITENTE' && props.currentStep === 'Etapa 1') {
    return columnName.toUpperCase() === 'EMITENTE'
  }
  return false
}

function handleSelect(
  employee: { id: string; name: string; registration?: string },
  col: string,
  row: number,
  colIdx: number,
) {
  selectedInfo.value = { employee, col, row, colIdx }
  isDialogOpen.value = true
}

async function onSignatureSaved(data: string) {
  if (!selectedInfo.value) return

  const { employee, col, row, colIdx } = selectedInfo.value

  let type = ''
  if (col.toLowerCase().includes('EMITENTE')) type = 'EMITENTE'
  else if (col.toLowerCase().includes('REQUISITANTE')) type = 'REQUISITANTE'
  else if (col.toUpperCase() === 'SUPERVISOR DE ENTRADA') type = 'SUPERVISOR_DE_ENTRADA_DO_ESPACO_CONFINADO'
  else type = col

  const result = await uploadSignature({
    base64Data: data,
    serviceOrderId: props.serviceOrderId,
    employeeId: employee.id,
    type,
    section: props.section,
  })

  if (result.success) {
    toast.success('Assinatura salva com sucesso!')
    const key = `${row}_${colIdx}`
    signatureData.value[key] = result.finalUrl ?? null
    isDialogOpen.value = false

    signatureForm.value[key] = {
      employeeId: employee.id,
      name: employee.name,
      registration: employee.registration || '',
    }

    emit('select-signature', {
      employeeId: employee.id,
      type,
      section: props.section,
      signature: result.finalUrl,
    })
    emit('signature-saved')
  } else {
    toast.error('Falha ao salvar a assinatura. Tente novamente.')
  }
}

async function handleSaveSignature() {
  const signatureData = signaturePadComponentRef.value?.save()

  if (!signatureData) {
    toast.error('Por favor, forneça uma assinatura.')
    return
  }

  await onSignatureSaved(signatureData)
}
const handleClearSignature = () => {
  signaturePadComponentRef.value?.clear()
}
const handleUndoSignature = () => {
  signaturePadComponentRef.value?.undo()
}

const getSignatureForCell = (rowIndex: number, columnType: string) => {
  if (!props.signatures) return null

  let expectedType = columnType
  if (columnType.toUpperCase() === 'SUPERVISOR DE ENTRADA') {
    expectedType = 'SUPERVISOR_DE_ENTRADA_DO_ESPACO_CONFINADO'
  }

  const signaturesOfType = props.signatures.filter((s) => (s as Signature).type === expectedType)

  return signaturesOfType[rowIndex - 1] || null
}

const getRequesterSignature = (requesterId?: string) => {
  if (!props.signatures || !requesterId) return null
  return props.signatures.find(
    (s) => (s as Signature).type === 'REQUISITANTE' && (s as Signature).employeeId === requesterId,
  )
}

function shouldRenderCell(rowIndex: number, columnType: string): boolean {
  const upperCaseColumnType = columnType.toUpperCase()
  if (
    (upperCaseColumnType.includes('EMITENTE') || upperCaseColumnType.includes('SUPERVISOR DE ENTRADA')) &&
    rowIndex > 1
  ) {
    return false
  }
  return true
}

const totalRows = computed(() => {
  const hasRequisitante = props.columns.some((c) => c.toUpperCase().includes('REQUISITANTE'))
  if (hasRequisitante) {
    return 2
  }

  if (!props.signatures || props.signatures.length === 0) {
    return props.rows
  }

  const maxSignaturesPerType = props.columns.reduce((max, colType) => {
    const count = props.signatures ? props.signatures.filter((s) => (s as Signature).type === colType).length : 0
    return Math.max(max, count)
  }, 0)

  return Math.max(props.rows, maxSignaturesPerType)
})
</script>

<template>
  <table class="w-full">
    <thead>
      <tr>
        <th
          v-for="col in columns"
          :key="col"
          :class="cn('border-r border-b border-black bg-white text-center font-bold last:border-l', props.class)"
        >
          {{ col }}
        </th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="rowIndex in totalRows" :key="rowIndex">
        <td v-for="(col, colIndex) in columns" :key="col" class="border-x border-black p-0">
          <template v-if="shouldRenderCell(rowIndex, col)">
            <template v-if="col.toUpperCase().includes('REQUISITANTE')">
              <div v-if="(rowIndex === 1 && primaryRequesting) || (rowIndex === 2 && secondRequesting)">
                <table class="w-full border-separate border-spacing-0">
                  <tbody>
                    <tr>
                      <td class="w-1/3 border-r border-black px-2 py-1 text-center align-top">
                        <label class="block text-xs font-bold">NOME</label>
                        <div class="mt-1 text-center text-xs">
                          <div class="font-semibold">
                            {{ rowIndex === 1 ? primaryRequesting?.name : secondRequesting?.name }}
                          </div>
                        </div>
                      </td>
                      <td class="w-1/3 border-r border-black px-2 py-1 text-center align-top">
                        <label class="block text-xs font-bold">ASSINATURA</label>
                        <div class="mt-1 w-full">
                          <img
                            v-if="getRequesterSignature(rowIndex === 1 ? primaryRequesting?.id : secondRequesting?.id)"
                            :src="
                              getRequesterSignature(rowIndex === 1 ? primaryRequesting?.id : secondRequesting?.id)?.url
                            "
                            alt="Assinatura"
                            class="mx-auto h-5 w-auto"
                          />
                          <UiButton
                            v-else-if="!disabled"
                            class="h-auto py-0.5 text-xs"
                            variant="outline"
                            @click="
                              handleSelect(
                                (rowIndex === 1 ? primaryRequesting : secondRequesting)!,
                                col,
                                rowIndex,
                                colIndex,
                              )
                            "
                          >
                            Assinar
                          </UiButton>
                        </div>
                      </td>
                      <td class="w-1/3 px-2 py-1 text-center align-top">
                        <label class="block text-xs font-bold">MATRÍCULA:</label>
                        <div class="mt-1 text-center text-xs">
                          <div class="font-semibold">
                            {{ rowIndex === 1 ? primaryRequesting?.registration : secondRequesting?.registration }}
                          </div>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </template>

            <template v-else>
              <div v-if="getSignatureForCell(rowIndex, col)">
                <table class="w-full border-separate border-spacing-0">
                  <tbody>
                    <tr>
                      <td class="w-1/3 border-r border-black px-2 py-1 text-center align-top">
                        <label class="block text-xs font-bold">NOME</label>
                        <div class="mt-1 text-center text-xs">
                          <div class="font-semibold">{{ getSignatureForCell(rowIndex, col)?.employee.name }}</div>
                        </div>
                      </td>
                      <td class="w-1/3 border-r border-black px-2 py-1 text-center align-top">
                        <label class="block text-xs font-bold">ASSINATURA</label>
                        <div class="mt-1 w-full">
                          <img
                            :src="getSignatureForCell(rowIndex, col)?.url"
                            alt="Assinatura"
                            class="mx-auto h-5 w-auto"
                          />
                        </div>
                      </td>
                      <td class="w-1/3 px-2 py-1 text-center align-top">
                        <label class="block text-xs font-bold">MATRÍCULA:</label>
                        <div
                          v-if="getSignatureForCell(rowIndex, col)?.employee.registration"
                          class="mt-1 text-center text-xs"
                        >
                          <div class="font-semibold">
                            {{ getSignatureForCell(rowIndex, col)?.employee.registration }}
                          </div>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div v-else>
                <table class="w-full border-separate border-spacing-0">
                  <tbody>
                    <tr>
                      <td class="w-1/3 border-r border-black px-2 py-1 text-center align-top">
                        <UiDropdownMenu>
                          <UiDropdownMenuTrigger as-child :disabled="isColumnDisabled(col)">
                            <TemplateRowCellText class="h-full min-h-max cursor-pointer text-xs font-bold" as="label">
                              NOME
                            </TemplateRowCellText>
                          </UiDropdownMenuTrigger>
                          <UiDropdownMenuContent class="w-56">
                            <UiDropdownMenuRadioGroup>
                              <template v-if="employeeData">
                                <UiDropdownMenuRadioItem
                                  v-for="employee in employeeData"
                                  :key="employee.id"
                                  :value="employee.id"
                                  @click="handleSelect(employee, col, rowIndex, colIndex)"
                                >
                                  {{ employee.name }}
                                </UiDropdownMenuRadioItem>
                              </template>
                            </UiDropdownMenuRadioGroup>
                          </UiDropdownMenuContent>
                        </UiDropdownMenu>
                        <div v-if="signatureForm[`${rowIndex}_${colIndex}`]" class="mt-1 text-center text-xs">
                          <div class="font-semibold">{{ signatureForm[`${rowIndex}_${colIndex}`].name }}</div>
                        </div>
                      </td>
                      <td class="w-1/3 border-r border-black px-2 py-1 text-center align-top">
                        <label class="block text-xs font-bold">ASSINATURA</label>
                        <div v-if="signatureData[`${rowIndex}_${colIndex}`]" class="mt-1 w-full">
                          <img
                            :src="signatureData[`${rowIndex}_${colIndex}`]"
                            alt="Assinatura"
                            class="mx-auto h-5 w-auto"
                          />
                        </div>
                      </td>
                      <td class="w-1/3 px-2 py-1 text-center align-top">
                        <label class="block text-xs font-bold">MATRÍCULA:</label>
                        <div
                          v-if="
                            signatureForm[`${rowIndex}_${colIndex}`] &&
                            signatureForm[`${rowIndex}_${colIndex}`].registration
                          "
                          class="mt-1 text-center text-xs"
                        >
                          <div class="font-semibold">{{ signatureForm[`${rowIndex}_${colIndex}`].registration }}</div>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </template>
          </template>
        </td>
      </tr>
    </tbody>
  </table>

  <UiDialog v-model:open="isDialogOpen">
    <UiDialogContent class="sm:min-h-[30vh] sm:max-w-2xl">
      <UiDialogHeader>
        <UiDialogTitle>Por favor, assine abaixo</UiDialogTitle>
        <UiDialogDescription> Utilize o campo abaixo para assinar o documento. </UiDialogDescription>
      </UiDialogHeader>

      <div v-if="isLoading" class="absolute inset-0 z-10 flex items-center justify-center bg-white/70">
        <p>Salvando assinatura, por favor aguarde...</p>
      </div>

      <UiSignaturePad ref="signaturePadComponentRef" @save="onSignatureSaved" />

      <UiDialogFooter>
        <div class="flex gap-2">
          <UiButton variant="outline" @click="handleClearSignature">Limpar</UiButton>
          <UiButton variant="outline" @click="handleUndoSignature">Desfazer</UiButton>
          <UiButton variant="outline" @click="handleSaveSignature">{{
            isLoading ? 'Salvando...' : 'Salvar Assinatura'
          }}</UiButton>
        </div>
      </UiDialogFooter>
    </UiDialogContent>
  </UiDialog>
</template>
