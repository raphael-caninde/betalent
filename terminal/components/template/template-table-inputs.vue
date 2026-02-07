<script setup lang="ts">
import { defineProps, defineEmits, ref, computed } from 'vue'
import type { HTMLAttributes } from 'vue'
import type { Employee } from '~/types/employee'
import { toast } from 'vue-sonner'
import type SignaturePad from '~/components/ui/signature-pad/signature-pad.vue'
import { useSignatureUpload } from '~/composables/utils/use-signature-upload'
import { useServiceOrdersApi } from '~/composables/api/use-service-orders-api'
import type { Signature, Team } from '~/types/service-order'

const props = defineProps<{
  class?: HTMLAttributes['class']
  employeeData?: Employee[]
  section: string
  serviceOrderId: string
  typeTeam?: string
  typeSignature?: string
  disabled?: boolean
  canSign?: boolean
  signatures?: Signature[]
  team?: Team[]
}>()

const emit = defineEmits<{
  (e: 'select-signature', payload: { employeeId: string; type: string; section: string; signature?: string }): void
  (e: 'select-employee', payload: { employeeId: string; rowIdx: number }): void
  (e: 'employees-added'): void
}>()

const { uploadSignature, isLoading } = useSignatureUpload()
const { addEmployeesToServiceOrder, removeEmployeeServiceOrder } = useServiceOrdersApi()

const newlySelectedEmployees = ref<Record<string, Employee | null>>({})
const selectedToRemove = ref<string[]>([])

const combinedTeam = computed(() => {
  const teamMap: Record<string, Employee | null> = {}

  if (props.team) {
    const filteredTeam = props.typeTeam ? props.team.filter((member) => member.type === props.typeTeam) : props.team

    filteredTeam.forEach((teamMember, index) => {
      if (teamMember && teamMember.employee) {
        const employeeWithCompany = {
          ...teamMember.employee,
          company: teamMember.company ?? teamMember.employee.company,
        }
        teamMap[`${index + 1}`] = employeeWithCompany
      }
    })
  }

  for (const key in newlySelectedEmployees.value) {
    teamMap[key] = newlySelectedEmployees.value[key]
  }

  return teamMap
})

const rowCount = computed(() => {
  const teamCount = Object.keys(combinedTeam.value).length
  const filteredTeamLength = props.typeTeam
    ? (props.team || []).filter((member) => member.type === props.typeTeam).length
    : props.team?.length || 0

  return Math.max(teamCount, filteredTeamLength) + 1
})

const signatureData = ref<Record<string, string | null>>({})
const isDialogOpen = ref(false)
const signaturePadComponentRef = ref<InstanceType<typeof SignaturePad> | null>(null)
const selectedInfo = ref<{ employee: Employee; rowIdx: number } | null>(null)

function handleSelectEmployee(employee: Employee, rowIdx: number) {
  newlySelectedEmployees.value[`${rowIdx}`] = employee
  emit('select-employee', { employeeId: employee.id, rowIdx })
}

function openSignatureModal(employee: Employee, rowIdx: number) {
  if (!employee) {
    toast.info('Por favor, selecione um funcionário primeiro.')
    return
  }
  selectedInfo.value = { employee, rowIdx }
  isDialogOpen.value = true
}

async function onSignatureSaved(data: string) {
  if (!selectedInfo.value) return
  const { employee, rowIdx } = selectedInfo.value
  const result = await uploadSignature({
    base64Data: data,
    serviceOrderId: props.serviceOrderId,
    employeeId: employee.id,
    type: props.typeSignature ?? '',
    section: props.section,
  })
  if (result.success) {
    const key = `${rowIdx}`
    signatureData.value[key] = result.finalUrl ?? null
    isDialogOpen.value = false
    emit('select-signature', {
      employeeId: employee.id,
      type: props.typeSignature ?? '',
      section: props.section,
      signature: result.finalUrl,
    })
    toast.success('Assinatura salva com sucesso!')
  }
}

async function handleSaveSignature() {
  const signaturePadData = signaturePadComponentRef.value?.save()
  if (!signaturePadData) {
    toast.error('Por favor, forneça uma assinatura.')
    return
  }
  await onSignatureSaved(signaturePadData)
}

const handleClearSignature = () => signaturePadComponentRef.value?.clear()
const handleUndoSignature = () => signaturePadComponentRef.value?.undo()

function getSignatureForEmployee(employeeId: string | undefined): string | undefined {
  if (!employeeId) return undefined
  return props.signatures?.find((s) => s.employeeId === employeeId)?.url
}

async function submitSelectedEmployees() {
  const employeesToSubmit = Object.values(newlySelectedEmployees.value)
    .filter((e): e is Employee => e !== null && e.id !== '')
    .map((e) => e.id)

  if (employeesToSubmit.length === 0) {
    toast.info('Nenhum novo funcionário para adicionar.')
    return
  }

  const payloadEmployees: {
    serviceOrderId: string
    employeeIds: string[]
    teamType?: string
  } = {
    serviceOrderId: props.serviceOrderId,
    employeeIds: employeesToSubmit,
  }

  if (props.typeTeam) {
    payloadEmployees.teamType = props.typeTeam
  }

  try {
    await addEmployeesToServiceOrder(payloadEmployees)
    toast.success('Funcionários adicionados com sucesso!')
    newlySelectedEmployees.value = {}
    emit('employees-added')
  } catch {
    toast.error('Falha ao adicionar funcionários.')
  }
}

function toggleRemoveSelection(employeeId: string) {
  if (selectedToRemove.value.includes(employeeId)) {
    selectedToRemove.value = selectedToRemove.value.filter((id) => id !== employeeId)
  } else {
    selectedToRemove.value.push(employeeId)
  }
}

async function handleRemoveSelectedEmployees() {
  if (selectedToRemove.value.length === 0) {
    toast.info('Nenhum funcionário selecionado para remover.')
    return
  }
  try {
    await removeEmployeeServiceOrder({
      serviceOrderId: props.serviceOrderId,
      employeeIds: selectedToRemove.value,
    })
    toast.success('Funcionários removidos com sucesso!')
    emit('employees-added')
    selectedToRemove.value = []
  } catch {
    toast.error('Falha ao remover funcionários.')
  }
}
</script>

<template>
  <div class="flex justify-end gap-2 px-2">
    <UiButton
      v-if="Object.values(newlySelectedEmployees).filter((e) => e !== null).length > 0"
      class="my-2"
      @click="submitSelectedEmployees"
    >
      Enviar Selecionados ({{ Object.values(newlySelectedEmployees).filter((e) => e !== null).length }})
    </UiButton>
    <UiButton
      v-if="selectedToRemove.length > 0"
      variant="destructive"
      class="my-2"
      @click="handleRemoveSelectedEmployees"
    >
      Remover Selecionados ({{ selectedToRemove.length }})
    </UiButton>
  </div>
  <table :class="['w-full border-collapse text-center', props.class]">
    <thead>
      <tr>
        <th class="max-w-8 min-w-5 border border-black"></th>
        <th class="border border-black py-2 font-bold">Nome</th>
        <th class="border border-black py-2 font-bold">Função</th>
        <th class="border border-black py-2 font-bold">Empresa</th>
        <th class="border border-black py-2 font-bold">Assinatura</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="rowIdx in rowCount" :key="rowIdx" class="group">
        <td class="relative border border-black py-1 font-bold" style="max-width: 30px; width: 30px">
          <span class="block transition-opacity duration-150 group-hover:opacity-0">
            {{ String(rowIdx).padStart(2, '0') }}
          </span>
          <input
            v-if="combinedTeam[`${rowIdx}`]"
            type="checkbox"
            :checked="selectedToRemove.includes(combinedTeam[`${rowIdx}`]!.id)"
            :disabled="props.disabled"
            :class="[
              'absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-150',
              selectedToRemove.includes(combinedTeam[`${rowIdx}`]!.id)
                ? 'opacity-100'
                : 'opacity-0 group-hover:opacity-100',
            ]"
            style="width: 18px; height: 18px"
            @change="toggleRemoveSelection(combinedTeam[`${rowIdx}`]!.id)"
          />
        </td>

        <template v-if="combinedTeam[`${rowIdx}`]">
          <td class="border border-black">
            <span>{{ combinedTeam[`${rowIdx}`]?.name }}</span>
          </td>
          <td class="border border-black">
            <span>{{ combinedTeam[`${rowIdx}`]?.jobTitle }}</span>
          </td>
          <td class="border border-black">
            <span>{{ combinedTeam[`${rowIdx}`]?.company?.name }}</span>
          </td>
          <td class="border border-black">
            <div
              v-if="signatureData[`${rowIdx}`] || getSignatureForEmployee(combinedTeam[`${rowIdx}`]?.id)"
              class="mt-1 w-full"
            >
              <img
                :src="signatureData[`${rowIdx}`] ?? getSignatureForEmployee(combinedTeam[`${rowIdx}`]?.id)"
                alt="Assinatura"
                class="mx-auto h-5 w-auto"
              />
            </div>
            <UiButton
              v-else
              variant="outline"
              size="sm"
              :disabled="props.disabled || !props.canSign"
              @click="openSignatureModal(combinedTeam[`${rowIdx}`]!, rowIdx)"
            >
              Assinar
            </UiButton>
          </td>
        </template>

        <template v-else>
          <td class="border border-black">
            <UiDropdownMenu>
              <UiDropdownMenuTrigger :disabled="props.disabled" as-child>
                <TemplateRowCellText class="block h-full min-h-max cursor-pointer border text-xs font-bold" as="label">
                  Selecionar
                </TemplateRowCellText>
              </UiDropdownMenuTrigger>
              <UiDropdownMenuContent class="w-56">
                <UiDropdownMenuRadioGroup>
                  <template v-if="employeeData">
                    <UiDropdownMenuRadioItem
                      v-for="employee in employeeData.filter(
                        (e) => !Object.values(newlySelectedEmployees).some((sel) => sel?.id === e.id),
                      )"
                      :key="employee.id"
                      :value="employee.id"
                      @click="handleSelectEmployee(employee, rowIdx)"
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
          </td>
          <td class="border border-black"></td>
          <td class="border border-black"></td>
          <td class="border border-black"></td>
        </template>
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
