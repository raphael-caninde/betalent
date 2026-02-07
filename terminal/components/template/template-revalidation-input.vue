<script setup lang="ts">
import { ref, computed } from 'vue'
import { toast } from 'vue-sonner'
import type SignaturePad from '~/components/ui/signature-pad/signature-pad.vue'
import { useServiceOrdersApi } from '~/composables/api/use-service-orders-api'
import { useSignatureUpload } from '~/composables/utils/use-signature-upload'
import { toBrDateTime } from '~/composables/utils/use-formatter-date'
import type { Signature } from '~/types/service-order'

const emit = defineEmits(['revalidated'])

const props = defineProps<{
  label: string
  serviceOrderId: string
  employeeData?: Array<{ id: string; name: string; registration?: string }>
  section: string
  disabled?: boolean
  signature?: Signature | null
  type: 'EMITENTE' | 'REQUISITANTE'
  cycleIndex: number
  
}>()

const hasExistingSignature = computed(() => !!props.signature)

const { uploadSignature, isLoading: isUploading } = useSignatureUpload()
const { revalidateServiceOrder } = useServiceOrdersApi()

const selectedEmployee = ref<{ id: string; name: string; registration?: string } | null>(null)
const isDialogOpen = ref(false)
const signaturePadComponentRef = ref<InstanceType<typeof SignaturePad> | null>(null)
const isRevalidating = ref(false)

function handleSelect(employee: { id: string; name: string; registration?: string }) {
  selectedEmployee.value = employee
  isDialogOpen.value = true
}

async function handleSaveSignature() {
  if (!selectedEmployee.value) return
  const signatureData = signaturePadComponentRef.value?.save()
  if (!signatureData) {
    toast.error('Por favor, forneça uma assinatura.')
    return
  }

  isRevalidating.value = true
  try {
    const uploadResult = await uploadSignature({
      base64Data: signatureData,
      serviceOrderId: props.serviceOrderId,
      employeeId: selectedEmployee.value.id,
      type: props.type,
      section: props.section,
    })

    if (!uploadResult.success || !uploadResult.finalUrl) {
      toast.error('Falha ao fazer upload da assinatura.')
      return
    }

    const revalidationResult = await revalidateServiceOrder({
      serviceOrderId: props.serviceOrderId,
      employeeId: selectedEmployee.value.id,
      signatureUrl: uploadResult.finalUrl,
      revalidateAt: new Date().toISOString(),
      type: props.type,
      cycleIndex: props.cycleIndex,      
    })

    if (revalidationResult) {
      toast.success('PT Revalidada com sucesso!')
      isDialogOpen.value = false
      emit('revalidated')
    } else {
      toast.error('Falha ao revalidar a PT.')
    }
  } catch (error) {
    console.error('Erro ao revalidar:', error)

    toast.error('Ocorreu um erro no servidor ao tentar revalidar.')
  } finally {
    isRevalidating.value = false
  }
}

const handleClearSignature = () => {
  signaturePadComponentRef.value?.clear()
}
const handleUndoSignature = () => {
  signaturePadComponentRef.value?.undo()
}
</script>

<template>
  <div class="mx-auto w-full">
    <div class="border border-black px-2 py-1">
      <p v-if="label" class="mb-1 text-sm leading-none font-bold text-black select-none">
        {{ label }}
      </p>
      <div v-if="hasExistingSignature && signature" class="text-center">
        <img :src="signature.url" alt="Assinatura" class="mx-auto h-8 w-auto" />
        <p class="text-xs font-semibold">{{ signature.employee.name }}</p>
        <p v-if="signature.employee.registration" class="text-xs">Matrícula: {{ signature.employee.registration }}</p>
        <p class="text-xs text-gray-500">{{ toBrDateTime(signature.createdAt) }}</p>
      </div>
      <div v-else class="relative flex flex-col items-center">
        <UiDropdownMenu>
          <UiDropdownMenuTrigger as-child :disabled="props.disabled">
            <TemplateRowCellText class="h-full min-h-max cursor-pointer text-center text-xs" as="label">
              Matrícula / Assinatura
            </TemplateRowCellText>
          </UiDropdownMenuTrigger>
          <UiDropdownMenuContent class="w-56">
            <UiDropdownMenuRadioGroup>
              <template v-if="employeeData">
                <UiDropdownMenuRadioItem
                  v-for="employee in employeeData"
                  :key="employee.id"
                  :value="employee.id"
                  @click="handleSelect(employee)"
                >
                  {{ employee.name }}
                </UiDropdownMenuRadioItem>
              </template>
              <template v-else>
                <UiDropdownMenuRadioItem value="none">Nenhum usuário encontrado</UiDropdownMenuRadioItem>
              </template>
            </UiDropdownMenuRadioGroup>
          </UiDropdownMenuContent>
        </UiDropdownMenu>
      </div>
    </div>
  </div>
  <UiDialog v-model:open="isDialogOpen">
    <UiDialogContent class="sm:min-h-[30vh] sm:max-w-2xl">
      <UiDialogHeader>
        <UiDialogTitle>Assinatura para Revalidação</UiDialogTitle>
        <UiDialogDescription>
          Utilize o campo abaixo para assinar. A revalidação será registrada imediatamente.
        </UiDialogDescription>
      </UiDialogHeader>

      <div
        v-if="isUploading || isRevalidating"
        class="absolute inset-0 z-10 flex items-center justify-center bg-white/70"
      >
        <p>Revalidando, por favor aguarde...</p>
      </div>

      <UiSignaturePad ref="signaturePadComponentRef" />

      <UiDialogFooter>
        <div class="flex gap-2">
          <UiButton variant="outline" @click="handleClearSignature">Limpar</UiButton>
          <UiButton variant="outline" @click="handleUndoSignature">Desfazer</UiButton>
          <UiButton
            variant="secondary"
            class="font-semibold text-white"
            :disabled="isUploading || isRevalidating"
            @click="handleSaveSignature"
            >{{ isUploading || isRevalidating ? 'Salvando...' : 'Salvar e Revalidar' }}</UiButton
          >
        </div>
      </UiDialogFooter>
    </UiDialogContent>
  </UiDialog>
</template>
