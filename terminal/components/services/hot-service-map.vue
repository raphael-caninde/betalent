<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { PlusCircle, Paperclip, CalendarIcon, XIcon } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

import { useAreasApi } from '~/composables/api/use-areas-api'
import { useCompanyApi } from '~/composables/api/use-company-api'
import { useEmployeesApi } from '~/composables/api/use-employees-api'
import { useServiceOrdersApi } from '~/composables/api/use-service-orders-api'
import type {
  QuestionAnswer,
  ServiceOrder,
  Signature,
  RevalidatePayload,
  ServiceOrderEquipment,
  Attachment,
} from '~/types/service-order'
import { usePermissions } from '~/lib/use-permission-map'
import { useLoggedUserInfo } from '~/composables/user/use-logged-user-info'
import { hotMapInstruction } from '~/utils/data-hot-service-instruction'
import { formatterDate, toBrDateTime } from '~/composables/utils/use-formatter-date'
import { useFileUpload } from '~/composables/utils/use-attachment-upload'
import { useToolApi } from '~/composables/api/use-tool-api'
import TemplateTextarea from '../template/template-textarea.vue'
import { ServiceTypeEnum } from '~/server/types/enums/service-type-color.enum'
import { createServiceOrderSchema, type ServiceOrderFormSchema } from '../../utils/schemas/service-order-schema'
import { CriticalLevelEnum } from '~/server/types/enums/critical-level.enum'
import { ActivityClassificationEnum } from '~/server/types/enums/activity-classification-enum'
import { cn } from '@/lib/utils'

import { type DateValue, CalendarDate, getLocalTimeZone } from '@internationalized/date'
import type TemplateCheckGridWithAttachment from '../template/template-check-grid-with-attachment.vue'
import type TemplateToolReturnCheck from '../template/template-tool-return-check.vue'
import { AttachmentTypeEnum } from '~/server/types/enums/attachment-type.enum'

const route = useRoute()

const { getServiceOrderById, duplicateBaixaSection, addObservation, getServiceOrderQuestion, revalidateServiceOrder } =
  useServiceOrdersApi()
const { uploadFile, isLoading } = useFileUpload()

const areaId = route.query.areaId as string
const classification = route.query.activityClassification as ActivityClassificationEnum
const risksInOrder = route.query.risks as ServiceTypeEnum[]
const point = { x: Number(route.query.pointX), y: Number(route.query.pointY) }
const dialogDeleteAttachment = ref(false)
const dialogDeleteTool = ref(false)
const toolToDelete = ref<ServiceOrderEquipment | null>(null)
const searchCompany = ref('')

const hideDates = computed(() => {
  return classification === ActivityClassificationEnum.DESATIVACAO_TEMPORARIA_SISTEMA_INCENDIO
})

const hideOrLockDates = computed(() => {
  return (
    serviceOrderForm.value.activityClassification === ActivityClassificationEnum.DESATIVACAO_TEMPORARIA_SISTEMA_INCENDIO
  )
})

function handleOpenDeleteDialog(tool: ServiceOrderEquipment) {
  toolToDelete.value = tool
  dialogDeleteTool.value = true
}

async function onToolDeleted() {
  await refreshServiceOrder()
  dialogDeleteTool.value = false
}

const isServiceOrderCreated = ref(false)
const serviceOrderForm = ref<Partial<ServiceOrderFormSchema>>({
  primaryRequesterId: '',
  secondaryRequesterId: '',
  areaId: areaId,
  code: '',
  workShift: '',
  numberOfPeople: undefined,
  companies: [] as string[],
  serviceType: ServiceTypeEnum.A_QUENTE,
  criticalLevel: CriticalLevelEnum.NIVEL_1_EMITIR_PT_E_AST,
  expectedStartDate: undefined,
  expectedEndDate: undefined,
  latitude: String(point.y) || '0',
  longitude: String(point.x) || '0',
  description: '',
  activityClassification: classification || '',
  risksInvolved: risksInOrder,
})

const validateForm = (): boolean => {
  const result = createServiceOrderSchema.safeParse(serviceOrderForm.value)

  if (!result.success) {
    result.error.issues.forEach((issue) => {
      toast.error(issue.message)
    })
    return false
  }
  return true
}

const toolForm = ref({
  equipmentIds: [] as string[],
})
const observation = ref('')

const serviceOrderData = ref<ServiceOrder | null>(null)
const allQuestionAnswers = ref<QuestionAnswer[]>([])
const answersState = ref<Record<string, { value?: string | null; manualEntry?: string | null }>>({})
const modifiedQuestionIds = ref(new Set<string>())
const revalidationsToSave = ref<Map<number, RevalidatePayload>>(new Map())
const initialServiceOrderFormState = ref<string>('')
const operationCheckGridRef = ref<InstanceType<typeof TemplateCheckGridWithAttachment> | null>(null)
const utilizedCheckGridRef = ref<InstanceType<typeof TemplateCheckGridWithAttachment> | null>(null)
const pendingUploads = ref<{ id: string; file: File; expirationDate: string; type: string; section: string }[]>([])
const toolReturnCheckRef = ref<InstanceType<typeof TemplateToolReturnCheck> | null>(null)
const toolReturnPendingUploads = ref<{ file: File; type: string; section: string }[]>([])
const selectedAttachment = ref<Attachment | null>(null)

async function uploadPendingAttachments() {
  const allUploads = [
    ...(operationCheckGridRef.value?.getPendingUploads?.() ?? []),
    ...(utilizedCheckGridRef.value?.getPendingUploads?.() ?? []),
    ...(toolReturnCheckRef.value?.getPendingUploads?.() ?? []),
  ]
  if (!allUploads.length) return true

  for (const upload of allUploads) {
    try {
      await handleAttachmentUpload(upload)
    } catch (err) {
      console.error('Erro ao enviar anexo:', err)
      toast.error(`Falha ao enviar ${upload.file.name}`)
      return false
    }
  }

  operationCheckGridRef.value?.clearPendingUploads?.()
  utilizedCheckGridRef.value?.clearPendingUploads?.()
  toolReturnCheckRef.value?.clearPendingUploads?.()

  loadPendingUploads()
  return true
}

function loadPendingUploads() {
  const opUploads = operationCheckGridRef.value?.getPendingUploads?.() ?? []
  const utilUploads = utilizedCheckGridRef.value?.getPendingUploads?.() ?? []
  pendingUploads.value = [...opUploads, ...utilUploads]
}

function loadToolReturnPendingUploads() {
  const list = toolReturnCheckRef.value?.getPendingUploads?.() ?? []
  toolReturnPendingUploads.value = [...list]
}

function removePendingUpload(index: number) {
  const upload = pendingUploads.value[index]
  if (!upload) return

  pendingUploads.value.splice(index, 1)

  const removeFrom = upload.section === 'ANEXOS DA OPERAÇÃO' ? operationCheckGridRef.value : utilizedCheckGridRef.value

  removeFrom?.removePendingUpload(upload.id)
  loadPendingUploads()
}

function removeToolReturnPendingUpload(index: number) {
  const upload = toolReturnPendingUploads.value[index]
  toolReturnPendingUploads.value.splice(index, 1)
  toolReturnCheckRef.value?.removePendingUpload?.(upload.file.name)
  loadToolReturnPendingUploads()
}

onMounted(() => {
  loadPendingUploads()
  loadToolReturnPendingUploads()
})

watch(
  [() => operationCheckGridRef.value?.getPendingUploads?.(), () => utilizedCheckGridRef.value?.getPendingUploads?.()],
  () => {
    loadPendingUploads()
  },
  { deep: true },
)

watch(
  () => toolReturnCheckRef.value?.getPendingUploads?.(),
  () => {
    loadToolReturnPendingUploads()
  },
  { deep: true },
)

const isFormDirty = computed(() => {
  if (!isServiceOrderCreated.value) return false
  return initialServiceOrderFormState.value !== JSON.stringify(serviceOrderForm.value)
})

const signatureForm = ref({
  serviceOrderId: '',
  employeeId: '',
  url: '',
  type: '',
  section: '',
})

const uiRows = ref({
  revalidation: 0,
  requesting: 1,
  finishRequest: 1,
  people: 1,
  knowledge: 0,
})

const revalidacoes = computed(() =>
  (groupedSignatures.value.REVALIDACAO_DA_PT || [])
    .slice()
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
)

const emitentes = computed(() => revalidacoes.value.filter((s) => s.type === 'EMITENTE'))
const requisitantes = computed(() => revalidacoes.value.filter((s) => s.type === 'REQUISITANTE'))

// quantos pares completos existem (mesmo índice tem emitente e requisitante)
const completePairs = computed(() => Math.min(emitentes.value.length, requisitantes.value.length))

// total de linhas exibidas = pares completos + 1 linha vazia (próximo par)
// + o que o usuário adicionar manualmente via botão (+)
const revalidationRows = computed(() => {
  return Math.max(1, completePairs.value + 1 + uiRows.value.revalidation)
})

const revalidationRowsData = computed(() => {
  const total = revalidationRows.value
  return Array.from({ length: total }, (_, i) => ({
    emitente: emitentes.value[i] || null,
    requisitante: requisitantes.value[i] || null,
  }))
})

const knowledgeRows = computed(() => {
  const existingSignatures = groupedSignatures.value.CONHECIMENTO_DAS_AREAS?.length || 0
  return Math.max(1, existingSignatures + uiRows.value.knowledge)
})

const { role, isLoadingUser } = useLoggedUserInfo()

const isToolModalOpen = ref(false)
const isCompanyModalOpen = ref(false)
const areasApi = useAreasApi()
const companiesApi = useCompanyApi()
const employeesApi = useEmployeesApi()
const toolsApi = useToolApi()
const { data: areas } = areasApi.getAreas()
const {
  data: companies,
  refresh: refreshCompanies,
  pending: loadingCompanies,
} = companiesApi.getCompanies(searchCompany)
const { data: employees } = employeesApi.getEmployees()
const { data: tools, refresh: refreshTools } = toolsApi.getTools()

const availablePrimaryRequesters = computed(() => {
  if (!employees.value.data) return []
  return employees.value.data.filter((e) => e.id !== serviceOrderForm.value.secondaryRequesterId)
})

const availableSecondaryRequesters = computed(() => {
  if (!employees.value.data) return []
  return employees.value.data.filter((e) => e.id !== serviceOrderForm.value.primaryRequesterId)
})

function getEmployeeNameById(id: string) {
  if (!employees.value.data) return 'Desconhecido'
  return employees.value.data.find((e) => e.id === id)?.registration || 'Desconhecido'
}

function toggleCompanySelection(companyId: string) {
  if (!Array.isArray(serviceOrderForm.value.companies)) {
    serviceOrderForm.value.companies = []
  }
  const index = serviceOrderForm.value.companies.indexOf(companyId)
  if (index === -1) {
    serviceOrderForm.value.companies.push(companyId)
  } else {
    serviceOrderForm.value.companies.splice(index, 1)
  }
}

function toggleToolSelection(toolId: string) {
  const index = toolForm.value.equipmentIds.indexOf(toolId)
  if (index === -1) {
    toolForm.value.equipmentIds.push(toolId)
  } else {
    toolForm.value.equipmentIds.splice(index, 1)
  }
}

const getBaixaSignature = (baixa: any) => {
  return computed(() => {
    const signatureId = baixa?.baixaQuestao102?.[0]?.signatureId
    const list = groupedSignatures.value?.BAIXA_DA_PT || []

    if (!signatureId) return null

    return list.find((sig) => sig.id === signatureId) || null
  })
}

async function handleBaixaSigned() {
  await Promise.all([refreshServiceOrder(), refreshQuestions()])
}

const selectedTools = computed(() => {
  if (!tools.value || !toolForm.value.equipmentIds) {
    return []
  }
  return tools.value.filter((tool) => toolForm.value.equipmentIds.includes(tool.id))
})

function handleAnswerChange(payload: { id: string; value?: string | null; manualEntry?: string | null }) {
  answersState.value[payload.id] = {
    value: payload.value ?? null,
    manualEntry: payload.manualEntry ?? null,
  }
  modifiedQuestionIds.value.add(payload.id)
}

async function handleAddBaixa() {
  if (!serviceOrderId.value) {
    toast.error('ID da Ordem de Serviço não encontrado.')
    return
  }

  try {
    const result = await duplicateBaixaSection(serviceOrderId.value)
    if (result.message === 'successfully.') {
      toast.success('Nova seção de baixa adicionada com sucesso!')
      await refreshQuestions()
    } else {
      toast.error('Falha ao adicionar nova seção de baixa.')
    }
  } catch (error) {
    console.error('Erro ao duplicar seção de baixa:', error)
    toast.error('Ocorreu um erro no servidor. Tente novamente.')
  }
}

async function sendRevalidations() {
  if (revalidationsToSave.value.size === 0) return

  const promises = Array.from(revalidationsToSave.value.values()).map((payload) => {
    if (payload.revalidateAt && payload.employeeId && payload.signatureUrl) {
      return revalidateServiceOrder(payload)
    }
    return Promise.resolve(null)
  })

  try {
    const results = await Promise.all(promises)
    const successfulSaves = results.filter((r) => r?.statusCode === 200).length

    if (successfulSaves > 0) {
      toast.success(`${successfulSaves} revalidação(ões) salva(s) com sucesso!`)
      revalidationsToSave.value.clear()
      await refreshServiceOrder()
    }
  } catch (error) {
    toast.error('Erro ao salvar revalidação(ões).')
    console.error('Erro ao salvar revalidações:', error)
  }
}

const isAddingObservation = ref(false)

const handleAddObservation = async () => {
  if (isAddingObservation.value) return

  if (!observation.value.trim()) {
    toast.error('A observação não pode estar vazia.')
    return
  }
  if (!serviceOrderId.value) {
    toast.error('ID da Ordem de Serviço não encontrado.')
    return
  }

  isAddingObservation.value = true

  try {
    const result = await addObservation({ serviceOrderId: serviceOrderId.value, description: observation.value.trim() })
    if (result.id) {
      toast.success('Observação adicionada com sucesso!')
      observation.value = ''
      await refreshServiceOrder()
    } else {
      toast.error('Falha ao adicionar observação.')
    }
  } catch (error) {
    console.error('Erro ao adicionar observação:', error)
    toast.error('Ocorreu um erro no servidor. Tente novamente.')
  } finally {
    isAddingObservation.value = false
  }
}

const serviceOrderId = computed(() => route.params.id as string)

async function handleAttachmentUpload(payload: { file: File; expirationDate?: string; type: string; section: string }) {
  if (isLoading.value) return

  const result = await uploadFile({
    file: payload.file,
    serviceOrderId: serviceOrderId.value,
    expirationDate: payload?.expirationDate ?? '',
    section: payload.section as 'ANEXOS DA OPERAÇÃO' | 'ANEXOS A SEREM UTILIZADOS',
    type: payload.type,
  })

  if (result.success) {
    toast.success(`Arquivo para "${payload.type}" enviado com sucesso!`)
    await refreshServiceOrder()
  }
}

const {
  data: serviceOrderResponse,
  pending: isLoadingServiceOrder,
  refresh: refreshServiceOrder,
  execute: fetchServiceOrder,
  error,
} = getServiceOrderById(serviceOrderId)

const {
  data: questionsResponse,
  execute: fetchQuestions,
  refresh: refreshQuestions,
  error: questionsError,
} = getServiceOrderQuestion(serviceOrderId)

function loadServiceOrderAndQuestions() {
  if (serviceOrderId.value) {
    fetchServiceOrder()
    fetchQuestions()
  }
}

onMounted(() => {
  loadServiceOrderAndQuestions()
})

watch(serviceOrderResponse, (response) => {
  if (response && serviceOrderData.value) {
    serviceOrderData.value.attachments = response.attachments
    serviceOrderData.value.observations = response.observations
    serviceOrderData.value.signatures = response.signatures
    serviceOrderData.value.teams = response.teams
    serviceOrderData.value.serviceOrderSteps = response.serviceOrderSteps
    serviceOrderData.value.stepRejectionHistories = response.stepRejectionHistories
    serviceOrderData.value.equipments = response.equipments
  } else if (response) {
    serviceOrderData.value = response
  }
})

watch(questionsResponse, (response) => {
  if (response) {
    const newServiceOrder = response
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
      activityClassification: newServiceOrder.activityClassification,
      risksInvolved: newServiceOrder.risksInvolved,
    }

    initialServiceOrderFormState.value = JSON.stringify(serviceOrderForm.value)
    serviceOrderData.value = {
      ...(serviceOrderData.value || {}),
      ...newServiceOrder,
    }
    isServiceOrderCreated.value = true

    allQuestionAnswers.value = newServiceOrder.questionAnswers

    const initialAnswers: Record<string, { value?: string | null; manualEntry?: string | null }> = {}
    for (const questionAnswer of newServiceOrder.questionAnswers) {
      initialAnswers[questionAnswer.id] = {
        value: questionAnswer.answer,
        manualEntry: questionAnswer.metadata?.value ?? null,
      }
    }
    answersState.value = initialAnswers
  }
})

if (error.value || questionsError.value) {
  toast.error('Erro ao carregar dados da PT', {
    description: 'Por favor, verifique os dados e tente novamente.',
  })
}

const serviceHotForm = computed(() => {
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
    serviceOrderId: serviceOrderData.value?.id || '',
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

const startDateValue = computed<DateValue | undefined>({
  get() {
    if (!serviceOrderForm.value.expectedStartDate) return undefined
    const d = serviceOrderForm.value.expectedStartDate
    return new CalendarDate(d.getFullYear(), d.getMonth() + 1, d.getDate())
  },
  set(val) {
    if (val) {
      serviceOrderForm.value.expectedStartDate = val.toDate(getLocalTimeZone())
    } else {
      serviceOrderForm.value.expectedStartDate = undefined
    }
  },
})

const endDateValue = computed<DateValue | undefined>({
  get() {
    if (!serviceOrderForm.value.expectedEndDate) return undefined
    const d = serviceOrderForm.value.expectedEndDate
    return new CalendarDate(d.getFullYear(), d.getMonth() + 1, d.getDate())
  },
  set(val) {
    if (val) {
      serviceOrderForm.value.expectedEndDate = val.toDate(getLocalTimeZone())
    } else {
      serviceOrderForm.value.expectedEndDate = undefined
    }
  },
})

function handleAddRowRevalidation() {
  uiRows.value.revalidation += 1
}
function handleAddRowKnowledge() {
  uiRows.value.knowledge += 1
}

watch(
  () => serviceOrderData.value?.id,
  (newId) => {
    signatureForm.value.serviceOrderId = newId || ''
  },
)

// Ajusta automaticamente os anexos do campo 12 baseado no nível de criticidade (campo 8)
watch(
  () => serviceOrderForm.value.criticalLevel,
  (newLevel) => {
    if (!newLevel || !isServiceOrderCreated.value) return

    // Encontra as questões do campo 12 (Anexos a serem utilizados)
    const anexosQuestions = groupedQuestions.value.anexos || []

    anexosQuestions.forEach((q) => {
      const questionLabel = q.question?.question?.toUpperCase() || ''
      let shouldCheck = false

      // NÍVEL 1: apenas AST
      if (newLevel.includes('NÍVEL 1')) {
        shouldCheck = questionLabel.includes('AST') && !questionLabel.includes('LISTA')
      }
      // NÍVEL 2: AST + LISTA DE VERIFICAÇÕES
      else if (newLevel.includes('NÍVEL 2')) {
        shouldCheck =
          (questionLabel.includes('AST') && !questionLabel.includes('LISTA')) ||
          questionLabel.includes('LISTA DE VERIFICAÇÕES')
      }
      // NÍVEL 3: AST + LISTA DE VERIFICAÇÕES + APR
      else if (newLevel.includes('NÍVEL 3')) {
        shouldCheck =
          (questionLabel.includes('AST') && !questionLabel.includes('LISTA')) ||
          questionLabel.includes('LISTA DE VERIFICAÇÕES') ||
          questionLabel.includes('APR')
      }

      // Atualiza o estado da resposta
      answersState.value[q.id] = {
        value: String(shouldCheck),
        manualEntry: answersState.value[q.id]?.manualEntry ?? null,
      }
      modifiedQuestionIds.value.add(q.id)
    })
  },
)

const selectedAreaName = computed(
  () => areas.value.data.find((a) => a.id === serviceOrderForm.value.areaId)?.name || '',
)
const selectedCompanyNames = computed(() => {
  if (!companies.value || !(serviceOrderForm.value.companies ?? []).length) {
    return ''
  }
  return (serviceOrderForm.value.companies ?? [])
    .map((id) => companies.value.find((c) => c.id === id)?.name)
    .filter(Boolean)
    .join(', ')
})
const selectedPrimaryRequesterName = computed(
  () => employees.value?.data.find((e) => e.id === serviceOrderForm.value.primaryRequesterId)?.name || '',
)
const selectedSecondaryRequesterName = computed(
  () => employees.value?.data.find((e) => e.id === serviceOrderForm.value.secondaryRequesterId)?.name || '',
)

const groupedQuestions = computed(() => {
  const groups: Record<string, QuestionAnswer[]> = {}
  const sectionMap: Record<string, string> = {
    'AVALIAÇÃO DO EQUIPAMENTO / AMBIENTE': 'avaliacaoAmbiente',
    'ANEXOS DA OPERAÇÃO': 'anexosOperacao',
    'PLANEJAMENTO DA TAREFA / IDENTIFICAÇÇÃO DOS RISCOS': 'planejamentoRisco',
    'PROTEÇÕES NECESSÁRIAS / PROVIDÊNCIAS': 'protecoesNecessarias',
    'OUTRAS PROVIDÊNCIAS / VERIFICAÇÕES': 'outrasProvidencias',
    'NECEDDIDADE DO USO DE EPI': 'usoEpi',
    'DECLARAÇÃO DOS EMITENTES': 'declaracaoEmitentes',
    'ANEXOS A SEREM UTILIZADOS': 'anexos',
    'BAIXA / ENCERRAMENTO PT': 'baixaEncerramento',
    'NOME(S) DOS EXECUTANTES ENVOLVIDOS NO SERVIÇO': 'executantes',
  }

  for (const questionAnswer of allQuestionAnswers.value) {
    const sectionKey = sectionMap[questionAnswer.question?.sectionType]
    if (sectionKey) {
      if (!groups[sectionKey]) groups[sectionKey] = []
      groups[sectionKey].push(questionAnswer)
    }
  }

  for (const key in groups) {
    groups[key].sort((a, b) => (a.question?.order || 0) - (b.question?.order || 0))
  }

  const baixasQuestions = allQuestionAnswers.value.filter((q) => q.question?.sectionType === 'BAIXA / ENCERRAMENTO PT')

  const baixasGroupedBySubSection = baixasQuestions.reduce(
    (acc, questionAnswer) => {
      const subSection = questionAnswer.subSection || 1
      if (!acc[subSection]) {
        acc[subSection] = {
          subSection,
          questoes: [],
        }
      }
      acc[subSection].questoes.push(questionAnswer)
      return acc
    },
    {} as Record<number, { subSection: number; questoes: QuestionAnswer[] }>,
  )

  groups.baixas = Object.values(baixasGroupedBySubSection)
    .sort((a, b) => a.subSection - b.subSection)
    .map((baixaGroup) => {
      const lowGeneral = baixaGroup.questoes
      const excludeIds = [102, 101, 100]
      return {
        ...baixaGroup,
        baixaVerificacoes: lowGeneral.filter((q) => !excludeIds.includes(q.question.order)),
        baixaQuestao102: lowGeneral.filter((q) => q.question.order === 100),
        baixaQuestao103: lowGeneral.filter((q) => q.question.order === 101),
        baixaQuestao104: lowGeneral.filter((q) => q.question.order === 102),
      }
    })

  const lowGeneral = groups.baixaEncerramento || []
  const excludeIds = [103, 104, 105, 106]
  groups.baixaVerificacoes = lowGeneral.filter((q) => !excludeIds.includes(q.question.order))
  groups.baixaQuestao102 = lowGeneral.filter((q) => q.question.order === 103)
  groups.baixaQuestao103 = lowGeneral.filter((q) => q.question.order === 104)
  groups.baixaQuestao104 = lowGeneral.filter((q) => q.question.order === 105)
  groups.questao21 = allQuestionAnswers.value.filter((q) => q.question.order === 106)

  return groups
})

const visibleBaixaSection = computed(() => {
  if (!groupedQuestions.value.baixas || groupedQuestions.value.baixas.length === 0) {
    return []
  }

  return groupedQuestions.value.baixas.slice(-1)
})

const toolReturnAttachments = computed(() => {
  const list = serviceOrderData.value?.attachments ?? []
  return list.filter((attachment) => {
    return attachment.type.includes('DEVOLUÇÃO')
  })
})

const currentStepName = computed(() => {
  if (!serviceOrderData.value?.serviceOrderSteps) return null
  const currentStep = serviceOrderData.value.serviceOrderSteps.find((step) => step.isCurrent)
  return currentStep?.step.name ?? null
})

const isFinishedService = computed(() => serviceOrderData.value?.status === 'FINALIZADA')

const permissions = usePermissions(role, serviceOrderData, isLoadingUser, isFinishedService)

function validateAttachmentsSection(): boolean {
  const attachmentSections = [
    ...(groupedQuestions.value.anexosOperacao || []),
    ...(groupedQuestions.value.anexos || []),
  ]
  const uploadedAttachments = serviceOrderData.value?.attachments || []

  for (const question of attachmentSections) {
    if (question.question?.question === 'SERVIÇO EM ESPAÇO CONFINADO - (ANEXO C)') {
      continue
    }

    const answer = answersState.value[question.id]
    const isChecked = String(answer?.value).trim().toLowerCase() === 'true'

    if (isChecked) {
      const questionLabel = question.question?.question ?? ''
      const hasAttachment = uploadedAttachments.some((att) => att.type === questionLabel)

      if (!hasAttachment) {
        toast.error(`É obrigatório anexar um arquivo para "${questionLabel}" antes de prosseguir.`)
        return false
      }
    }
  }

  return true
}

function validateStep2Answers(): boolean {
  const isOperationalInStep2 = role.value === 'OPERATIONAL' && currentStepName.value === 'Etapa 2'

  if (!isOperationalInStep2) {
    return true
  }

  const sectionsToValidate = [...(groupedQuestions.value.avaliacaoAmbiente || [])]

  if (sectionsToValidate.length === 0) {
    return true
  }

  for (const question of sectionsToValidate) {
    const answer = answersState.value[question.id]
    if (answer?.value === null || answer?.value === undefined || answer?.value === '') {
      toast.error(
        `Por favor, responda todas as questões das seções 10 e 11 antes de aprovar. A questão "${question.question.question}" não foi respondida.`,
      )
      return false
    }
  }

  return true
}

function resetModificationState() {
  modifiedQuestionIds.value.clear()
}

function clearSelectedTools() {
  toolForm.value.equipmentIds = []
}

function getServiceOrderId() {
  if (!serviceOrderData.value?.id) {
    return null
  }

  return serviceOrderData.value.id
}

function openDeleteDialog(att: Attachment) {
  selectedAttachment.value = att
  dialogDeleteAttachment.value = true
}

defineExpose({
  getServiceOrderId,
  serviceOrderForm,
  serviceOrderData,
  serviceHotForm,
  toolForm,
  refreshServiceOrder,
  resetModificationState,
  clearSelectedTools,
  permissions,
  sendRevalidations,
  validateForm,
  isFormDirty,
  validateStep2Answers,
  validateAttachmentsSection,
  uploadPendingAttachments,
})
</script>

<template>
  <TemplateRoot>
    <TemplateSheet>
      <template #thead>
        <TemplateRow class="flex">
          <TemplateRowCell>
            <img src="public/logo-granel.jpeg" alt="Logo" class="h-20 w-20" />
          </TemplateRowCell>
          <TemplateRowCell class="flex-1" title centered>
            <TemplateRowCellText title class="text-sm"> permissão para trabalho </TemplateRowCellText>
            <TemplateRowCellText title class="text-sm"> serviço a quente </TemplateRowCellText>
          </TemplateRowCell>
          <TemplateRowCell centered>
            <TemplateRowCellText title class="flex min-w-23 justify-center text-sm">
              {{ serviceOrderData && serviceOrderData?.number }}
            </TemplateRowCellText>
          </TemplateRowCell>
        </TemplateRow>
      </template>
      <template #tbody>
        <TemplateRow class="flex">
          <TemplateRowCell class="flex-1 text-xs">
            <TemplateRowCellText class="h-full min-h-0" title as="label" for="area"> 1. Área </TemplateRowCellText>
            {{ selectedAreaName }}
          </TemplateRowCell>
          <TemplateRowCell>
            <TemplateRowCellText title> 3. nota os nº </TemplateRowCellText>
            <TemplateTextarea
              id="code"
              v-model="serviceOrderForm.code"
              :disabled="!permissions.canEditInitialHeader.value"
            />
          </TemplateRowCell>
          <TemplateRowCell>
            <TemplateRowCellText title> 4. turno </TemplateRowCellText>
            <TemplateTextarea
              id="workShift"
              v-model="serviceOrderForm.workShift"
              :disabled="!permissions.canEditInitialHeader.value"
            />
          </TemplateRowCell>
          <TemplateRowCell>
            <TemplateRowCellText title> 5. nº de pessoas </TemplateRowCellText>
            <TemplateTextarea
              id="numberOfPeople"
              v-model.number="serviceOrderForm.numberOfPeople"
              :disabled="!permissions.canEditInitialHeader.value"
            />
          </TemplateRowCell>
        </TemplateRow>
        <TemplateRow class="flex">
          <TemplateRowCell v-if="!hideDates" class="max-w-[240px] flex-[1] overflow-hidden">
            <TemplateRowCellText title class="h-full cursor-pointer">2. Data de inicio</TemplateRowCellText>
            <UiPopover v-if="permissions.canEditInitialHeader.value">
              <UiPopoverTrigger as-child :disabled="!permissions.canEditInitialHeader.value">
                <UiButton
                  variant="outline"
                  :disabled="hideOrLockDates"
                  :class="
                    cn(
                      'w-full justify-start text-left font-normal',
                      !serviceOrderForm.expectedStartDate && 'text-muted-foreground',
                    )
                  "
                >
                  <CalendarIcon class="mr-2 h-4 w-4" />

                  {{
                    hideOrLockDates && !serviceOrderForm.expectedStartDate
                      ? 'A ser definida'
                      : serviceOrderForm.expectedStartDate
                        ? formatterDate.format(serviceOrderForm.expectedStartDate)
                        : 'Escolha uma data'
                  }}
                </UiButton>
              </UiPopoverTrigger>
              <UiPopoverContent class="w-auto p-0">
                <UiCalendar v-model="startDateValue" initial-focus locale="pt-BR" />
              </UiPopoverContent>
            </UiPopover>
            <div v-else>
              {{
                serviceOrderForm.expectedStartDate
                  ? formatterDate.format(serviceOrderForm.expectedStartDate)
                  : 'A ser definida'
              }}
            </div>
          </TemplateRowCell>
          <TemplateRowCell v-if="!hideDates" class="max-w-[240px] flex-[1] overflow-hidden">
            <TemplateRowCellText title class="h-full cursor-pointer">2.1 Data final</TemplateRowCellText>
            <UiPopover v-if="permissions.canEditInitialHeader.value">
              <UiPopoverTrigger as-child :disabled="!permissions.canEditInitialHeader.value">
                <UiButton
                  variant="outline"
                  :disabled="hideOrLockDates"
                  :class="
                    cn(
                      'w-full justify-start text-left font-normal',
                      !serviceOrderForm.expectedEndDate && 'text-muted-foreground',
                    )
                  "
                >
                  <CalendarIcon class="mr-2 h-4 w-4" />

                  {{
                    hideOrLockDates && !serviceOrderForm.expectedEndDate
                      ? 'A ser definida'
                      : serviceOrderForm.expectedEndDate
                        ? formatterDate.format(serviceOrderForm.expectedEndDate)
                        : 'Escolha uma data'
                  }}
                </UiButton>
              </UiPopoverTrigger>
              <UiPopoverContent class="w-auto p-0">
                <UiCalendar v-model="endDateValue" initial-focus locale="pt-BR" />
              </UiPopoverContent>
            </UiPopover>
            <div v-else>
              {{
                serviceOrderForm.expectedEndDate
                  ? formatterDate.format(serviceOrderForm.expectedEndDate)
                  : 'A ser definida'
              }}
            </div>
          </TemplateRowCell>
          <TemplateRowCell class="flex-[2]">
            <TemplateRowCellText title as="label" for="emergency-or-critical">Classificação</TemplateRowCellText>
            <div class="flex h-full min-h-0 max-w-50 flex-col justify-center">
              <UiBadge v-if="serviceOrderForm.activityClassification" class="block max-w-100 truncate text-xs">{{
                serviceOrderForm.activityClassification
              }}</UiBadge>
            </div>
          </TemplateRowCell>
        </TemplateRow>
        <TemplateRow>
          <TemplateRowCell class="flex-1 overflow-hidden text-xs">
            <UiDropdownMenu>
              <UiDropdownMenuTrigger :disabled="!permissions.canEditInitialHeader.value" as-child>
                <TemplateRowCellText title class="h-full cursor-pointer">6. Empresa(s)</TemplateRowCellText>
              </UiDropdownMenuTrigger>
              <UiDropdownMenuContent class="w-56">
                <UiDropdownMenuLabel>Empresas</UiDropdownMenuLabel>
                <UiDropdownMenuSeparator />
                <div class="py-1">
                  <UiInput
                    v-model="searchCompany"
                    class="max-w-sm"
                    placeholder="Pesquisar por empresa..."
                    @keydown.stop
                    @keypress.stop
                    @keyup.stop
                  />
                </div>

                <div v-if="loadingCompanies" class="flex items-center justify-center p-2 text-xs">
                  <svg
                    class="text-primary mr-2 h-3 w-3 animate-spin"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path
                      class="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Buscando empresas...
                </div>
                <UiDropdownMenuSeparator />
                <UiDropdownMenuCheckboxItem
                  v-for="company in companies"
                  :key="company.id"
                  :checked="(serviceOrderForm.companies ?? []).includes(company.id)"
                  :disabled="!permissions.canEditInitialHeader.value"
                  @select="toggleCompanySelection(company.id)"
                >
                  {{ company.name }}
                </UiDropdownMenuCheckboxItem>
                <div v-if="!loadingCompanies && (!companies || !companies.length)" class="p-2 text-center text-xs">
                  Nenhuma empresa encontrada
                </div>
                <UiDropdownMenuSeparator />
                <UiDropdownMenuItem class="flex justify-center" @click="isCompanyModalOpen = true">
                  Outras
                </UiDropdownMenuItem>
              </UiDropdownMenuContent>
            </UiDropdownMenu>
            {{ selectedCompanyNames }}
          </TemplateRowCell>
          <TemplateRowCell class="flex-1 text-xs">
            <UiDropdownMenu>
              <UiDropdownMenuTrigger :disabled="!permissions.canEditInitialHeader.value" as-child>
                <TemplateRowCellText title class="h-full cursor-pointer">7. Primeiro requisitante</TemplateRowCellText>
              </UiDropdownMenuTrigger>
              <UiDropdownMenuContent class="w-56">
                <UiDropdownMenuRadioGroup v-model="serviceOrderForm.primaryRequesterId">
                  <template v-if="availablePrimaryRequesters">
                    <UiDropdownMenuRadioItem
                      v-for="employee in availablePrimaryRequesters"
                      :key="employee.id"
                      :disabled="!permissions.canEditInitialHeader.value"
                      :value="employee.id"
                    >
                      {{ employee.name }}
                    </UiDropdownMenuRadioItem>
                  </template>
                </UiDropdownMenuRadioGroup>
              </UiDropdownMenuContent>
            </UiDropdownMenu>
            {{ selectedPrimaryRequesterName || serviceOrderData?.primaryRequester.name }}
          </TemplateRowCell>
          <TemplateRowCell class="flex-1 text-xs">
            <UiDropdownMenu>
              <UiDropdownMenuTrigger :disabled="!permissions.canEditInitialHeader.value" as-child>
                <TemplateRowCellText title class="h-full cursor-pointer">7.1 Segundo requisitante</TemplateRowCellText>
              </UiDropdownMenuTrigger>
              <UiDropdownMenuContent class="w-56">
                <UiDropdownMenuRadioGroup v-model="serviceOrderForm.secondaryRequesterId">
                  <template v-if="availableSecondaryRequesters">
                    <UiDropdownMenuRadioItem
                      v-for="employee in availableSecondaryRequesters"
                      :key="employee.id"
                      :disabled="!permissions.canEditInitialHeader.value"
                      :value="employee.id"
                    >
                      {{ employee.name }}
                    </UiDropdownMenuRadioItem>
                  </template>
                </UiDropdownMenuRadioGroup>
              </UiDropdownMenuContent>
            </UiDropdownMenu>
            {{ selectedSecondaryRequesterName || serviceOrderData?.secondaryRequester.name }}
          </TemplateRowCell>
        </TemplateRow>
        <UiRadioGroup
          v-model="serviceOrderForm.criticalLevel"
          :disabled="!permissions.canEditInitialHeader.value"
          as-child
          class="flex"
          default-value="0"
        >
          <TemplateRow>
            <TemplateRowCell class="max-w-[160px]" title>
              <TemplateRowCellText title>8. Nível de criticidade do serviço</TemplateRowCellText>
            </TemplateRowCell>
            <TemplateRowCell centered class="flex-row gap-2 !px-3">
              <TemplateRadioGroupItem id="severity-1" value="NÍVEL 1 - EMITIR PT E AST" />
              <div>
                <TemplateRowCellText title class="text-center">Nível 1</TemplateRowCellText>
                <TemplateRowCellText>Emitir PT e AST</TemplateRowCellText>
              </div>
            </TemplateRowCell>
            <TemplateRowCell centered class="!flex-row gap-2 !px-3">
              <TemplateRadioGroupItem id="severity-2" value="NÍVEL 2 - EMITIR PT, LISTA DE VERIFICAÇÕES E AST" />
              <div>
                <TemplateRowCellText title class="text-center">Nível 2</TemplateRowCellText>
                <TemplateRowCellText>Emitir PT, Lista de verificações e AST</TemplateRowCellText>
              </div>
            </TemplateRowCell>
            <TemplateRowCell centered class="!flex-row gap-2 !px-3">
              <TemplateRadioGroupItem id="severity-3" value="NÍVEL 3 - EMITIR PT, LISTA DE VERIFICAÇÕES E AST E APR" />
              <div>
                <TemplateRowCellText title class="text-center">Nível 3</TemplateRowCellText>
                <TemplateRowCellText>Emitir PT, Lista de verificações, AST e APR</TemplateRowCellText>
              </div>
            </TemplateRowCell>
          </TemplateRow>
        </UiRadioGroup>
        <TemplateRow>
          <TemplateRowCell centered class="flex-1" title>
            <TemplateRowCellText title>
              9. descrição detalhada do serviço / local do serviço / ferramentas que serão utilizadas
            </TemplateRowCellText>
          </TemplateRowCell>
        </TemplateRow>
        <TemplateRow>
          <TemplateRowCell class="flex-1">
            <TemplateTextarea
              id="description"
              v-model="serviceOrderForm.description"
              :disabled="!permissions.canEditDescriptionAndTools.value"
            />
          </TemplateRowCell>
        </TemplateRow>

        <TemplateRow v-if="isLoadingServiceOrder">
          <TemplateRowCell class="flex-1 p-4 text-center">
            <TemplateRowCellText>Carregando questões da PT...</TemplateRowCellText>
          </TemplateRowCell>
        </TemplateRow>

        <template v-if="isServiceOrderCreated">
          <TemplateRow>
            <TemplateRowCell class="flex-1 flex-col !items-start">
              <UiDropdownMenu>
                <UiDropdownMenuTrigger
                  :disabled="!permissions.canEditDescriptionAndTools.value"
                  class="w-full"
                  as-child
                >
                  <TemplateRowCellText title>9.1 Ferramentas que serão utilizadas</TemplateRowCellText>
                </UiDropdownMenuTrigger>
                <UiDropdownMenuContent>
                  <UiDropdownMenuLabel>Selecione as ferramentas</UiDropdownMenuLabel>
                  <UiDropdownMenuSeparator />
                  <template v-for="tool in tools || []" :key="tool.id">
                    <UiDropdownMenuCheckboxItem
                      :checked="toolForm.equipmentIds.includes(tool?.id)"
                      :disabled="!permissions.canEditDescriptionAndTools.value"
                      @select.prevent="toggleToolSelection(tool.id)"
                    >
                      {{ tool.name + ' - ' + tool.code }}
                    </UiDropdownMenuCheckboxItem>
                  </template>
                  <UiDropdownMenuSeparator />
                  <UiDropdownMenuItem class="flex justify-center" @click="isToolModalOpen = true">
                    Outras
                  </UiDropdownMenuItem>
                </UiDropdownMenuContent>
              </UiDropdownMenu>
              <template v-if="serviceOrderData?.equipments && serviceOrderData?.equipments.length > 0">
                <div class="mb-2 flex flex-wrap gap-2">
                  <UiBadge v-for="tool in serviceOrderData.equipments" :key="tool.id" class="cursor-pointer">
                    <UiButton
                      v-if="permissions.canEditDescriptionAndTools.value"
                      variant="destructive"
                      size="icon"
                      class="max-h-4 max-w-4 cursor-pointer p-3 transition-colors hover:bg-red-700"
                      @click.prevent="handleOpenDeleteDialog(tool)"
                    >
                      <XIcon class="size-3" />
                    </UiButton>
                    {{ tool.equipment?.name }}<span v-if="tool.equipment?.code"> - {{ tool.equipment.code }}</span>
                  </UiBadge>
                </div>
              </template>
              <div class="flex flex-wrap gap-2">
                <UiBadge
                  v-for="tool in selectedTools"
                  :key="tool.id"
                  class="cursor-pointer transition-colors hover:bg-red-500"
                  @click="toggleToolSelection(tool.id)"
                >
                  {{ tool.name }}
                </UiBadge>
              </div>
            </TemplateRowCell>
          </TemplateRow>

          <ServicesAppDialogDeletionTool
            v-if="permissions.canEditDescriptionAndTools.value && toolToDelete"
            v-model:open="dialogDeleteTool"
            :tool="toolToDelete"
            @confirm-delete="onToolDeleted"
          />

          <TemplateRow>
            <td class="flex flex-1 flex-col">
              <TemplateRowCell as="div" title>
                <TemplateRowCellText centered title>10. avaliação do equipamento / ambiente</TemplateRowCellText>
              </TemplateRowCell>
              <div class="flex h-full">
                <TemplateCheckTable
                  :items="
                    (groupedQuestions.avaliacaoAmbiente || [])
                      .slice(0, Math.ceil((groupedQuestions.avaliacaoAmbiente || []).length / 2))
                      .map((q) => ({
                        id: q.id,
                        label: q.question?.question ?? '',
                        value: answersState[q.id]?.value as any,
                        hasManualEntry: !!q.question?.hasManualEntry,
                        manualEntry: answersState[q.id]?.manualEntry ?? '',
                      }))
                  "
                  class="flex-1"
                  :disabled="!permissions.canEditEquipmentEvaluation.value"
                  @change="handleAnswerChange"
                />
                <TemplateCheckTable
                  :items="
                    (groupedQuestions.avaliacaoAmbiente || [])
                      .slice(Math.ceil((groupedQuestions.avaliacaoAmbiente || []).length / 2))
                      .map((q) => ({
                        id: q.id,
                        label: q.question?.question ?? '',
                        value: answersState[q.id]?.value as any,
                        hasManualEntry: !!q.question?.hasManualEntry,
                        manualEntry: answersState[q.id]?.manualEntry ?? '',
                      }))
                  "
                  class="flex-1"
                  :disabled="!permissions.canEditEquipmentEvaluation.value"
                  @change="handleAnswerChange"
                />
              </div>
            </td>
            <td class="flex max-w-[40%] flex-1 flex-col">
              <TemplateRowCell as="div" title>
                <TemplateRowCellText title centered>11. Anexos da operação</TemplateRowCellText>
              </TemplateRowCell>
              <TemplateRowCell class="flex-1 flex-row flex-wrap">
                <TemplateCheckGridWithAttachment
                  ref="operationCheckGridRef"
                  section="ANEXOS DA OPERAÇÃO"
                  class="grid grid-cols-1 gap-y-2"
                  :items="
                    (groupedQuestions.anexosOperacao || []).map((q) => ({
                      id: q.id,
                      label: q.question?.question ?? '',
                      checked: String(answersState[q.id]?.value).trim().toLowerCase() === 'true',
                      hasManualEntry: !!q.question?.hasManualEntry,
                      manualEntry: answersState[q.id]?.manualEntry ?? '',
                    }))
                  "
                  :disabled="!permissions.canEditOperationAttachments.value"
                  @change="handleAnswerChange"
                  @upload="handleAttachmentUpload"
                />
              </TemplateRowCell>
            </td>
          </TemplateRow>

          <TemplateRow>
            <TemplateRowCell title class="flex-1">
              <TemplateRowCellText title centered>12. Anexos a serem utilizados</TemplateRowCellText>
            </TemplateRowCell>
          </TemplateRow>
          <TemplateRow class="flex-1">
            <TemplateRowCell class="flex-1 flex-row flex-wrap">
              <TemplateCheckGridWithAttachment
                ref="utilizedCheckGridRef"
                section="ANEXOS A SEREM UTILIZADOS"
                :items="
                  (groupedQuestions.anexos || []).map((q) => ({
                    id: q.id,
                    label: q.question?.question ?? '',
                    checked: String(answersState[q.id]?.value).trim().toLowerCase() === 'true',
                    hasManualEntry: !!q.question?.hasManualEntry,
                    manualEntry: answersState[q.id]?.manualEntry ?? '',
                  }))
                "
                :disabled="!permissions.canEditMaintenanceAttachments.value"
                @change="handleAnswerChange"
                @upload="handleAttachmentUpload"
              />
            </TemplateRowCell>
          </TemplateRow>

          <TemplateRow v-if="pendingUploads.length" class="no-print">
            <TemplateRowCell class="flex-1 !items-start">
              <TemplateRowCellText title centered>Anexos pendentes para envio</TemplateRowCellText>

              <div class="flex w-full flex-wrap items-center gap-4 pt-2">
                <div
                  v-for="(upload, idx) in pendingUploads"
                  :key="idx"
                  class="relative flex items-center gap-2 rounded border p-2 shadow-sm transition-colors hover:bg-gray-50"
                >
                  <UiButton
                    variant="destructive"
                    size="icon"
                    class="absolute -top-2 -right-2 max-h-4 max-w-4 cursor-pointer p-3 transition-colors hover:bg-red-700"
                    @click="removePendingUpload(idx)"
                  >
                    <XIcon class="size-3" />
                  </UiButton>

                  <Paperclip class="h-5 w-5 flex-shrink-0" />
                  <div class="text-xs">
                    <p class="font-semibold">{{ upload.type }}</p>
                    <p v-if="upload.expirationDate" class="text-gray-500">
                      Expira em: {{ formatterDate.format(new Date(upload.expirationDate)) }}
                    </p>
                  </div>
                </div>
              </div>
            </TemplateRowCell>
          </TemplateRow>

          <TemplateRow v-if="serviceOrderData?.attachments?.length">
            <TemplateRowCell class="flex-1 !items-start">
              <TemplateRowCellText title centered>Documentos Anexados</TemplateRowCellText>
              <div class="flex w-full flex-wrap items-center gap-4 pt-2">
                <a
                  v-for="attachment in serviceOrderData.attachments"
                  :key="attachment.id"
                  :href="attachment.url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="relative flex cursor-pointer items-center gap-2 rounded border p-2 transition-colors hover:bg-gray-100"
                >
                  <UiButton
                    v-if="permissions.canEditMaintenanceAttachments.value"
                    variant="destructive"
                    size="icon"
                    class="absolute -top-2 -right-3 max-h-4 max-w-4 cursor-pointer p-3 transition-colors hover:bg-red-700"
                    @click.prevent="openDeleteDialog(attachment)"
                  >
                    <XIcon class="size-3" />
                  </UiButton>
                  <Paperclip class="h-5 w-5 flex-shrink-0" />
                  <div class="text-xs">
                    <p class="font-semibold">{{ attachment.type }}</p>
                    <p class="text-gray-500">
                      <template
                        v-if="
                          ![
                            AttachmentTypeEnum.LISTA_DE_VERIFICACOES,
                            AttachmentTypeEnum.SERVICO_EM_ESPACO_CONFINADO_ANEXO_C,
                          ].includes(attachment.type)
                        "
                      >
                        Expira em: {{ formatterDate.format(new Date(attachment.expirationDate)) }}
                      </template>
                    </p>
                  </div>
                </a>

                <ServicesAppDialogDeletionAttachment
                  v-if="selectedAttachment"
                  v-model="dialogDeleteAttachment"
                  :disabled="!permissions.canEditMaintenanceAttachments.value"
                  class="absolute -top-2 -right-3"
                  :attachment="selectedAttachment"
                  @confirm-delete="refreshServiceOrder"
                />
              </div>
            </TemplateRowCell>
          </TemplateRow>

          <TemplateRow>
            <td class="flex flex-1 flex-col">
              <TemplateRowCell as="div" title>
                <TemplateRowCellText title centered
                  >13. Planejamento da tarefa / Identificação dos riscos
                </TemplateRowCellText>
              </TemplateRowCell>
              <TemplateRowCell as="div" class="flex-1">
                <TemplateCheckGrid
                  :items="
                    (groupedQuestions.planejamentoRisco || []).map((q) => ({
                      id: q.id,
                      label: q.question?.question ?? '',
                      checked: String(answersState[q.id]?.value).trim().toLowerCase() === 'true',
                      hasManualEntry: !!q.question?.hasManualEntry,
                      manualEntry: answersState[q.id]?.manualEntry ?? '',
                    }))
                  "
                  :disabled="!permissions.canEditSecurityChecks.value"
                  @change="handleAnswerChange"
                />
              </TemplateRowCell>
            </td>
            <td class="flex flex-1 flex-col">
              <TemplateRowCell as="div" title>
                <TemplateRowCellText title centered> 14.Proteções necessárias / Providências </TemplateRowCellText>
              </TemplateRowCell>
              <TemplateRowCell as="div" class="flex-1">
                <TemplateCheckGrid
                  :items="
                    (groupedQuestions.protecoesNecessarias || []).map((q) => ({
                      id: q.id,
                      label: q.question?.question ?? '',
                      checked: String(answersState[q.id]?.value).trim().toLowerCase() === 'true',
                      hasManualEntry: !!q.question?.hasManualEntry,
                      manualEntry: answersState[q.id]?.manualEntry ?? '',
                    }))
                  "
                  :disabled="!permissions.canEditSecurityChecks.value"
                  @change="handleAnswerChange"
                />
              </TemplateRowCell>
            </td>
          </TemplateRow>

          <TemplateRow>
            <td class="flex flex-1 flex-col">
              <TemplateRowCell as="div" title>
                <TemplateRowCellText title centered> 15. Outras Providências / Verificações </TemplateRowCellText>
              </TemplateRowCell>
              <TemplateRowCell as="div" class="flex-1">
                <TemplateCheckGridDoubleInput
                  :items="
                    (groupedQuestions.outrasProvidencias || []).map((q) => ({
                      id: q.id,
                      label: q.question?.question ?? '',
                      checked: String(answersState[q.id]?.value).trim().toLowerCase() === 'true',
                      hasManualEntry: !!q.question?.hasManualEntry,
                      manualEntry: answersState[q.id]?.manualEntry ?? '',
                    }))
                  "
                  :disabled="!permissions.canEditSecurityChecks.value"
                  @change="handleAnswerChange"
                />
              </TemplateRowCell>
            </td>
            <td class="flex flex-1 flex-col">
              <TemplateRowCell as="div" title>
                <TemplateRowCellText title centered> 16. Necessidade do uso de epi </TemplateRowCellText>
              </TemplateRowCell>
              <TemplateRowCell as="div" class="flex-1">
                <TemplateCheckGrid
                  :items="
                    (groupedQuestions.usoEpi || []).map((q) => ({
                      id: q.id,
                      label: q.question?.question ?? '',
                      checked: String(answersState[q.id]?.value).trim().toLowerCase() === 'true',
                      hasManualEntry: !!q.question?.hasManualEntry,
                      manualEntry: answersState[q.id]?.manualEntry ?? '',
                    }))
                  "
                  :disabled="!permissions.canEditSecurityChecks.value"
                  @change="handleAnswerChange"
                />
              </TemplateRowCell>
            </td>
          </TemplateRow>

          <div class="no-break">
            <TemplateRow>
              <td class="flex flex-1 flex-col">
                <TemplateRowCell as="div" class="flex-1 bg-[#D9222A] text-lg font-bold text-white uppercase">
                  <TemplateCheckGrid
                    class="grid-cols-1"
                    :items="
                      (groupedQuestions.declaracaoEmitentes || []).map((q) => ({
                        id: q.id,
                        label: '17. ' + (q.question?.question ?? ''),
                        checked: String(answersState[q.id]?.value).trim().toLowerCase() === 'true',
                        hasManualEntry: !!q.question?.hasManualEntry,
                        manualEntry: answersState[q.id]?.manualEntry ?? '',
                      }))
                    "
                    :disabled="!permissions.canEditEmitterDeclaration.value"
                    @change="handleAnswerChange"
                  />
                </TemplateRowCell>
              </td>
            </TemplateRow>

            <TemplateRow>
              <TemplateRowCell class="flex w-full flex-row border-none p-0">
                <div class="relative w-full">
                  <TemplateSignatureTable
                    :employee-data="employees.data"
                    :columns="['EMITENTE', 'REQUISITANTE']"
                    :service-order-id="serviceOrderData?.id || ''"
                    :rows="uiRows.requesting"
                    section="DECLARACAO_EMITENTE"
                    :primary-requesting="serviceOrderData?.primaryRequester"
                    :second-requesting="serviceOrderData?.secondaryRequester"
                    :disabled="!permissions.canEditEmitterDeclaration.value"
                    :signatures="groupedSignatures.DECLARACAO_EMITENTE || []"
                    :current-step="currentStepName"
                    @select-signature="handleSelectSignature"
                    @signature-saved="refreshServiceOrder"
                  />
                </div>
              </TemplateRowCell>
            </TemplateRow>
          </div>

          <TemplateRow>
            <TemplateRowCell title class="flex-1">
              <TemplateRowCellText title centered> 18. Revalidação da PT </TemplateRowCellText>
            </TemplateRowCell>
          </TemplateRow>
          <TemplateRow>
            <TemplateRowCell class="w-full border-none p-0">
              <div class="relative grid flex-1 grid-cols-4 items-center">
                <UiButton
                  variant="outline"
                  class="no-print absolute top-1/2 -right-5 -translate-y-1/2"
                  :disabled="!permissions.canEditRevalidation.value"
                  @click="handleAddRowRevalidation"
                >
                  <PlusCircle :size="22" />
                </UiButton>
                <template v-for="(row, idx) in revalidationRowsData" :key="idx">
                  <TemplateRevalidationInput
                    :employee-data="employees.data"
                    label="Emitente"
                    section="REVALIDACAO_DA_PT"
                    type="EMITENTE"
                    :signature="row.emitente"
                    :disabled="!permissions.canEditRevalidation.value"
                    :service-order-id="serviceOrderData?.id || ''"
                    :cycle-index="idx + 1"
                    @revalidated="refreshServiceOrder"
                  />
                  <TemplateRevalidationInput
                    :employee-data="employees.data"
                    label="Requisitante"
                    section="REVALIDACAO_DA_PT"
                    type="REQUISITANTE"
                    :signature="row.requisitante"
                    :disabled="!permissions.canEditRevalidation.value"
                    :service-order-id="serviceOrderData?.id || ''"
                    :cycle-index="idx + 1"
                    @revalidated="refreshServiceOrder"
                  />
                </template>
              </div>
            </TemplateRowCell>
          </TemplateRow>

          <div v-if="currentStepName !== 'Etapa de Revalidação'" class="no-break">
            <TemplateRow class="relative">
              <TemplateRowCell title class="flex-1">
                <TemplateRowCellText title centered> 19. Baixa (Encerramento) da PT </TemplateRowCellText>
              </TemplateRowCell>
              <UiButton
                variant="outline"
                class="no-print absolute top-1/2 -right-5 -translate-y-1/2"
                :disabled="!permissions.canEditServiceClosure.value"
                @click="handleAddBaixa"
              >
                <PlusCircle :size="22" />
              </UiButton>
            </TemplateRow>

            <div class="no-print">
              <template v-for="(baixa, index) in groupedQuestions.baixas" :key="baixa.subSection">
                <TemplateRow>
                  <TemplateRowCell title class="flex-1 p-0">
                    <TemplateRowCellText title class="bg-white p-0 text-black">
                      {{ `19.${index + 1} Verificações para entrega dos serviços` }}
                    </TemplateRowCellText>
                  </TemplateRowCell>
                </TemplateRow>
                <TemplateRow>
                  <TemplateRowCell class="grid grid-cols-3 grid-rows-1 border-none p-0">
                    <TemplateCheckTable
                      :items="
                        (baixa.baixaVerificacoes || [])
                          .slice(0, Math.ceil((baixa.baixaVerificacoes || []).length / 2))
                          .map((q) => ({
                            id: q.id,
                            label: q.question?.question ?? '',
                            value: answersState[q.id]?.value as any,
                            hasManualEntry: !!q.question?.hasManualEntry,
                            manualEntry: answersState[q.id]?.manualEntry ?? '',
                          }))
                      "
                      class="flex-1"
                      :disabled="!permissions.canEditServiceClosure.value"
                      @change="handleAnswerChange"
                    />
                    <TemplateCheckTable
                      :items="
                        (baixa.baixaVerificacoes || [])
                          .slice(Math.ceil((baixa.baixaVerificacoes || []).length / 2))
                          .map((q) => ({
                            id: q.id,
                            label: q.question?.question ?? '',
                            value: answersState[q.id]?.value as any,
                            hasManualEntry: !!q.question?.hasManualEntry,
                            manualEntry: answersState[q.id]?.manualEntry ?? '',
                          }))
                      "
                      class="flex-1"
                      :disabled="!permissions.canEditServiceClosure.value"
                      @change="handleAnswerChange"
                    />

                    <div class="flex w-full flex-col gap-4">
                      <!-- Campo de horário e texto acima -->
                      <div class="flex flex-row items-center gap-4">
                        <div class="w-full flex-none">
                          <TemplateDateInput
                            label="Às"
                            :items="
                              (baixa.baixaQuestao102 || []).map((q) => ({
                                id: q.id,
                                label: q.question?.question ?? '',
                                value: answersState[q.id]?.value ?? '',
                              }))
                            "
                            :disabled="!permissions.canEditServiceClosure.value"
                            @change="handleAnswerChange"
                          />
                        </div>
                      </div>

                      <!-- Assinatura abaixo centralizada -->
                      <div class="mx-10 flex justify-start">
                        <TemplateSignatureLow
                          :employee-data="employees.data"
                          label=""
                          section="BAIXA_DA_PT"
                          type="REALIZOU_A_BAIXA"
                          :signature="getBaixaSignature(baixa).value"
                          :disabled="!permissions.canEditRevalidation.value"
                          :service-order-id="serviceOrderData?.id || ''"
                          :answer-question-id="baixa.baixaQuestao102?.[0]?.id || ''"
                          @baixa-signed="handleBaixaSigned"
                        />
                      </div>
                    </div>
                  </TemplateRowCell>
                </TemplateRow>
                <TemplateRow>
                  <TemplateRowCell class="flex w-full flex-row px-5 py-1">
                    <TemplateCheckGrid
                      class="flex flex-1 flex-row text-nowrap"
                      is-confirm
                      :items="
                        (baixa.baixaQuestao103 || []).map((q) => {
                          const answer = answersState[q.id]?.value
                          return {
                            id: q.id,
                            label: q.question?.question ?? '',
                            checked:
                              answer === null || answer === undefined
                                ? undefined
                                : String(answer).trim().toLowerCase() === 'true',
                          }
                        })
                      "
                      :disabled="!permissions.canEditServiceClosure.value"
                      @change="handleAnswerChange"
                    />
                    <TemplateDateInput
                      class="border-none"
                      :items="
                        (baixa.baixaQuestao104 || []).map((q) => ({
                          id: q.id,
                          label: q.question?.question ?? '',
                          value: answersState[q.id]?.value ?? '',
                        }))
                      "
                      :disabled="!permissions.canEditServiceClosure.value"
                      @change="handleAnswerChange"
                    />
                  </TemplateRowCell>
                </TemplateRow>
              </template>
            </div>

            <div class="print-only">
              <template v-for="baixa in visibleBaixaSection" :key="`print-${baixa.subSection}`">
                <TemplateRow>
                  <TemplateRowCell title class="flex-1 p-0">
                    <TemplateRowCellText title class="bg-white p-0 text-black">
                      {{ `19.${groupedQuestions.baixas.length} Verificações para entrega dos serviços` }}
                    </TemplateRowCellText>
                  </TemplateRowCell>
                </TemplateRow>
                <TemplateRow>
                  <TemplateRowCell class="grid grid-cols-3 grid-rows-1 border-none p-0">
                    <TemplateCheckTable
                      :items="
                        (baixa.baixaVerificacoes || [])
                          .slice(0, Math.ceil((baixa.baixaVerificacoes || []).length / 2))
                          .map((q) => ({
                            id: q.id,
                            label: q.question?.question ?? '',
                            value: answersState[q.id]?.value as any,
                            hasManualEntry: !!q.question?.hasManualEntry,
                            manualEntry: answersState[q.id]?.manualEntry ?? '',
                          }))
                      "
                      class="flex-1"
                      @change="handleAnswerChange"
                    />
                    <TemplateCheckTable
                      :items="
                        (baixa.baixaVerificacoes || [])
                          .slice(Math.ceil((baixa.baixaVerificacoes || []).length / 2))
                          .map((q) => ({
                            id: q.id,
                            label: q.question?.question ?? '',
                            value: answersState[q.id]?.value as any,
                            hasManualEntry: !!q.question?.hasManualEntry,
                            manualEntry: answersState[q.id]?.manualEntry ?? '',
                          }))
                      "
                      class="flex-1"
                      @change="handleAnswerChange"
                    />
                    <TemplateDateInput
                      label="Às"
                      :items="
                        (baixa.baixaQuestao102 || []).map((q) => ({
                          id: q.id,
                          label: q.question?.question ?? '',
                          value: answersState[q.id]?.value ?? '',
                        }))
                      "
                      @change="handleAnswerChange"
                    />
                  </TemplateRowCell>
                </TemplateRow>
                <TemplateRow>
                  <TemplateRowCell class="flex w-full flex-row px-5 py-1">
                    <TemplateCheckGrid
                      class="flex flex-1 flex-row text-nowrap"
                      is-confirm
                      :items="
                        (baixa.baixaQuestao103 || []).map((q) => {
                          const answer = answersState[q.id]?.value
                          return {
                            id: q.id,
                            label: q.question?.question ?? '',
                            checked:
                              answer === null || answer === undefined
                                ? undefined
                                : String(answer).trim().toLowerCase() === 'true',
                          }
                        })
                      "
                      @change="handleAnswerChange"
                    />
                    <TemplateDateInput
                      class="border-none"
                      :items="
                        (baixa.baixaQuestao104 || []).map((q) => ({
                          id: q.id,
                          label: q.question?.question ?? '',
                          value: answersState[q.id]?.value ?? '',
                        }))
                      "
                      @change="handleAnswerChange"
                    />
                  </TemplateRowCell>
                </TemplateRow>
              </template>
            </div>
          </div>

          <TemplateRow v-if="currentStepName !== 'Etapa de Revalidação'">
            <TemplateRowCell class="flex w-full flex-row border-none p-0">
              <div class="relative w-full">
                <TemplateSignatureTable
                  :employee-data="employees.data"
                  :columns="['EMITENTE', 'REQUISITANTE']"
                  :rows="uiRows.finishRequest"
                  section="BAIXA_DA_PT"
                  :primary-requesting="serviceOrderData?.primaryRequester"
                  :second-requesting="serviceOrderData?.secondaryRequester"
                  :disabled="!permissions.canEditServiceClosure.value"
                  :signatures="groupedSignatures.BAIXA_DA_PT || []"
                  :current-step="currentStepName"
                  :service-order-id="serviceOrderData?.id || ''"
                  @select-signature="handleSelectSignature"
                  @signature-saved="refreshServiceOrder"
                />
              </div>
            </TemplateRowCell>
          </TemplateRow>

          <TemplateRow v-if="currentStepName !== 'Etapa de Revalidação'">
            <TemplateRowCell title class="flex w-full flex-row">
              <TemplateRowCellText title centered>20. Anexo de devolução de equipamento </TemplateRowCellText>
            </TemplateRowCell>
          </TemplateRow>
          <TemplateRow v-if="currentStepName !== 'Etapa de Revalidação'">
            <TemplateRowCell class="flex-1 p-0">
              <TemplateToolReturnCheck
                ref="toolReturnCheckRef"
                section="DEVOLUÇÃO DAS FERRAMENTAS"
                :disabled="!permissions.canEditEquipmentReturn.value"
                :attachments="toolReturnAttachments"
                @upload="handleAttachmentUpload"
              />
              <div v-if="toolReturnPendingUploads.length" class="no-print flex w-full flex-wrap items-center gap-4 p-2">
                <div
                  v-for="(upload, idx) in toolReturnPendingUploads"
                  :key="idx"
                  class="relative flex items-center gap-2 rounded border p-2 shadow-sm transition-colors hover:bg-gray-50"
                >
                  <UiButton
                    variant="destructive"
                    size="icon"
                    class="absolute -top-2 -right-2 max-h-4 max-w-4 cursor-pointer p-3 transition-colors hover:bg-red-700"
                    @click="removeToolReturnPendingUpload(idx)"
                  >
                    <XIcon class="size-3" />
                  </UiButton>

                  <Paperclip class="h-5 w-5 flex-shrink-0" />
                  <div class="text-xs">
                    <p class="font-semibold">{{ upload.file.name }}</p>
                  </div>
                </div>
              </div>
              <div class="flex w-full flex-wrap items-center gap-4 p-2">
                <a
                  v-for="attachment in toolReturnAttachments"
                  :key="attachment.id"
                  :href="attachment.url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="relative flex cursor-pointer items-center gap-2 rounded border p-2 transition-colors hover:bg-gray-100"
                >
                  <Paperclip class="h-5 w-5 flex-shrink-0" />
                  <div class="text-xs">
                    <p class="font-semibold">{{ attachment.type }}</p>
                    <p class="text-gray-500">
                      Expira em: {{ formatterDate.format(new Date(attachment.expirationDate)) }}
                    </p>
                  </div>
                </a>
              </div>
            </TemplateRowCell>
          </TemplateRow>

          <TemplateRow>
            <TemplateRowCell title class="flex-1">
              <TemplateRowCellText title centered
                >21. Conhecimento da(s) área(s)/ serviço(s) envolvida(s) /afetada(s)
              </TemplateRowCellText>
            </TemplateRowCell>
          </TemplateRow>
          <TemplateRow>
            <TemplateRowCell class="w-full border-none p-0">
              <div class="relative grid flex-1 grid-cols-3 items-center">
                <UiButton
                  variant="outline"
                  class="no-print absolute top-1/2 -right-5 -translate-y-1/2"
                  :disabled="!permissions.canEditAreaKnowledge.value"
                  @click="handleAddRowKnowledge"
                >
                  <PlusCircle :size="22" />
                </UiButton>
                <template v-for="row in knowledgeRows" :key="row">
                  <TemplateSignatureInput
                    :employee-data="employees.data"
                    label="Área e/ou Empresa"
                    width="100%"
                    section="CONHECIMENTO_DAS_AREAS"
                    :service-order-id="serviceOrderData?.id || ''"
                    :signature="(groupedSignatures.CONHECIMENTO_DAS_AREAS || [])[row - 1]"
                    type="AREA_OU_EMPRESA"
                    :allow-reject="true"
                    :disabled="!permissions.canEditAreaKnowledge.value"
                    @select-signature="handleSelectSignature"
                    @observation-saved="refreshServiceOrder"
                  />
                </template>
              </div>
            </TemplateRowCell>
          </TemplateRow>

          <div class="no-break">
            <TemplateRow class="flex flex-col">
              <TemplateRowCell title class="flex-1 bg-[#D9222A]">
                <TemplateRowCellText title centered>
                  22. Nome(s) dos Executantes Envolvidos no Serviço
                </TemplateRowCellText>
              </TemplateRowCell>
              <TemplateRowCell as="div" class="flex-1 bg-[#D9222A] text-lg font-bold text-white uppercase">
                <TemplateCheckGrid
                  class="grid-cols-1"
                  :items="
                    (groupedQuestions.executantes || []).map((q) => ({
                      id: q.id,
                      label: q.question?.question ?? '',
                      checked: String(answersState[q.id]?.value).trim().toLowerCase() === 'true',
                      hasManualEntry: !!q.question?.hasManualEntry,
                      manualEntry: answersState[q.id]?.manualEntry ?? '',
                    }))
                  "
                  :disabled="!permissions.canEditExecutants.value"
                  @change="handleAnswerChange"
                />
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
                  type-team="EXECUTANTE"
                  :disabled="!permissions.canEditExecutants.value"
                  :can-sign="permissions.canSignExecutants.value"
                  @employees-added="refreshServiceOrder"
                  @select-signature="handleSelectSignature"
                />
              </TemplateRowCell>
            </TemplateRow>
          </div>

          <TemplateRow>
            <TemplateRowCell class="flex flex-1 flex-col items-start">
              <TemplateRowCellText title as="label" for="observation"> 23. Observações </TemplateRowCellText>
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
              <TemplateTextarea
                id="observation"
                v-model="observation"
                class="no-print mt-2"
                :disabled="!permissions.canAddObservations.value"
                placeholder="Digite sua observação"
              />
              <UiButton
                class="no-print mt-2"
                variant="default"
                :disabled="!permissions.canAddObservations.value"
                @click="handleAddObservation"
              >
                {{ isAddingObservation ? 'Adicionando...' : 'Adicionar Observação' }}
              </UiButton>
            </TemplateRowCell>
          </TemplateRow>
        </template>

        <TemplateRow>
          <TemplateRowCell class="flex-1">
            <TemplateRowCellText centered title as="div" for="area">Tabela 1</TemplateRowCellText>
            <TemplateMapDanger />
          </TemplateRowCell>
        </TemplateRow>
        <TemplateRow>
          <TemplateRowCell class="flex-1">
            <TemplateRowCellText centered title as="div" for="area">Instruções de preenchimento</TemplateRowCellText>
          </TemplateRowCell>
        </TemplateRow>
        <TemplateRow>
          <TemplateRowCell class="flex-1 border-none p-0">
            <TemplateDescriptionTable :items="hotMapInstruction" />
          </TemplateRowCell>
        </TemplateRow>
      </template>
    </TemplateSheet>
    <ToolAppDialogToolRegister v-if="isToolModalOpen" v-model:open="isToolModalOpen" @tool-added="refreshTools" />
    <CompanyAppDialogCompanyRegister
      v-if="isCompanyModalOpen"
      v-model:open="isCompanyModalOpen"
      @company-added="refreshCompanies"
    />
  </TemplateRoot>
</template>

<style scoped>
.print-only {
  display: none;
}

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

  .print-only {
    display: block;
  }
}
</style>
