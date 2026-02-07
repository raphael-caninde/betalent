<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { toast } from 'vue-sonner'

import { useAreasApi } from '~/composables/api/use-areas-api'
import { useCompanyApi } from '~/composables/api/use-company-api'
import { useEmployeesApi } from '~/composables/api/use-employees-api'
import type { QuestionAnswer, ServiceOrderConfinedSpace, Signature } from '~/types/service-order'
import { useServiceOrdersApi } from '~/composables/api/use-service-orders-api'
import { useConfinedSpaceApi } from '~/composables/api/use-confined-space-api'
import { useLoggedUserInfo } from '~/composables/user/use-logged-user-info'
import { usePermissionsAnexoC } from '~/lib/use-permission-map'
import { formatterDate, toBrDateTime } from '~/composables/utils/use-formatter-date'

definePageMeta({
  breadcrumb: [
    { label: 'Serviços', to: '/servicos' },
    { label: 'Permissão de Serviço em espaço confinado', to: '/servicos/[id]/confined-space' },
  ],
})

useHead({
  title: 'Permissão de Serviço em espaço confinado',
})

const route = useRoute()
const {
  getConfinedSpaceServiceOrderById,
  answerServiceOrderQuestions,
  getConfinedSpacePermit,
  getServiceOrderQuestion,
} = useServiceOrdersApi()

const { role, isLoadingUser } = useLoggedUserInfo()

const { isSecurityTst, isOperacional } = usePermissionsAnexoC(role, isLoadingUser)

const serviceOrderData = ref<ServiceOrderConfinedSpace | null>(null)
const allQuestionAnswers = ref<QuestionAnswer[]>([])
const allQuestionImported = ref<QuestionAnswer[]>([])
const answersState = ref<Record<string, { value?: string | null; manualEntry?: string | null }>>({})
const modifiedQuestionIds = ref(new Set<string>())

const serviceOrderId = computed(() => route.params.id as string)

const {
  data: serviceOrderResponse,
  pending: isLoadingQuestions,
  refresh: refreshServiceOrder,
  execute: fetchServiceOrder,
  error,
} = getConfinedSpaceServiceOrderById(serviceOrderId.value)

const {
  data: questionsResponse,
  execute: fetchQuestions,
  // refresh: refreshQuestions,
  // error: questionsError,
} = getServiceOrderQuestion(serviceOrderId)

function loadServiceOrder() {
  if (serviceOrderId.value) {
    fetchServiceOrder()
    fetchQuestions()
  }
}

onMounted(() => {
  loadServiceOrder()
})

const serviceOrderForm = ref({
  primaryRequesterId: '',
  secondaryRequesterId: '',
  areaId: '',
  code: '',
  workShift: '',
  numberOfPeople: 0,
  companies: [] as string[],
  serviceType: '',
  criticalLevel: '',
  expectedStartDate: undefined,
  expectedEndDate: undefined,
  latitude: '',
  longitude: '',
  description: '',
  classification: '',
  confinedSpaceId: '',
  entrySupervisorId: '',
  safetyObserverId: '',
  lastContainedProduct: '',
})

watch(
  serviceOrderForm,
  (newData) => {
    console.log(newData)
  },
  { deep: true },
)

const signatureForm = ref({
  serviceOrderId: '',
  employeeId: '',
  url: '',
  type: '',
  section: '',
})

const uiRows = ref({
  authorized: 1,
  rescue: 1,
  closing: 1,
})

const areasApi = useAreasApi()
const companiesApi = useCompanyApi()
const employeesApi = useEmployeesApi()
const confinedSpace = useConfinedSpaceApi()
const { data: areas } = areasApi.getAreas()
const { data: companies } = companiesApi.getCompanies()
const { data: employees } = employeesApi.getEmployees()
const { data: confinedSpaces } = confinedSpace.getConfinedSpaces()

function getEmployeeNameById(id: string) {
  if (!employees.value.data) return 'Desconhecido'
  return employees.value.data.find((e) => e.id === id)?.registration || 'Desconhecido'
}

function handleAnswerChange(payload: { id: string; value?: string | null; manualEntry?: string | null }) {
  answersState.value[payload.id] = {
    value: payload.value ?? null,
    manualEntry: payload.manualEntry ?? null,
  }
  modifiedQuestionIds.value.add(payload.id)
}

watch(serviceOrderResponse, (response) => {
  const newServiceOrder = response
  if (newServiceOrder) {
    serviceOrderForm.value = {
      primaryRequesterId: newServiceOrder.primaryRequesterId,
      secondaryRequesterId: newServiceOrder.secondaryRequesterId,
      areaId: newServiceOrder.areaId,
      code: newServiceOrder.code,
      workShift: newServiceOrder.workShift,
      numberOfPeople: newServiceOrder.numberOfPeople,
      companies: newServiceOrder.companies.map((c) => c.companyId),
      serviceType: newServiceOrder.serviceType,
      criticalLevel: newServiceOrder.criticalLevel,
      expectedStartDate: newServiceOrder.expectedStartDate ? new Date(newServiceOrder.expectedStartDate) : undefined,
      expectedEndDate: newServiceOrder.expectedEndDate ? new Date(newServiceOrder.expectedEndDate) : undefined,
      latitude: newServiceOrder.latitude,
      longitude: newServiceOrder.longitude,
      description: newServiceOrder.description,
      classification: newServiceOrder.activityClassification,
      confinedSpaceId: newServiceOrder.confinedSpaceId,
      entrySupervisorId: newServiceOrder.entrySupervisorId,
      safetyObserverId: newServiceOrder.safetyObserverId,
      lastContainedProduct: newServiceOrder.lastContainedProduct,
    }
    serviceOrderData.value = newServiceOrder ?? newServiceOrder
    allQuestionAnswers.value = newServiceOrder.questionAnswers

    const initialAnswers: Record<string, { value?: string | null; manualEntry?: string | null }> = {}
    for (const qa of newServiceOrder.questionAnswers) {
      initialAnswers[qa.id] = {
        value: qa.answer,
        manualEntry: qa.metadata?.value ?? null,
      }
    }
    answersState.value = { ...answersState.value, ...initialAnswers }
  }
})

watch(questionsResponse, (newQuestionAnswers) => {
  if (newQuestionAnswers && Array.isArray(newQuestionAnswers.questionAnswers)) {
    allQuestionImported.value = newQuestionAnswers.questionAnswers

    const importedAnswers: Record<string, { value?: string | null; manualEntry?: string | null }> = {}
    for (const questionAnswer of newQuestionAnswers.questionAnswers) {
      importedAnswers[questionAnswer.id] = {
        value: questionAnswer.answer,
        manualEntry: questionAnswer.metadata?.value ?? null,
      }
    }
    answersState.value = { ...answersState.value, ...importedAnswers }
  }
})

const confinedSpaceForm = computed(() => {
  const answeredQuestions = Array.from(modifiedQuestionIds.value)
    .map((id) => {
      const answerData = answersState.value[id]
      if (answerData) {
        return {
          id,
          answer: answerData.value,
          metadata:
            answerData.manualEntry && answerData.manualEntry.trim() !== '' ? { value: answerData.manualEntry } : {},
        }
      }
      return null
    })
    .filter(Boolean)

  return {
    serviceOrderId: serviceOrderData.value?.id ?? '',
    questionAnswers: answeredQuestions as { id: string; answer: string | null; metadata: string }[],
  }
})

function handleSelectSignature({
  employeeId,
  type,
  section,
  signature,
}: {
  employeeId: string
  type: string
  section: string
  signature?: string
}) {
  signatureForm.value.employeeId = employeeId
  signatureForm.value.type = type
  signatureForm.value.section = section
  signatureForm.value.url = signature || ''
}

const groupedSignatures = computed(() => {
  if (!serviceOrderData.value?.signatures) {
    return {}
  }

  const groups = serviceOrderData.value.signatures.reduce(
    (acc, signature) => {
      const section = signature.section

      if (!acc[section]) {
        acc[section] = []
      }

      acc[section].push(signature)

      return acc
    },
    {} as Record<string, Signature[]>,
  )

  return groups
})

watch(
  () => serviceOrderData.value?.id,
  (newId) => {
    signatureForm.value.serviceOrderId = newId || ''
  },
)

const selectedAreaName = computed(
  () => areas.value.data.find((a) => a.id === serviceOrderForm.value.areaId)?.name || '',
)
const selectedCompanyNames = computed(() => {
  if (!companies.value || !serviceOrderForm.value.companies.length) {
    return ''
  }
  return serviceOrderForm.value.companies
    .map((id) => companies.value.find((c) => c.id === id)?.name)
    .filter(Boolean)
    .join(', ')
})

const selectedSupervisorName = computed(
  () => employees.value.data.find((e) => e.id === serviceOrderForm.value.entrySupervisorId)?.name || '',
)
const selectedObserverName = computed(
  () => employees.value.data.find((e) => e.id === serviceOrderForm.value.safetyObserverId)?.name || '',
)
const selectedConfinedSpaceName = computed(
  () => confinedSpaces.value.data.find((c) => c.id === serviceOrderForm.value.confinedSpaceId)?.name || '',
)
const selectedConfinedSpaceTag = computed(
  () => confinedSpaces.value.data.find((c) => c.id === serviceOrderForm.value.confinedSpaceId)?.tag || '',
)

const groupedQuestions = computed(() => {
  const groups: Record<string, QuestionAnswer[]> = {}
  const sectionMap: Record<string, string> = {
    'AVALIAÇÃO / VERIFICAÇÕES AMBIENTE': 'avaliacaoAmbiente',
    'AVALIAÇÃO DOS PROCEDIMENTOS ADOTADOS PARA ADENTRAR NO ESPAÇO CONFINADO': 'avaliacaoProcedimentos',
    'ENCERRAMENTO DO SERVIÇO NO ESPAÇO CONFINADO': 'baixaEncerramento',
  }

  for (const qa of allQuestionAnswers.value) {
    const sectionKey = sectionMap[qa.question?.sectionType]
    if (sectionKey) {
      if (!groups[sectionKey]) groups[sectionKey] = []
      groups[sectionKey].push(qa)
    }
  }

  return groups
})

const groupedQuestionsImported = computed(() => {
  const groups: Record<string, QuestionAnswer[]> = {}
  const sectionMap: Record<string, string> = {
    'OUTRAS PROVIDÊNCIAS / VERIFICAÇÕES': 'outrasProvidencias',
  }

  for (const qa of allQuestionImported.value) {
    const sectionKey = sectionMap[qa.question?.sectionType]
    if (sectionKey) {
      if (!groups[sectionKey]) groups[sectionKey] = []
      groups[sectionKey].push(qa)
    }
  }

  return groups
})

const isSubmitting = ref(false)
async function handleSendAnswers() {
  if (!serviceOrderData.value?.id) {
    toast.warning('Nenhuma Permissão de Trabalho (PT) foi encontrada.')
    return
  }

  if (isSubmitting.value) return

  try {
    isSubmitting.value = true

    const permitPayload = {
      ...(serviceOrderForm.value.safetyObserverId && { safetyObserverId: serviceOrderForm.value.safetyObserverId }),
      ...(serviceOrderForm.value.entrySupervisorId && { entrySupervisorId: serviceOrderForm.value.entrySupervisorId }),
      ...(serviceOrderForm.value.lastContainedProduct && {
        lastContainedProduct: serviceOrderForm.value.lastContainedProduct,
      }),
      ...(serviceOrderForm.value.confinedSpaceId && { confinedSpaceId: serviceOrderForm.value.confinedSpaceId }),
    }

    const confinedQuestionPayload = {
      serviceOrderId: serviceOrderId.value,
      questionAnswers: confinedSpaceForm.value.questionAnswers,
      isConfinedSpace: true, // para não aprovar quando salvar respostas do espaço confinado
    }

    const [permitResponse, questionsResponse] = await Promise.all([
      getConfinedSpacePermit(serviceOrderData.value?.id, permitPayload),
      answerServiceOrderQuestions(confinedQuestionPayload),
    ])

    const permitError = permitResponse.error.value
    const questionsError = questionsResponse.statusCode !== 200

    if (permitError || questionsError) {
      throw new Error('Falha ao salvar os dados da PT. Verifique os campos e tente novamente.')
    }

    toast.success('Dados da PT salvos com sucesso!')
    refreshServiceOrder()
  } catch {
    toast.error(error.value?.message || 'Ocorreu um erro inesperado.')
  } finally {
    isSubmitting.value = false
  }
}

function handlePrint() {
  if (import.meta.client) {
    window.print()
  }
}
</script>
<template>
  <div class="md:px-22 lg:px-60">
    <div class="flex gap-2">
      <UiButton
        v-if="isSecurityTst || isOperacional"
        class="mb-2 cursor-pointer text-white"
        variant="secondary"
        :disabled="isSubmitting"
        @click="handleSendAnswers"
      >
        {{ isSubmitting ? 'Salvando...' : 'Salvar Respostas' }}
      </UiButton>
      <UiButton @click="handlePrint">Imprimir</UiButton>
      <UiButton @click="$router.back()">Voltar</UiButton>
    </div>
    <TemplateRoot>
      <TemplateSheet>
        <template #thead>
          <TemplateRow class="flex">
            <TemplateRowCell>
              <img src="public/logo-granel.jpeg" alt="Logo" class="h-20 w-20" />
            </TemplateRowCell>
            <TemplateRowCell class="flex-1 bg-[#f9ec04]" title centered>
              <TemplateRowCellText title class="text-sm text-black"> permissão de entrada </TemplateRowCellText>
              <TemplateRowCellText title class="text-sm text-black"> para espaço confinado </TemplateRowCellText>
            </TemplateRowCell>
            <TemplateRowCell centered>
              <TemplateRowCellText title class="text-sm"> 14851 a 15350 </TemplateRowCellText>
            </TemplateRowCell>
          </TemplateRow>
        </template>

        <template #tbody>
          <TemplateRow class="flex">
            <TemplateRowCell class="flex-1">
              <TemplateRowCellText title as="label" for="area">1. Área</TemplateRowCellText>
              {{ selectedAreaName }}
            </TemplateRowCell>
            <TemplateRowCell>
              <TemplateRowCellText title>3. nota os nº</TemplateRowCellText>
              <TemplateTextarea id="code" :value="serviceOrderForm.code" disabled />
            </TemplateRowCell>
            <TemplateRowCell>
              <TemplateRowCellText title>4. turno</TemplateRowCellText>
              <TemplateTextarea id="workShift" :value="serviceOrderForm.workShift" disabled />
            </TemplateRowCell>
            <TemplateRowCell>
              <TemplateRowCellText title>5. nº de pessoas</TemplateRowCellText>
              <TemplateTextarea id="numberOfPeople" :value="serviceOrderForm.numberOfPeople" disabled />
            </TemplateRowCell>
          </TemplateRow>

          <TemplateRow class="flex">
            <TemplateRowCell class="flex-1">
              <TemplateRowCellText title>2. Data de início</TemplateRowCellText>
              {{
                serviceOrderForm.expectedStartDate
                  ? formatterDate.format(serviceOrderForm.expectedStartDate)
                  : 'A ser definida'
              }}
            </TemplateRowCell>
            <TemplateRowCell class="flex-1">
              <TemplateRowCellText title>2.1 Data final</TemplateRowCellText>
              {{
                serviceOrderForm.expectedEndDate
                  ? formatterDate.format(serviceOrderForm.expectedEndDate)
                  : 'A ser definida'
              }}
            </TemplateRowCell>
            <TemplateRowCell>
              <TemplateRowCellText title as="label" for="classification">2.3 Classificação</TemplateRowCellText>
              <div class="flex items-center gap-2">
                <UiBadge v-if="serviceOrderForm.classification">{{ serviceOrderForm.classification }}</UiBadge>
              </div>
            </TemplateRowCell>
          </TemplateRow>

          <TemplateRow class="flex">
            <TemplateRowCell class="flex-1 overflow-hidden">
              <TemplateRowCellText title>6. empresa</TemplateRowCellText>
              {{ selectedCompanyNames }}
            </TemplateRowCell>

            <TemplateRowCell class="flex-1">
              <TemplateRowCellText title>7. Primeiro requisitante</TemplateRowCellText>

              {{ serviceOrderData?.primaryRequester.name || 'Informação não disponivel' }}
            </TemplateRowCell>
            <TemplateRowCell class="flex-1">
              <TemplateRowCellText title>7.1 Segundo requisitante</TemplateRowCellText>
              {{ serviceOrderData?.secondaryRequester.name || 'Informação não disponivel' }}
            </TemplateRowCell>
          </TemplateRow>

          <TemplateRow class="flex">
            <TemplateRowCell class="flex-1">
              <UiDropdownMenu>
                <UiDropdownMenuTrigger :disabled="!isSecurityTst" as-child>
                  <TemplateRowCellText title class="h-full cursor-pointer"
                    >8. Supervisor de Entrada</TemplateRowCellText
                  >
                </UiDropdownMenuTrigger>
                <UiDropdownMenuContent class="w-56">
                  <UiDropdownMenuRadioGroup v-model="serviceOrderForm.entrySupervisorId">
                    <template v-if="employees.data">
                      <UiDropdownMenuRadioItem
                        v-for="employee in employees.data"
                        :key="employee.id"
                        :value="employee.id"
                      >
                        {{ employee.name }}
                      </UiDropdownMenuRadioItem>
                    </template>
                  </UiDropdownMenuRadioGroup>
                </UiDropdownMenuContent>
              </UiDropdownMenu>
              {{ selectedSupervisorName }}
            </TemplateRowCell>
            <TemplateRowCell class="flex-1">
              <UiDropdownMenu>
                <UiDropdownMenuTrigger :disabled="!isSecurityTst" as-child>
                  <TemplateRowCellText title class="h-full cursor-pointer"
                    >9. Observador de Segurança (Vigia)</TemplateRowCellText
                  >
                </UiDropdownMenuTrigger>
                <UiDropdownMenuContent class="w-56">
                  <UiDropdownMenuRadioGroup v-model="serviceOrderForm.safetyObserverId">
                    <template v-if="employees.data">
                      <UiDropdownMenuRadioItem
                        v-for="employee in employees.data"
                        :key="employee.id"
                        :value="employee.id"
                      >
                        {{ employee.name }}
                      </UiDropdownMenuRadioItem>
                    </template>
                  </UiDropdownMenuRadioGroup>
                </UiDropdownMenuContent>
              </UiDropdownMenu>
              {{ selectedObserverName }}
            </TemplateRowCell>
            <TemplateRowCell>
              <UiDropdownMenu>
                <UiDropdownMenuTrigger :disabled="!isSecurityTst" as-child>
                  <TemplateRowCellText title class="h-full cursor-pointer"
                    >10. Selecione o espaço confinado</TemplateRowCellText
                  >
                </UiDropdownMenuTrigger>
                <UiDropdownMenuContent class="w-56">
                  <UiDropdownMenuRadioGroup v-model="serviceOrderForm.confinedSpaceId">
                    <template v-if="confinedSpaces.data">
                      <UiDropdownMenuRadioItem v-for="space in confinedSpaces.data" :key="space.id" :value="space.id">
                        {{ space.name }}
                      </UiDropdownMenuRadioItem>
                    </template>
                  </UiDropdownMenuRadioGroup>
                </UiDropdownMenuContent>
              </UiDropdownMenu>
              {{ selectedConfinedSpaceName + ' ' + selectedConfinedSpaceTag }}
            </TemplateRowCell>
            <TemplateRowCell>
              <TemplateRowCellText title>11. Último Produto Contido</TemplateRowCellText>
              <TemplateTextarea
                id="lastContainedProduct"
                v-model="serviceOrderForm.lastContainedProduct"
                :disabled="!isOperacional"
              />
            </TemplateRowCell>
          </TemplateRow>

          <TemplateRow>
            <TemplateRowCell centered class="flex-1 bg-[#f9ec04]" title>
              <TemplateRowCellText title class="text-black">
                12. descrição detalhada do serviço / local do serviço / ferramentas que serão utilizadas
              </TemplateRowCellText>
            </TemplateRowCell>
          </TemplateRow>
          <TemplateRow>
            <TemplateRowCell class="flex-1">
              <TemplateTextarea id="description" v-model="serviceOrderForm.description" :disabled="true" />
            </TemplateRowCell>
          </TemplateRow>

          <TemplateRow>
            <TemplateRowCell class="flex-1 flex-col !items-start">
              <TemplateRowCellText title>12.1 Ferramentas que serão utilizadas</TemplateRowCellText>
              <template v-if="serviceOrderData?.equipments && serviceOrderData?.equipments.length > 0">
                <div class="mb-2 flex flex-wrap gap-2">
                  <UiBadge
                    v-for="tool in serviceOrderData.equipments"
                    :key="tool.id"
                    class="cursor-pointer transition-colors hover:bg-blue-500"
                  >
                    {{ tool.equipment?.name }}<span v-if="tool.equipment?.code"> - {{ tool.equipment.code }}</span>
                  </UiBadge>
                </div>
              </template>
            </TemplateRowCell>
          </TemplateRow>

          <TemplateRow v-if="isLoadingQuestions">
            <TemplateRowCell class="flex-1 p-4 text-center">
              <TemplateRowCellText>Carregando questões da PT...</TemplateRowCellText>
            </TemplateRowCell>
          </TemplateRow>

          <TemplateRow>
            <TemplateRowCell as="div" title centered class="flex-1 bg-[#f9ec04]">
              <TemplateRowCellText title centered class="text-black">
                13. Avaliações / Verificações Ambientais
              </TemplateRowCellText>
            </TemplateRowCell>
          </TemplateRow>
          <TemplateRow>
            <TemplateRowCell as="div" class="flex-1">
              <TemplateCheckGridDoubleInput
                :items="
                  (groupedQuestionsImported.outrasProvidencias || []).map((q) => ({
                    id: q.id,
                    label: q.question?.question ?? '',
                    checked: String(answersState[q.id]?.value).trim().toLowerCase() === 'true',
                    hasManualEntry: !!q.question?.hasManualEntry,
                    manualEntry: answersState[q.id]?.manualEntry ?? '',
                  }))
                "
                :disabled="true"
                @change="handleAnswerChange"
              />
            </TemplateRowCell>
          </TemplateRow>

          <TemplateRow>
            <TemplateRowCell as="div" title centered class="flex-1 bg-[#f9ec04]">
              <TemplateRowCellText title class="text-black"
                >14. Avaliação dos procedimentos adotados para adentrar no espaço confinado</TemplateRowCellText
              >
            </TemplateRowCell>
          </TemplateRow>
          <TemplateRow>
            <TemplateRowCell as="div" class="flex-1 border-none p-0">
              <TemplateCheckTable
                :items="
                  (groupedQuestions.avaliacaoProcedimentos || []).map((q) => ({
                    id: q.id,
                    label: q.question?.question ?? '',
                    value: answersState[q.id]?.value as any,
                    hasManualEntry: !!q.question?.hasManualEntry,
                    manualEntry: answersState[q.id]?.manualEntry ?? '',
                  }))
                "
                :disabled="!isSecurityTst"
                class="flex-1"
                @change="handleAnswerChange"
              />
            </TemplateRowCell>
          </TemplateRow>

          <div class="no-break">
            <TemplateRow>
              <TemplateRowCell as="div" title centered class="flex-1 bg-[#f9ec04]">
                <TemplateRowCellText title class="text-black"
                  >15. Encerramento do serviço no espaço confinado</TemplateRowCellText
                >
              </TemplateRowCell>
            </TemplateRow>

            <TemplateRow>
              <TemplateRowCell class="no-break flex w-full flex-row border-none p-0">
                <div class="relative w-full">
                  <TemplateSignatureTable
                    :employee-data="employees.data"
                    :disabled="!isSecurityTst"
                    :can-sign="isSecurityTst"
                    :columns="['SUPERVISOR DE ENTRADA', 'REQUISITANTE']"
                    :service-order-id="serviceOrderData?.serviceOrderId || ''"
                    :rows="uiRows.closing"
                    section="ENCERRAMENTO_DE_ESPACO_CONFINADO"
                    :primary-requesting="serviceOrderData?.primaryRequester"
                    :second-requesting="serviceOrderData?.secondaryRequester"
                    :signatures="serviceOrderData?.signatures || []"
                    @select-signature="handleSelectSignature"
                    @signature-saved="refreshServiceOrder"
                  />
                </div>
              </TemplateRowCell>
            </TemplateRow>
          </div>

          <div class="no-break">
            <TemplateRow>
              <TemplateRowCell title class="flex-1 bg-[#f9ec04]">
                <TemplateRowCellText title centered class="text-black"
                  >16. Relação dos Trabalhadores autorizados</TemplateRowCellText
                >
              </TemplateRowCell>
            </TemplateRow>

            <TemplateRow>
              <TemplateRowCell class="w-full border-none p-0">
                <TemplateTableInputs
                  :employee-data="employees.data"
                  type-signature="EXECUTANTES"
                  :service-order-id="serviceOrderData?.id || ''"
                  :signatures="groupedSignatures.EXECUTANTES_ENVOLVIDOS || []"
                  :team="serviceOrderData?.teams"
                  section="EXECUTANTES_ENVOLVIDOS"
                  :disabled="true"
                  :can-sign="true"
                  type-team="EXECUTANTE"
                  @employees-added="refreshServiceOrder"
                  @select-signature="handleSelectSignature"
                />
              </TemplateRowCell>
            </TemplateRow>
          </div>

          <div class="no-break">
            <TemplateRow>
              <TemplateRowCell title class="flex-1 bg-[#F9EC04]">
                <TemplateRowCellText title centered class="text-black"
                  >17. Relação da equipe de resgate</TemplateRowCellText
                >
              </TemplateRowCell>
            </TemplateRow>
            <TemplateRow>
              <TemplateRowCell class="w-full border-none p-0">
                <TemplateTableInputs
                  :employee-data="employees.data"
                  :disabled="!isSecurityTst"
                  :can-sign="isSecurityTst"
                  :service-order-id="serviceOrderData?.serviceOrderId || ''"
                  :signatures="groupedSignatures.RELACAO_DE_EQUIPE_DE_RESGATE || []"
                  :companies="companies"
                  type-team="RESGATE"
                  :team="serviceOrderData?.teams"
                  type-signature="EQUIPE_DE_RESGATE"
                  section="RELACAO_DE_EQUIPE_DE_RESGATE"
                  @employees-added="refreshServiceOrder"
                  @select-signature="handleSelectSignature"
                />
              </TemplateRowCell>
            </TemplateRow>
          </div>

          <TemplateRow>
            <TemplateRowCell class="flex flex-1 flex-col items-start">
              <TemplateRowCellText title as="label" for="observation"> 18. Observações </TemplateRowCellText>
              <div v-if="serviceOrderData?.observations && serviceOrderData.observations.length > 0">
                <ul class="mt-2 list-disc space-y-2 pl-5">
                  <li v-for="obs in serviceOrderData.observations" :key="obs.id">
                    <p class="text-sm">"{{ obs.description }}"</p>
                    <p class="text-xs text-gray-500">
                      - {{ getEmployeeNameById(obs.createdBy) }} em {{ toBrDateTime(obs.createdAt) }}
                    </p>
                  </li>
                </ul>
              </div>
            </TemplateRowCell>
          </TemplateRow>

          <TemplateRow>
            <TemplateRowCell class="flex-1">
              <TemplateRowCellText centered title as="div">Tabela 1</TemplateRowCellText>
              <TemplateMapDanger />
            </TemplateRowCell>
          </TemplateRow>
          <TemplateRow>
            <TemplateRowCell class="flex-1">
              <TemplateRowCellText centered title as="div">Instruções de preenchimento</TemplateRowCellText>
            </TemplateRowCell>
          </TemplateRow>
          <TemplateRow>
            <TemplateRowCell class="flex-1 border-none p-0">
              <TemplateDescriptionTable :items="confinedSpaceMapInstruction" />
            </TemplateRowCell>
          </TemplateRow>
        </template>
      </TemplateSheet>
    </TemplateRoot>
  </div>
</template>

<style scoped>
@media print {
  :deep(*) {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  .no-break {
    page-break-inside: avoid;
    break-inside: avoid;
  }

  .page-break {
    page-break-before: always;
  }

  .no-print {
    display: none !important;
  }
}
</style>
