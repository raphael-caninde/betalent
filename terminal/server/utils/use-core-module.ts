import { ActionHandlerService } from '../app/infra/service/action-handler-service'
import { AreaRepository } from '../app/infra/repository/area-repository'
import { AreaService } from '../app/infra/service/area-service'
import { CompanyRepository } from '../app/infra/repository/company-repository'
import { CompanyService } from '../app/infra/service/company-service'
import { DocumentTypeRepository } from '../app/infra/repository/document-type-repository'
import { DocumentTypeService } from '../app/infra/service/document-type-service'
import { EmployeeDocumentRepository } from '../app/infra/repository/employee-document-repository'
import { EmployeeDocumentService } from '../app/infra/service/employee-document-service'
import { EmployeeRepository } from '../app/infra/repository/employee-repository'
import { EmployeeService } from '../app/infra/service/employee-service'
import { EquipmentRepository } from '../app/infra/repository/equipment-repository'
import { EquipmentService } from '../app/infra/service/equipment-service'
import { QuestionRepository } from '../app/infra/repository/question-repository'
import { QuestionService } from '../app/infra/service/question-service'
import { RoleRepository } from '../app/infra/repository/role-repository'
import { RoleService } from '../app/infra/service/role-service'
import { ServiceOrderAttachmentRepository } from '../app/infra/repository/service-order-attachment-repository'
import { ServiceOrderAttachmentService } from '../app/infra/service/service-order-attachment-service'
import { ServiceOrderConfinedSpaceRepository } from '../app/infra/repository/service-order-confined-space-repository'
import { ServiceOrderConfinedSpaceService } from '../app/infra/service/service-order-confined-space-service'
import { ServiceOrderEquipmentRepository } from '../app/infra/repository/service-order-equipment-repository'
import { ServiceOrderEquipmentService } from '../app/infra/service/service-order-equipment-service'
import { ServiceOrderObservationRepository } from '../app/infra/repository/service-order-observation-repository'
import { ServiceOrderObservationService } from '../app/infra/service/service-order-observation-service'
import { ServiceOrderQuestionAnswerRepository } from '../app/infra/repository/service-order-question-answer-repository'
import { ServiceOrderQuestionAnswerService } from '../app/infra/service/service-order-service-question-answer'
import { ServiceOrderRepository } from '../app/infra/repository/service-order-repository'
import { ServiceOrderService } from '../app/infra/service/service-order-service'
import { ServiceOrderSignatureRepository } from '../app/infra/repository/service-order-signature-repository'
import { ServiceOrderSignatureService } from '../app/infra/service/service-order-signature-service'
import { ServiceOrderTeamRepository } from '../app/infra/repository/service-order-team-repository'
import { ServiceOrderTeamService } from '../app/infra/service/service-order-team-service'
import { StepRepository } from '../app/infra/repository/step-repository'
import { StepService } from '../app/infra/service/steps-service'
import { UserRepository } from '../app/infra/repository/user-repository'
import { UserService } from '../app/infra/service/user-service'
import { EmailService } from '../app/infra/service/email-service'
import { ServiceOrderRevalidateService } from '../app/infra/service/service-order-revalidate-service'
import { ServiceOrderRevalidateRepository } from '../app/infra/repository/service-order-revalidate-repository'
import { ConfinedSpaceService } from '../app/infra/service/confined-space-service'
import { ConfinedSpaceRepository } from '../app/infra/repository/confined-space-repository'
import { WorkspaceService } from '../app/infra/service/workspace-service'
import { WorkspaceRepository } from '../app/infra/repository/workspace-repository'

let services: {
  actionHandlerService: ActionHandlerService
  area: AreaService
  company: CompanyService
  documentType: DocumentTypeService
  employee: EmployeeService
  employeeDocument: EmployeeDocumentService
  equipament: EquipmentService
  question: QuestionService
  role: RoleService
  serviceOrder: ServiceOrderService
  serviceOrderAttachment: ServiceOrderAttachmentService
  serviceOrderEquipment: ServiceOrderEquipmentService
  serviceOrderObservation: ServiceOrderObservationService
  serviceOrderQuestionAnswer: ServiceOrderQuestionAnswerService
  serviceOrderSignature: ServiceOrderSignatureService
  serviceOrderTeam: ServiceOrderTeamService
  serviceOrderRevalidate: ServiceOrderRevalidateService
  serviceOrderConfinedSpace: ServiceOrderConfinedSpaceService
  step: StepService
  user: UserService
  emailService: EmailService
  confinedSpace: ConfinedSpaceService
  workspace: WorkspaceService
}

let repositories: {
  area: AreaRepository
  company: CompanyRepository
  documentType: DocumentTypeRepository
  employee: EmployeeRepository
  employeeDocument: EmployeeDocumentRepository
  equipament: EquipmentRepository
  question: QuestionRepository
  role: RoleRepository
  serviceOrder: ServiceOrderRepository
  serviceOrderAttachment: ServiceOrderAttachmentRepository
  serviceOrderEquipment: ServiceOrderEquipmentRepository
  serviceOrderObservation: ServiceOrderObservationRepository
  serviceOrderQuestionAnswer: ServiceOrderQuestionAnswerRepository
  serviceOrderSignature: ServiceOrderSignatureRepository
  serviceOrderTeam: ServiceOrderTeamRepository
  serviceOrderRevalidate: ServiceOrderRevalidateRepository
  serviceOrderConfinedSpace: ServiceOrderConfinedSpaceRepository
  step: StepRepository
  user: UserRepository
  confinedSpace: ConfinedSpaceRepository
  workspace: WorkspaceRepository
}

export function useCoreModule() {
  const db = useDb()

  if (!services) {
    repositories = {
      area: new AreaRepository(db),
      company: new CompanyRepository(db),
      documentType: new DocumentTypeRepository(db),
      employee: new EmployeeRepository(db),
      employeeDocument: new EmployeeDocumentRepository(db),
      equipament: new EquipmentRepository(db),
      question: new QuestionRepository(db),
      role: new RoleRepository(db),
      serviceOrder: new ServiceOrderRepository(db),
      serviceOrderAttachment: new ServiceOrderAttachmentRepository(db),
      serviceOrderEquipment: new ServiceOrderEquipmentRepository(db),
      serviceOrderObservation: new ServiceOrderObservationRepository(db),
      serviceOrderQuestionAnswer: new ServiceOrderQuestionAnswerRepository(db),
      serviceOrderSignature: new ServiceOrderSignatureRepository(db),
      serviceOrderTeam: new ServiceOrderTeamRepository(db),
      serviceOrderRevalidate: new ServiceOrderRevalidateRepository(db),
      serviceOrderConfinedSpace: new ServiceOrderConfinedSpaceRepository(db),
      step: new StepRepository(db),
      user: new UserRepository(db),
      confinedSpace: new ConfinedSpaceRepository(db),
      workspace: new WorkspaceRepository(db),
    }
    services = {
      actionHandlerService: new ActionHandlerService(
        repositories.serviceOrderQuestionAnswer,
        repositories.serviceOrder,
      ),
      area: new AreaService(repositories.area),
      company: new CompanyService(repositories.company),
      documentType: new DocumentTypeService(repositories.documentType),
      employee: new EmployeeService(repositories.employee),
      employeeDocument: new EmployeeDocumentService(repositories.employeeDocument),
      equipament: new EquipmentService(repositories.equipament),
      question: new QuestionService(repositories.question),
      role: new RoleService(repositories.role),
      serviceOrder: new ServiceOrderService(repositories.serviceOrder, repositories.serviceOrderConfinedSpace),
      serviceOrderAttachment: new ServiceOrderAttachmentService(repositories.serviceOrderAttachment, repositories.serviceOrder),
      serviceOrderEquipment: new ServiceOrderEquipmentService(repositories.serviceOrderEquipment),
      serviceOrderObservation: new ServiceOrderObservationService(repositories.serviceOrderObservation),
      serviceOrderQuestionAnswer: new ServiceOrderQuestionAnswerService(repositories.serviceOrderQuestionAnswer),
      serviceOrderSignature: new ServiceOrderSignatureService(repositories.serviceOrderSignature),
      serviceOrderTeam: new ServiceOrderTeamService(repositories.serviceOrderTeam),
      serviceOrderRevalidate: new ServiceOrderRevalidateService(repositories.serviceOrderRevalidate),
      serviceOrderConfinedSpace: new ServiceOrderConfinedSpaceService(repositories.serviceOrderConfinedSpace),
      step: new StepService(repositories.step),
      user: new UserService(repositories.user),
      emailService: new EmailService(),
      confinedSpace: new ConfinedSpaceService(repositories.confinedSpace),
      workspace: new WorkspaceService(repositories.workspace),
    }
  }
  return {
    services,
    repositories,
  }
}
