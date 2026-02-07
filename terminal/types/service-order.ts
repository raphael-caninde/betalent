import type { Area } from './area'
import type { Company } from './company'
import type { User } from './user'
import type { Employee } from './employee'
import type { ServiceTypeEnum } from '~/server/types/enums/service-type-color.enum'
import type { SignatureTypeEnum } from '~/server/types/enums/signature-type-enum'
import type { SignatureSectionEnum } from '~/server/types/enums/signature-section-enum'
import type { ActivityClassificationEnum } from '~/server/types/enums/activity-classification-enum'
import type { CriticalLevelEnum } from '~/server/types/enums/critical-level.enum'
import type { AttachmentTypeEnum } from '~/server/types/enums/attachment-type.enum'

export interface StepRejectionHistory {
  id: string
  createdAt: string
  reason: string
  rejectedBy: string
  rejectedByEmployee: User
  serviceOrderStepId: string
  step: Step
  updatedAt: string
}

export interface ServiceOrder {
  id: string
  createdAt: string
  updatedAt: string
  deletedAt: string | null
  createdBy: Employee
  primaryRequesterId: string
  secondaryRequesterId: string
  areaId: string
  companies: ServiceOrderCompany[]
  workspaceId: string
  code: string
  description: string
  serviceType: ServiceTypeEnum
  number: number
  status:
    | 'SOLICITAÇÃO'
    | 'REPROVADO'
    | 'EM ANDAMENTO'
    | 'AGUARDANDO APROVAÇÃO'
    | 'SUSPENSA'
    | 'FINALIZADA'
    | 'PRECISA DE REVALIDAÇÃO'
    | 'AGUARDANDO ANEXO DE DEVOLUÇÃO'
  criticalLevel: CriticalLevelEnum
  expectedStartDate?: Date
  expectedEndDate?: Date
  completionDate: string | null
  numberOfPeople: number
  workShift: string
  latitude: string
  longitude: string
  colors: ServiceOrderColor[]
  activityClassification: ActivityClassificationEnum
  primaryRequester: EmployeeRequester
  secondaryRequester: EmployeeRequester
  area: Area
  company: Company[]
  attachments: Attachment[]
  serviceOrderSteps: ServiceOrderStep[]
  signatures: Signature[]
  teams: Team[]
  observations: Observation[]
  stepRejectionHistories: StepRejectionHistory[]
  equipments: ServiceOrderEquipment[]
  risksInvolved: ServiceTypeEnum[]
}

export interface EmployeeRequester {
  companyId: string
  createdAt: string
  deletedAt: string | null
  email: string
  id: string
  jobTitle: string
  name: string
  registration: string
  updatedAt: string
}

export interface ServiceOrderCompany {
  id: string
  createdAt: string
  updatedAt: string
  companyId: string
  serviceOrderId: string
}

export interface CreateServiceOrderPayload {
  areaId: string
  serviceType: string
  code: string
  workShift: string
  numberOfPeople: number
  companies: string[]
  criticalLevel: CriticalLevelEnum
  description: string
  primaryRequesterId: string
  secondaryRequesterId: string
  expectedStartDate?: Date | string
  expectedEndDate?: Date | string
  longitude: string
  latitude: string
  workspaceId: string
  risksInvolved: ServiceTypeEnum[]
  activityClassification: string
}

export interface UpdateServiceOrderPayload {
  id: string
  areaId?: string
  serviceType?: string
  code?: string
  workShift?: string
  numberOfPeople?: number
  companies?: string[]
  criticalLevel?: CriticalLevelEnum
  description?: string
  primaryRequesterId?: string
  secondaryRequesterId?: string
  expectedStartDate?: Date | string
  expectedEndDate?: Date | string
  longitude?: string
  latitude?: string
  workspaceId?: string
  risksInvolved?: ServiceTypeEnum[]
  activityClassification?: string
}

export interface Attachment {
  id: string
  serviceOrderId: string
  url: string
  expirationDate: Date
  createdAt: Date
  type: AttachmentTypeEnum
}

export interface ServiceOrderColor {
  color: string
  serviceType: string
}

export interface ServiceOrderEquipment {
  id: string
  createdAt: Date
  updatedAt: Date
  deletedAt: Date | null
  serviceOrderId: string
  equipmentId: string
  equipment: Equipment
}

export interface Equipment {
  id: string
  createdAt: string
  updatedAt: string
  deletedAt: string | null
  code: string
  name: string
  workspaceId: string
}

export interface Observation {
  id: string
  description: string
  observationType: string
  createdBy: string
  createdAt: string
  serviceOrderStepId: string
  step: Step
}

export interface Revalidate {
  id: string
  reason: string
  revalidatedBy: User
  revalidatedById: string
  serviceOrderId: string
  createdAt: string
  updatedAt: string
}

export interface ServiceOrderStep {
  id: string
  serviceOrderId: string
  stepId: string
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'REVISION'
  sequence: number
  isCurrent: boolean
  approvedBy: Employee | null
  step: Step
}

export interface Step {
  id: string
  name: string
  order: number
  description: string
  dueDay: string | null
}

export interface Signature {
  id: string
  serviceOrderId: string
  employeeId: string
  type: string
  section: string
  url: string
  employee: Employee
  createdAt: string
}

export interface Team {
  id: string
  service_order_id: string
  employee_id: string
  employee: Employee
  company: Company
  type: string
}

export interface Question {
  id: string
  servicesType: string
  sectionType: string
  question: string
  hasManualEntry: boolean
  actionHandler: string | null
  order: number
}

export interface QuestionAnswer {
  id: string
  questionId: string
  serviceOrderId: string
  metadata: { value?: string | null }
  answer: string | null
  subSection: number
  question: Question
}

export interface ApproveStep {
  serviceOrderId: string
  approve: boolean
  observations: string | null
  stepsToRevalidate: []
}

export interface AnswerQuestionPayload {
  serviceOrderId: string
  questionAnswers: Array<{
    id: string
    answer: string | null
    metadata?: string | null
    signatureUrl?: string | null
  }>
}


export interface UpdateAnswerQuestionPayload { 
  id: string
  answer?: string | null
  metadata?: string | null
  signatureId?: string | null

}

export interface AddEmployeesToServiceOrderPayload {
  serviceOrderId: string
  employeeIds: string[]
}

export interface CreateSignaturePayload {
  serviceOrderId: string
  employeeId: string
  url: string
  type: SignatureTypeEnum
  section: SignatureSectionEnum
}

export interface RejectStepPayload {
  serviceOrderId: string
  reason: string
}

export interface AddEquipmentPayload {
  serviceOrderId: string
  equipmentIds: string[]
}

export interface CreateObservationPayload {
  serviceOrderId: string
  description: string
}

export interface RemoveEmployeesPayload {
  serviceOrderId: string
  employeeIds: string[]
}

export interface PermitConfinedSpace {
  safetyObserverId?: string
  entrySupervisorId?: string
  lastContainedProduct?: string
  confinedSpaceId?: string
}

export interface RevalidatePayload {
  serviceOrderId: string
  employeeId: string
  signatureUrl: string
  revalidateAt: string
  type: 'EMITENTE' | 'REQUISITANTE'
  cycleIndex: number
}     

interface ApiResponse<T> {
  data: T
  statusCode: number
}

export interface ServiceOrderConfinedSpace
  extends Omit<ServiceOrder, 'attachments' | 'serviceOrderSteps' | 'stepRejectionHistories'> {
  questionAnswers: QuestionAnswer[]
  serviceOrderId: string
  confinedSpaceId: string
  entrySupervisorId: string
  safetyObserverId: string
  lastContainedProduct: string
}

export interface ServiceOrderWithQuestions extends ServiceOrder {
  questionAnswers: QuestionAnswer[]
}

export type ApiServiceOrdersListResponse = ApiResponse<ServiceOrder[]>
export type ApiSingleServiceOrderResponse = ApiResponse<ServiceOrder>
export type ApiServiceOrderConfinedSpaceResponse = ApiResponse<ServiceOrderConfinedSpace>
export type ApiCreateServiceOrderResponse = ApiSingleServiceOrderResponse
export type ApiCreateSignatureResponse = ApiResponse<Signature>
export type ApiCreateObservationResponse = ApiResponse<Observation>
export type ApiServiceOrderQuestionsResponse = ApiResponse<ServiceOrderWithQuestions>

export interface ApiSuccessResponse {
  message: string
  statusCode: number
}

export interface ApiErrorResponse {
  error: boolean
  statusCode: number
  statusMessage: string
  message: string
  data?: {
    name: string
    message: string
  }
}
