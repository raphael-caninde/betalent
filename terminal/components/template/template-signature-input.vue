<script setup lang="ts">
import { ref } from 'vue'
import { toast } from 'vue-sonner'
import type SignaturePad from '~/components/ui/signature-pad/signature-pad.vue'
import { useServiceOrdersApi } from '~/composables/api/use-service-orders-api'
import { useSignatureUpload } from '~/composables/utils/use-signature-upload'

const emit = defineEmits(['select-signature', 'observation-saved'])

const props = defineProps<{
  label: string
  placeholder?: string
  serviceOrderId: string
  value?: string
  width?: string
  employeeData?: Array<{ id: string; name: string; registration?: string }>
  section: string
  type: string
  disabled?: boolean
  signature?: {
    url: string
    employee: { name: string; registration?: string }
  } | null
  allowReject?: boolean
}>()

const hasExistingSignature = computed(() => !!props.signature)

const { uploadSignature, isLoading } = useSignatureUpload()
const { addObservation } = useServiceOrdersApi()

const signatureForm = ref<{ employeeId: string; name: string; registration?: string } | null>(null)
const selectedEmployee = ref<{ id: string; name: string; registration?: string } | null>(null)
const isDialogOpen = ref(false)
const signaturePadComponentRef = ref<InstanceType<typeof SignaturePad> | null>(null)
const signatureData = ref<string | null>(null)

function handleSelect(employee: { id: string; name: string; registration?: string }) {
  selectedEmployee.value = employee
  isDialogOpen.value = true
}

async function onSignatureSaved(data: string) {
  if (!selectedEmployee.value) return

  const result = await uploadSignature({
    base64Data: data,
    serviceOrderId: props.serviceOrderId,
    employeeId: selectedEmployee.value.id,
    type: props.type,
    section: props.section,
  })

  if (result.success) {
    signatureData.value = result.finalUrl ?? null
    isDialogOpen.value = false

    signatureForm.value = {
      employeeId: selectedEmployee.value.id,
      name: selectedEmployee.value.name,
      registration: selectedEmployee.value.registration || '',
    }

    emit('select-signature', {
      employeeId: selectedEmployee.value.id,
      type: props.type,
      section: props.section,
      signature: result.finalUrl,
    })
  }
}

async function handleRejectWithObservation(observation: string) {
  const signatureData = signaturePadComponentRef.value?.save()

  if (!signatureData) {
    toast.error('É necessário assinar para registrar uma rejeição.')
    return
  }

  if (addObservation && props.serviceOrderId) {
    const response = await addObservation({
      serviceOrderId: props.serviceOrderId,
      description: observation,
    })
    if (response.id) {
      toast.success('Observação salva com sucesso!')
      emit('observation-saved')

      await onSignatureSaved(signatureData)
    } else {
      toast.error('Falha ao salvar a observação.')
    }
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
</script>

<template>
  <div class="mx-auto w-full">
    <div class="border border-black px-2 py-1">
      <p v-if="label" class="mb-1 text-sm leading-none font-bold text-black select-none">
        {{ label }}
      </p>
      <div v-if="hasExistingSignature" class="text-center">
        <img :src="signature?.url" alt="Assinatura" class="mx-auto h-8 w-auto" />
        <p class="text-xs font-semibold">{{ signature?.employee.name }}</p>
        <p v-if="signature?.employee.registration" class="text-xs">Matrícula: {{ signature.employee.registration }}</p>
      </div>
      <div v-else class="relative flex flex-col items-center">
        <UiDropdownMenu>
          <UiDropdownMenuTrigger as-child :disabled="props.disabled">
            <TemplateRowCellText class="h-full min-h-max cursor-pointer text-center text-xs" as="label">
              {{ signatureForm ? signatureForm.name : 'Matrícula / Assinatura' }}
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
                <UiDropdownMenuRadioItem value="none">Nenhuma usuário encontrada</UiDropdownMenuRadioItem>
              </template>
            </UiDropdownMenuRadioGroup>
          </UiDropdownMenuContent>
        </UiDropdownMenu>
        <div v-if="signatureData" class="mt-1 w-full">
          <img :src="signatureData" alt="Assinatura" class="mx-auto h-5 w-auto" />
        </div>
        <div v-if="signatureForm && signatureForm.registration" class="w-full text-center text-xs">
          <span class="font-bold">Matrícula:</span> {{ signatureForm.registration }}
        </div>
      </div>
    </div>
  </div>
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
          <div v-if="allowReject">
            <ServicesAppPopoverServiceObservation @reject="handleRejectWithObservation" />
          </div>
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
